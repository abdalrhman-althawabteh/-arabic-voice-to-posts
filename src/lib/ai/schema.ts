import { z } from "zod";
import type { Platform } from "@/lib/types";

/**
 * Fixed per-platform output structure:
 * - Instagram Stories: always a 5–6 slide sequence.
 * - Threads / X / LinkedIn: always a single well-structured post.
 *
 * All platform keys are required (no .optional()) so OpenAI's strict JSON
 * mode never rejects the schema.
 */
export function buildPostSetSchema(platforms: Platform[]) {
  const shape: Record<string, z.ZodArray<z.ZodString>> = {};
  for (const p of platforms) {
    const { min, max } = arrayBounds(p);
    shape[p] = z.array(z.string().min(1)).min(min).max(max);
  }
  return z.object(shape);
}

export function arrayBounds(platform: Platform): { min: number; max: number } {
  switch (platform) {
    case "instagram_story":
      return { min: 5, max: 6 };
    case "threads":
    case "x":
    case "linkedin":
      return { min: 1, max: 1 };
  }
}
