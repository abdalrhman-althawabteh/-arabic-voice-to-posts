# Sawt — Arabic voice notes → platform-ready posts

Record an idea in Arabic. Get polished, on-voice posts back for:

- **Instagram Stories** — a 5–6 slide story sequence
- **Threads** — a single narrative post
- **X (Twitter)** — a single sharp post
- **LinkedIn** — a long-form story-style post

All local, no backend. You bring your own API keys (OpenAI Whisper for transcription, and any of OpenAI / Anthropic / Google for writing).

## Stack

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS v4, custom UI primitives, Framer Motion
- Zustand (+ localStorage persistence) for state
- Vercel AI SDK v6 (`generateText` + `Output.object`) with OpenAI / Anthropic / Google providers
- Native `MediaRecorder` + `AudioContext` for recording and live waveform

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), walk through onboarding, plug in your API keys, and start recording.

> **Microphone permission:** modern browsers require an HTTPS origin (or `localhost`) to grant mic access. `http://localhost:3000` works. `http://192.168.x.x:3000` on another device will not.

## Deploy on Vercel

This repo is a standard Next.js app — Vercel auto-detects it.

1. Push the repo to GitHub.
2. On [vercel.com](https://vercel.com/new), import the repo.
3. Leave framework / build settings as defaults.
4. Deploy.

No environment variables are required — all API keys are supplied by the user in the app's Settings and stored in `localStorage` only.

### Body size limit

Audio blobs are uploaded to `/api/transcribe` as multipart form data. Vercel's serverless body limit is **4.5 MB** on Hobby plans. With Opus in WebM (the default codec this app uses), that comfortably covers ~15 minutes of voice. Longer recordings will be rejected by Vercel — upgrade to Pro (larger limits) or trim the recording.

## Project layout

```
src/
  app/
    page.tsx                      # Landing
    onboarding/                   # 4-step setup (profile → voice → platforms → keys)
    dashboard/                    # Record + notes list
    notes/[id]/                   # Transcript + per-platform output
    settings/                     # Profile, keys, data management
    api/
      transcribe/route.ts         # OpenAI Whisper proxy
      generate/route.ts           # LLM proxy (OpenAI / Anthropic / Google)
      test-key/route.ts           # Key health check
  components/
    ui/                           # Button, Card, Input, Select
    recorder/                     # Mic hook + waveform + record button
    notes/                        # Note card, post card, platform tabs
    onboarding/                   # Step shell, samples input
    common/                       # TopBar
  lib/
    store/useAppStore.ts          # Zustand store (profile, keys, notes)
    ai/
      prompt.ts                   # System prompt builder
      schema.ts                   # Per-platform output schema
      transcribe.ts               # Client wrapper
      generate.ts                 # Client wrapper
    types.ts                      # Domain types & constants
    utils.ts
```

## Data model

- **Profile** — name, niche, bio, tone words, writing samples, enabled platforms.
- **Keys** — OpenAI key (for Whisper) + generation provider / key / model.
- **Notes** — transcript + per-platform output. Each platform's output is an array of Arabic strings. Instagram Stories always produce a 5–6 item array; every other platform produces a 1-item array.

All three persist in `localStorage` under `sawt-app-v1` (versioned + migrated).

## Privacy

Everything lives in your browser:

- API keys sit in `localStorage`.
- Recordings are transcribed and the audio blob is discarded.
- Transcripts and generated posts are stored in `localStorage`.
- The server-side API routes are stateless proxies — they forward the key you supplied in the request header to the provider and return the response. Nothing is logged or retained.
