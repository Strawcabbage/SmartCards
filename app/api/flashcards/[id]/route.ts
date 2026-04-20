import { NextResponse } from "next/server";
import { sql, ensureSchema } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  await ensureSchema();

  const { id } = await params;
  const cardId = Number(id);
  if (!Number.isInteger(cardId)) return new NextResponse("Bad id", { status: 400 });

  await sql`
    DELETE FROM flashcards
    WHERE id = ${cardId}
      AND set_id IN (SELECT id FROM sets WHERE user_id = ${user.id})
  `;
  return new NextResponse(null, { status: 204 });
}
