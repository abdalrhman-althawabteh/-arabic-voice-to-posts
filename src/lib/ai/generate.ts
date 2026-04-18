"use client";

import type { Keys, Platform, Profile } from "@/lib/types";

export async function generatePosts({
  transcript,
  profile,
  platforms,
  keys,
}: {
  transcript: string;
  profile: Profile;
  platforms: Platform[];
  keys: Keys;
}): Promise<Partial<Record<Platform, string[]>>> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${keys.genKey}`,
    },
    body: JSON.stringify({
      transcript,
      profile,
      platforms,
      provider: keys.genProvider,
      model: keys.genModel,
    }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    posts?: Partial<Record<Platform, string[]>>;
    error?: string;
  };
  if (!res.ok || !data.posts) {
    throw new Error(data.error || `Generation failed (${res.status})`);
  }
  return data.posts;
}
