"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-1 text-sm text-ink-2">The error has been logged. Try again in a moment.</p>
      <button type="button" onClick={reset} className="btn-quiet mt-6">Try again</button>
    </div>
  );
}
