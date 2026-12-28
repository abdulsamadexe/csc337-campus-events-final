import { notFound } from "next/navigation";
import Link from "next/link";
export const revalidate = 60;
export function generateStaticParams() {
  return [];
}
export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const r = await fetch(
    process.env.API_BASE_URL + "/resources/" + encodeURIComponent(id),
    { next: { revalidate: 60 } },
  );
  if (r.status === 404) notFound();
  if (!r.ok) throw Error("Event unavailable");
  const e = await r.json();
  return (
    <>
      <p>Event details</p>
      <h1>{e.title}</h1>
      <p>
        {e.available} of {e.capacity} seats available. Availability refreshes
        every minute.
      </p>
      <Link className="button" href={"/dashboard?event=" + e.id}>
        Reserve a seat
      </Link>
    </>
  );
}
