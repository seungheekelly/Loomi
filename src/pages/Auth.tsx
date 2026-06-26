import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthActions } from "@convex-dev/auth/react";
import { Brand } from "../components/Brand";

export default function Auth() {
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    formData.set("flow", flow);
    try {
      await signIn("password", formData);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setError(
        flow === "signIn"
          ? "Invalid email or password."
          : message.includes("already")
            ? "An account with this email already exists."
            : "Could not create account. Passwords must be at least 8 characters.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="mx-auto w-full max-w-6xl px-6 py-6">
        <Brand />
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-md">
          <div className="card p-8 shadow-lift">
            <h1 className="font-display text-3xl font-semibold tracking-tight">
              {flow === "signIn" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="mt-2 text-ink-soft">
              {flow === "signIn"
                ? "Sign in to return to your desk."
                : "Start writing with your knowledge today."}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">
                  Email
                </label>
                <input
                  className="input"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">
                  Password
                </label>
                <input
                  className="input"
                  name="password"
                  type="password"
                  autoComplete={
                    flow === "signIn" ? "current-password" : "new-password"
                  }
                  placeholder="At least 8 characters"
                  required
                />
              </div>

              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-3 text-base"
              >
                {submitting
                  ? "Please wait…"
                  : flow === "signIn"
                    ? "Sign in"
                    : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-soft">
              {flow === "signIn" ? "New to Inkwell?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setFlow(flow === "signIn" ? "signUp" : "signIn");
                }}
                className="font-medium text-accent underline underline-offset-2"
              >
                {flow === "signIn" ? "Create an account" : "Sign in"}
              </button>
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-ink-faint">
            <Link to="/" className="underline underline-offset-2">
              Back to home
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
