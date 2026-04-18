"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check } from "lucide-react";
import { StepShell } from "@/components/onboarding/StepShell";
import { Card, CardBody } from "@/components/ui/Card";
import { useAppStore, useProfile } from "@/lib/store/useAppStore";
import { useHydrated } from "@/lib/store/useHydrated";
import {
  ALL_PLATFORMS,
  PLATFORM_LABELS,
  PLATFORM_LIMITS,
  type Platform,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const DESCRIPTIONS: Record<Platform, string> = {
  instagram_story: "Short hook, visual-first. ≤60 characters.",
  threads: "Conversational, slightly longer. ≤500 characters.",
  x: "Sharp one-liners. ≤280 characters.",
  linkedin: "Three paragraphs: hook, body, CTA.",
};

export default function PlatformsStep() {
  const router = useRouter();
  const hydrated = useHydrated();
  const profile = useProfile();
  const setProfile = useAppStore((s) => s.setProfile);

  const [selected, setSelected] = useState<Platform[]>(
    profile.platforms.length ? profile.platforms : ALL_PLATFORMS,
  );

  if (!hydrated) return null;

  const toggle = (p: Platform) => {
    setSelected((s) =>
      s.includes(p) ? s.filter((x) => x !== p) : [...s, p],
    );
  };

  const onContinue = () => {
    setProfile({ platforms: selected });
    router.push("/onboarding/keys");
  };

  return (
    <StepShell
      stepIndex={2}
      title="Where will you publish?"
      subtitle="Pick the platforms you actually post to. The AI will only generate posts for these."
      canContinue={selected.length > 0}
      onContinue={onContinue}
    >
      <div className="grid sm:grid-cols-2 gap-3">
        {ALL_PLATFORMS.map((p) => {
          const active = selected.includes(p);
          return (
            <button
              key={p}
              type="button"
              onClick={() => toggle(p)}
              className={cn(
                "text-left transition-all",
                active ? "scale-[1.01]" : "",
              )}
            >
              <Card
                className={cn(
                  "transition-colors",
                  active
                    ? "!border-accent ring-2 ring-accent/20"
                    : "hover:!border-accent/40",
                )}
              >
                <CardBody className="flex items-start gap-4">
                  <div
                    className={cn(
                      "size-6 shrink-0 mt-0.5 rounded-md grid place-items-center border transition-colors",
                      active
                        ? "bg-accent border-accent text-white"
                        : "border-border bg-card text-transparent",
                    )}
                  >
                    <Check className="size-4" />
                  </div>
                  <div>
                    <div className="font-semibold">{PLATFORM_LABELS[p]}</div>
                    <div className="text-sm text-muted mt-1 leading-relaxed">
                      {DESCRIPTIONS[p]}
                    </div>
                    <div className="text-xs text-muted-soft mt-2">
                      max {PLATFORM_LIMITS[p]} chars
                    </div>
                  </div>
                </CardBody>
              </Card>
            </button>
          );
        })}
      </div>
    </StepShell>
  );
}
