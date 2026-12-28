import Link from "next/link";
import Card, { EventRow } from "@/components/Card";
export const dynamic = "force-dynamic";
export default async function Resources({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page = "1" } = await searchParams;
  const filter = new URLSearchParams({
    q,
    page: /^[1-9]\d{0,6}$/.test(page) ? page : "1",
    limit: "4",
  });
  const r = await fetch(process.env.API_BASE_URL + "/resources?" + filter, {
    cache: "no-store",
  });
  if (!r.ok) throw Error("Catalogue unavailable");
  const { data, meta } = await r.json();
  const href = (p: number) =>
    "/resources?" + new URLSearchParams({ q, page: String(p) });
  return (
    <>
      <h1>Event catalogue</h1>
      <form>
        <input
          aria-label="Search events"
          name="q"
          defaultValue={q}
          placeholder="Search events"
        />
        <button>Search</button>
      </form>
      <div className="grid">
        {data.map((e: EventRow) => (
          <Card key={e.id} event={e} />
        ))}
      </div>
      {!data.length && <p>No events found.</p>}
      <div className="actions">
        {meta.page > 1 && <Link href={href(meta.page - 1)}>Previous</Link>}
        {meta.page < meta.totalPages && (
          <Link href={href(meta.page + 1)}>Next</Link>
        )}
      </div>
    </>
  );
}
