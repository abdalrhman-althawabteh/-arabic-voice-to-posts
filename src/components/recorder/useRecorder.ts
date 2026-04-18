"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type RecorderState = "idle" | "requesting" | "recording" | "stopped" | "denied" | "error";

export type RecorderResult = {
  blob: Blob;
  mimeType: string;
  durationMs: number;
};

const MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
];

function pickMime(): string | null {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return null;
  }
  for (const m of MIME_CANDIDATES) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return null;
}

export function useRecorder() {
  const [state, setState] = useState<RecorderState>("idle");
  const [durationMs, setDurationMs] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState(0); // 0..1 live amplitude
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const startTimeRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);
  const resolveRef = useRef<((r: RecorderResult) => void) | null>(null);
  const rejectRef = useRef<((e: Error) => void) | null>(null);

  const cleanup = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (tickRef.current) window.clearInterval(tickRef.current);
    rafRef.current = null;
    tickRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
    setAnalyser(null);
    setLevel(0);
  }, []);

  useEffect(() => () => cleanup(), [cleanup]);

  const start = useCallback(async () => {
    setError(null);
    const mime = pickMime();
    if (!mime) {
      setError("Your browser can't record audio.");
      setState("error");
      return;
    }
    setState("requesting");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch (e) {
      const name = e instanceof Error ? e.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") {
        setState("denied");
        setError("Microphone permission was denied.");
      } else {
        setState("error");
        setError(e instanceof Error ? e.message : "Couldn't access microphone.");
      }
      return;
    }

    streamRef.current = stream;
    chunksRef.current = [];

    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser();
    an.fftSize = 256;
    source.connect(an);
    setAnalyser(an);

    const buf = new Uint8Array(an.frequencyBinCount);
    const loop = () => {
      an.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / buf.length);
      setLevel(Math.min(1, rms * 2.4));
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    const rec = new MediaRecorder(stream, { mimeType: mime });
    mediaRecorderRef.current = rec;

    rec.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
    };
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mime });
      const endedAt = Date.now();
      const duration = endedAt - startTimeRef.current;
      setDurationMs(duration);
      setState("stopped");
      cleanup();
      resolveRef.current?.({ blob, mimeType: mime, durationMs: duration });
      resolveRef.current = null;
    };
    rec.onerror = (ev) => {
      setState("error");
      setError("Recording failed.");
      cleanup();
      rejectRef.current?.(new Error("MediaRecorder error"));
      rejectRef.current = null;
      void ev;
    };

    startTimeRef.current = Date.now();
    setDurationMs(0);
    rec.start(250);
    setState("recording");

    tickRef.current = window.setInterval(() => {
      setDurationMs(Date.now() - startTimeRef.current);
    }, 100);
  }, [cleanup]);

  const stop = useCallback((): Promise<RecorderResult> => {
    return new Promise((resolve, reject) => {
      const rec = mediaRecorderRef.current;
      if (!rec || rec.state === "inactive") {
        reject(new Error("Not recording"));
        return;
      }
      resolveRef.current = resolve;
      rejectRef.current = reject;
      rec.stop();
    });
  }, []);

  const reset = useCallback(() => {
    cleanup();
    chunksRef.current = [];
    setDurationMs(0);
    setError(null);
    setState("idle");
  }, [cleanup]);

  return { state, start, stop, reset, durationMs, level, analyser, error };
}
