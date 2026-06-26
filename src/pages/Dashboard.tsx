import { useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Brand } from "../components/Brand";
import { formatSavedAt } from "../lib/utils";

export default function Dashboard() {
  const navigate = useNavigate();
  const { signOut } = useAuthActions();
  const documents = useQuery(api.documents.list);
  const createDocument = useMutation(api.documents.create);
  const removeDocument = useMutation(api.documents.remove);

  async function handleCreate() {
    const id = await createDocument();
    navigate(`/doc/${id}`);
  }

  async function handleDelete(
    event: React.MouseEvent,
    id: Id<"documents">,
    title: string,
  ) {
    event.stopPropagation();
    if (confirm(`Delete "${title}"? This cannot be undone.`)) {
      await removeDocument({ documentId: id });
    }
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-paper/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Brand to="/dashboard" />
          <button
            onClick={() => void signOut()}
            className="btn-ghost text-sm"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-4xl font-semibold tracking-tight">
              Your documents
            </h1>
            <p className="mt-2 text-ink-soft">
              Pick up where you left off, or start something new.
            </p>
          </div>
          <button onClick={handleCreate} className="btn-primary px-5 py-3">
            + New document
          </button>
        </div>

        <div className="mt-10">
          {documents === undefined ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-36 animate-pulse rounded-2xl border border-line bg-white/60"
                />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="card flex flex-col items-center justify-center px-6 py-20 text-center">
              <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink/5 text-2xl">
                ✦
              </span>
              <h2 className="font-display text-2xl font-semibold">
                A blank page awaits
              </h2>
              <p className="mt-2 max-w-sm text-ink-soft">
                Create your first document and start writing with your
                knowledge and an AI collaborator at your side.
              </p>
              <button
                onClick={handleCreate}
                className="btn-primary mt-6 px-5 py-3"
              >
                Create your first document
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {documents.map((doc) => (
                <button
                  key={doc._id}
                  onClick={() => navigate(`/doc/${doc._id}`)}
                  className="card group relative flex h-40 flex-col p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <h3 className="line-clamp-2 font-display text-xl font-semibold">
                    {doc.title}
                  </h3>
                  <p className="mt-auto text-sm text-ink-faint">
                    Saved {formatSavedAt(doc.updatedAt)}
                  </p>
                  <span
                    onClick={(e) => handleDelete(e, doc._id, doc.title)}
                    className="absolute right-3 top-3 hidden rounded-lg px-2 py-1 text-xs text-ink-faint hover:bg-red-50 hover:text-red-600 group-hover:block"
                    role="button"
                    aria-label="Delete document"
                  >
                    Delete
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
