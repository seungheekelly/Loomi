import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Brand } from "../components/Brand";
import { Toolbar } from "../components/Toolbar";
import { KnowledgeSidebar } from "../components/KnowledgeSidebar";
import { ChatPanel } from "../components/ChatPanel";
import { formatSavedAt, markdownToHtml } from "../lib/utils";

type EditAction = "none" | "replace" | "append";

export default function Editor() {
  const { documentId } = useParams<{ documentId: string }>();
  const docId = documentId as Id<"documents">;
  const navigate = useNavigate();

  const doc = useQuery(api.documents.get, { documentId: docId });
  const updateContent = useMutation(api.documents.updateContent);
  const rename = useMutation(api.documents.rename);

  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const initialized = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "Start writing, or ask the assistant to draft for you…",
      }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class: "prose-inkwell focus:outline-none",
      },
    },
  });

  const scheduleSave = useCallback(
    (html: string) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setSaving(true);
      saveTimer.current = setTimeout(() => {
        void updateContent({ documentId: docId, content: html }).finally(() =>
          setSaving(false),
        );
      }, 800);
    },
    [docId, updateContent],
  );

  useEffect(() => {
    if (!editor) return;
    const handler = () => scheduleSave(editor.getHTML());
    editor.on("update", handler);
    return () => {
      editor.off("update", handler);
    };
  }, [editor, scheduleSave]);

  useEffect(() => {
    if (doc && editor && !initialized.current) {
      initialized.current = true;
      setTitle(doc.title);
      editor.commands.setContent(doc.content || "");
    }
  }, [doc, editor]);

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  function handleTitleBlur() {
    if (doc && title.trim() && title !== doc.title) {
      void rename({ documentId: docId, title: title.trim() });
    } else if (doc && !title.trim()) {
      setTitle(doc.title);
    }
  }

  const applyEdit = useCallback(
    (action: EditAction, text: string) => {
      if (!editor) return;
      const html = markdownToHtml(text);
      if (action === "replace") {
        editor.commands.setContent(html);
      } else if (action === "append") {
        editor.commands.focus("end");
        editor.commands.insertContent(html);
      }
      scheduleSave(editor.getHTML());
    },
    [editor, scheduleSave],
  );

  const getDocumentText = useCallback(
    () => editor?.getText() ?? "",
    [editor],
  );

  if (doc === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper">
        <p className="font-display text-2xl">This document could not be found.</p>
        <button onClick={() => navigate("/dashboard")} className="btn-primary">
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-paper">
      <header className="z-20 flex items-center justify-between border-b border-line bg-paper/90 px-5 py-3 backdrop-blur">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="btn-ghost text-sm"
          >
            ← Dashboard
          </button>
          <span className="h-5 w-px bg-line" />
          <Brand to="/dashboard" />
        </div>
        <div className="flex items-center gap-3 text-sm text-ink-faint">
          {saving ? (
            <span>Saving…</span>
          ) : doc ? (
            <span>Saved {formatSavedAt(doc.updatedAt)}</span>
          ) : null}
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <KnowledgeSidebar documentId={docId} />

        <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-8 py-10">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
              placeholder="Untitled document"
              className="mb-6 w-full bg-transparent font-display text-4xl font-semibold tracking-tight outline-none placeholder:text-ink-faint"
            />
            <div className="mb-6">
              <Toolbar editor={editor} />
            </div>
            <EditorContent editor={editor} />
          </div>
        </main>

        <ChatPanel
          documentId={docId}
          getDocumentText={getDocumentText}
          onApplyEdit={applyEdit}
        />
      </div>
    </div>
  );
}
