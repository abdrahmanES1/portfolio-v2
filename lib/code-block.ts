import hljs from "highlight.js";

export interface CodeFenceMeta {
  language: string;
  title?: string;
  highlightLines: Set<number>;
  showLineNumbers?: boolean;
  startLine: number;
  collapsed: boolean;
}

export interface LineAnnotations {
  displayCode: string;
  copyCode: string;
  diffAdded: Set<number>;
  diffRemoved: Set<number>;
  commentHighlighted: Set<number>;
}

const LANGUAGE_LABELS: Record<string, string> = {
  tsx: "TSX",
  ts: "TypeScript",
  typescript: "TypeScript",
  js: "JavaScript",
  javascript: "JavaScript",
  jsx: "JSX",
  py: "Python",
  python: "Python",
  bash: "Bash",
  sh: "Bash",
  shell: "Bash",
  zsh: "Bash",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  sql: "SQL",
  css: "CSS",
  html: "HTML",
  diff: "Diff",
  md: "Markdown",
  markdown: "Markdown",
};

const PLAINTEXT_LANGS = new Set(["text", "plaintext", "txt"]);

/** Escape HTML special characters for safe embedding in text or attributes. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatLanguageLabel(language: string): string {
  if (!language) return "CODE";
  const mapped = LANGUAGE_LABELS[language.toLowerCase()];
  return mapped || language.toUpperCase();
}

function parseLineRanges(spec: string, target: Set<number>): void {
  for (const part of spec.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(trimmed);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start > 0 && end >= start) {
        for (let line = start; line <= end; line++) {
          target.add(line);
        }
      }
      continue;
    }

    const single = Number(trimmed);
    if (Number.isInteger(single) && single > 0) {
      target.add(single);
    }
  }
}

/** Parse fenced code block info string (language, title, line highlights, flags). */
export function parseCodeFenceMeta(infoString: string): CodeFenceMeta {
  const trimmed = (infoString || "").trim();
  const highlightLines = new Set<number>();

  if (!trimmed) {
    return {
      language: "",
      highlightLines,
      startLine: 1,
      collapsed: false,
    };
  }

  let language = "";
  let remainder = trimmed;

  const firstSpace = trimmed.search(/\s/);
  const firstToken = firstSpace === -1 ? trimmed : trimmed.slice(0, firstSpace);
  const looksLikeMeta =
    firstToken.includes("=") ||
    firstToken.startsWith("{") ||
    /^(showLineNumbers|lineNumbers|noLineNumbers|collapsed)$/i.test(firstToken);

  if (!looksLikeMeta) {
    language = firstToken.toLowerCase();
    remainder = firstSpace === -1 ? "" : trimmed.slice(firstSpace + 1);
  }

  let title: string | undefined;
  const titleMatch =
    /(?:^|\s)(?:title|file|filename)=(?:"([^"]*)"|'([^']*)'|([^\s]+))/.exec(
      remainder
    );
  if (titleMatch) {
    title = titleMatch[1] ?? titleMatch[2] ?? titleMatch[3];
    remainder =
      remainder.slice(0, titleMatch.index) +
      remainder.slice(titleMatch.index + titleMatch[0].length);
  }

  const rangeRegex = /\{([^}]+)\}/g;
  let rangeMatch: RegExpExecArray | null;
  while ((rangeMatch = rangeRegex.exec(remainder)) !== null) {
    parseLineRanges(rangeMatch[1], highlightLines);
  }
  remainder = remainder.replace(rangeRegex, " ");

  let showLineNumbers: boolean | undefined;
  if (/\bnoLineNumbers\b/i.test(remainder)) {
    showLineNumbers = false;
  } else if (/\b(?:showLineNumbers|lineNumbers)\b/i.test(remainder)) {
    showLineNumbers = true;
  }

  let startLine = 1;
  const startMatch = /\bstartLine=(\d+)\b/i.exec(remainder);
  if (startMatch) {
    const parsed = Number(startMatch[1]);
    if (Number.isInteger(parsed) && parsed > 0) {
      startLine = parsed;
    }
  }

  const collapsed = /\bcollapsed\b/i.test(remainder);

  return {
    language,
    title,
    highlightLines,
    showLineNumbers,
    startLine,
    collapsed,
  };
}

const DIRECTIVE_REGEX =
  /\s*(?:\/\/\s*|#\s*|\/\*\s*)\[!code\s+(\+\+|--|highlight)\](?:\s*\*\/)?\s*$/;

/** Extract `[!code ++]`, `[!code --]`, `[!code highlight]` and diff markers. */
export function extractLineAnnotations(
  rawCode: string,
  language: string
): LineAnnotations {
  const normalized = rawCode.replace(/\r\n/g, "\n").replace(/\n$/, "");
  const rawLines = normalized.split("\n");

  const diffAdded = new Set<number>();
  const diffRemoved = new Set<number>();
  const commentHighlighted = new Set<number>();
  const displayLines: string[] = [];
  const copyLines: string[] = [];
  const isDiffLang = language === "diff";

  rawLines.forEach((line, index) => {
    const lineNumber = index + 1;
    const directiveMatch = DIRECTIVE_REGEX.exec(line);

    if (directiveMatch) {
      const kind = directiveMatch[1];
      const cleanedLine = line.slice(0, directiveMatch.index);
      displayLines.push(cleanedLine);

      if (kind === "++") {
        diffAdded.add(lineNumber);
        copyLines.push(cleanedLine);
      } else if (kind === "--") {
        diffRemoved.add(lineNumber);
        if (isDiffLang) {
          copyLines.push(cleanedLine);
        }
      } else {
        commentHighlighted.add(lineNumber);
        copyLines.push(cleanedLine);
      }
      return;
    }

    displayLines.push(line);
    copyLines.push(line);

    if (isDiffLang) {
      if (line.startsWith("+") && !line.startsWith("+++")) {
        diffAdded.add(lineNumber);
      } else if (line.startsWith("-") && !line.startsWith("---")) {
        diffRemoved.add(lineNumber);
      }
    }
  });

  return {
    displayCode: displayLines.join("\n"),
    copyCode: copyLines.join("\n"),
    diffAdded,
    diffRemoved,
    commentHighlighted,
  };
}

/**
 * Split highlight.js HTML across newlines while keeping open `<span>` tags
 * balanced on every line (important for multi-line comments and strings).
 */
export function splitHighlightedHtmlByLine(highlightedHtml: string): string[] {
  const lines: string[] = [];
  const openTags: string[] = [];
  let current = "";
  let i = 0;

  while (i < highlightedHtml.length) {
    const ch = highlightedHtml[i];

    if (ch === "\n") {
      lines.push(current + "</span>".repeat(openTags.length));
      current = openTags.join("");
      i += 1;
      continue;
    }

    if (ch === "<") {
      const closeIdx = highlightedHtml.indexOf(">", i);
      if (closeIdx !== -1) {
        const tag = highlightedHtml.slice(i, closeIdx + 1);
        if (tag.startsWith("</span")) {
          openTags.pop();
        } else if (tag.startsWith("<span") && !tag.endsWith("/>")) {
          openTags.push(tag);
        }
        current += tag;
        i = closeIdx + 1;
        continue;
      }
    }

    current += ch;
    i += 1;
  }

  lines.push(current + "</span>".repeat(openTags.length));
  return lines;
}

/** Render a fenced code block into rich, interactive-ready HTML. */
export function renderRichCodeBlock(
  rawCode: string,
  infoString: string
): string {
  const meta = parseCodeFenceMeta(infoString);
  const {
    displayCode,
    copyCode,
    diffAdded,
    diffRemoved,
    commentHighlighted,
  } = extractLineAnnotations(rawCode, meta.language);

  const validLang =
    meta.language && hljs.getLanguage(meta.language) ? meta.language : undefined;

  let highlighted = "";
  try {
    if (validLang) {
      highlighted = hljs.highlight(displayCode, {
        language: validLang,
        ignoreIllegals: true,
      }).value;
    } else if (meta.language && PLAINTEXT_LANGS.has(meta.language)) {
      highlighted = escapeHtml(displayCode);
    } else {
      highlighted = hljs.highlightAuto(displayCode).value;
    }
  } catch {
    highlighted = escapeHtml(displayCode);
  }

  const lines = splitHighlightedHtmlByLine(highlighted);
  const lineCount = lines.length;
  const useLineNumbers =
    meta.showLineNumbers !== undefined ? meta.showLineNumbers : lineCount > 1;
  const isCollapsible = meta.collapsed || lineCount > 20;
  const startCollapsed = meta.collapsed || lineCount > 35;
  const hasDiff = diffAdded.size > 0 || diffRemoved.size > 0;
  const langLabel = escapeHtml(formatLanguageLabel(validLang || meta.language));
  const encodedCopy = escapeHtml(encodeURIComponent(copyCode));

  const linesHtml = lines
    .map((lineHtml, index) => {
      const relativeLine = index + 1;
      const displayLineNumber = meta.startLine + index;
      const isAdded = diffAdded.has(relativeLine);
      const isRemoved = diffRemoved.has(relativeLine);
      const isHighlighted =
        meta.highlightLines.has(relativeLine) ||
        meta.highlightLines.has(displayLineNumber) ||
        commentHighlighted.has(relativeLine);

      let modifierClass = "";
      let diffMarker = " ";
      if (isAdded) {
        modifierClass = " code-line--diff-add";
        diffMarker = "+";
      } else if (isRemoved) {
        modifierClass = " code-line--diff-remove";
        diffMarker = "-";
      } else if (isHighlighted) {
        modifierClass = " code-line--highlighted";
      }

      const lineNumberHtml = useLineNumbers
        ? `<span class="code-line-number select-none" aria-hidden="true">${displayLineNumber}</span>`
        : "";
      const diffMarkerHtml = hasDiff
        ? `<span class="code-diff-marker select-none" aria-hidden="true">${diffMarker}</span>`
        : "";
      const safeLineContent = lineHtml === "" ? "&nbsp;" : lineHtml;

      return `<span class="code-line${modifierClass}">${lineNumberHtml}${diffMarkerHtml}<span class="code-line-content">${safeLineContent}</span></span>`;
    })
    .join("");

  const titleHtml = meta.title
    ? `<span class="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-slate-200 truncate max-w-[14rem] sm:max-w-xs" title="${escapeHtml(meta.title)}"><svg class="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg><span class="truncate">${escapeHtml(meta.title)}</span></span>`
    : "";

  const expandButtonHtml = isCollapsible
    ? `<button type="button" class="code-expand-btn inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/60 px-2 py-1 text-xs font-medium text-slate-300 transition-all hover:border-teal-400 hover:bg-slate-800 hover:text-teal-300 focus:outline-none focus:ring-1 focus:ring-teal-400" aria-expanded="${startCollapsed ? "false" : "true"}"><span class="expand-label">${startCollapsed ? "Expand" : "Collapse"}</span></button>`
    : "";

  const fadeOverlayHtml = isCollapsible
    ? `<div class="code-block-fade"><button type="button" class="code-expand-btn inline-flex items-center gap-1.5 rounded-full border border-teal-500/40 bg-slate-900/95 px-4 py-1.5 text-xs font-semibold text-teal-300 shadow-lg backdrop-blur transition hover:border-teal-400 hover:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-400" aria-expanded="${startCollapsed ? "false" : "true"}"><span class="expand-label">Show all ${lineCount} lines</span></button></div>`
    : "";

  return `
    <div class="code-block${startCollapsed ? " code-block--collapsed" : ""} group my-6 overflow-hidden rounded-xl border border-slate-800/90 bg-[#0b1120] shadow-2xl transition-colors hover:border-slate-700/80" data-code-block data-line-count="${lineCount}">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#070d19]/90 px-4 py-2.5 backdrop-blur">
        <div class="flex min-w-0 items-center gap-2.5">
          <div class="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span class="h-2.5 w-2.5 rounded-full bg-rose-500/80 inline-block"></span>
            <span class="h-2.5 w-2.5 rounded-full bg-amber-500/80 inline-block"></span>
            <span class="h-2.5 w-2.5 rounded-full bg-emerald-500/80 inline-block"></span>
          </div>
          ${titleHtml}
          <span class="shrink-0 rounded border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 text-[11px] font-mono font-semibold tracking-wider text-teal-300">
            ${langLabel}
          </span>
          <span class="hidden sm:inline shrink-0 text-[11px] font-mono text-slate-500">
            ${lineCount} ${lineCount === 1 ? "line" : "lines"}
          </span>
        </div>
        <div class="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            class="code-wrap-btn inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/60 px-2 py-1 text-xs font-medium text-slate-300 transition-all hover:border-teal-400 hover:bg-slate-800 hover:text-teal-300 focus:outline-none focus:ring-1 focus:ring-teal-400"
            aria-pressed="false"
            aria-label="Toggle word wrap"
            title="Toggle word wrap"
          >
            <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 7h18M3 12h15a3 3 0 110 6h-4m0 0l2-2m-2 2l2 2M3 17h7" />
            </svg>
            <span class="wrap-label hidden sm:inline">Wrap</span>
          </button>
          ${expandButtonHtml}
          <button
            type="button"
            class="copy-code-btn inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-800/60 px-2.5 py-1 text-xs font-medium text-slate-300 transition-all hover:border-teal-400 hover:bg-slate-800 hover:text-teal-300 focus:outline-none focus:ring-1 focus:ring-teal-400"
            data-code="${encodedCopy}"
            aria-label="Copy code to clipboard"
          >
            <svg class="copy-icon h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <svg class="check-icon hidden h-3.5 w-3.5 text-teal-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span class="copy-label">Copy</span>
          </button>
        </div>
      </div>
      <div class="code-block-body relative">
        <pre class="code-block-pre overflow-x-auto py-4 font-mono text-[13px] md:text-sm leading-6 text-slate-200 selection:bg-teal-500/30"><code class="hljs block${validLang ? ` language-${validLang}` : ""}">${linesHtml}</code></pre>
        ${fadeOverlayHtml}
      </div>
    </div>
  `;
}
