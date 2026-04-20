import { NextResponse } from "next/server";
import { createUser, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return new NextResponse("Invalid JSON", { status: 400 });
  }
  const email = (body.email ?? "").trim();
  const password = body.password ?? "";
  try {
    const user = await createUser(email, password);
    await setSessionCookie(user.id);
    return NextResponse.json({ user: { id: user.id, email: user.email } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Signup failed";
    return new NextResponse(msg, { status: 400 });
  }
}
