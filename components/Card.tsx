import Link from "next/link";
export type EventRow = {
  id: number;
  title: string;
  available: number;
  capacity: number;
};
export default function Card({ event }: { event: EventRow }) {
  return (
    <article>
      <p>
        {event.available
          ? event.available + " seats available"
          : "Fully booked"}
      </p>
      <h2>
        <Link href={"/resources/" + event.id}>{event.title}</Link>
      </h2>
      <p>Capacity · {event.capacity}</p>
    </article>
  );
}
