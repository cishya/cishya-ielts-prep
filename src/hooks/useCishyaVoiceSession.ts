import { useCallback, useEffect, useRef, useState } from "react";

export type VoiceSessionState =
  | "idle"
  | "listening"
  | "transcribing"
  | "thinking"
  | "speaking"
  | "paused"
  | "ended"
  | "error";

export interface SpeechSegment {
  text: string;
  lang: "en" | "uz";
  kind: "chat" | "coaching" | "practice_question" | "quote";
}

export function useCishyaVoiceSession(sessionId: string, wsUrl = "ws://127.0.0.1:8765/ws/session") {
  const [state, setState] = useState<VoiceSessionState>("idle");
  const [conversationLang, setConversationLang] = useState<"en" | "uz">("en");
  const [remainingSeconds, setRemainingSeconds] = useState<number>(1800);
  const [displayCaption, setDisplayCaption] = useState<string>("");
  const [segments, setSegments] = useState<SpeechSegment[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const nextPlayTimeRef = useRef<number>(0);
  const activeGenerationIdRef = useRef<number>(0);

  const stopAllPlayback = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    activeSourcesRef.current = [];
    if (audioCtxRef.current) {
      nextPlayTimeRef.current = audioCtxRef.current.currentTime;
    }
  }, []);

  const schedulePcm16Base64 = useCallback(
    (b64: string, sampleRate: number, generationId: number) => {
      if (generationId < activeGenerationIdRef.current) {
        return; // Discard stale audio from an interrupted generation
      }
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioCtx({ sampleRate });
      }
      const ctx = audioCtxRef.current;
      const raw = atob(b64);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      const int16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768.0;

      const buffer = ctx.createBuffer(1, float32.length, sampleRate);
      buffer.copyToChannel(float32, 0);

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);

      const startAt = Math.max(ctx.currentTime + 0.015, nextPlayTimeRef.current);
      source.start(startAt);
      nextPlayTimeRef.current = startAt + buffer.duration;
      activeSourcesRef.current.push(source);

      source.onended = () => {
        activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
        if (activeSourcesRef.current.length === 0) {
          setState((prev) => (prev === "speaking" ? "listening" : prev));
        }
      };
    },
    []
  );

  useEffect(() => {
    if (!sessionId) return;
    let ws: WebSocket;
    try {
      ws = new WebSocket(`${wsUrl}/${sessionId}`);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (typeof data.remaining_seconds === "number") {
            setRemainingSeconds(data.remaining_seconds);
          }
          switch (data.type) {
            case "session_state":
              setState(data.state);
              if (data.conversation_language) setConversationLang(data.conversation_language);
              break;
            case "turn_acknowledged":
              activeGenerationIdRef.current = data.generation_id;
              stopAllPlayback();
              setConversationLang(data.conversation_language);
              setState("thinking");
              break;
            case "reply_plan":
              if (data.generation_id >= activeGenerationIdRef.current) {
                setDisplayCaption(data.plan.display_text);
                setSegments(data.plan.segments);
              }
              break;
            case "audio_output":
              if (data.generation_id >= activeGenerationIdRef.current) {
                setState("speaking");
                schedulePcm16Base64(data.pcm16_base64, data.sample_rate, data.generation_id);
              }
              break;
            case "interrupted":
              activeGenerationIdRef.current = data.cancelled_up_to_generation + 1;
              stopAllPlayback();
              setState("listening");
              break;
            case "session_ended":
              stopAllPlayback();
              setState("ended");
              setRemainingSeconds(0);
              break;
          }
        } catch (e) {
          console.warn("WebSocket parse error:", e);
        }
      };
    } catch (e) {
      console.warn("WebSocket init error:", e);
    }

    return () => {
      stopAllPlayback();
      if (wsRef.current) {
        try { wsRef.current.close(); } catch {}
      }
    };
  }, [sessionId, wsUrl, schedulePcm16Base64, stopAllPlayback]);

  const sendUserTurn = useCallback(
    (transcript: string) => {
      stopAllPlayback();
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "user_turn", transcript }));
      }
    },
    [stopAllPlayback]
  );

  const bargeInInterrupt = useCallback(() => {
    stopAllPlayback();
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "interrupt" }));
    }
  }, [stopAllPlayback]);

  const pauseSession = useCallback(() => {
    stopAllPlayback();
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "pause" }));
    }
  }, [stopAllPlayback]);

  const resumeSession = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "resume" }));
    }
  }, []);

  return {
    state,
    conversationLang,
    remainingSeconds,
    displayCaption,
    segments,
    sendUserTurn,
    bargeInInterrupt,
    pauseSession,
    resumeSession,
  };
}
