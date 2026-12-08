"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { groups } from "@/lib/db";
import { draw } from "@/lib/draw";
import {
  clientIp,
  deviceId,
  credentialsMatch,
  endSession,
  requireAdmin,
  startSession,
} from "@/lib/auth";

const str = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? "")
    .trim()
    .slice(0, max);

export async function login(_: string | null, form: FormData) {
  if (
    !credentialsMatch(
      str(form.get("user"), 100),
      String(form.get("pass") ?? ""),
    )
  )
    return "Wrong username or password.";
  await startSession();
  redirect("/");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

export async function createGroup(_: string | null, form: FormData) {
  await requireAdmin();
  const name = str(form.get("name"), 80);
  // ponytail: datetime-local has no timezone, assume IST. Add a tz picker if you go outside India.
  const revealAt = new Date(`${str(form.get("revealAt"), 16)}:00+05:30`);
  if (!name) return "Give your party a name.";
  if (isNaN(+revealAt)) return "Pick when wishes unlock.";

  const adminToken = crypto.randomUUID();
  await (
    await groups()
  ).insertOne({
    name,
    adminToken,
    joinCode: crypto.randomUUID(),
    revealAt,
    drawn: false,
    participants: [],
  });
  redirect(`/admin/${adminToken}`);
}

export type JoinState = { error?: string; joined?: string } | null;

export async function joinGroup(
  joinCode: string,
  _: JoinState,
  form: FormData,
): Promise<JoinState> {
  const name = str(form.get("name"), 40);
  const wish = str(form.get("wish"), 300);
  if (!name || !wish)
    return { error: "Fill in your name and what you’d like!" };
  const device = (await deviceId({ create: true }))!;

  const res = await (
    await groups()
  ).updateOne(
    // Atomic: open, under 100 people, name not taken, this phone hasn't joined already.
    {
      joinCode,
      drawn: false,
      "participants.99": { $exists: false },
      "participants.name": { $ne: name },
      "participants.device": { $ne: device },
    },
    {
      $push: {
        participants: {
          token: crypto.randomUUID(),
          name,
          wishlist: wish,
          device,
        },
      },
    },
  );
  if (!res.matchedCount) {
    const g = await (await groups()).findOne({ joinCode });
    if (!g) return { error: "This party doesn't exist." };
    if (g.drawn)
      return { error: "The draw has already started. Ask the organizer!" };
    if (g.participants.length >= 100) return { error: "This party is full." };
    if (g.participants.some((p) => p.device === device))
      return { error: "This phone has already joined. One person per phone." };
    return { error: `"${name}" is already playing. Try adding your surname!` };
  }
  refresh();
  return { joined: name };
}

export type PickState = { error?: string; name?: string; wish?: string } | null;

export async function pickName(
  joinCode: string,
  _: PickState,
  form: FormData,
): Promise<PickState> {
  const token = str(form.get("me"), 64);
  const ip = await clientIp();
  const device = (await deviceId({ create: true }))!;
  const col = await groups();
  const g = await col.findOne({ joinCode, drawn: true });
  if (!g) return { error: "The draw hasn’t started yet." };
  const me = g.participants.find((p) => p.token === token);
  const giftee = me && g.participants.find((p) => p.token === me.giftTo);
  if (!me || !giftee) return { error: "Choose your name first." };
  // Only the phone that joined as this person can pick for them. Entries without a device predate this rule.
  if (me.device && me.device !== device)
    return { error: "Pick from the phone you joined with." };

  // Atomic claim keyed on device + network. Same Wi-Fi, different phones: each picks once.
  // A device that already picked is blocked on any network, so switching to mobile data doesn't give a second pick.
  const res = await col.updateOne(
    {
      _id: g._id,
      "picks.device": { $ne: device },
      "picks.token": { $ne: token },
    },
    { $push: { picks: { ip, device, token, at: new Date() } } },
  );
  if (!res.modifiedCount) {
    const now = await col.findOne({ _id: g._id }, { projection: { picks: 1 } });
    return now?.picks?.some((p) => p.device === device)
      ? {
          error:
            "You’ve already picked a name on this device. Only one pick is allowed.",
        }
      : { error: `${me.name} has already picked a name.` };
  }
  return { name: giftee.name, wish: giftee.wishlist };
}

export async function removePerson(adminToken: string, token: string) {
  await requireAdmin();
  await (
    await groups()
  ).updateOne(
    { adminToken, drawn: false },
    { $pull: { participants: { token } } },
  );
  refresh();
}

export async function drawNames(adminToken: string) {
  await requireAdmin();
  const col = await groups();
  const g = await col.findOne({ adminToken, drawn: false });
  if (!g || g.participants.length < 3) return;
  const pairs = draw(g.participants.map((p) => p.token));
  // Filter on drawn:false so a double-tap can't draw twice.
  await col.updateOne(
    { adminToken, drawn: false },
    {
      $set: {
        drawn: true,
        participants: g.participants.map((p) => ({
          ...p,
          giftTo: pairs.get(p.token),
        })),
      },
    },
  );
  refresh();
}
