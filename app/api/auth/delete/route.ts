import { NextResponse } from "next/server";
import { clearSessionCookie, deleteUserById, getCurrentUser } from "@/lib/auth";

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  await deleteUserById(user.id);
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
