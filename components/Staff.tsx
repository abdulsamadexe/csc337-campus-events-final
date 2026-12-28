"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "next-auth/react";
export default function Staff({
  rows,
}: {
  rows: { id: number; title: string; owner: string; status: string }[];
}) {
  const router = useRouter();
  const [error, set] = useState("");
  return (
    <>
      <h1>Reservation desk</h1>
      <p role="alert">{error}</p>
      <ul>
        {rows.map((b) => (
          <li key={b.id}>
            {b.title} · {b.owner} · {b.status}{" "}
            {b.status !== "attended" && (
              <button
                onClick={async () => {
                  const r = await fetch("/api/account/" + b.id + "/status", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      status:
                        b.status === "reserved" ? "confirmed" : "attended",
                    }),
                  });
                  if (!r.ok) set((await r.json()).message);
                  else set("");
                  router.refresh();
                }}
              >
                Mark {b.status === "reserved" ? "confirmed" : "attended"}
              </button>
            )}
          </li>
        ))}
      </ul>
      {!rows.length && <p>No reservations yet.</p>}
      <button onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button>
    </>
  );
}
