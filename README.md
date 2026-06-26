# Inkwell

A clean, minimal AI writing desk. Inkwell pairs a distraction-free rich-text
editor with an AI collaborator that drafts and edits your document using the
plain-text **knowledge** you attach as context.

- **Landing page** — introduces the product and leads into auth.
- **Login / signup** — email + password via Convex Auth.
- **Dashboard** — create, open, and delete your documents.
- **Document editor** — rich-text editing, an editable title, autosave with a
  "Saved …" indicator, a left **Knowledge** sidebar (plain-text context), and a
  right **Assistant** chat that writes/edits the document grounded in that
  knowledge.

## Tech stack

- **Frontend:** Vite + React + TypeScript, React Router, Tailwind CSS
- **Editor:** TipTap (StarterKit + Placeholder)
- **Backend / DB / Auth:** Convex + Convex Auth (Password provider)
- **AI:** OpenAI (`gpt-4o-mini`) called from a Convex action

## Project structure

```
convex/
  schema.ts        # documents, knowledge, messages (+ Convex Auth tables)
  auth.ts          # Convex Auth (Password provider)
  auth.config.ts   # auth provider config
  http.ts          # auth HTTP routes
  documents.ts     # list/get/create/rename/updateContent/remove
  knowledge.ts     # listByDocument/add/remove
  messages.ts      # listByDocument + internal save
  context.ts       # internal query: gathers doc text + knowledge + history
  ai.ts            # OpenAI action ("use node"): returns reply + edit
src/
  App.tsx          # routes + auth gate
  pages/           # Landing, Auth, Dashboard, Editor
  components/       # Toolbar, KnowledgeSidebar, ChatPanel, Brand
  lib/utils.ts     # debounce/time helpers + markdown -> HTML
```

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Convex

If this is a fresh clone (no `CONVEX_DEPLOYMENT` in `.env.local`), link a
deployment. To use Convex's cloud (recommended for sharing):

```bash
npx convex dev
```

This logs you in, provisions a deployment, writes `VITE_CONVEX_URL` to
`.env.local`, and pushes the backend. Leave it running in its own terminal.

> The repo was bootstrapped against a local anonymous deployment for
> development. To use your own Convex account/cloud deployment instead, run
> `npx convex dev` and follow the prompts (or `npx convex login` first).

### 3. Configure Convex Auth keys (first time only)

```bash
npx @convex-dev/auth --web-server-url http://localhost:5173
```

This sets `JWT_PRIVATE_KEY`, `JWKS`, and `SITE_URL` on your deployment. (Already
done for the bundled local deployment.)

### 4. Add your OpenAI key (server-side only)

The key is stored on the Convex deployment and never exposed to the browser:

```bash
npx convex env set OPENAI_API_KEY sk-...
```

### 5. Run the app

In two terminals:

```bash
npx convex dev     # backend (keep running)
npm run dev        # frontend at http://localhost:5173
```

Open http://localhost:5173, create an account, make a document, add a few
knowledge notes, and ask the assistant to draft or refine the text.

## How the AI editing works

1. The chat panel sends your prompt plus the editor's current plain text to the
   `ai.chat` Convex action.
2. The action loads your knowledge notes and recent chat history, then asks
   OpenAI to respond with strict JSON: `{ reply, action, text }`.
3. `action` is one of `none` | `replace` | `append`. The client applies
   `replace`/`append` to the TipTap editor (light Markdown is converted to
   HTML) and autosaves.

## Notes

- Document content is stored as HTML; the AI receives/returns plain text +
  light Markdown.
- Chat is a single request/response per turn (non-streaming) for simplicity.
- The model is `gpt-4o-mini` and can be changed in `convex/ai.ts`.
