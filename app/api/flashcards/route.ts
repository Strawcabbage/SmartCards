import { NextResponse } from "next/server";
import { complete } from "@/lib/llm";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const body = (await req.json()) as { terms?: string[] };
  if (!Array.isArray(body.terms) || body.terms.length === 0)
    return new NextResponse("Missing terms", { status: 400 });

  const response = await complete(
    `Define each of the following terms concisely (one sentence each). ` +
      `Format STRICTLY as one term per line, "term: definition" — no numbering, no extra prose.\n\n` +
      body.terms.map((t) => `- ${t}`).join("\n")
  );

  const flashcards = response
    .split("\n")
    .map((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return null;
      const term = line
        .slice(0, idx)
        .replace(/^[\s\-\*\d\.]+/, "")
        .trim();
      const definition = line.slice(idx + 1).trim();
      if (!term || !definition) return null;
      return { term, definition };
    })
    .filter((card): card is { term: string; definition: string } => card !== null);

  return NextResponse.json({ flashcards });
}
