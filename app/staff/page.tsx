import { session } from "@/lib/session";
import { redirect } from "next/navigation";
import Staff from "@/components/Staff";
export default async function Page() {
  const s = await session();
  if (!s) redirect("/login");
  if (s.user.role !== "staff") redirect("/dashboard");
  const r = await fetch(process.env.API_BASE_URL + "/bookings", {
    headers: { authorization: "Bearer " + s.accessToken },
    cache: "no-store",
  });
  if (!r.ok) throw Error("Staff records unavailable");
  return <Staff rows={await r.json()} />;
}
