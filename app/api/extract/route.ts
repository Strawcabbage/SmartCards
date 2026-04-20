import { NextResponse } from "next/server";
import { complete } from "@/lib/llm";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const body = (await req.json()) as { text?: string };
  if (!body.text?.trim()) return new NextResponse("Missing text", { status: 400 });

  const response = await complete(
    `Extract the most important key terms from the following text. ` +
      `Reply with ONLY a comma-separated list of terms, no other prose:\n\n${body.text}`
  );

  const terms = response
    .split(/,|\n/)
    .map((t) => t.replace(/^[\s\-\*\d\.]+/, "").trim())
    .filter(Boolean);

  return NextResponse.json({ terms });
}
