import { and, eq, gt } from "drizzle-orm";
import { createCookie } from "react-router";
import { db } from "~/db";
import { authSessionsTable } from "~/db/schema";

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

const sessionCookie = createCookie("ticketing_session", {
  httpOnly: true,
  path: "/",
  sameSite: "lax",
  maxAge: SESSION_DURATION_MS / 1000,
  secrets: [
    process.env.SESSION_SECRET || "dev-ticketing-pln-secret-change-me",
  ],
});

function isHttpsRequest(request: Request): boolean {
  if (process.env.COOKIE_SECURE === "true") {
    return true;
  }
  const proto = request.headers.get("x-forwarded-proto");
  if (proto === "https") {
    return true;
  }
  return request.url.startsWith("https://");
}

export async function getSessionToken(request: Request): Promise<string | null> {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) {
    return null;
  }
  const parsed = await sessionCookie.parse(cookieHeader);
  if (typeof parsed === "string" && parsed.length > 0) {
    return parsed;
  }
  return null;
}

export async function getSessionUserId(
  request: Request
): Promise<string | null> {
  const token = await getSessionToken(request);
  if (!token) {
    return null;
  }
  const now = new Date();
  const rows = await db
    .select({
      authUserId: authSessionsTable.authUserId,
    })
    .from(authSessionsTable)
    .where(
      and(
        eq(authSessionsTable.token, token),
        gt(authSessionsTable.expiresAt, now)
      )
    )
    .limit(1);

  return rows[0]?.authUserId ?? null;
}

export async function createUserSession(
  userId: string,
  request: Request
): Promise<string> {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    ""
  );
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  const ipAddress =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const userAgent = request.headers.get("user-agent") ?? null;

  await db.insert(authSessionsTable).values({
    authUserId: userId,
    token,
    expiresAt,
    ipAddress,
    userAgent,
  });

  return sessionCookie.serialize(token, {
    secure: isHttpsRequest(request),
  });
}

export async function destroyUserSession(request: Request): Promise<string> {
  const token = await getSessionToken(request);
  if (token) {
    await db
      .delete(authSessionsTable)
      .where(eq(authSessionsTable.token, token));
  }
  return sessionCookie.serialize("", {
    maxAge: 0,
    secure: isHttpsRequest(request),
  });
}
