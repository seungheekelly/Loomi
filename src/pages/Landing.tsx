import { Link } from "react-router-dom";
import { Brand } from "../components/Brand";

export default function Landing() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Brand />
        <nav className="flex items-center gap-2">
          <Link to="/login" className="btn-ghost">
            Log in
          </Link>
          <Link to="/login" className="btn-primary">
            Get started
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <section className="grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium uppercase tracking-wider text-ink-soft shadow-soft">
              Write with what you know
            </p>
            <h1 className="font-display text-5xl font-semibold leading-[1.1] tracking-tight md:text-6xl">
              The writing desk that{" "}
              <span className="italic text-accent">reads your notes</span> as you
              write.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
              Inkwell pairs a calm, distraction-free editor with an AI
              collaborator that drafts and refines your document using the
              knowledge you bring to it.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/login" className="btn-primary px-5 py-3 text-base">
                Start writing — it's free
              </Link>
              <Link to="/login" className="btn-outline px-5 py-3 text-base">
                I already have an account
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="card overflow-hidden p-0 shadow-lift">
              <div className="flex items-center gap-1.5 border-b border-line bg-white/70 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-line" />
                <span className="h-2.5 w-2.5 rounded-full bg-line" />
                <span className="h-2.5 w-2.5 rounded-full bg-line" />
                <span className="ml-3 text-xs text-ink-faint">
                  On the History of Tea
                </span>
              </div>
              <div className="grid grid-cols-[1fr_1.4fr]">
                <div className="border-r border-line bg-paper/60 p-4">
                  <p className="mb-3 text-[0.7rem] font-semibold uppercase tracking-wider text-ink-faint">
                    Knowledge
                  </p>
                  <div className="space-y-2">
                    <div className="rounded-lg border border-line bg-white p-2.5 text-xs text-ink-soft shadow-soft">
                      Tang dynasty trade routes…
                    </div>
                    <div className="rounded-lg border border-line bg-white p-2.5 text-xs text-ink-soft shadow-soft">
                      Lu Yu's "Classic of Tea"…
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-semibold">
                    A Quiet Revolution
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-ink-soft">
                    Long before it warmed European drawing rooms, tea moved
                    quietly along the roads of the Tang…
                  </p>
                  <div className="mt-4 rounded-xl border border-accent-soft/30 bg-accent/5 p-3 text-xs text-accent">
                    Inkwell drafted this paragraph from your notes.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 pb-24 md:grid-cols-3">
          {[
            {
              title: "Bring your knowledge",
              body: "Drop in plain-text notes, research, and references. They become living context for everything you write.",
            },
            {
              title: "Write alongside AI",
              body: "Ask for a draft, a rewrite, or a new section. The assistant edits the document directly, grounded in your notes.",
            },
            {
              title: "Stay in flow",
              body: "A clean serif editor, rich formatting, and automatic saving — built so the words stay front and center.",
            },
          ].map((f) => (
            <div key={f.title} className="card p-6">
              <h3 className="font-display text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{f.body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-sm text-ink-faint">
          <Brand />
          <span>Made for thoughtful writing.</span>
        </div>
      </footer>
    </div>
  );
}
