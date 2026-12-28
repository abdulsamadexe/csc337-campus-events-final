export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  let up = false;
  try {
    up = (
      await fetch(process.env.API_BASE_URL + "/ping", {
        cache: "no-store",
        redirect: "error",
        headers: {
          "x-correlation-id":
            req.headers.get("x-correlation-id") || crypto.randomUUID(),
        },
        signal: AbortSignal.timeout(4000),
      })
    ).ok;
  } catch {}
  return Response.json(
    {
      status: up ? "healthy" : "unhealthy",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      dependencies: { api: up ? "up" : "down" },
    },
    { status: up ? 200 : 503 },
  );
}
