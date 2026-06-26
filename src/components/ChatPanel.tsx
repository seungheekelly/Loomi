import { useEffect, useRef, useState } from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

type EditAction = "none" | "replace" | "append";

export function ChatPanel({
  documentId,
  getDocumentText,
  onApplyEdit,
}: {
  documentId: Id<"documents">;
  getDocumentText: () => string;
  onApplyEdit: (action: EditAction, text: string) => void;
}) {
  const messages = useQuery(api.messages.listByDocument, { documentId });
  const chat = useAction(api.ai.chat);

  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, pending]);

  async function handleSend(event: React.FormEvent) {
    event.preventDefault();
    const prompt = input.trim();
    if (!prompt || pending) return;
    setInput("");
    setError(null);
    setPending(true);
    try {
      const result = await chat({
        documentId,
        prompt,
        documentText: getDocumentText(),
      });
      if (result.action !== "none" && result.text) {
        onApplyEdit(result.action, result.text);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "The assistant could not respond.",
      );
    } finally {
      setPending(false);
    }
  }

  const suggestions = [
    "Draft an opening paragraph from my knowledge.",
    "Continue writing the next section.",
    "Tighten and improve the whole document.",
  ];

  return (
    <aside className="flex h-full w-96 flex-col border-l border-line bg-paper/60">
      <div className="px-5 py-4">
        <h2 className="font-display text-lg font-semibold">Assistant</h2>
        <p className="text-xs text-ink-faint">
          Writes & edits using your knowledge
        </p>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
        {messages === undefined ? (
          <p className="px-1 py-4 text-sm text-ink-faint">Loading…</p>
        ) : messages.length === 0 ? (
          <div className="space-y-3">
            <div className="rounded-2xl border border-line bg-white p-4 text-sm leading-6 text-ink-soft shadow-soft">
              Hi — I'm your writing collaborator. Ask me to draft, continue, or
              refine this document. I'll use the knowledge notes on the left as
              context.
            </div>
            <div className="space-y-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="block w-full rounded-xl border border-line bg-white/70 px-3 py-2 text-left text-sm text-ink-soft transition hover:border-accent-soft/50 hover:text-ink"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m._id}
              className={
                m.role === "user" ? "flex justify-end" : "flex justify-start"
              }
            >
              <div
                className={
                  m.role === "user"
                    ? "max-w-[85%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2.5 text-sm leading-6 text-paper shadow-soft"
                    : "max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-white px-3.5 py-2.5 text-sm leading-6 text-ink shadow-soft"
                }
              >
                {m.content}
              </div>
            </div>
          ))
        )}

        {pending && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3 shadow-soft">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-faint [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-faint [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-faint" />
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mx-4 mb-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={handleSend} className="border-t border-line p-3">
        <div className="flex items-end gap-2">
          <textarea
            className="input min-h-[44px] max-h-40 flex-1 resize-none py-2.5"
            placeholder="Ask Inkwell to write or edit…"
            value={input}
            rows={1}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSend(e);
              }
            }}
          />
          <button
            type="submit"
            disabled={pending || !input.trim()}
            className="btn-primary h-11 px-4"
            aria-label="Send"
          >
            Send
          </button>
        </div>
      </form>
    </aside>
  );
}
