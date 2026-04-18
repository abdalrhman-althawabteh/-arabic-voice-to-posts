import Link from "next/link";
import { ArrowRight, Mic, Sparkles, Copy } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";

const FEATURES = [
  {
    icon: Mic,
    title: "Speak your thought",
    body: "Capture an idea in Arabic while you're out. Tap record, talk, tap again.",
  },
  {
    icon: Sparkles,
    title: "Match your voice",
    body: "Set your tone once. Every post comes back in the cadence you already write in.",
  },
  {
    icon: Copy,
    title: "Paste-ready posts",
    body: "Instagram Stories, Threads, X, and LinkedIn — each one cut to length, ready to publish.",
  },
];

export default function Landing() {
  return (
    <div className="relative min-h-screen">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-dots opacity-60"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[520px] w-[720px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, rgba(99,102,241,0.22), rgba(99,102,241,0) 70%)",
        }}
      />

      <header className="relative z-10 flex items-center justify-between px-6 sm:px-10 py-5">
        <div className="flex items-center gap-2">
          <LogoMark />
          <span className="text-lg font-semibold tracking-tight">Sawt</span>
        </div>
        <Link
          href="/onboarding/profile"
          className="text-sm font-medium text-muted hover:text-ink transition-colors"
        >
          Get started →
        </Link>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-6 sm:px-10 pt-10 sm:pt-20 pb-24">
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-accent bg-accent-soft border border-accent/20 px-3 py-1 rounded-pill">
            <span className="size-1.5 rounded-full bg-accent" />
            Arabic voice → platform posts
          </span>

          <h1 className="mt-6 text-4xl sm:text-6xl font-semibold tracking-tight text-balance leading-[1.05]">
            Talk it out.
            <br />
            <span className="text-muted">Post it everywhere.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[17px] text-muted leading-relaxed">
            Record a voice note in Arabic. Sawt turns it into ready-to-paste
            Instagram Stories, Threads, X, and LinkedIn posts — in the voice
            you already write in.
          </p>

          <div className="mt-10 flex items-center gap-3">
            <Link href="/onboarding/profile">
              <Button size="lg" className="px-7">
                Start setup
                <ArrowRight className="size-4" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="secondary">
                Skip to dashboard
              </Button>
            </Link>
          </div>

          <p className="mt-4 text-xs text-muted-soft">
            Local-only. Your notes and API keys never leave your browser.
          </p>
        </div>

        <div className="mt-20 grid sm:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <Card key={title} dots>
              <CardBody className="pt-7">
                <div className="size-10 rounded-xl bg-accent-soft text-accent grid place-items-center mb-4">
                  <Icon className="size-5" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{body}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}

function LogoMark() {
  return (
    <div className="size-8 rounded-xl bg-ink text-white grid place-items-center shadow-float">
      <svg
        viewBox="0 0 20 20"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M4 8v4" />
        <path d="M8 5v10" />
        <path d="M12 3v14" />
        <path d="M16 7v6" />
      </svg>
    </div>
  );
}
