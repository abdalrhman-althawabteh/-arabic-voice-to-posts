"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { StepShell } from "@/components/onboarding/StepShell";
import { Input, Label } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { useAppStore, useKeys } from "@/lib/store/useAppStore";
import { useHydrated } from "@/lib/store/useHydrated";
import {
  DEFAULT_MODELS,
  PROVIDER_LABELS,
  type Provider,
} from "@/lib/types";

export default function KeysStep() {
  const router = useRouter();
  const hydrated = useHydrated();
  const keys = useKeys();
  const setKeys = useAppStore((s) => s.setKeys);
  const setProfile = useAppStore((s) => s.setProfile);

  const [openaiKey, setOpenaiKey] = useState(keys.openaiKey);
  const [genProvider, setGenProvider] = useState<Provider>(keys.genProvider);
  const [sameKey, setSameKey] = useState(
    keys.genKey === keys.openaiKey && keys.genProvider === "openai",
  );
  const [genKey, setGenKey] = useState(keys.genKey);
  const [genModel, setGenModel] = useState(
    keys.genModel || DEFAULT_MODELS[keys.genProvider],
  );
  const [showKeys, setShowKeys] = useState(false);
  const [testingWhisper, setTestingWhisper] = useState(false);
  const [testingGen, setTestingGen] = useState(false);
  const [whisperOk, setWhisperOk] = useState(false);
  const [genOk, setGenOk] = useState(false);

  if (!hydrated) return null;

  const effectiveGenKey = sameKey && genProvider === "openai" ? openaiKey : genKey;

  const canContinue = openaiKey.trim().length > 0 && effectiveGenKey.trim().length > 0;

  const testWhisper = async () => {
    if (!openaiKey.trim()) return;
    setTestingWhisper(true);
    setWhisperOk(false);
    try {
      const res = await fetch("/api/test-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey.trim()}`,
        },
        body: JSON.stringify({ provider: "openai", model: "gpt-4o-mini" }),
      });
      const data = await res.json();
      if (data.ok) {
        setWhisperOk(true);
        toast.success("OpenAI key works");
      } else {
        toast.error(data.error || "OpenAI key failed");
      }
    } catch {
      toast.error("Couldn't reach API");
    }
    setTestingWhisper(false);
  };

  const testGen = async () => {
    const k = effectiveGenKey.trim();
    if (!k) return;
    setTestingGen(true);
    setGenOk(false);
    try {
      const res = await fetch("/api/test-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${k}`,
        },
        body: JSON.stringify({ provider: genProvider, model: genModel }),
      });
      const data = await res.json();
      if (data.ok) {
        setGenOk(true);
        toast.success(`${PROVIDER_LABELS[genProvider]} key works`);
      } else {
        toast.error(data.error || "Generation key failed");
      }
    } catch {
      toast.error("Couldn't reach API");
    }
    setTestingGen(false);
  };

  const onContinue = () => {
    setKeys({
      openaiKey: openaiKey.trim(),
      genProvider,
      genKey: effectiveGenKey.trim(),
      genModel: genModel.trim() || DEFAULT_MODELS[genProvider],
    });
    setProfile({ onboarded: true });
    toast.success("You're ready to record.");
    router.push("/dashboard");
  };

  const onProviderChange = (p: Provider) => {
    setGenProvider(p);
    setGenModel(DEFAULT_MODELS[p]);
    setGenOk(false);
    if (p !== "openai") setSameKey(false);
  };

  return (
    <StepShell
      stepIndex={3}
      title="Connect your AI"
      subtitle="One key for transcription (OpenAI Whisper), one for writing posts. You can reuse the same key if you pick ChatGPT."
      canContinue={canContinue}
      onContinue={onContinue}
      continueLabel="Finish setup"
      isFinal
    >
      <div className="space-y-5">
        <Card>
          <CardBody className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <KeyRound className="size-4 text-accent" />
              Transcription — OpenAI Whisper
            </div>
            <div>
              <Label
                htmlFor="openai-key"
                hint={whisperOk ? "verified ✓" : undefined}
              >
                OpenAI API key
              </Label>
              <div className="flex gap-2">
                <Input
                  id="openai-key"
                  type={showKeys ? "text" : "password"}
                  autoComplete="off"
                  value={openaiKey}
                  onChange={(e) => {
                    setOpenaiKey(e.target.value);
                    setWhisperOk(false);
                  }}
                  placeholder="sk-..."
                />
                <Button
                  variant="secondary"
                  onClick={() => setShowKeys((s) => !s)}
                  aria-label={showKeys ? "Hide keys" : "Show keys"}
                >
                  {showKeys ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
                <Button
                  variant="secondary"
                  loading={testingWhisper}
                  onClick={testWhisper}
                  disabled={!openaiKey.trim()}
                >
                  {whisperOk ? <Check className="size-4 text-accent" /> : null}
                  Test
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="size-4 text-accent" />
              Writing — pick a model
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Label>Provider</Label>
                <Select
                  value={genProvider}
                  onChange={(e) => onProviderChange(e.target.value as Provider)}
                >
                  {(Object.keys(PROVIDER_LABELS) as Provider[]).map((p) => (
                    <option key={p} value={p}>
                      {PROVIDER_LABELS[p]}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Model</Label>
                <Input
                  value={genModel}
                  onChange={(e) => {
                    setGenModel(e.target.value);
                    setGenOk(false);
                  }}
                />
              </div>
            </div>

            {genProvider === "openai" ? (
              <label className="flex items-center gap-2 text-sm text-muted">
                <input
                  type="checkbox"
                  checked={sameKey}
                  onChange={(e) => setSameKey(e.target.checked)}
                  className="size-4 accent-[var(--color-accent)]"
                />
                Use the same OpenAI key as Whisper
              </label>
            ) : null}

            {!sameKey || genProvider !== "openai" ? (
              <div>
                <Label
                  htmlFor="gen-key"
                  hint={genOk ? "verified ✓" : undefined}
                >
                  {PROVIDER_LABELS[genProvider]} API key
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="gen-key"
                    type={showKeys ? "text" : "password"}
                    autoComplete="off"
                    value={genKey}
                    onChange={(e) => {
                      setGenKey(e.target.value);
                      setGenOk(false);
                    }}
                    placeholder={
                      genProvider === "anthropic"
                        ? "sk-ant-..."
                        : genProvider === "google"
                          ? "AIza..."
                          : "sk-..."
                    }
                  />
                  <Button
                    variant="secondary"
                    loading={testingGen}
                    onClick={testGen}
                    disabled={!effectiveGenKey.trim()}
                  >
                    {genOk ? <Check className="size-4 text-accent" /> : null}
                    Test
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-muted-soft">
                Reusing the OpenAI key above for generation.
                <button
                  type="button"
                  className="ml-2 text-accent hover:underline"
                  onClick={testGen}
                  disabled={testingGen || !openaiKey.trim()}
                >
                  {testingGen ? "Testing…" : "Test it"}
                </button>
                {genOk ? (
                  <span className="ml-2 text-accent">✓</span>
                ) : null}
              </div>
            )}
          </CardBody>
        </Card>

        <p className="text-xs text-muted-soft px-1">
          Your keys are stored only in this browser and are sent to a stateless
          proxy that forwards them to the provider — never saved on any server.
        </p>
      </div>
    </StepShell>
  );
}
