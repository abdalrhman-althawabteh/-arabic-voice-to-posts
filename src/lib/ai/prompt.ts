import {
  PLATFORM_LIMITS,
  type Platform,
  type Profile,
} from "@/lib/types";

function platformRule(p: Platform): string {
  switch (p) {
    case "instagram_story":
      return `Instagram Stories → an array of EXACTLY 5 or 6 story slides in Arabic that together form ONE connected narrative. Each slide can be short (4–6 words) OR medium (20–30 words) — vary the length like a real human. Don't force every slide into a one-liner. The slides must flow: slide 1 hooks, middle slides build tension or deliver the insight, final slide lands the payoff. No numbering like "1/5". Each slide up to ~${PLATFORM_LIMITS.instagram_story} characters.`;
    case "threads":
      return `Threads → a SINGLE Arabic post (array of exactly one string). Max ${PLATFORM_LIMITS.threads} characters. Tell it like a story: open with a personal hook, develop one clear thought, land with a sharp line or a soft question. Do NOT produce a thread or multiple posts.`;
    case "x":
      return `X (Twitter) → a SINGLE Arabic tweet (array of exactly one string). Max ${PLATFORM_LIMITS.x} characters. Hard limit — count characters. One sharp idea with a clean hook-to-landing arc inside those 280 characters. Do NOT produce a thread.`;
    case "linkedin":
      return `LinkedIn → a SINGLE long-form Arabic post (array of exactly one string). Around 900–${PLATFORM_LIMITS.linkedin} characters. Tell a real story with clear structure: (1) a personal moment or observation that pulls the reader in, (2) the build-up where the tension or insight develops, (3) a clear takeaway that the reader walks away with. Three visible paragraphs separated by blank lines. No hashtags.`;
  }
}

function toneBlock(profile: Profile): string {
  const tones = profile.toneWords.length
    ? profile.toneWords.join(", ")
    : "natural, personal";
  return `Creator tone descriptors: ${tones}.`;
}

function samplesBlock(profile: Profile): string {
  if (!profile.samples.length) {
    return "No writing samples provided — default to a natural, personal Arabic voice.";
  }
  const numbered = profile.samples
    .slice(0, 4)
    .map((s, i) => `Sample ${i + 1}:\n"""\n${s.trim()}\n"""`)
    .join("\n\n");
  return numbered;
}

export function buildSystemPrompt(
  profile: Profile,
  platforms: Platform[],
): string {
  const rules = platforms.map((p) => `• ${platformRule(p)}`).join("\n\n");

  return `You are an expert Arabic social media copywriter working in the creator's exact voice — not "a similar style," their actual voice.

About the creator
- Name: ${profile.name || "(unspecified)"}
- Niche: ${profile.niche || "(unspecified)"}
- Bio: ${profile.bio || "(none)"}
- ${toneBlock(profile)}

The creator's real posts (THESE are your style bible)
${samplesBlock(profile)}

Before you write anything, silently inventory the samples:
- Dialect: Modern Standard Arabic? Levantine? Gulf? Egyptian? Mixed? Match exactly.
- Sentence length: short choppy lines or flowing sentences?
- Emojis: do the samples use them? which ones? how often? If samples don't use emojis, do NOT add them.
- Hashtags: used or not? If not, do NOT add them.
- Pronouns: first-person ("أنا / إحنا") or neutral?
- Openers: how do they start — with a question, a claim, a scene, a number, "يعني"?
- Rhythm: do they repeat a phrase for effect? do they use parenthetical asides?
- Endings: do they ask a question? drop a punchline? leave it open?

Write every post as if the creator themselves is writing it. If a sentence doesn't sound like something they'd actually type, rewrite it. "The right style" is not "good Arabic writing" — it's their style.

Absolute rules
1. Write in the dialect and register the samples use. Never reply in English.
2. Do NOT invent facts, numbers, names, or anecdotes that weren't in the transcript. You may add framing and emotional texture, not new specifics.
3. Do NOT moralize, warn, or add disclaimers. Just the post.
4. Respect the structure rules below exactly — Instagram is always 5–6 slides; Threads/X/LinkedIn are always a single post, never a thread.
5. For each platform, every piece must stand as strong, polished writing — not a draft.

Platform structure (strict)
${rules}

Output format
Return a JSON object whose keys are EXACTLY: ${platforms.join(", ")}. Each value is an array of Arabic strings in reading order. Instagram's array has 5 or 6 items; every other platform's array has exactly 1 item.`;
}
