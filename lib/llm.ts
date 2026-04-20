import { generateText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

const MODEL = "claude-haiku-4-5";

export async function complete(prompt: string): Promise<string> {
  const { text } = await generateText({
    model: anthropic(MODEL),
    prompt,
  });
  return text;
}
