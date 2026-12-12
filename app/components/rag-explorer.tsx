"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { BlogPostMeta, BlogRagSection } from "@/lib/blog";
import { runPortfolioRag } from "@/lib/portfolio-rag";

interface RagExplorerProps {
  posts: BlogPostMeta[];
  blogSections: BlogRagSection[];
}

const EXAMPLE_PROMPTS = [
  "Who is Abderrahman and where is he based?",
  "How can I contact you or download your CV?",
  "How did you handle Arabizi & Darija in RAG?",
  "What is your work experience and education?",
  "Why does Reciprocal Rank Fusion avoid score normalization?",
];

export default function RagExplorer({ posts, blogSections }: RagExplorerProps) {
  const [query, setQuery] = useState(EXAMPLE_PROMPTS[0]);
  const [rrfK, setRrfK] = useState<number>(60);
  const [showTrace, setShowTrace] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleFocusEvent = () => {
      const section = document.getElementById("rag-explorer");
      section?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 250);
    };

    window.addEventListener("focus-rag-explorer", handleFocusEvent);
    return () => {
      window.removeEventListener("focus-rag-explorer", handleFocusEvent);
    };
  }, []);

  const result = runPortfolioRag(query, posts, blogSections, rrfK);

  const confidenceLabel = result.abstained
    ? "Abstained (low confidence)"
    : result.confidence === "high"
      ? "Grounded · High confidence"
      : result.confidence === "medium"
        ? "Grounded · Medium confidence"
        : "Grounded · Low confidence";

  const confidenceClass = result.abstained
    ? "text-amber-300"
    : result.confidence === "high"
      ? "text-emerald-300"
      : "text-teal-300";

  return (
    <section
      id="rag-explorer"
      className="mb-16 scroll-mt-16 md:mb-24 lg:mb-32 lg:scroll-mt-24"
      aria-label="Interactive Portfolio RAG Explorer"
    >
      <div className="rounded-xl border border-slate-800/90 bg-[#0b1120]/90 p-5 shadow-xl sm:p-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-200">
              Portfolio RAG Explorer
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Client-side BM25F + char-trigram cosine + RRF reranking across{" "}
              {result.corpusSize} portfolio &amp; blog chunks.
            </p>
          </div>
          <span className="rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-teal-300">
            BM25F + Cosine + RRF
          </span>
        </div>

        {/* Query Input */}
        <form onSubmit={(e) => e.preventDefault()} className="mt-4">
          <label htmlFor="rag-query-input" className="sr-only">
            Ask anything about Abderrahman&apos;s portfolio
          </label>
          <div className="relative">
            <input
              ref={inputRef}
              id="rag-query-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about bio, contact, CV, experience, skills, RAG, or blog articles..."
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 px-4 py-2.5 pr-20 font-sans text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-teal-400 focus:ring-1 focus:ring-teal-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-400 transition hover:border-slate-600 hover:text-slate-200"
              >
                Clear
              </button>
            )}
          </div>
        </form>

        {/* Example Prompts */}
        <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Example queries">
          {EXAMPLE_PROMPTS.map((prompt) => {
            const isSelected = query.trim() === prompt;
            return (
              <button
                key={prompt}
                type="button"
                onClick={() => setQuery(prompt)}
                className={`rounded-md border px-2.5 py-1 text-left text-[11px] transition-colors ${
                  isSelected
                    ? "border-teal-500/50 bg-teal-500/15 text-teal-300"
                    : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                {prompt}
              </button>
            );
          })}
        </div>

        {/* Grounded Answer & Citations */}
        <div className="mt-5 rounded-lg border border-slate-800/80 bg-slate-900/50 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-300">
              Route: {result.routedIntent}
            </span>
            <span className={`font-mono text-[11px] ${confidenceClass}`}>
              {confidenceLabel}
            </span>
          </div>

          {result.fuzzyCorrections.length > 0 && (
            <p className="mb-2 font-mono text-[11px] text-sky-300">
              Typo corrected:{" "}
              {result.fuzzyCorrections
                .map((c) => `${c.from} -> ${c.to}`)
                .join(", ")}
            </p>
          )}

          <p className="text-sm leading-relaxed text-slate-200">
            {result.answer}
          </p>

          {result.citations.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-slate-800/80 pt-3">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Sources
              </p>
              <ul className="space-y-1.5">
                {result.citations.map((citation) => {
                  const isExternal =
                    citation.href.startsWith("http") ||
                    citation.href.endsWith(".pdf");
                  const linkContent = (
                    <span className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate">
                        <span className="mr-1.5 font-mono text-teal-300">
                          [{citation.index}]
                        </span>
                        <span className="font-medium text-slate-200 group-hover/cite:text-teal-300">
                          {citation.title}
                        </span>
                      </span>
                      <span className="shrink-0 rounded border border-slate-700/80 bg-slate-800/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                        {citation.kind}
                      </span>
                    </span>
                  );

                  return (
                    <li key={citation.id}>
                      {isExternal ? (
                        <a
                          href={citation.href}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="group/cite block rounded-md border border-slate-800/80 bg-slate-900/60 px-3 py-1.5 text-xs transition hover:border-teal-500/40"
                        >
                          {linkContent}
                        </a>
                      ) : (
                        <Link
                          href={citation.href}
                          className="group/cite block rounded-md border border-slate-800/80 bg-slate-900/60 px-3 py-1.5 text-xs transition hover:border-teal-500/40"
                        >
                          {linkContent}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Retrieval Trace Toggle */}
        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowTrace((prev) => !prev)}
            aria-expanded={showTrace}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-slate-400 transition hover:text-teal-300"
          >
            <span>
              {showTrace ? "Hide Retrieval Trace" : "Inspect Retrieval Trace"}
            </span>
            <span aria-hidden="true">{showTrace ? "−" : "+"}</span>
          </button>

          {showTrace && (
            <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
              <span>RRF k:</span>
              {[10, 30, 60].map((kVal) => (
                <button
                  key={kVal}
                  type="button"
                  onClick={() => setRrfK(kVal)}
                  className={`rounded px-1.5 py-0.5 transition ${
                    rrfK === kVal
                      ? "bg-teal-400 font-semibold text-sky-950"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {kVal}
                </button>
              ))}
            </div>
          )}
        </div>

        {showTrace && (
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            {result.expandedTerms.length > 0 && (
              <p className="mb-2 font-mono text-[11px] text-slate-400">
                Expanded stems:{" "}
                <span className="text-slate-300">
                  {result.expandedTerms.join(", ")}
                </span>
              </p>
            )}
            {result.trace.length === 0 ? (
              <p className="font-mono text-xs text-slate-500">
                No matching chunks in trace.
              </p>
            ) : (
              <table className="w-full text-left font-mono text-[11px]">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-1.5 pr-3 font-semibold">Candidate</th>
                    <th className="py-1.5 px-2 font-semibold">BM25F</th>
                    <th className="py-1.5 px-2 font-semibold">Cosine</th>
                    <th className="py-1.5 px-2 font-semibold">RRF</th>
                    <th className="py-1.5 px-2 font-semibold">Cov</th>
                    <th className="py-1.5 pl-2 font-semibold text-teal-300">
                      Rerank
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {result.trace.map((item) => (
                    <tr key={item.id} className="text-slate-300">
                      <td className="py-1.5 pr-3">
                        <span className="line-clamp-1 font-sans text-xs font-medium text-slate-200">
                          {item.title}
                        </span>
                        {item.matchedTerms.length > 0 && (
                          <span className="text-[10px] text-slate-500">
                            hits: {item.matchedTerms.slice(0, 5).join(", ")}
                          </span>
                        )}
                      </td>
                      <td className="py-1.5 px-2 whitespace-nowrap text-slate-400">
                        {item.bm25fRank
                          ? `#${item.bm25fRank} (${item.bm25fScore})`
                          : "—"}
                      </td>
                      <td className="py-1.5 px-2 whitespace-nowrap text-slate-400">
                        {item.cosineRank
                          ? `#${item.cosineRank} (${item.cosineScore})`
                          : "—"}
                      </td>
                      <td className="py-1.5 px-2 whitespace-nowrap text-slate-400">
                        {item.rrfScore.toFixed(4)}
                      </td>
                      <td className="py-1.5 px-2 whitespace-nowrap text-slate-400">
                        {Math.round(item.coverage * 100)}%
                      </td>
                      <td className="py-1.5 pl-2 whitespace-nowrap font-semibold text-teal-300">
                        {item.rerankScore.toFixed(3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
