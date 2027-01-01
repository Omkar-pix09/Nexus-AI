import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Send, Volume2 } from "lucide-react";
import { api, type SuggestionItem } from "../lib/api";
import { useStore } from "../lib/store";
import { useVoiceEngine } from "../hooks/useVoiceEngine";
import { Badge, Button, Dialog, DialogContent, ErrorBanner, StatusDot } from "./atlas";
import { VoiceIndicator } from "./VoiceIndicator";

interface ChatMessage {
  role: "you" | "assistant";
  text: string;
  intent?: string;
  navigate?: string | null;
  commandData?: unknown;
}

const STATE_TEXT: Record<string, string> = {
  idle: "Ready for voice or text",
  listening: "Listening… speak now",
  thinking: "Checking your documents…",
  speaking: "Reading aloud — press Escape or speak to stop",
  interrupted: "Speech interrupted",
  error: "Voice unavailable — type instead",
};

export const AssistantPanel: React.FC = () => {
  const { assistantOpen, setAssistantOpen, target, refresh } = useStore();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const voiceRef = useRef<ReturnType<typeof useVoiceEngine> | null>(null);

  useEffect(() => {
    if (!assistantOpen) return;
    api
      .suggestions(target)
      .then((res) => setSuggestions(res.suggestions))
      .catch(() => setSuggestions([]));
  }, [assistantOpen, target]);

  const send = useCallback(
    async (raw: string) => {
      const q = raw.trim();
      if (!q) return;
      setInput("");
      setErr("");
      setBusy(true);
      setMessages((prev) => [...prev, { role: "you", text: q }]);
      voiceRef.current?.setThinking({ name: "Assistant", role: "Evidence query", state: "thinking" });
      try {
        const res = await api.command(q, target);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: res.reply,
            intent: res.intent,
            navigate: res.navigate,
            commandData: res,
          },
        ]);
        voiceRef.current?.speak(res.reply, {
          name: "Assistant",
          role: "Evidence-grounded reply",
          state: "nominal",
        });
        if (res.intent === "progress") refresh();
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Failed to reach the assistant API.";
        setErr(msg);
        voiceRef.current?.setError();
      } finally {
        setBusy(false);
      }
    },
    [target, refresh],
  );

  const voice = useVoiceEngine({
    onFinalTranscript: send,
  });
  voiceRef.current = voice;

  useEffect(() => {
    if (!assistantOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && voice.orbState === "speaking") {
        e.preventDefault();
        voice.interrupt();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [assistantOpen, voice]);

  return (
    <Dialog open={assistantOpen} onOpenChange={setAssistantOpen}>
      <DialogContent
        drawer
        title="Assistant"
        description="Voice or text commands routed to your local API. No invented replies."
      >
        <div className="flex h-full flex-col">
          {/* Status bar */}
          <div className="flex items-center justify-between gap-3 border-b border-rule bg-margin/60 px-5 py-3">
            <div className="flex items-center gap-3">
              <VoiceIndicator
                size="sm"
                state={voice.orbState}
                audioLevel={voice.audioLevel}
                ariaLabel={voice.orbState === "listening" ? "Stop listening" : "Start voice input"}
                onClick={() => {
                  if (voice.orbState === "speaking") voice.interrupt();
                  else voice.toggleListening();
                }}
              />
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <StatusDot
                    tone={
                      voice.orbState === "error" || voice.orbState === "interrupted"
                        ? "gap"
                        : voice.orbState === "idle"
                          ? "neutral"
                          : "cobalt"
                    }
                    pulse={voice.orbState === "listening" || voice.orbState === "thinking"}
                  />
                  <span>{STATE_TEXT[voice.orbState] ?? "Ready"}</span>
                </div>
                {voice.micPermissionDenied && (
                  <p className="mt-0.5 text-[11px] text-gap">
                    Microphone permission denied — use text input below.
                  </p>
                )}
              </div>
            </div>
            {voice.orbState === "speaking" && (
              <Button size="xs" variant="danger" onClick={voice.interrupt}>
                Stop
              </Button>
            )}
          </div>

          {/* Conversation log */}
          <div
            className="flex-1 space-y-3 overflow-y-auto px-5 py-4"
            aria-live="polite"
            aria-relevant="additions"
          >
            {err && <ErrorBanner message={err} onDismiss={() => setErr("")} />}

            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-[13px] leading-relaxed text-ink-secondary">
                  Ask about gaps, complete open tasks, search uploaded documents, or run a study-horizon simulation.
                </p>
                {suggestions.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="atlas-eyebrow">Contextual suggestions</p>
                    {suggestions.map((s) => (
                      <button
                        key={s.prompt}
                        type="button"
                        onClick={() => send(s.prompt)}
                        className="flex w-full items-center justify-between gap-2 rounded-sm border border-rule-strong bg-paper px-3 py-2 text-left transition-colors hover:border-cobalt hover:bg-cobalt-soft/50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-ink">{s.label}</p>
                          <p className="truncate font-mono text-[10px] text-ink-muted">{s.source}</p>
                        </div>
                        <ArrowRight size={14} className="shrink-0 text-cobalt" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "you"
                    ? "ml-8 rounded-sm border border-cobalt-rule bg-cobalt-soft px-3.5 py-2.5 text-[13px] text-ink"
                    : "mr-4 rounded-sm border border-rule bg-paper px-3.5 py-2.5 text-[13px] leading-relaxed text-ink"
                }
              >
                <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  <span>{m.role === "you" ? "You" : "Assistant"}</span>
                  {m.intent && <Badge variant="calculated">{m.intent}</Badge>}
                </div>
                <p>{m.text}</p>
                {m.navigate && (
                  <button
                    type="button"
                    onClick={() => {
                      setAssistantOpen(false);
                      navigate(m.navigate!, { state: { command: m.commandData } });
                    }}
                    className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-hover"
                  >
                    Open {m.navigate.replace("/", "") || "home"}
                    <ArrowRight size={12} aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}

            {voice.orbState === "listening" && voice.transcript && (
              <div className="rounded-sm border border-dashed border-cobalt-rule bg-cobalt-soft/40 px-3 py-2 text-[13px] italic text-ink-secondary">
                {voice.transcript}
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="border-t border-rule bg-paper px-4 py-3"
          >
            {!voice.isSpeechRecSupported && (
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[10.5px] text-ink-muted">
                <Volume2 size={12} aria-hidden="true" />
                Browser speech recognition unavailable here; text input works everywhere.
              </p>
            )}
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your evidence or run a simulation…"
                aria-label="Assistant message"
                className="atlas-input flex-1"
              />
              <Button type="submit" variant="primary" size="md" loading={busy} aria-label="Send message">
                <Send size={14} />
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
