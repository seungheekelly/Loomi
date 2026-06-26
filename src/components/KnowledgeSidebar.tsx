import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

export function KnowledgeSidebar({
  documentId,
}: {
  documentId: Id<"documents">;
}) {
  const knowledge = useQuery(api.knowledge.listByDocument, { documentId });
  const addKnowledge = useMutation(api.knowledge.add);
  const removeKnowledge = useMutation(api.knowledge.remove);

  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    await addKnowledge({ documentId, title: title.trim(), text: text.trim() });
    setTitle("");
    setText("");
    setAdding(false);
  }

  return (
    <aside className="flex h-full w-72 flex-col border-r border-line bg-paper/60">
      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <h2 className="font-display text-lg font-semibold">Knowledge</h2>
          <p className="text-xs text-ink-faint">Context for the AI</p>
        </div>
        <button
          onClick={() => setAdding((v) => !v)}
          className="btn-outline h-8 px-2.5 text-sm"
          aria-label="Add knowledge"
        >
          {adding ? "Close" : "+ Add"}
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="space-y-2 px-4 pb-3">
          <input
            className="input"
            placeholder="Note title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="input min-h-28 resize-y"
            placeholder="Paste plain-text notes, facts, or references…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn-primary w-full py-2">
            Add to knowledge
          </button>
        </form>
      )}

      <div className="flex-1 space-y-2 overflow-y-auto px-4 pb-6">
        {knowledge === undefined ? (
          <p className="px-1 py-4 text-sm text-ink-faint">Loading…</p>
        ) : knowledge.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-white/40 px-4 py-8 text-center text-sm text-ink-faint">
            No knowledge yet. Add notes and the assistant will use them as
            context while writing.
          </div>
        ) : (
          knowledge.map((k) => (
            <div
              key={k._id}
              className="card group p-3 shadow-soft transition hover:shadow-lift"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">{k.title}</h3>
                <button
                  onClick={() => void removeKnowledge({ knowledgeId: k._id })}
                  className="hidden text-xs text-ink-faint hover:text-red-600 group-hover:block"
                  aria-label="Remove note"
                >
                  ✕
                </button>
              </div>
              <p className="mt-1 line-clamp-4 whitespace-pre-wrap text-xs leading-5 text-ink-soft">
                {k.text}
              </p>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
