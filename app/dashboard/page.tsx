import { session } from "@/lib/session";
import { redirect } from "next/navigation";
import Dashboard from "@/components/Dashboard";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const s = await session();
  if (!s) redirect("/login");
  if (s.user.role === "staff") redirect("/staff");
  const r = await fetch(process.env.API_BASE_URL + "/resources?limit=100", {
    cache: "no-store",
  });
  if (!r.ok) throw Error("Events unavailable");
  return (
    <Dashboard
      events={(await r.json()).data}
      initial={(await searchParams).event}
    />
  );
}
