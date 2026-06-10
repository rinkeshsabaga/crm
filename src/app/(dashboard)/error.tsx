"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-[hsla(354,80%,62%,0.1)] border border-[hsla(354,80%,62%,0.2)] mb-4">
        <AlertCircle className="w-8 h-8 text-[hsl(var(--accent-rose))]" />
      </div>
      <h2 className="text-lg font-semibold text-[hsl(var(--text-primary))]">Something went wrong</h2>
      <p className="text-sm text-[hsl(var(--text-muted))] mt-2 max-w-md">{error.message}</p>
      <button
        onClick={reset}
        className="flex items-center gap-2 mt-6 px-4 py-2.5 rounded-xl bg-[hsl(var(--brand))] text-white text-sm font-medium hover:bg-[hsl(var(--brand-dim))] transition-colors"
      >
        <RefreshCw className="w-4 h-4" />
        Try again
      </button>
    </div>
  );
}
