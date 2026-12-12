"use client";

import React, { useEffect } from "react";
import Link from "next/link";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error("Portfolio UI error:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center px-6 py-24 font-sans">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-teal-300">
        Something went wrong
      </p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-100 sm:text-4xl">
        Unable to render this view
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-400">
        An unexpected client error occurred. You can retry rendering the page or
        return to the portfolio home.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-sky-950 transition hover:bg-teal-300"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-slate-700 bg-slate-900/60 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:border-teal-400 hover:text-teal-300"
        >
          Portfolio Home
        </Link>
      </div>
    </main>
  );
}
