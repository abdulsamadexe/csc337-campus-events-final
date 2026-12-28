import Link from "next/link";
export default function Home() {
  return (
    <>
      <p>Campus Resource Booking Service</p>
      <h1>Campus events</h1>
      <p>
        Explore workshops, talks and student gatherings. Choose an event and
        reserve a seat with your campus account.
      </p>
      <div className="actions">
        <Link className="button" href="/resources">
          Explore events
        </Link>
        <Link href="/dashboard">My reservations</Link>
      </div>
    </>
  );
}
