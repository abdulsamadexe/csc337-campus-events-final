"use client";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import { signOut } from "next-auth/react";
import type { EventRow } from "./Card";
import Form from "./Form";
type Booking = { id: number; title: string; status: string };
type Props = { events: EventRow[]; initial?: string };
async function request(path: string, options?: RequestInit) {
  const r = await fetch("/api/account" + path, options);
  const data = await r.json();
  if (!r.ok) throw Error(data.message || "Request failed");
  return data;
}
function List({ events, initial }: Props) {
  const client = useQueryClient(),
    key = ["mine"];
  const list = useQuery<Booking[]>({
    queryKey: key,
    queryFn: () => request("/mine"),
  });
  const mutation = useMutation({
    mutationFn: (id: number) =>
      request("", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceId: id }),
      }),
    onMutate: async (id) => {
      await client.cancelQueries({ queryKey: key });
      const old = client.getQueryData<Booking[]>(key);
      client.setQueryData(key, [
        {
          id: -1,
          title: events.find((e) => e.id === id)?.title,
          status: "Saving…",
        },
        ...(old || []),
      ]);
      return { old };
    },
    onError: (_e, _id, ctx) => client.setQueryData(key, ctx?.old || []),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  });
  return (
    <>
      <h1>My reservations</h1>
      <Form
        events={events}
        initial={initial}
        pending={mutation.isPending || !list.isSuccess}
        message={mutation.error?.message || ""}
        onReserve={mutation.mutate}
      />
      {list.isPending ? (
        <p>Loading reservations…</p>
      ) : list.isError ? (
        <p role="alert">
          Could not load reservations.{" "}
          <button onClick={() => list.refetch()}>Retry</button>
        </p>
      ) : (
        <ul>
          {!list.data.length && <li>No reservations yet.</li>}
          {list.data.map((b) => (
            <li key={b.id}>
              {b.title} · {b.status}
            </li>
          ))}
        </ul>
      )}
      <button onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button>
    </>
  );
}
export default function Dashboard(props: Props) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <List {...props} />
    </QueryClientProvider>
  );
}
