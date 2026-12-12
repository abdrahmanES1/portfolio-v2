import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { Marked, type Tokens } from "marked";
import { escapeHtml, renderRichCodeBlock } from "./code-block";

const postsDirectory = path.join(process.cwd(), "content/posts");

export interface TocHeading {
  id: string;
  text: string;
  depth: number;
}

export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  draft?: boolean;
  category: "AI" | "Software" | "Data Science";
  tags: string[];
  readingTime: string;
  coverImage?: string;
  author: string;
}

export interface BlogRagSection {
  slug: string;
  postTitle: string;
  sectionTitle: string;
  anchorId: string;
  category: string;
  tags: string[];
  text: string;
}

interface BlogPost extends BlogPostMeta {
  contentHtml: string;
  rawContent: string;
  headings: TocHeading[];
}

type CalloutType = "note" | "tip" | "important" | "warning" | "caution";

const CALLOUT_LABELS: Record<CalloutType, string> = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
};

const CALLOUT_ICONS: Record<CalloutType, string> = {
  note: '<svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>',
  tip: '<svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>',
  important:
    '<svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>',
  warning:
    '<svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>',
  caution:
    '<svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z" /></svg>',
};

function isDraftHidden(draft?: unknown): boolean {
  return Boolean(draft) && process.env.NODE_ENV === "production";
}

function slugifyHeading(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "section";
}

function stripHtmlAndDecode(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function createMarkdownParser(headings: TocHeading[]): Marked {
  const instance = new Marked();
  const renderer = new instance.Renderer();
  const slugCounts = new Map<string, number>();

  renderer.code = function (token: Tokens.Code) {
    return renderRichCodeBlock(token.text || "", token.lang || "");
  };

  renderer.heading = function (token: Tokens.Heading) {
    const inlineHtml = this.parser.parseInline(token.tokens);
    const plainText = stripHtmlAndDecode(inlineHtml);
    const baseId = slugifyHeading(plainText);
    const count = slugCounts.get(baseId) ?? 0;
    slugCounts.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    if (token.depth === 2 || token.depth === 3) {
      headings.push({ id, text: plainText, depth: token.depth });
    }

    return `<h${token.depth} id="${id}" class="group/heading scroll-mt-24">${inlineHtml}<a href="#${id}" class="heading-anchor" aria-label="Link to ${escapeHtml(plainText)}">#</a></h${token.depth}>`;
  };

  renderer.blockquote = function (token: Tokens.Blockquote) {
    const bodyHtml = this.parser.parse(token.tokens);
    const match =
      /^<p>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\s*<br\s*\/?>\s*|\s+|\s*<\/p>)/i.exec(
        bodyHtml
      );

    if (!match) {
      return `<blockquote>${bodyHtml}</blockquote>`;
    }

    const type = match[1].toLowerCase() as CalloutType;
    const isSelfClosingParagraph = match[0].trimEnd().endsWith("</p>");
    const replacement = isSelfClosingParagraph ? "" : "<p>";
    const cleanedBody = (replacement + bodyHtml.slice(match[0].length)).trim();

    return `
      <aside class="callout callout--${type}" role="note">
        <div class="callout-title">
          ${CALLOUT_ICONS[type]}
          <span>${CALLOUT_LABELS[type]}</span>
        </div>
        <div class="callout-body">${cleanedBody}</div>
      </aside>
    `;
  };

  renderer.link = function (token: Tokens.Link) {
    const rawHref = (token.href || "#").trim();
    const href = /^(?:javascript|data|vbscript):/i.test(rawHref)
      ? "#"
      : rawHref;
    const title = token.title || "";
    const text = this.parser.parseInline(token.tokens);
    const isExternal = href.startsWith("http");
    const attributes = isExternal
      ? 'target="_blank" rel="noopener noreferrer"'
      : "";
    const titleAttr = title ? `title="${escapeHtml(title)}"` : "";

    return `<a href="${escapeHtml(href)}" ${titleAttr} ${attributes} class="font-medium text-teal-300 underline underline-offset-4 hover:text-teal-200 transition-colors">${text}</a>`;
  };

  renderer.image = function (token: Tokens.Image) {
    const href = token.href || "";
    const title = token.title || "";
    const text = token.text || "";

    return `
      <figure class="my-8">
        <img src="${escapeHtml(href)}" alt="${escapeHtml(text)}" class="rounded-xl border border-slate-700/60 shadow-lg max-w-full h-auto mx-auto" loading="lazy" />
        ${title ? `<figcaption class="mt-2 text-center text-xs text-slate-400 italic">${escapeHtml(title)}</figcaption>` : ""}
      </figure>
    `;
  };

  instance.use({ renderer });
  return instance;
}

function ensurePostsDirectory() {
  if (!fs.existsSync(postsDirectory)) {
    fs.mkdirSync(postsDirectory, { recursive: true });
  }
}

function resolvePostPath(slug: string): string | null {
  const realSlug = slug.replace(/\.mdx?$/, "");
  const mdxPath = path.join(postsDirectory, `${realSlug}.mdx`);
  if (fs.existsSync(mdxPath)) return mdxPath;

  const mdPath = path.join(postsDirectory, `${realSlug}.md`);
  if (fs.existsSync(mdPath)) return mdPath;

  return null;
}

export function getPostSlugs(): string[] {
  ensurePostsDirectory();
  const fileNames = fs.readdirSync(postsDirectory);
  const slugs = fileNames
    .filter((file) => file.endsWith(".md") || file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx?$/, ""));

  return slugs.filter((slug) => {
    const fullPath = resolvePostPath(slug);
    if (!fullPath) return false;
    const { data } = matter(fs.readFileSync(fullPath, "utf8"));
    return !isDraftHidden(data.draft);
  });
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  ensurePostsDirectory();
  const realSlug = slug.replace(/\.mdx?$/, "");
  const fullPath = resolvePostPath(realSlug);

  if (!fullPath) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  if (isDraftHidden(data.draft)) {
    return null;
  }

  const time = readingTime(content);
  const headings: TocHeading[] = [];
  const parser = createMarkdownParser(headings);
  const contentHtml = await parser.parse(content);

  const date = data.date
    ? new Date(data.date).toISOString().split("T")[0]
    : new Date().toISOString().split("T")[0];
  const updated = data.updated
    ? new Date(data.updated).toISOString().split("T")[0]
    : undefined;

  return {
    slug: realSlug,
    title: data.title || realSlug,
    description: data.description || "",
    date,
    updated,
    draft: Boolean(data.draft),
    category: data.category || "Software",
    tags: Array.isArray(data.tags) ? data.tags : [],
    readingTime: time.text || "3 min read",
    coverImage: data.coverImage || undefined,
    author: data.author || "Abderrahman ES-SEBYITY",
    contentHtml,
    rawContent: content,
    headings,
  };
}

export async function getAllPosts(): Promise<BlogPostMeta[]> {
  const slugs = getPostSlugs();
  const posts = await Promise.all(
    slugs.map(async (slug) => {
      const post = await getPostBySlug(slug);
      if (!post) return null;
      const meta: BlogPostMeta = {
        slug: post.slug,
        title: post.title,
        description: post.description,
        date: post.date,
        updated: post.updated,
        draft: post.draft,
        category: post.category,
        tags: post.tags,
        readingTime: post.readingTime,
        coverImage: post.coverImage,
        author: post.author,
      };
      return meta;
    })
  );

  return (posts.filter(Boolean) as BlogPostMeta[]).sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

/** Score and return related posts by shared category and overlapping tags. */
export function getRelatedPosts(
  currentPost: BlogPostMeta,
  allPosts: BlogPostMeta[],
  limit = 2
): BlogPostMeta[] {
  const currentTags = new Set(currentPost.tags.map((t) => t.toLowerCase()));

  return allPosts
    .filter((candidate) => candidate.slug !== currentPost.slug)
    .map((candidate) => {
      let score = candidate.category === currentPost.category ? 3 : 0;
      for (const tag of candidate.tags) {
        if (currentTags.has(tag.toLowerCase())) {
          score += 2;
        }
      }
      return { candidate, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (
        new Date(b.candidate.date).getTime() -
        new Date(a.candidate.date).getTime()
      );
    })
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

function stripMarkdownToProse(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^\s*>\s*\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/gim, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/^\s*[-*_]{3,}\s*$/gm, " ")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Extract section-level prose chunks with matching heading anchor IDs for RAG. */
export async function getBlogRagSections(): Promise<BlogRagSection[]> {
  const slugs = getPostSlugs();
  const sections: BlogRagSection[] = [];

  for (const slug of slugs) {
    const post = await getPostBySlug(slug);
    if (!post) continue;

    const lines = post.rawContent.replace(/\r\n/g, "\n").split("\n");
    const slugCounts = new Map<string, number>();

    let currentTitle = "Overview";
    let currentAnchor = "";
    let buffer: string[] = [];
    let inFence = false;

    const flush = () => {
      const text = stripMarkdownToProse(buffer.join("\n"));
      if (text.length >= 40) {
        sections.push({
          slug: post.slug,
          postTitle: post.title,
          sectionTitle: currentTitle,
          anchorId: currentAnchor,
          category: post.category,
          tags: post.tags,
          text,
        });
      }
      buffer = [];
    };

    for (const line of lines) {
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        buffer.push(line);
        continue;
      }

      if (!inFence) {
        const headingMatch = /^(#{2,3})\s+(.+)$/.exec(line);
        if (headingMatch) {
          flush();
          const rawHeading = stripMarkdownToProse(headingMatch[2]);
          const baseId = slugifyHeading(rawHeading);
          const count = slugCounts.get(baseId) ?? 0;
          slugCounts.set(baseId, count + 1);
          currentAnchor = count === 0 ? baseId : `${baseId}-${count + 1}`;
          currentTitle = rawHeading;
          continue;
        }
      }

      buffer.push(line);
    }

    flush();
  }

  return sections;
}
