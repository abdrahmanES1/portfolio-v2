import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center px-6 py-24 font-sans">
      <p className="font-mono text-sm font-semibold uppercase tracking-widest text-teal-300">
        404
      </p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-100 sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-400">
        The page or article you&apos;re looking for doesn&apos;t exist or may
        have been moved.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-sky-950 transition hover:bg-teal-300"
        >
          Portfolio Home
        </Link>
        <Link
          href="/blog"
          className="rounded-lg border border-slate-700 bg-slate-900/60 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:border-teal-400 hover:text-teal-300"
        >
          Browse Blog
        </Link>
      </div>
    </main>
  );
}
