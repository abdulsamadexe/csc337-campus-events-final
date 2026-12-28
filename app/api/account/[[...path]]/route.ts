import { session } from "@/lib/session";
async function proxy(
  req: Request,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const s = await session();
  if (!s)
    return Response.json({ message: "Sign in required" }, { status: 401 });
  const path = (await params).path?.join("/") || "";
  const student = s.user.role === "student";
  const allowed = student
    ? (req.method === "GET" && path === "mine") ||
      (req.method === "POST" && !path)
    : (req.method === "GET" && !path) ||
      (req.method === "PATCH" && /^\d+\/status$/.test(path));
  if (!allowed)
    return Response.json({ message: "Access denied" }, { status: 403 });
  if (
    req.method !== "GET" &&
    req.headers.get("origin") &&
    new URL(req.headers.get("origin")!).host !== new URL(process.env.NEXTAUTH_URL || req.url).host
  )
    return Response.json({ message: "Origin denied" }, { status: 403 });
  const r = await fetch(
    process.env.API_BASE_URL + "/bookings" + (path ? "/" + path : ""),
    {
      method: req.method,
      headers: {
        authorization: "Bearer " + s.accessToken,
        "content-type": "application/json",
        "x-correlation-id":
          req.headers.get("x-correlation-id") || crypto.randomUUID(),
      },
      body: req.method === "GET" ? undefined : await req.text(),
      cache: "no-store",
    },
  );
  return new Response(r.body, {
    status: r.status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}
export { proxy as GET, proxy as POST, proxy as PATCH };
