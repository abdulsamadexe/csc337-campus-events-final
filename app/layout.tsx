import Link from "next/link";
import "./style.css";
export const metadata = { title: "Common Room | Campus events" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <nav>
            <Link className="brand" href="/">
              Common Room
            </Link>
            <Link href="/resources">Events</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/staff">Staff</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>Abdul Samad · FA23-BCS-005</footer>
      </body>
    </html>
  );
}
