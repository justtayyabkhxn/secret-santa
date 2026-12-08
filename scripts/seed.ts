// Seed demo parties. Run: npm run seed
// Re-running replaces the previous seed (only documents marked seed: true).
import { MongoClient } from "mongodb";
import { draw } from "../lib/draw.ts";

const people = (rows: [string, string][]) => rows.map(([name, wishlist]) => ({ token: crypto.randomUUID(), name, wishlist }));

const open = people([
  ["Aarav Mehta", "Filter coffee kit"],
  ["Priya Sharma", "A good thriller novel"],
  ["Rohan Iyer", "Desk plant, something hard to kill"],
  ["Sneha Kapoor", "Scented candles"],
  ["Vikram Rao", "Wireless earbuds case"],
  ["Ananya Gupta", "Sketchbook and fineliners"],
]);

const drawnPeople = people([
  ["Kabir Singh", "Cricket jersey (size L)"],
  ["Meera Nair", "Masala chai sampler"],
  ["Arjun Desai", "Board game: Ticket to Ride"],
  ["Isha Verma", "Indoor herb kit"],
  ["Dev Malhotra", "Funny coffee mug"],
]);
const pairs = draw(drawnPeople.map((p) => p.token));

const base = { revealAt: new Date("2027-01-01T23:30:00+05:30"), seed: true };
const docs = [
  { ...base, name: "Team Phoenix Christmas", adminToken: crypto.randomUUID(), joinCode: crypto.randomUUID(), drawn: false, participants: open },
  {
    ...base,
    name: "Sharma Cousins Secret Santa",
    adminToken: crypto.randomUUID(),
    joinCode: crypto.randomUUID(),
    drawn: true,
    participants: drawnPeople.map((p) => ({ ...p, giftTo: pairs.get(p.token) })),
    picks: [],
  },
];

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set (put it in .env.local)");
const client = await new MongoClient(uri).connect();
const col = client.db().collection("groups");
const { deletedCount } = await col.deleteMany({ seed: true });
await col.insertMany(docs);
await client.close();

console.log(`Removed ${deletedCount} old seed parties, added ${docs.length}:`);
for (const d of docs) console.log(`  ${d.name} (${d.drawn ? "draw started" : "open"}, ${d.participants.length} people)`);
