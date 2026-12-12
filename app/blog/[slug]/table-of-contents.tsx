"use client";

import React, { useEffect, useState } from "react";
import type { TocHeading } from "@/lib/blog";

interface TableOfContentsProps {
  headings: TocHeading[];
  variant: "sidebar" | "inline";
}

export default function TableOfContents({
  headings,
  variant,
}: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length < 2) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) {
    return null;
  }

  if (variant === "inline") {
    return (
      <details className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4">
        <summary className="cursor-pointer select-none text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-teal-300">
          On this page
        </summary>
        <nav aria-label="Table of contents" className="mt-3">
          <ul className="space-y-1.5 border-l border-slate-800">
            {headings.map((heading) => {
              const isActive = activeId === heading.id;
              return (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    className={`-ml-px block border-l py-1 text-xs leading-snug transition-colors ${
                      heading.depth === 3 ? "pl-6" : "pl-3"
                    } ${
                      isActive
                        ? "border-teal-400 font-medium text-teal-300"
                        : "border-transparent text-slate-400 hover:border-slate-600 hover:text-slate-200"
                    }`}
                  >
                    {heading.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </details>
    );
  }

  return (
    <nav aria-label="Table of contents">
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
        On this page
      </p>
      <ul className="space-y-1.5 border-l border-slate-800">
        {headings.map((heading) => {
          const isActive = activeId === heading.id;
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                className={`-ml-px block border-l py-1 text-xs leading-snug transition-colors ${
                  heading.depth === 3 ? "pl-6" : "pl-3"
                } ${
                  isActive
                    ? "border-teal-400 font-medium text-teal-300"
                    : "border-transparent text-slate-400 hover:border-slate-600 hover:text-slate-200"
                }`}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
