import Link from "next/link";
export default function Missing() {
  return (
    <>
      <h1>Event not found</h1>
      <Link href="/resources">Return to the catalogue</Link>
    </>
  );
}
