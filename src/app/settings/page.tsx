"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Trash2,
  User,
  Wand2,
  X,
} from "lucide-react";
import { TopBar } from "@/components/common/TopBar";
import { Card, CardBody } from "@/components/ui/Card";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { SamplesInput } from "@/components/onboarding/SamplesInput";
import {
  useAppStore,
  useKeys,
  useNotes,
  useProfile,
} from "@/lib/store/useAppStore";
import { useHydrated } from "@/lib/store/useHydrated";
import {
  ALL_PLATFORMS,
  DEFAULT_MODELS,
  PLATFORM_LABELS,
  PROVIDER_LABELS,
  type Platform,
  type Provider,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const profile = useProfile();
  const keys = useKeys();
  const notes = useNotes();
  const setProfile = useAppStore((s) => s.setProfile);
  const setKeys = useAppStore((s) => s.setKeys);
  const deleteAllNotes = useAppStore((s) => s.deleteAllNotes);
  const resetApp = useAppStore((s) => s.resetApp);

  const [showKeys, setShowKeys] = useState(false);
  const [testing, setTesting] = useState<null | "openai" | "gen">(null);

  // Local draft state syncs once hydrated
  const [name, setName] = useState("");
  const [niche, setNiche] = useState("");
  const [bio, setBio] = useState("");
  const [toneWords, setToneWords] = useState<string[]>([]);
  const [toneDraft, setToneDraft] = useState("");
  const [samples, setSamples] = useState<string[]>([""]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);

  const [openaiKey, setOpenaiKey] = useState("");
  const [genProvider, setGenProvider] = useState<Provider>("openai");
  const [genKey, setGenKey] = useState("");
  const [genModel, setGenModel] = useState("");

  useEffect(() => {
    if (!hydrated) return;
    setName(profile.name);
    setNiche(profile.niche);
    setBio(profile.bio);
    setToneWords(profile.toneWords);
    setSamples(profile.samples.length ? profile.samples : [""]);
    setPlatforms(profile.platforms);
    setOpenaiKey(keys.openaiKey);
    setGenProvider(keys.genProvider);
    setGenKey(keys.genKey);
    setGenModel(keys.genModel || DEFAULT_MODELS[keys.genProvider]);
  }, [hydrated, profile, keys]);

  if (!hydrated) return null;

  const saveProfile = () => {
    setProfile({
      name: name.trim(),
      niche: niche.trim(),
      bio: bio.trim(),
      toneWords,
      samples: samples.map((s) => s.trim()).filter(Boolean),
      platforms,
    });
    toast.success("Profile saved");
  };

  const saveKeys = () => {
    setKeys({
      openaiKey: openaiKey.trim(),
      genProvider,
      genKey: genKey.trim(),
      genModel: genModel.trim() || DEFAULT_MODELS[genProvider],
    });
    toast.success("Keys saved");
  };

  const testKey = async (which: "openai" | "gen") => {
    setTesting(which);
    try {
      const key = which === "openai" ? openaiKey.trim() : genKey.trim();
      const provider: Provider = which === "openai" ? "openai" : genProvider;
      const model =
        which === "openai" ? "gpt-4o-mini" : genModel || DEFAULT_MODELS[provider];
      const res = await fetch("/api/test-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({ provider, model }),
      });
      const data = await res.json();
      if (data.ok) toast.success("Key works");
      else toast.error(data.error || "Key failed");
    } catch {
      toast.error("Couldn't test key");
    }
    setTesting(null);
  };

  const togglePlatform = (p: Platform) => {
    setPlatforms((curr) =>
      curr.includes(p) ? curr.filter((x) => x !== p) : [...curr, p],
    );
  };

  const addTone = (raw: string) => {
    const w = raw.trim().toLowerCase();
    if (!w || toneWords.includes(w) || toneWords.length >= 6) return;
    setToneWords([...toneWords, w]);
  };

  const resetAll = () => {
    if (!confirm("This will clear your profile, keys, and every note. Continue?"))
      return;
    resetApp();
    toast.success("Reset complete");
    router.replace("/");
  };

  return (
    <div className="min-h-screen">
      <TopBar />

      <main className="mx-auto max-w-3xl px-6 sm:px-8 py-10 space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="mt-2 text-sm text-muted">
            Tune how the AI writes for you and manage your API keys.
          </p>
        </div>

        {/* PROFILE */}
        <section>
          <SectionHeader icon={User} title="Your profile" />
          <Card>
            <CardBody className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <Label>Niche</Label>
                  <Input
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label hint={`${bio.length}/400`}>Bio</Label>
                <Textarea
                  value={bio}
                  maxLength={400}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <div>
                <Label hint={`${toneWords.length}/6`}>Tone words</Label>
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
                  placeholder="Add a tone word and press Enter"
                />
              </div>

              <div>
                <Label>Writing samples</Label>
                <SamplesInput
                  samples={samples}
                  onChange={setSamples}
                  min={1}
                  max={4}
                />
              </div>

              <div>
                <Label>Platforms</Label>
                <div className="flex flex-wrap gap-2">
                  {ALL_PLATFORMS.map((p) => {
                    const on = platforms.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePlatform(p)}
                        className={cn(
                          "px-3 py-1.5 rounded-pill border text-sm transition-colors",
                          on
                            ? "bg-accent-soft border-accent/30 text-accent"
                            : "bg-card border-border text-muted hover:text-ink",
                        )}
                      >
                        {on ? <Check className="inline size-3 mr-1" /> : null}
                        {PLATFORM_LABELS[p]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <Button onClick={saveProfile}>Save profile</Button>
              </div>
            </CardBody>
          </Card>
        </section>

        {/* KEYS */}
        <section>
          <SectionHeader icon={KeyRound} title="API keys" />
          <Card>
            <CardBody className="space-y-5">
              <div>
                <Label hint="for Whisper transcription">
                  OpenAI API key
                </Label>
                <div className="flex gap-2">
                  <Input
                    type={showKeys ? "text" : "password"}
                    autoComplete="off"
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    placeholder="sk-..."
                  />
                  <Button
                    variant="secondary"
                    onClick={() => setShowKeys((s) => !s)}
                  >
                    {showKeys ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </Button>
                  <Button
                    variant="secondary"
                    loading={testing === "openai"}
                    onClick={() => testKey("openai")}
                    disabled={!openaiKey.trim()}
                  >
                    Test
                  </Button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Generation provider</Label>
                  <Select
                    value={genProvider}
                    onChange={(e) => {
                      const p = e.target.value as Provider;
                      setGenProvider(p);
                      setGenModel(DEFAULT_MODELS[p]);
                    }}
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
                    onChange={(e) => setGenModel(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label>{PROVIDER_LABELS[genProvider]} API key</Label>
                <div className="flex gap-2">
                  <Input
                    type={showKeys ? "text" : "password"}
                    autoComplete="off"
                    value={genKey}
                    onChange={(e) => setGenKey(e.target.value)}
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
                    loading={testing === "gen"}
                    onClick={() => testKey("gen")}
                    disabled={!genKey.trim()}
                  >
                    Test
                  </Button>
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <Button onClick={saveKeys}>Save keys</Button>
              </div>
            </CardBody>
          </Card>
        </section>

        {/* DANGER */}
        <section>
          <SectionHeader icon={Wand2} title="Data" />
          <Card className="!border-danger/30">
            <CardBody className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="font-medium">Delete all notes</div>
                  <div className="text-sm text-muted">
                    Keeps your profile and keys. You have {notes.length}{" "}
                    {notes.length === 1 ? "note" : "notes"}.
                  </div>
                </div>
                <Button
                  variant="danger"
                  onClick={() => {
                    if (confirm(`Delete all ${notes.length} notes?`)) {
                      deleteAllNotes();
                      toast.success("Notes cleared");
                    }
                  }}
                  disabled={notes.length === 0}
                >
                  <Trash2 className="size-4" />
                  Delete notes
                </Button>
              </div>
              <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
                <div>
                  <div className="font-medium">Reset everything</div>
                  <div className="text-sm text-muted">
                    Clears profile, keys, and notes. You'll redo onboarding.
                  </div>
                </div>
                <Button variant="danger" onClick={resetAll}>
                  <Trash2 className="size-4" />
                  Reset app
                </Button>
              </div>
            </CardBody>
          </Card>
        </section>
      </main>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-3 px-1">
      <Icon className="size-4 text-accent" />
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
    </div>
  );
}
