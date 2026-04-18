import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Missing API key" }, { status: 400 });
  }
  const apiKey = auth.slice("Bearer ".length).trim();
  if (!apiKey) {
    return NextResponse.json({ error: "Missing API key" }, { status: 400 });
  }

  const incoming = await req.formData();
  const file = incoming.get("file");
  const language = (incoming.get("language") as string | null) ?? "ar";
  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: "Missing audio file" }, { status: 400 });
  }
  if (file.size > 25 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Recording is too long (max 25MB)." },
      { status: 413 },
    );
  }

  const form = new FormData();
  const filename =
    (file as File).name ||
    `audio.${mimeToExt((file as File).type || "audio/webm")}`;
  form.append("file", file, filename);
  form.append("model", "whisper-1");
  form.append("language", language);
  form.append("response_format", "json");

  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  if (!res.ok) {
    let msg = `Transcription failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: { message?: string } };
      if (data.error?.message) msg = data.error.message;
    } catch {
      /* ignore */
    }
    return NextResponse.json({ error: msg }, { status: res.status });
  }

  const data = (await res.json()) as { text?: string };
  const text = (data.text ?? "").trim();
  if (!text) {
    return NextResponse.json(
      { error: "Couldn't hear anything — try again." },
      { status: 422 },
    );
  }
  return NextResponse.json({ transcript: text });
}

function mimeToExt(m: string): string {
  if (m.includes("webm")) return "webm";
  if (m.includes("mp4") || m.includes("m4a")) return "m4a";
  if (m.includes("mpeg") || m.includes("mp3")) return "mp3";
  if (m.includes("wav")) return "wav";
  return "webm";
}
