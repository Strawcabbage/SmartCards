import { NextResponse } from "next/server";
import { sql, ensureSchema, type Flashcard } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  await ensureSchema();

  const { id } = await params;
  const setId = Number(id);
  if (!Number.isInteger(setId)) return new NextResponse("Bad set id", { status: 400 });

  const ownerCheck = (await sql`
    SELECT id FROM sets WHERE id = ${setId} AND user_id = ${user.id}
  `) as { id: number }[];
  if (ownerCheck.length === 0) return new NextResponse("Forbidden", { status: 403 });

  const body = (await req.json()) as { flashcards?: { term: string; definition: string }[] };
  if (!Array.isArray(body.flashcards) || body.flashcards.length === 0)
    return new NextResponse("Missing flashcards", { status: 400 });

  const inserted: Flashcard[] = [];
  for (const card of body.flashcards) {
    const rows = (await sql`
      INSERT INTO flashcards (set_id, term, definition)
      VALUES (${setId}, ${card.term}, ${card.definition})
      RETURNING id, set_id, term, definition
    `) as Flashcard[];
    inserted.push(rows[0]);
  }

  return NextResponse.json({ flashcards: inserted });
}
