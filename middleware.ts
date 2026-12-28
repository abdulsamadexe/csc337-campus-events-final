import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
export async function middleware(req: NextRequest) {
  const id = req.headers.get("x-correlation-id") || crypto.randomUUID();
  const headers = new Headers(req.headers);
  headers.set("x-correlation-id", id);
  let res = NextResponse.next({ request: { headers } });
  const path = req.nextUrl.pathname;
  if (/^\/(dashboard|staff)(\/|$)/.test(path)) {
    const token = await getToken({ req });
    if (!token)
      res = NextResponse.redirect(
        new URL("/login?callbackUrl=" + encodeURIComponent(path), req.url),
      );
    else if (path.startsWith("/staff") && token.role !== "staff")
      res = NextResponse.redirect(new URL("/dashboard", req.url));
  }
  res.headers.set("x-correlation-id", id);
  return res;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
