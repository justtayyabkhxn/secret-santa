import { MongoClient } from "mongodb";
import { connection } from "next/server";

export type Participant = { token: string; name: string; wishlist: string; giftTo?: string; device?: string }; // device = the phone that joined, the only one allowed to pick
export type Group = {
  name: string;
  adminToken: string;
  joinCode: string;
  revealAt: Date; // organizer can see wishes after this
  drawn: boolean;
  participants: Participant[];
  picks?: { ip: string; device: string; token: string; at: Date }[]; // one per device, one per player
};

const g = globalThis as unknown as { _mongo?: Promise<MongoClient> };

// One client per process (survives dev hot reloads).
function client() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  g._mongo ??= new MongoClient(process.env.MONGODB_URI).connect().then(async (c) => {
    const col = c.db().collection("groups");
    await col.createIndex({ adminToken: 1 }, { unique: true });
    await col.createIndex({ "participants.token": 1 });
    await col.createIndex({ joinCode: 1 }, { unique: true });
    return c;
  });
  return g._mongo;
}

export async function groups() {
  // DB data is per-request: stop Next from prerendering past this point.
  await connection();
  return (await client()).db().collection<Group>("groups");
}
