import { NextResponse } from "next/server";
import { sql, ensureSchema, type FlashcardSet } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  await ensureSchema();
  const sets = (await sql`
    SELECT id, name, created_at, user_id FROM sets
    WHERE user_id = ${user.id}
    ORDER BY id DESC
  `) as FlashcardSet[];
  return NextResponse.json({ sets });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  await ensureSchema();

  const body = (await req.json()) as { name?: string };
  const name = body.name?.trim() || "New Set";

  const rows = (await sql`
    INSERT INTO sets (name, user_id) VALUES (${name}, ${user.id})
    RETURNING id, name, created_at, user_id
  `) as FlashcardSet[];

  return NextResponse.json({ set: rows[0] });
}
