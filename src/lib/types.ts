export type Platform = "instagram_story" | "threads" | "x" | "linkedin";

export type Provider = "openai" | "anthropic" | "google";

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram_story: "Instagram Stories",
  threads: "Threads",
  x: "X",
  linkedin: "LinkedIn",
};

export const PLATFORM_SHORT: Record<Platform, string> = {
  instagram_story: "IG",
  threads: "Threads",
  x: "X",
  linkedin: "LinkedIn",
};

/** Soft character target per slide/post. IG slides can be longer than
 * Twitter's hard cap. Used only for UI hints; the prompt enforces structure. */
export const PLATFORM_LIMITS: Record<Platform, number> = {
  instagram_story: 220,
  threads: 500,
  x: 280,
  linkedin: 1300,
};

export const ALL_PLATFORMS: Platform[] = [
  "instagram_story",
  "threads",
  "x",
  "linkedin",
];

export const PROVIDER_LABELS: Record<Provider, string> = {
  openai: "OpenAI (ChatGPT)",
  anthropic: "Anthropic (Claude)",
  google: "Google (Gemini)",
};

export const DEFAULT_MODELS: Record<Provider, string> = {
  openai: "gpt-4o",
  anthropic: "claude-sonnet-4-5-20250929",
  google: "gemini-2.5-pro",
};

export type Profile = {
  name: string;
  niche: string;
  bio: string;
  toneWords: string[];
  samples: string[];
  platforms: Platform[];
  onboarded: boolean;
};

export type Keys = {
  openaiKey: string;
  genProvider: Provider;
  genKey: string;
  genModel: string;
};

export type NoteStatus =
  | "transcribing"
  | "generating"
  | "ready"
  | "error";

export type Note = {
  id: string;
  createdAt: number;
  transcript: string;
  posts: Partial<Record<Platform, string[]>>;
  platforms: Platform[];
  status: NoteStatus;
  error?: string;
};

export const EMPTY_PROFILE: Profile = {
  name: "",
  niche: "",
  bio: "",
  toneWords: [],
  samples: [],
  platforms: ["instagram_story", "threads", "x", "linkedin"],
  onboarded: false,
};

export const EMPTY_KEYS: Keys = {
  openaiKey: "",
  genProvider: "openai",
  genKey: "",
  genModel: DEFAULT_MODELS.openai,
};
