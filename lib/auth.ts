import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "ss_admin";

function creds() {
  const user = process.env.ADMIN_USER, pass = process.env.ADMIN_PASSWORD;
  if (!user || !pass) throw new Error("ADMIN_USER / ADMIN_PASSWORD are not set");
  return { user, pass };
}

// Session value is an HMAC keyed by the password: changing the password logs everyone out.
const sessionValue = () => {
  const { user, pass } = creds();
  return createHmac("sha256", pass).update(`admin-session:${user}`).digest("hex");
};

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

// ponytail: no rate limiting on login; add one if this is exposed to the open internet for long.
export function credentialsMatch(user: string, pass: string) {
  const c = creds();
  return same(user, c.user) && same(pass, c.pass);
}

export async function isAdmin() {
  const v = (await cookies()).get(COOKIE)?.value;
  return !!v && same(v, sessionValue());
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

// ponytail: trusts x-forwarded-for, which the host (Vercel, nginx) must set; a client can fake it on a bare server.
export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

// Browsers can't read a hardware or Wi-Fi ID, so a device is a random ID in a long-lived cookie.
// ponytail: clearing cookies or a private window counts as a new device; real identity needs logins.
const DEVICE = "ss_device";
export async function deviceId({ create = false } = {}) {
  const jar = await cookies();
  const v = jar.get(DEVICE)?.value;
  if (v && /^[0-9a-f-]{36}$/.test(v)) return v;
  if (!create) return null;
  const id = crypto.randomUUID();
  jar.set(DEVICE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 400 });
  return id;
}

export async function startSession() {
  (await cookies()).set(COOKIE, sessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}
