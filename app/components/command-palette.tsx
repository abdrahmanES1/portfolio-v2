"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { caseStudies } from "@/app/data/case-studies";
import type { BlogPostMeta } from "@/lib/blog";
import { AUTHOR_EMAIL, SOCIAL_LINKS } from "@/lib/site";

interface CommandPaletteProps {
  posts: BlogPostMeta[];
}

interface CommandItem {
  id: string;
  group: "Case Studies" | "Technical Blog" | "Navigation" | "Actions";
  title: string;
  subtitle?: string;
  keywords: string;
  shortcut?: string;
  perform: () => void;
}

async function copyEmailToClipboard(email: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(email);
      return;
    } catch {
      // Fallback below
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = email;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}

export default function CommandPalette({ posts }: CommandPaletteProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const closePalette = () => {
    setOpen(false);
    setQuery("");
    setSelectedIndex(0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          setQuery("");
          setSelectedIndex(0);
          return next;
        });
      } else if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
        setSelectedIndex(0);
      }
    };

    const onOpenEvent = () => {
      setQuery("");
      setSelectedIndex(0);
      setOpen(true);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const navigate = (href: string) => {
    closePalette();
    router.push(href);
  };

  const openExternal = (href: string) => {
    closePalette();
    window.open(href, "_blank", "noopener,noreferrer");
  };

  const focusRag = () => {
    closePalette();
    if (window.location.pathname === "/") {
      window.dispatchEvent(new CustomEvent("focus-rag-explorer"));
    } else {
      router.push("/#rag-explorer");
    }
  };

  const items: CommandItem[] = [
    ...caseStudies.map((study) => ({
      id: `case-${study.slug}`,
      group: "Case Studies" as const,
      title: study.shortTitle,
      subtitle: study.benchmarks[0]
        ? `${study.benchmarks[0].label}: ${study.benchmarks[0].value}`
        : study.category,
      keywords: `${study.title} ${study.technologies.join(" ")} case study`,
      perform: () => navigate(`/projects/${study.slug}`),
    })),
    ...posts.map((post) => ({
      id: `blog-${post.slug}`,
      group: "Technical Blog" as const,
      title: post.title,
      subtitle: `${post.category} · ${post.readingTime}`,
      keywords: `${post.description} ${post.tags.join(" ")} blog article`,
      perform: () => navigate(`/blog/${post.slug}`),
    })),
    {
      id: "nav-rag",
      group: "Navigation",
      title: "Ask Portfolio (RAG Explorer)",
      subtitle: "Hybrid BM25 + RRF search over projects & blog",
      keywords: "rag search ask explorer bm25",
      perform: focusRag,
    },
    {
      id: "nav-home",
      group: "Navigation",
      title: "Portfolio Home",
      keywords: "home top portfolio",
      perform: () => navigate("/"),
    },
    {
      id: "nav-blog",
      group: "Navigation",
      title: "All Blog Articles",
      keywords: "blog articles writing insights",
      perform: () => navigate("/blog"),
    },
    {
      id: "nav-projects",
      group: "Navigation",
      title: "Projects Section",
      keywords: "projects ai software",
      perform: () => navigate("/#projects"),
    },
    {
      id: "nav-experience",
      group: "Navigation",
      title: "Experience Section",
      keywords: "experience work history",
      perform: () => navigate("/#experience"),
    },
    {
      id: "nav-skills",
      group: "Navigation",
      title: "Skills Section",
      keywords: "skills stack tech",
      perform: () => navigate("/#skills"),
    },
    {
      id: "act-copy-email",
      group: "Actions",
      title: copiedEmail ? `Copied ${AUTHOR_EMAIL}` : `Copy Email (${AUTHOR_EMAIL})`,
      keywords: "email contact copy mail",
      shortcut: "Copy",
      perform: () => {
        void copyEmailToClipboard(AUTHOR_EMAIL).then(() => {
          setCopiedEmail(true);
          window.setTimeout(() => {
            setCopiedEmail(false);
            setOpen(false);
          }, 900);
        });
      },
    },
    {
      id: "act-resume-swe",
      group: "Actions",
      title: "Open Software Engineering Résumé (PDF)",
      keywords: "resume cv software engineering pdf",
      shortcut: "PDF",
      perform: () => openExternal("/resume-SWE.pdf"),
    },
    {
      id: "act-resume-ds",
      group: "Actions",
      title: "Open Data Science & AI Résumé (PDF)",
      keywords: "resume cv data science ai ml pdf",
      shortcut: "PDF",
      perform: () => openExternal("/resume-Data_Science.pdf"),
    },
    {
      id: "act-github",
      group: "Actions",
      title: "GitHub Profile",
      keywords: "github code repos",
      perform: () => openExternal(SOCIAL_LINKS[1] || "https://github.com/abdrahmanES1"),
    },
    {
      id: "act-linkedin",
      group: "Actions",
      title: "LinkedIn Profile",
      keywords: "linkedin social profile",
      perform: () =>
        openExternal(
          SOCIAL_LINKS[0] || "https://www.linkedin.com/in/abderrahman-essebyity/"
        ),
    },
    {
      id: "act-rss",
      group: "Actions",
      title: "RSS Feed (/feed.xml)",
      keywords: "rss xml feed",
      perform: () => openExternal("/feed.xml"),
    },
  ];

  const normalizedQuery = query.toLowerCase().trim();
  const filtered = normalizedQuery
    ? items.filter(
        (item) =>
          item.title.toLowerCase().includes(normalizedQuery) ||
          (item.subtitle && item.subtitle.toLowerCase().includes(normalizedQuery)) ||
          item.keywords.toLowerCase().includes(normalizedQuery)
      )
    : items;

  const safeIndex =
    filtered.length === 0 ? 0 : Math.min(selectedIndex, filtered.length - 1);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex((safeIndex + 1) % filtered.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIndex((safeIndex - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[safeIndex]?.perform();
    }
  };

  if (!open) return null;

  const groups: CommandItem["group"][] = [
    "Case Studies",
    "Technical Blog",
    "Navigation",
    "Actions",
  ];

  let flatCounter = -1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/75 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={closePalette}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1120] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-slate-800 px-4">
          <svg
            className="mr-3 h-4 w-4 shrink-0 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to case studies, articles, résumés, or actions..."
            className="w-full bg-transparent py-3.5 text-sm text-slate-100 placeholder-slate-500 outline-none"
          />
          <kbd className="ml-2 shrink-0 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-slate-400">
              No matching commands found.
            </p>
          ) : (
            groups.map((groupName) => {
              const groupItems = filtered.filter((item) => item.group === groupName);
              if (groupItems.length === 0) return null;

              return (
                <div key={groupName} className="mb-2 last:mb-0">
                  <p className="px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {groupName}
                  </p>
                  <ul>
                    {groupItems.map((item) => {
                      flatCounter += 1;
                      const currentIdx = flatCounter;
                      const isActive = currentIdx === safeIndex;

                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onMouseEnter={() => setSelectedIndex(currentIdx)}
                            onClick={item.perform}
                            className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                              isActive
                                ? "bg-teal-500/15 text-teal-200"
                                : "text-slate-300 hover:bg-slate-800/60"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">
                                {item.title}
                              </p>
                              {item.subtitle && (
                                <p className="truncate text-xs text-slate-400">
                                  {item.subtitle}
                                </p>
                              )}
                            </div>
                            {item.shortcut && (
                              <kbd className="shrink-0 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                                {item.shortcut}
                              </kbd>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/60 px-4 py-2 font-mono text-[10px] text-slate-500">
          <span>&uarr;&darr; navigate &middot; &crarr; select</span>
          <span>&#8984;K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
