import { NextResponse } from "next/server";
import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import type { Provider } from "@/lib/types";

export const runtime = "nodejs";

function authKey(req: Request): string | null {
  const h = req.headers.get("authorization");
  if (!h?.startsWith("Bearer ")) return null;
  return h.slice("Bearer ".length).trim() || null;
}

export async function POST(req: Request) {
  const key = authKey(req);
  if (!key) return NextResponse.json({ ok: false, error: "Missing API key" }, { status: 400 });

  let body: { provider: Provider; model?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  try {
    if (body.provider === "openai") {
      const p = createOpenAI({ apiKey: key });
      await generateText({
        model: p(body.model || "gpt-4o-mini"),
        prompt: "Reply with just the digit 1.",
        maxOutputTokens: 5,
      });
    } else if (body.provider === "anthropic") {
      const p = createAnthropic({ apiKey: key });
      await generateText({
        model: p(body.model || "claude-sonnet-4-5-20250929"),
        prompt: "Reply with just the digit 1.",
        maxOutputTokens: 5,
      });
    } else if (body.provider === "google") {
      const p = createGoogleGenerativeAI({ apiKey: key });
      await generateText({
        model: p(body.model || "gemini-2.5-pro"),
        prompt: "Reply with just the digit 1.",
        maxOutputTokens: 5,
      });
    } else {
      return NextResponse.json({ ok: false, error: "Unknown provider" }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ ok: false, error: msg }, { status: 401 });
  }
}
