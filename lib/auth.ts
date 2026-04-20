import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { sql, ensureSchema } from "./db";

const COOKIE_NAME = "sc_session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type User = { id: number; email: string; created_at: string };

function getSecret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(s);
}

async function signToken(userId: number): Promise<string> {
  return await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret());
}

async function verifyToken(token: string): Promise<number | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    const uid = payload.uid;
    return typeof uid === "number" ? uid : null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: number): Promise<void> {
  const token = await signToken(userId);
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const uid = await verifyToken(token);
  if (uid == null) return null;
  await ensureSchema();
  const rows = (await sql`
    SELECT id, email, created_at FROM users WHERE id = ${uid}
  `) as User[];
  return rows[0] ?? null;
}

export async function createUser(email: string, password: string): Promise<User> {
  await ensureSchema();
  const normalized = email.trim().toLowerCase();
  if (!normalized || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalized)) {
    throw new Error("Invalid email");
  }
  if (!password || password.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }
  const existing = (await sql`SELECT id FROM users WHERE email = ${normalized}`) as { id: number }[];
  if (existing.length > 0) {
    throw new Error("Account with this email already exists");
  }
  const hash = await bcrypt.hash(password, 10);
  const rows = (await sql`
    INSERT INTO users (email, password_hash)
    VALUES (${normalized}, ${hash})
    RETURNING id, email, created_at
  `) as User[];
  return rows[0];
}

export async function authenticateUser(email: string, password: string): Promise<User | null> {
  await ensureSchema();
  const normalized = email.trim().toLowerCase();
  const rows = (await sql`
    SELECT id, email, password_hash, created_at FROM users WHERE email = ${normalized}
  `) as (User & { password_hash: string })[];
  const row = rows[0];
  if (!row) return null;
  const ok = await bcrypt.compare(password, row.password_hash);
  if (!ok) return null;
  return { id: row.id, email: row.email, created_at: row.created_at };
}

export async function deleteUserById(userId: number): Promise<void> {
  await sql`DELETE FROM users WHERE id = ${userId}`;
}
