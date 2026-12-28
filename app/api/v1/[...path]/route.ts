import { NextRequest, NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { db, init, catalogue, bookings } from "@/lib/db";
import pino from "pino";
export const dynamic = "force-dynamic";
const logger = pino();
const response = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (message: string, status: number) => response({ message }, status);
async function handle(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = (await params).path.join("/");
  const log = logger.child({
    correlationId: req.headers.get("x-correlation-id"),
    path,
    method: req.method,
  });
  log.info("request received");
  async function dispatch() {
    await init();
    const method = req.method;
    if (path === "ping" && method === "GET") {
      await db.execute("SELECT 1");
      return response({ status: "up" });
    }
    const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET);
    if (!process.env.NEXTAUTH_SECRET)
      throw Error("Missing authentication secret");
    const body = method === "GET" ? {} : await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body))
      return fail("Invalid JSON object", 422);
    if (path === "auth/login" && method === "POST") {
      const { username, password } = body;
      if (!["student1", "staff1"].includes(username) || password !== "pass1234")
        return fail("Invalid credentials", 401);
      const user = {
        id: username,
        name: username,
        role: username === "staff1" ? "staff" : "student",
      };
      const accessToken = await new SignJWT({ role: user.role })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(username)
        .setAudience("campus-api")
        .setExpirationTime("8h")
        .sign(secret);
      return response({ accessToken, user });
    }
    if (path === "resources" && method === "GET") {
      const q = req.nextUrl.searchParams;
      const page = Number(q.get("page") ?? 1),
        limit = Number(q.get("limit") ?? 4);
      if (
        !Number.isSafeInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100
      )
        return fail("Invalid pagination", 422);
      const term = q.get("q") ?? "";
      const where = " WHERE instr(lower(title),lower(?))>0";
      const total = Number(
        (
          await db.execute({
            sql: "SELECT count(*) n FROM events" + where,
            args: [term],
          })
        ).rows[0].n,
      );
      const data = (
        await db.execute({
          sql: catalogue + where + " ORDER BY id LIMIT ? OFFSET ?",
          args: [term, limit, (page - 1) * limit],
        })
      ).rows;
      return response({
        data,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      });
    }
    if (path.startsWith("resources/") && method === "GET") {
      const row = (
        await db.execute({
          sql: catalogue + " WHERE id=?",
          args: [path.slice(10)],
        })
      ).rows[0];
      return row ? response(row) : fail("Event not found", 404);
    }
    let user;
    try {
      user = (
        await jwtVerify(
          (req.headers.get("authorization") ?? "").replace(/^Bearer /, ""),
          secret,
          { audience: "campus-api", algorithms: ["HS256"] },
        )
      ).payload;
    } catch {
      return fail("Sign in required", 401);
    }
    const staff = user.role === "staff";
    if (path === "bookings" && method === "GET" && staff)
      return response(
        (await db.execute(bookings + " ORDER BY r.id DESC")).rows,
      );
    if (path === "bookings/mine" && method === "GET" && !staff)
      return response(
        (
          await db.execute({
            sql: bookings + " WHERE owner=? ORDER BY r.id DESC",
            args: [user.sub!],
          })
        ).rows,
      );
    if (path === "bookings" && method === "POST" && !staff) {
      if (!Number.isSafeInteger(body.resourceId))
        return fail("Choose an event", 422);
      const id = body.resourceId;
      const result = await db.execute({
        sql:
          "INSERT INTO reservations(event,owner) SELECT id,? FROM (" +
          catalogue +
          ") WHERE id=? AND available>0 RETURNING id,status",
        args: [user.sub!, id],
      });
      if (result.rows.length) return response(result.rows[0], 201);
      const exists = (
        await db.execute({
          sql: "SELECT id FROM events WHERE id=?",
          args: [id],
        })
      ).rows.length;
      return exists ? fail("No seats left", 409) : fail("Unknown event", 422);
    }
    if (/^bookings\/\d+\/status$/.test(path) && method === "PATCH" && staff) {
      const previous =
        body.status === "confirmed"
          ? "reserved"
          : body.status === "attended"
            ? "confirmed"
            : null;
      if (!previous) return fail("Invalid status", 422);
      const result = await db.execute({
        sql: "UPDATE reservations SET status=? WHERE id=? AND status=? RETURNING id,status",
        args: [body.status, path.split("/")[1], previous],
      });
      return result.rows.length
        ? response(result.rows[0])
        : fail("Reservation must advance one step", 409);
    }
    return fail("Access denied", 403);
  }
  let res;
  try {
    res = await dispatch();
  } catch {
    log.error("dependency failure");
    res = fail("Service unavailable", 503);
  }
  log.info({ status: res.status }, "request completed");
  return res;
}
export { handle as GET, handle as POST, handle as PATCH };
