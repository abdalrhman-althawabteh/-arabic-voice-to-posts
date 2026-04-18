"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StepShell } from "@/components/onboarding/StepShell";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { Card, CardBody } from "@/components/ui/Card";
import { useAppStore, useProfile } from "@/lib/store/useAppStore";
import { useHydrated } from "@/lib/store/useHydrated";

export default function ProfileStep() {
  const router = useRouter();
  const hydrated = useHydrated();
  const profile = useProfile();
  const setProfile = useAppStore((s) => s.setProfile);

  const [name, setName] = useState(profile.name);
  const [niche, setNiche] = useState(profile.niche);
  const [bio, setBio] = useState(profile.bio);

  if (!hydrated) return <LoadingShell />;

  const canContinue = name.trim().length > 0 && niche.trim().length > 0;

  const onContinue = () => {
    setProfile({ name: name.trim(), niche: niche.trim(), bio: bio.trim() });
    router.push("/onboarding/style");
  };

  return (
    <StepShell
      stepIndex={0}
      title="Tell me about yourself"
      subtitle="A few details so the AI can frame your posts around what you actually do. You can change any of this later."
      canContinue={canContinue}
      onContinue={onContinue}
    >
      <Card>
        <CardBody className="space-y-5">
          <div>
            <Label htmlFor="name">Your name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ahmad"
              autoFocus
            />
          </div>
          <div>
            <Label htmlFor="niche" hint="one line, no pressure">
              What do you create content about?
            </Label>
            <Input
              id="niche"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g. personal finance for young Arabs"
            />
          </div>
          <div>
            <Label
              htmlFor="bio"
              hint={`${bio.length}/400`}
            >
              Short bio (optional)
            </Label>
            <Textarea
              id="bio"
              value={bio}
              maxLength={400}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Who you are, who you talk to, what you're usually exploring."
            />
          </div>
        </CardBody>
      </Card>
    </StepShell>
  );
}

function LoadingShell() {
  return (
    <div className="min-h-screen grid place-items-center text-muted text-sm">
      Loading…
    </div>
  );
}
