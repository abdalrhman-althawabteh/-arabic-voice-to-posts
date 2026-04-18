"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { X } from "lucide-react";
import { StepShell } from "@/components/onboarding/StepShell";
import { SamplesInput } from "@/components/onboarding/SamplesInput";
import { Input, Label } from "@/components/ui/Input";
import { Card, CardBody } from "@/components/ui/Card";
import { useAppStore, useProfile } from "@/lib/store/useAppStore";
import { useHydrated } from "@/lib/store/useHydrated";

const TONE_SUGGESTIONS = [
  "conversational",
  "sharp",
  "warm",
  "direct",
  "playful",
  "thoughtful",
  "punchy",
  "personal",
];

export default function StyleStep() {
  const router = useRouter();
  const hydrated = useHydrated();
  const profile = useProfile();
  const setProfile = useAppStore((s) => s.setProfile);

  const [toneWords, setToneWords] = useState<string[]>(profile.toneWords);
  const [toneDraft, setToneDraft] = useState("");
  const [samples, setSamples] = useState<string[]>(
    profile.samples.length ? profile.samples : [""],
  );

  if (!hydrated) return null;

  const addTone = (raw: string) => {
    const word = raw.trim().toLowerCase();
    if (!word) return;
    if (toneWords.includes(word)) return;
    if (toneWords.length >= 6) return;
    setToneWords([...toneWords, word]);
  };

  const cleanSamples = samples.map((s) => s.trim()).filter(Boolean);
  const canContinue = toneWords.length >= 1 && cleanSamples.length >= 1;

  const onContinue = () => {
    setProfile({ toneWords, samples: cleanSamples });
    router.push("/onboarding/platforms");
  };

  return (
    <StepShell
      stepIndex={1}
      title="How do you sound when you write?"
      subtitle="Pick a few words that describe your voice, and paste 1–3 posts you've actually written. This is how the AI learns your tone."
      canContinue={canContinue}
      onContinue={onContinue}
    >
      <Card>
        <CardBody className="space-y-7">
          <div>
            <Label hint={`${toneWords.length}/6`}>Your tone</Label>
            <div className="flex flex-wrap gap-2 mb-3">
              {toneWords.map((w) => (
                <span
                  key={w}
                  className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-pill bg-accent-soft text-accent border border-accent/20 text-sm"
                >
                  {w}
                  <button
                    type="button"
                    onClick={() =>
                      setToneWords(toneWords.filter((x) => x !== w))
                    }
                    className="size-5 grid place-items-center rounded-full hover:bg-accent/10"
                    aria-label={`Remove ${w}`}
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
            <Input
              value={toneDraft}
              onChange={(e) => setToneDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTone(toneDraft);
                  setToneDraft("");
                }
              }}
              placeholder="Type a word and press Enter"
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {TONE_SUGGESTIONS.filter((t) => !toneWords.includes(t)).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => addTone(t)}
                    className="text-xs text-muted hover:text-accent border border-border hover:border-accent/40 rounded-pill px-2.5 py-1 transition-colors"
                  >
                    + {t}
                  </button>
                ),
              )}
            </div>
          </div>

          <div>
            <Label hint="paste in Arabic">
              Sample posts (1–4)
            </Label>
            <SamplesInput samples={samples} onChange={setSamples} min={1} max={4} />
          </div>
        </CardBody>
      </Card>
    </StepShell>
  );
}
