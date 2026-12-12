import { caseStudies } from "@/app/data/case-studies";
import { education, experiences, projects, skills } from "@/app/data";
import type { BlogPostMeta } from "@/lib/blog";

interface RagChunk {
  id: string;
  kind: "Case Study" | "Project" | "Experience" | "Blog" | "Skills" | "Education";
  title: string;
  summary: string;
  body: string;
  tags: string[];
  href: string;
}

interface RagTraceItem {
  id: string;
  title: string;
  kind: RagChunk["kind"];
  href: string;
  bm25Score: number;
  bm25Rank: number | null;
  conceptScore: number;
  conceptRank: number | null;
  rrfScore: number;
  matchedTerms: string[];
}

interface RagCitation {
  index: number;
  id: string;
  title: string;
  kind: RagChunk["kind"];
  summary: string;
  href: string;
  rrfScore: number;
}

interface RagResponse {
  query: string;
  routedIntent: string;
  expandedTerms: string[];
  rrfK: number;
  abstained: boolean;
  answer: string;
  citations: RagCitation[];
  trace: RagTraceItem[];
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "did",
  "do",
  "does",
  "for",
  "from",
  "have",
  "how",
  "i",
  "in",
  "is",
  "it",
  "me",
  "my",
  "of",
  "on",
  "or",
  "the",
  "to",
  "use",
  "using",
  "was",
  "what",
  "which",
  "with",
  "you",
  "your",
]);

const SYNONYM_GROUPS: string[][] = [
  ["darija", "arabizi", "arabic", "moroccan", "french", "multilingual", "nlp"],
  ["rag", "retrieval", "hybrid", "bm25", "bge", "rerank", "reranking", "rrf", "nli", "citation", "grounding", "abstain"],
  ["llm", "slm", "qlora", "unsloth", "mistral", "gemini", "distillation", "finetuning", "factchecking"],
  ["drift", "monitoring", "ks", "psi", "wasserstein", "river", "halfspacetrees", "streaming", "online", "anomaly"],
  ["agent", "agents", "multiagent", "xmpp", "consensus", "heartbeat", "chaos", "fault"],
  ["nextjs", "react", "typescript", "seo", "ssr", "ssg", "sitemap", "metadata", "performance", "blog"],
  ["django", "python", "fastapi", "flask", "nodejs", "express", "mongodb", "postgresql", "fullstack", "erp"],
  ["gpu", "local", "openweights", "docker", "pytorch", "tensorflow", "vgg16", "cnn", "mri"],
];

const SYNONYM_MAP = new Map<string, string[]>();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    SYNONYM_MAP.set(
      term,
      group.filter((other) => other !== term)
    );
  }
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/-/g, "")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function expandQueryTokens(tokens: string[]): string[] {
  const expanded = new Set<string>(tokens);
  for (const token of tokens) {
    const synonyms = SYNONYM_MAP.get(token);
    if (synonyms) {
      for (const syn of synonyms.slice(0, 4)) {
        expanded.add(syn);
      }
    }
  }
  return Array.from(expanded);
}

function detectIntent(tokens: string[]): string {
  const tokenSet = new Set(tokens);
  if (
    ["rag", "bm25", "rrf", "darija", "arabizi", "nli", "reranking", "llm", "slm", "qlora"].some(
      (t) => tokenSet.has(t)
    )
  ) {
    return "Agentic AI & RAG";
  }
  if (
    ["drift", "anomaly", "multiagent", "xmpp", "river", "halfspacetrees", "cnn", "mri"].some(
      (t) => tokenSet.has(t)
    )
  ) {
    return "ML & Distributed Systems";
  }
  if (
    ["nextjs", "react", "django", "nodejs", "typescript", "seo", "blog", "erp"].some(
      (t) => tokenSet.has(t)
    )
  ) {
    return "Full-Stack Engineering";
  }
  if (
    ["experience", "intern", "freelance", "education", "university", "degree", "skills"].some(
      (t) => tokenSet.has(t)
    )
  ) {
    return "Experience & Education";
  }
  return "General Portfolio";
}

function buildCorpus(posts: BlogPostMeta[]): RagChunk[] {
  const chunks: RagChunk[] = [];

  for (const study of caseStudies) {
    const metricsSummary = study.benchmarks
      .map((b) => `${b.label}: ${b.value} (${b.sublabel})`)
      .join(". ");
    const stagesSummary = study.stages
      .map((s) => `${s.title}: ${s.implementation}`)
      .join(" ");

    chunks.push({
      id: `case-study-${study.slug}`,
      kind: "Case Study",
      title: study.title,
      summary: `${study.tagline} Key metrics — ${study.benchmarks
        .slice(0, 2)
        .map((b) => `${b.label}: ${b.value}`)
        .join("; ")}.`,
      body: `${study.title} ${study.tagline} ${study.problem} ${metricsSummary} ${stagesSummary} ${study.technologies.join(" ")}`,
      tags: study.technologies,
      href: `/projects/${study.slug}`,
    });
  }

  for (const project of projects) {
    if (project.caseStudySlug) continue; // Covered with richer detail above
    const desc = Array.isArray(project.description)
      ? project.description.join(" ")
      : project.description;

    chunks.push({
      id: `project-${project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      kind: "Project",
      title: project.title,
      summary: Array.isArray(project.description)
        ? project.description[0] || desc
        : desc,
      body: `${project.title} ${desc} ${project.technologies.join(" ")}`,
      tags: project.technologies,
      href: project.url || "/#projects",
    });
  }

  for (const exp of experiences) {
    const desc = Array.isArray(exp.description)
      ? exp.description.join(" ")
      : exp.description;

    chunks.push({
      id: `exp-${exp.place.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${exp.period.slice(0, 4)}`,
      kind: "Experience",
      title: `${exp.position} at ${exp.place} (${exp.period})`,
      summary: Array.isArray(exp.description)
        ? exp.description[0] || desc
        : desc,
      body: `${exp.position} ${exp.place} ${exp.period} ${desc} ${exp.technologies.join(" ")}`,
      tags: exp.technologies,
      href: "/#experience",
    });
  }

  for (const post of posts) {
    chunks.push({
      id: `blog-${post.slug}`,
      kind: "Blog",
      title: post.title,
      summary: post.description,
      body: `${post.title} ${post.description} ${post.category} ${post.tags.join(" ")}`,
      tags: post.tags,
      href: `/blog/${post.slug}`,
    });
  }

  for (const category of skills) {
    chunks.push({
      id: `skills-${category.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      kind: "Skills",
      title: `Technical Skills: ${category.title}`,
      summary: category.skills.join(", "),
      body: `skills ${category.title} ${category.skills.join(" ")}`,
      tags: category.skills,
      href: "/#skills",
    });
  }

  for (const edu of education) {
    chunks.push({
      id: `edu-${edu.school.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      kind: "Education",
      title: `${edu.degree} — ${edu.school}`,
      summary: edu.description || `${edu.period} at ${edu.school}`,
      body: `education degree university ${edu.degree} ${edu.school} ${edu.period} ${edu.description || ""}`,
      tags: [edu.period],
      href: "/#education",
    });
  }

  return chunks;
}

/** Run client-side hybrid BM25 + semantic-concept retrieval with RRF fusion. */
export function runPortfolioRag(
  query: string,
  posts: BlogPostMeta[],
  rrfK = 60
): RagResponse {
  const trimmedQuery = query.trim();
  const baseTokens = tokenize(trimmedQuery);
  const expandedTerms = expandQueryTokens(baseTokens);
  const routedIntent = detectIntent(expandedTerms);

  if (baseTokens.length === 0) {
    return {
      query: trimmedQuery,
      routedIntent,
      expandedTerms: [],
      rrfK,
      abstained: true,
      answer:
        "Enter a question or pick one of the example prompts to inspect hybrid BM25 + concept retrieval over my portfolio.",
      citations: [],
      trace: [],
    };
  }

  const corpus = buildCorpus(posts);
  const N = corpus.length;

  // Tokenize corpus documents
  const docTokens = corpus.map((chunk) => tokenize(chunk.body));
  const titleTokens = corpus.map((chunk) => new Set(tokenize(chunk.title)));
  const tagTokens = corpus.map((chunk) => new Set(tokenize(chunk.tags.join(" "))));

  const avgDocLen =
    docTokens.reduce((sum, tokens) => sum + tokens.length, 0) / Math.max(1, N);

  // Document frequency for BM25 IDF
  const docFreq = new Map<string, number>();
  for (const tokens of docTokens) {
    const unique = new Set(tokens);
    for (const term of unique) {
      docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
    }
  }

  const k1 = 1.5;
  const b = 0.75;

  const scored = corpus.map((chunk, idx) => {
    const tokens = docTokens[idx];
    const dl = tokens.length || 1;
    const tfMap = new Map<string, number>();
    for (const t of tokens) {
      tfMap.set(t, (tfMap.get(t) ?? 0) + 1);
    }

    // 1. Sparse BM25 score (exact query tokens weighted 1.0, expanded synonyms 0.45)
    let bm25Score = 0;
    const matchedTerms = new Set<string>();

    for (const term of expandedTerms) {
      const tf = tfMap.get(term) ?? 0;
      if (tf === 0) continue;

      const isDirect = baseTokens.includes(term);
      if (isDirect) matchedTerms.add(term);

      const df = docFreq.get(term) ?? 0;
      const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
      const tfNorm = (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (dl / avgDocLen)));
      bm25Score += idf * tfNorm * (isDirect ? 1.0 : 0.45);
    }

    // 2. Semantic-Concept overlap score (title + tag weighted cosine similarity)
    let conceptHits = 0;
    for (const term of expandedTerms) {
      const inTitle = titleTokens[idx].has(term) ? 1.6 : 0;
      const inTags = tagTokens[idx].has(term) ? 1.3 : 0;
      const inBody = tfMap.has(term) ? 0.6 : 0;
      const weight = Math.max(inTitle, inTags, inBody);
      if (weight > 0) {
        conceptHits += weight * (baseTokens.includes(term) ? 1.0 : 0.7);
        matchedTerms.add(term);
      }
    }
    const conceptScore =
      conceptHits / Math.sqrt(Math.max(1, expandedTerms.length) * 3.2);

    return {
      chunk,
      bm25Score,
      conceptScore,
      matchedTerms: Array.from(matchedTerms),
    };
  });

  // Rank sparse BM25
  const bm25Ranked = [...scored]
    .filter((item) => item.bm25Score > 0)
    .sort((a, b) => b.bm25Score - a.bm25Score);
  const bm25RankMap = new Map<string, number>();
  bm25Ranked.forEach((item, index) => {
    bm25RankMap.set(item.chunk.id, index + 1);
  });

  // Rank semantic-concept
  const conceptRanked = [...scored]
    .filter((item) => item.conceptScore > 0)
    .sort((a, b) => b.conceptScore - a.conceptScore);
  const conceptRankMap = new Map<string, number>();
  conceptRanked.forEach((item, index) => {
    conceptRankMap.set(item.chunk.id, index + 1);
  });

  // Reciprocal Rank Fusion
  const trace: RagTraceItem[] = scored
    .map((item) => {
      const bm25Rank = bm25RankMap.get(item.chunk.id) ?? null;
      const conceptRank = conceptRankMap.get(item.chunk.id) ?? null;
      const rrfScore =
        (bm25Rank !== null ? 1 / (rrfK + bm25Rank) : 0) +
        (conceptRank !== null ? 1 / (rrfK + conceptRank) : 0);

      return {
        id: item.chunk.id,
        title: item.chunk.title,
        kind: item.chunk.kind,
        href: item.chunk.href,
        bm25Score: Number(item.bm25Score.toFixed(3)),
        bm25Rank,
        conceptScore: Number(item.conceptScore.toFixed(3)),
        conceptRank,
        rrfScore: Number(rrfScore.toFixed(5)),
        matchedTerms: item.matchedTerms,
      };
    })
    .filter((item) => item.rrfScore > 0)
    .sort((a, b) => b.rrfScore - a.rrfScore)
    .slice(0, 6);

  const topItem = trace[0];
  if (!topItem || (topItem.bm25Score < 0.25 && topItem.conceptScore < 0.2)) {
    return {
      query: trimmedQuery,
      routedIntent,
      expandedTerms,
      rrfK,
      abstained: true,
      answer:
        "No high-confidence match was found in the portfolio corpus for that query. Rather than guessing, this retriever abstains — try asking about Agentic RAG, Arabizi/Darija NLP, Mistral-Nemo fine-tuning, multi-agent anomaly detection, or Next.js/Django experience.",
      citations: [],
      trace,
    };
  }

  const chunkMap = new Map(corpus.map((c) => [c.id, c]));
  const topCitations: RagCitation[] = trace.slice(0, 3).map((item, index) => {
    const chunk = chunkMap.get(item.id)!;
    return {
      index: index + 1,
      id: chunk.id,
      title: chunk.title,
      kind: chunk.kind,
      summary: chunk.summary,
      href: chunk.href,
      rrfScore: item.rrfScore,
    };
  });

  const lead = topCitations[0];
  const answer = `${lead.summary}${
    topCitations.length > 1
      ? ` Supporting evidence also spans ${topCitations
          .slice(1)
          .map((c) => `${c.title} [${c.index}]`)
          .join(" and ")}.`
      : ""
  }`;

  return {
    query: trimmedQuery,
    routedIntent,
    expandedTerms,
    rrfK,
    abstained: false,
    answer,
    citations: topCitations,
    trace,
  };
}
