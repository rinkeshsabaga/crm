import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] p-8 text-center">
      <div className="flex items-center justify-center w-20 h-20 rounded-3xl bg-[hsl(var(--bg-elevated))] border border-[hsl(var(--border-subtle))] mb-6">
        <Search className="w-10 h-10 text-[hsl(var(--text-muted))]" />
      </div>
      <p className="text-6xl font-black text-gradient mb-2">404</p>
      <h2 className="text-xl font-semibold text-[hsl(var(--text-primary))]">Page not found</h2>
      <p className="text-sm text-[hsl(var(--text-muted))] mt-2 max-w-xs">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        href="/"
        className="flex items-center gap-2 mt-8 px-5 py-2.5 rounded-xl bg-[hsl(var(--brand))] text-white text-sm font-medium hover:bg-[hsl(var(--brand-dim))] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>
    </div>
  );
}
