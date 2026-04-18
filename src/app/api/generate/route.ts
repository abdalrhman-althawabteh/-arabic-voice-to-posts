import { NextResponse } from "next/server";
import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { buildPostSetSchema } from "@/lib/ai/schema";
import {
  DEFAULT_MODELS,
  type Platform,
  type Profile,
  type Provider,
} from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

type Body = {
  transcript: string;
  profile: Profile;
  platforms: Platform[];
  provider: Provider;
  model?: string;
};

export async function POST(req: Request) {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Missing API key" }, { status: 400 });
  }
  const apiKey = auth.slice("Bearer ".length).trim();
  if (!apiKey) {
    return NextResponse.json({ error: "Missing API key" }, { status: 400 });
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { transcript, profile, platforms, provider } = body;
  if (!transcript?.trim()) {
    return NextResponse.json({ error: "Empty transcript" }, { status: 400 });
  }
  if (!platforms?.length) {
    return NextResponse.json({ error: "No platforms selected" }, { status: 400 });
  }

  const modelId = body.model?.trim() || DEFAULT_MODELS[provider];
  const system = buildSystemPrompt(profile, platforms);
  const userPrompt = `Transcript (Arabic):\n"""\n${transcript.trim()}\n"""\n\nProduce posts for: ${platforms.join(", ")}. Remember: Instagram = 5–6 slide sequence. Threads / X / LinkedIn = one post each.`;

  try {
    let model;
    if (provider === "openai") {
      model = createOpenAI({ apiKey })(modelId);
    } else if (provider === "anthropic") {
      model = createAnthropic({ apiKey })(modelId);
    } else if (provider === "google") {
      model = createGoogleGenerativeAI({ apiKey })(modelId);
    } else {
      return NextResponse.json({ error: "Unknown provider" }, { status: 400 });
    }

    const { output } = await generateText({
      model,
      system,
      prompt: userPrompt,
      output: Output.object({ schema: buildPostSetSchema(platforms) }),
      maxOutputTokens: 3000,
      temperature: 0.55,
    });

    const posts: Record<string, string[]> = {};
    for (const p of platforms) {
      const val = (output as Record<string, unknown>)[p];
      if (Array.isArray(val)) {
        const cleaned = val
          .filter((x): x is string => typeof x === "string")
          .map((s) => s.trim())
          .filter(Boolean);
        if (cleaned.length) posts[p] = cleaned;
      }
    }
    return NextResponse.json({ posts });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Generation failed";
    const status = /401|auth|api[_ ]?key/i.test(msg) ? 401 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}
