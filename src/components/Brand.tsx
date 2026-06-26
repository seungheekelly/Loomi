import { Link } from "react-router-dom";

export function Brand({ to = "/", className = "" }: { to?: string; className?: string }) {
  return (
    <Link to={to} className={`flex items-center gap-2 ${className}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink text-paper shadow-soft">
        <svg viewBox="0 0 32 32" className="h-5 w-5">
          <path
            d="M9 22c2-9 5-12 7-12 1.6 0 1.2 2.2 0 4-1.4 2-3 2.6-3 4 0 1 .8 1.6 2 1.6 2.2 0 4-2 5-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="font-display text-xl font-semibold tracking-tight">Inkwell</span>
    </Link>
  );
}
