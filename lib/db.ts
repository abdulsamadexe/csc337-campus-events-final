import { createClient } from "@libsql/client";
export const db = createClient({
  url: process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:campus.db",
  authToken: process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN,
});
const events = [
  "Robotics open studio",
  "Astronomy night",
  "Design research clinic",
  "Campus film forum",
  "Climate data workshop",
  "Creative coding lab",
  "Research poster exchange",
  "Photography walk",
];
let ready: Promise<unknown> | undefined;
export function init() {
  return (ready ??= db
    .batch(
      [
        "CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,title TEXT NOT NULL,capacity INTEGER NOT NULL)",
        "CREATE TABLE IF NOT EXISTS reservations(id INTEGER PRIMARY KEY AUTOINCREMENT,event INTEGER NOT NULL REFERENCES events(id),owner TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'reserved')",
        ...events.map((title, i) => ({
          sql: "INSERT OR IGNORE INTO events VALUES(?,?,?)",
          args: [i + 1, title, 12 + i * 3],
        })),
      ],
      "write",
    )
    .catch((e) => {
      ready = undefined;
      throw e;
    }));
}
export const catalogue =
  "SELECT e.*, capacity-(SELECT count(*) FROM reservations r WHERE r.event=e.id) AS available FROM events e";
export const bookings =
  "SELECT r.id,e.title,r.owner,r.status FROM reservations r JOIN events e ON r.event=e.id";
