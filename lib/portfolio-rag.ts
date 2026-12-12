import { caseStudies } from "@/app/data/case-studies";
import { certifications, education, experiences, projects, skills } from "@/app/data";
import { PROFILE } from "@/app/data/profile";
import type { BlogPostMeta, BlogRagSection } from "@/lib/blog";
import { AUTHOR_EMAIL, RESUMES, SOCIALS } from "@/lib/site";

interface RagChunk {
  id: string;
  groupKey: string;
  kind:
    | "Profile"
    | "Services"
    | "Contact"
    | "Résumé"
    | "Case Study"
    | "Project"
    | "Experience"
    | "Blog"
    | "Skills"
    | "Education";
  title: string;
  summary: string;
  body: string;
  tags: string[];
  href: string;
}

interface FuzzyCorrection {
  from: string;
  to: string;
}

interface RagTraceItem {
  id: string;
  title: string;
  kind: RagChunk["kind"];
  href: string;
  bm25fScore: number;
  bm25fRank: number | null;
  cosineScore: number;
  cosineRank: number | null;
  rrfScore: number;
  rerankScore: number;
  coverage: number;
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
  corpusSize: number;
  fuzzyCorrections: FuzzyCorrection[];
  expandedTerms: string[];
  rrfK: number;
  confidence: "high" | "medium" | "low";
  abstained: boolean;
  answer: string;
  citations: RagCitation[];
  trace: RagTraceItem[];
}

const STOP_WORDS = new Set([
  "a",
  "about",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "can",
  "could",
  "did",
  "do",
  "does",
  "for",
  "from",
  "have",
  "he",
  "his",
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
  "see",
  "tell",
  "the",
  "to",
  "use",
  "using",
  "was",
  "what",
  "where",
  "which",
  "who",
  "why",
  "with",
  "would",
  "you",
  "your",
]);

const SYNONYM_GROUPS: string[][] = [
  ["abderrahman", "essebyity", "bio", "profile", "about", "morocco", "marrakesh", "based", "location", "who"],
  ["service", "services", "freelance", "consulting", "contract", "client", "clients", "mvp", "build", "offer", "availability", "available", "saas", "cloud"],
  ["contact", "email", "reach", "hire", "connect", "linkedin", "github", "social", "message"],
  ["cv", "resume", "pdf", "curriculum", "download"],
  ["education", "degree", "university", "master", "bachelor", "certificate", "coursera", "cadi", "ayyad", "safi", "essaouira"],
  ["experience", "work", "job", "intern", "internship", "freelance", "company", "career", "erp"],
  ["blog", "article", "articles", "post", "posts", "writing", "rss", "guide"],
  ["darija", "arabizi", "arabic", "moroccan", "french", "multilingual", "nlp"],
  ["rag", "retrieval", "hybrid", "bm25", "bge", "rerank", "reranking", "rrf", "reciprocal", "fusion", "nli", "citation", "grounding", "abstain"],
  ["llm", "slm", "qlora", "unsloth", "mistral", "gemini", "distillation", "finetuning", "factchecking", "zenodo", "doi"],
  ["drift", "monitoring", "ks", "psi", "wasserstein", "river", "halfspacetrees", "streaming", "online", "anomaly"],
  ["agent", "agents", "multiagent", "xmpp", "consensus", "heartbeat", "chaos", "fault"],
  ["nextjs", "react", "typescript", "seo", "ssr", "ssg", "sitemap", "metadata", "performance", "magicui"],
  ["django", "python", "fastapi", "flask", "nodejs", "express", "mongodb", "postgresql", "docker", "fullstack"],
  ["gpu", "local", "openweights", "pytorch", "tensorflow", "vgg16", "cnn", "mri", "fid"],
];

function foldAccents(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function stemToken(token: string): string {
  if (token.length <= 4) return token;
  if (token.endsWith("ies") && token.length > 5) {
    return `${token.slice(0, -3)}y`;
  }
  if (token.endsWith("ing") && token.length > 6) {
    return token.slice(0, -3);
  }
  if (token.endsWith("ed") && token.length > 5) {
    return token.slice(0, -2);
  }
  if (token.endsWith("es") && token.length > 5 && !token.endsWith("sses")) {
    return token.slice(0, -2);
  }
  if (token.endsWith("s") && !token.endsWith("ss") && token.length > 4) {
    return token.slice(0, -1);
  }
  return token;
}

function normalizeAndTokenize(text: string): string[] {
  return foldAccents(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/-/g, "")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function normalizePhraseText(text: string): string {
  return foldAccents(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STEMMED_SYNONYM_MAP = new Map<string, string[]>();
for (const group of SYNONYM_GROUPS) {
  const stemmedGroup = Array.from(new Set(group.map((t) => stemToken(t))));
  for (const term of stemmedGroup) {
    STEMMED_SYNONYM_MAP.set(
      term,
      stemmedGroup.filter((other) => other !== term)
    );
  }
}

function charTrigrams(tokens: string[]): string[] {
  const grams: string[] = [];
  for (const token of tokens) {
    if (token.length < 3) continue;
    const padded = `^${token}$`;
    for (let i = 0; i <= padded.length - 3; i++) {
      grams.push(padded.slice(i, i + 3));
    }
  }
  return grams;
}

function levenshteinAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;

  let i = 0;
  let j = 0;
  let edits = 0;

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (a.length > b.length) {
      i += 1;
    } else if (b.length > a.length) {
      j += 1;
    } else {
      i += 1;
      j += 1;
    }
  }
  if (i < a.length || j < b.length) edits += 1;
  return edits <= 1;
}

function detectIntent(
  rawTokens: string[],
  expandedStemmed: string[]
): { intent: string; preferredKinds: Set<RagChunk["kind"]> } {
  const all = new Set([...rawTokens, ...expandedStemmed]);

  if (
    ["servic", "freelanc", "consult", "contract", "client", "mvp", "offer", "availabil"].some(
      (t) => all.has(t)
    )
  ) {
    return {
      intent: "Client Services",
      preferredKinds: new Set(["Services", "Case Study", "Contact"]),
    };
  }
  if (
    ["cv", "resum", "pdf", "contact", "email", "hire", "reach", "linkedin", "github"].some(
      (t) => all.has(t)
    )
  ) {
    return {
      intent: "Contact & Résumés",
      preferredKinds: new Set(["Contact", "Résumé"]),
    };
  }
  if (
    ["who", "bio", "profil", "about", "morocco", "based", "locat", "abderrahman"].some(
      (t) => all.has(t)
    ) &&
    !["rag", "drift", "django", "nextjs", "anomaly"].some((t) => all.has(t))
  ) {
    return {
      intent: "Profile & Bio",
      preferredKinds: new Set(["Profile", "Education"]),
    };
  }
  if (
    ["rag", "bm25", "rrf", "darija", "arabizi", "nli", "rerank", "qlora", "mistral", "slm"].some(
      (t) => all.has(t)
    )
  ) {
    return {
      intent: "Agentic AI & RAG",
      preferredKinds: new Set(["Case Study", "Blog"]),
    };
  }
  if (
    ["drift", "anomaly", "multiagent", "xmpp", "river", "halfspacetrees", "cnn", "mri"].some(
      (t) => all.has(t)
    )
  ) {
    return {
      intent: "ML & Distributed Systems",
      preferredKinds: new Set(["Case Study", "Blog", "Project"]),
    };
  }
  if (
    ["experienc", "work", "intern", "educat", "universit", "degre", "certif"].some(
      (t) => all.has(t)
    )
  ) {
    return {
      intent: "Experience & Education",
      preferredKinds: new Set(["Experience", "Education"]),
    };
  }
  if (
    ["skill", "stack", "databas", "docker", "postgresql", "mongodb", "languag"].some(
      (t) => all.has(t)
    )
  ) {
    return {
      intent: "Skills & Stack",
      preferredKinds: new Set(["Skills", "Experience", "Project"]),
    };
  }
  if (
    ["nextjs", "react", "django", "nodejs", "typescript", "seo", "erp"].some(
      (t) => all.has(t)
    )
  ) {
    return {
      intent: "Full-Stack Engineering",
      preferredKinds: new Set(["Experience", "Project", "Blog"]),
    };
  }
  if (["blog", "articl", "post", "write", "rss"].some((t) => all.has(t))) {
    return {
      intent: "Technical Writing",
      preferredKinds: new Set(["Blog"]),
    };
  }

  return {
    intent: "General Portfolio",
    preferredKinds: new Set(),
  };
}

function buildFullCorpus(
  posts: BlogPostMeta[],
  blogSections: BlogRagSection[]
): RagChunk[] {
  const chunks: RagChunk[] = [];

  // 1. Profile / Bio (from canonical PROFILE)
  chunks.push({
    id: "profile-bio",
    groupKey: "profile-bio",
    kind: "Profile",
    title: `About ${PROFILE.name} — ${PROFILE.headline}`,
    summary: PROFILE.aboutParagraphs.join(" "),
    body: `${PROFILE.name} ${PROFILE.headline} ${PROFILE.location} ${PROFILE.languages.join(" ")} ${PROFILE.availability} ${PROFILE.aboutParagraphs.join(" ")}`,
    tags: ["About", "Bio", "Profile", "Morocco", "Full-Stack", "Data Scientist"],
    href: "/#about",
  });

  // 2. Client Services (from canonical PROFILE.services)
  for (const service of PROFILE.services) {
    chunks.push({
      id: service.id,
      groupKey: service.id,
      kind: "Services",
      title: `Service: ${service.title}`,
      summary: `${service.description} Key deliverables: ${service.deliverables.join(", ")}.`,
      body: `client services freelance consulting contract hire build ${service.title} ${service.description} ${service.deliverables.join(" ")} ${PROFILE.availability}`,
      tags: ["Services", "Freelance", "Client", ...service.deliverables],
      href: "/#about",
    });
  }

  // 3. Contact & Socials
  chunks.push({
    id: "contact-socials",
    groupKey: "contact-socials",
    kind: "Contact",
    title: "Contact, Email & Social Links",
    summary: `You can reach ${PROFILE.name} directly by email at ${AUTHOR_EMAIL} (${PROFILE.availability}), or connect on LinkedIn and GitHub.`,
    body: `Contact reach out hire connect email ${AUTHOR_EMAIL} LinkedIn ${SOCIALS.linkedin} GitHub ${SOCIALS.github} ${PROFILE.availability}`,
    tags: ["Contact", "Email", "LinkedIn", "GitHub", "Hire"],
    href: "/#about",
  });

  // 4. Résumés
  chunks.push({
    id: "resume-swe",
    groupKey: "resume-swe",
    kind: "Résumé",
    title: RESUMES.swe.label,
    summary:
      "Downloadable Software Engineering CV covering React, Next.js, TypeScript, Node.js, Django, and full-stack ERP/web systems.",
    body: `${RESUMES.swe.label} CV PDF download React Next.js TypeScript Node.js Django REST full-stack developer experience.`,
    tags: ["Résumé", "CV", "PDF", "Software Engineering"],
    href: RESUMES.swe.href,
  });

  chunks.push({
    id: "resume-ds",
    groupKey: "resume-ds",
    kind: "Résumé",
    title: RESUMES.dataScience.label,
    summary:
      "Downloadable Data Science & AI CV covering Agentic RAG, LLM fine-tuning (QLoRA), streaming ML, PyTorch, TensorFlow, and MLOps.",
    body: `${RESUMES.dataScience.label} Machine Learning Resume CV PDF download Agentic RAG LLM QLoRA PyTorch TensorFlow River MLOps.`,
    tags: ["Résumé", "CV", "PDF", "Data Science", "AI"],
    href: RESUMES.dataScience.href,
  });

  // 5. Technical Blog Overview + Sections
  chunks.push({
    id: "blog-overview",
    groupKey: "blog-overview",
    kind: "Blog",
    title: "Technical Blog & RSS Feed",
    summary: `The technical blog covers ${posts.length} deep-dive articles across AI, Data Science, and Software Engineering, with an automated RSS feed at /feed.xml.`,
    body: `Technical blog articles insights guides RSS feed AI Software Data Science ${posts.map((p) => p.title).join(" ")}`,
    tags: ["Blog", "Articles", "RSS", "Writing"],
    href: "/blog",
  });

  for (const sec of blogSections) {
    const href = sec.anchorId
      ? `/blog/${sec.slug}#${sec.anchorId}`
      : `/blog/${sec.slug}`;
    chunks.push({
      id: `blog-sec-${sec.slug}-${sec.anchorId || "intro"}`,
      groupKey: `blog-${sec.slug}`,
      kind: "Blog",
      title: `${sec.postTitle} — ${sec.sectionTitle}`,
      summary: sec.text,
      body: `${sec.postTitle} ${sec.sectionTitle} ${sec.category} ${sec.tags.join(" ")} ${sec.text}`,
      tags: sec.tags,
      href,
    });
  }

  if (blogSections.length === 0) {
    for (const post of posts) {
      chunks.push({
        id: `blog-${post.slug}`,
        groupKey: `blog-${post.slug}`,
        kind: "Blog",
        title: post.title,
        summary: post.description,
        body: `${post.title} ${post.description} ${post.category} ${post.tags.join(" ")}`,
        tags: post.tags,
        href: `/blog/${post.slug}`,
      });
    }
  }

  // 6. Flagship Case Studies
  for (const study of caseStudies) {
    const metricsSummary = study.benchmarks
      .map((b) => `${b.label}: ${b.value} (${b.sublabel})`)
      .join(". ");
    const stagesSummary = study.stages
      .map((s) => `${s.title}: ${s.implementation}`)
      .join(" ");

    chunks.push({
      id: `case-study-${study.slug}`,
      groupKey: `case-study-${study.slug}`,
      kind: "Case Study",
      title: study.title,
      summary: `${study.tagline} ${study.benchmarks
        .slice(0, 3)
        .map((b) => `${b.label}: ${b.value} (${b.sublabel})`)
        .join(". ")}.`,
      body: `${study.title} ${study.tagline} ${study.problem} ${metricsSummary} ${stagesSummary} ${study.takeaways.join(" ")} ${study.technologies.join(" ")}`,
      tags: study.technologies,
      href: `/projects/${study.slug}`,
    });
  }

  // 7. Other Projects
  for (const project of projects) {
    if (project.caseStudySlug) continue;
    const desc = Array.isArray(project.description)
      ? project.description.join(" ")
      : project.description;

    chunks.push({
      id: project.id,
      groupKey: project.id,
      kind: "Project",
      title: project.title,
      summary: project.summary || desc,
      body: `${project.title} ${project.summary || ""} ${desc} ${project.technologies.join(" ")}`,
      tags: project.technologies,
      href: project.url || "/#projects",
    });
  }

  // 8. Work Experience (using stable exp.id)
  for (const exp of experiences) {
    const desc = Array.isArray(exp.description)
      ? exp.description.join(" ")
      : exp.description;

    chunks.push({
      id: exp.id,
      groupKey: exp.id,
      kind: "Experience",
      title: `${exp.position} at ${exp.place} (${exp.period})`,
      summary: desc,
      body: `work experience ${exp.position} ${exp.place} ${exp.period} ${desc} ${exp.technologies.join(" ")}`,
      tags: exp.technologies,
      href: "/#experience",
    });
  }

  // 9. Skills
  for (const category of skills) {
    chunks.push({
      id: `skills-${category.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      groupKey: `skills-${category.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      kind: "Skills",
      title: `Technical Skills: ${category.title}`,
      summary: `${category.title}: ${category.skills.join(", ")}.`,
      body: `skills stack technologies ${category.title} ${category.skills.join(" ")}`,
      tags: category.skills,
      href: "/#skills",
    });
  }

  // 10. Education & Certifications (using stable edu.id & cert.id)
  for (const edu of education) {
    chunks.push({
      id: edu.id,
      groupKey: edu.id,
      kind: "Education",
      title: `${edu.degree} — ${edu.school} (${edu.period})`,
      summary: edu.description
        ? `${edu.degree} at ${edu.school} (${edu.period}). ${edu.description}`
        : `${edu.degree} at ${edu.school} (${edu.period}).`,
      body: `education degree university ${edu.degree} ${edu.school} ${edu.period} ${edu.description || ""}`,
      tags: [edu.school, edu.period],
      href: "/#education",
    });
  }

  for (const cert of certifications) {
    chunks.push({
      id: cert.id,
      groupKey: cert.id,
      kind: "Education",
      title: `${cert.title} — ${cert.issuer} (${cert.issued})`,
      summary: cert.credentialId
        ? `${cert.title} issued by ${cert.issuer} (${cert.issued}, Credential ID: ${cert.credentialId}).`
        : `${cert.title} issued by ${cert.issuer} (${cert.issued}).`,
      body: `license certification certificate ${cert.title} ${cert.issuer} ${cert.issued} ${cert.credentialId || ""}`,
      tags: [cert.issuer, cert.issued],
      href: "/#education",
    });
  }

  return chunks;
}

interface CompiledRagIndex {
  key: string;
  corpus: RagChunk[];
  chunkMap: Map<string, RagChunk>;
  rawVocabSet: Set<string>;
  vocabList: string[];
  docFields: Array<{
    phraseText: string;
  }>;
  fieldDocFreq: Map<string, number>;
  docTermCounts: Array<{
    titleTf: Map<string, number>;
    tagsTf: Map<string, number>;
    bodyTf: Map<string, number>;
    weightedLen: number;
  }>;
  avgWeightedLen: number;
  docFeatureMaps: Map<string, number>[];
  docNorms: number[];
}

let cachedIndex: CompiledRagIndex | null = null;

function getOrBuildIndex(
  posts: BlogPostMeta[],
  blogSections: BlogRagSection[]
): CompiledRagIndex {
  const key = `${posts.map((p) => p.slug).join(",")}|${blogSections.length}`;
  if (cachedIndex && cachedIndex.key === key) {
    return cachedIndex;
  }

  const corpus = buildFullCorpus(posts, blogSections);
  const chunkMap = new Map(corpus.map((c) => [c.id, c]));
  const rawVocabSet = new Set<string>();

  const tokenizedFields = corpus.map((chunk) => {
    const titleRaw = normalizeAndTokenize(chunk.title);
    const tagsRaw = normalizeAndTokenize(chunk.tags.join(" "));
    const bodyRaw = normalizeAndTokenize(chunk.body);

    for (const t of titleRaw) rawVocabSet.add(t);
    for (const t of tagsRaw) rawVocabSet.add(t);
    for (const t of bodyRaw) rawVocabSet.add(t);

    return {
      titleStems: titleRaw.map(stemToken),
      tagsStems: tagsRaw.map(stemToken),
      bodyStems: bodyRaw.map(stemToken),
      phraseText: normalizePhraseText(`${chunk.title} ${chunk.body}`),
      trigramFeatures: charTrigrams([...titleRaw, ...tagsRaw]),
    };
  });

  const vocabList = Array.from(rawVocabSet);
  const fieldDocFreq = new Map<string, number>();

  const docTermCounts = tokenizedFields.map((fields) => {
    const titleTf = new Map<string, number>();
    const tagsTf = new Map<string, number>();
    const bodyTf = new Map<string, number>();
    const allUnique = new Set<string>();

    for (const s of fields.titleStems) {
      titleTf.set(s, (titleTf.get(s) ?? 0) + 1);
      allUnique.add(s);
    }
    for (const s of fields.tagsStems) {
      tagsTf.set(s, (tagsTf.get(s) ?? 0) + 1);
      allUnique.add(s);
    }
    for (const s of fields.bodyStems) {
      bodyTf.set(s, (bodyTf.get(s) ?? 0) + 1);
      allUnique.add(s);
    }
    for (const s of allUnique) {
      fieldDocFreq.set(s, (fieldDocFreq.get(s) ?? 0) + 1);
    }

    return {
      titleTf,
      tagsTf,
      bodyTf,
      weightedLen:
        fields.titleStems.length * 2.6 +
          fields.tagsStems.length * 2.0 +
          fields.bodyStems.length * 1.0 || 1,
    };
  });

  const avgWeightedLen =
    docTermCounts.reduce((acc, d) => acc + d.weightedLen, 0) /
    Math.max(1, corpus.length);

  const docFeatureMaps = tokenizedFields.map((fields, idx) => {
    const map = new Map<string, number>();
    const counts = docTermCounts[idx];
    for (const [stem, tf] of counts.titleTf) {
      map.set(`s:${stem}`, (map.get(`s:${stem}`) ?? 0) + tf * 2.2);
    }
    for (const [stem, tf] of counts.tagsTf) {
      map.set(`s:${stem}`, (map.get(`s:${stem}`) ?? 0) + tf * 1.8);
    }
    for (const [stem, tf] of counts.bodyTf) {
      map.set(`s:${stem}`, (map.get(`s:${stem}`) ?? 0) + Math.min(3, tf) * 0.8);
    }
    for (const gram of fields.trigramFeatures) {
      map.set(`g:${gram}`, (map.get(`g:${gram}`) ?? 0) + 0.35);
    }
    return map;
  });

  const docNorms = docFeatureMaps.map(
    (dMap) =>
      Math.sqrt(
        Array.from(dMap.values()).reduce((sum, v) => sum + v * v, 0)
      ) || 1
  );

  cachedIndex = {
    key,
    corpus,
    chunkMap,
    rawVocabSet,
    vocabList,
    docFields: tokenizedFields.map((f) => ({ phraseText: f.phraseText })),
    fieldDocFreq,
    docTermCounts,
    avgWeightedLen,
    docFeatureMaps,
    docNorms,
  };

  return cachedIndex;
}

function selectGroundedSentences(
  citations: RagCitation[],
  queryStems: Set<string>,
  queryPhrase: string
): string {
  const picked: string[] = [];
  const seenSentences = new Set<string>();

  citations.forEach((citation, idx) => {
    const sentences = citation.summary
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15);

    if (sentences.length === 0) return;

    const scoredSentences = sentences
      .map((sentence, sIdx) => {
        const sStems = normalizeAndTokenize(sentence).map(stemToken);
        let overlap = 0;
        for (const s of sStems) {
          if (queryStems.has(s)) overlap += 1;
        }
        const phraseBonus =
          queryPhrase.length >= 4 &&
          normalizePhraseText(sentence).includes(queryPhrase)
            ? 2
            : 0;
        const leadBonus = sIdx === 0 ? 0.3 : 0;
        return { sentence, score: overlap + phraseBonus + leadBonus };
      })
      .sort((a, b) => b.score - a.score);

    const best = scoredSentences[0];
    if (best && !seenSentences.has(best.sentence)) {
      seenSentences.add(best.sentence);
      const clean = best.sentence.replace(/\.$/, "");
      picked.push(`${clean} [${citation.index}].`);
    }

    if (idx === 0 && scoredSentences.length > 1 && scoredSentences[1].score >= 1.5) {
      const second = scoredSentences[1].sentence;
      if (!seenSentences.has(second) && picked.length < 3) {
        seenSentences.add(second);
        picked.push(`${second.replace(/\.$/, "")} [${citation.index}].`);
      }
    }
  });

  return picked.slice(0, 3).join(" ");
}

/** Run state-of-the-art client-side hybrid retrieval, RRF fusion, reranking, and extractive grounding. */
export function runPortfolioRag(
  query: string,
  posts: BlogPostMeta[],
  blogSections: BlogRagSection[] = [],
  rrfK = 60
): RagResponse {
  const index = getOrBuildIndex(posts, blogSections);
  const { corpus, chunkMap, rawVocabSet, vocabList } = index;
  const corpusSize = corpus.length;
  const trimmedQuery = query.trim();
  const rawQueryTokens = normalizeAndTokenize(trimmedQuery);

  if (rawQueryTokens.length === 0) {
    return {
      query: trimmedQuery,
      routedIntent: "General Portfolio",
      corpusSize,
      fuzzyCorrections: [],
      expandedTerms: [],
      rrfK,
      confidence: "low",
      abstained: true,
      answer:
        "Ask anything about Abderrahman's services, background, contact/CV, projects, work experience, skills, or technical blog articles.",
      citations: [],
      trace: [],
    };
  }

  const fuzzyCorrections: FuzzyCorrection[] = [];
  const correctedRawTokens = rawQueryTokens.map((token) => {
    if (rawVocabSet.has(token) || token.length < 5) {
      return token;
    }
    const candidate = vocabList.find((v) => levenshteinAtMostOne(token, v));
    if (candidate) {
      fuzzyCorrections.push({ from: token, to: candidate });
      return candidate;
    }
    return token;
  });

  const baseStems = Array.from(new Set(correctedRawTokens.map(stemToken)));
  const expandedSet = new Set<string>(baseStems);
  for (const stem of baseStems) {
    const syns = STEMMED_SYNONYM_MAP.get(stem);
    if (syns) {
      for (const s of syns.slice(0, 5)) {
        expandedSet.add(s);
      }
    }
  }
  const expandedTerms = Array.from(expandedSet);
  const { intent: routedIntent, preferredKinds } = detectIntent(
    correctedRawTokens,
    expandedTerms
  );

  const queryBigramPhrases: string[] = [];
  for (let i = 0; i < correctedRawTokens.length - 1; i++) {
    queryBigramPhrases.push(`${correctedRawTokens[i]} ${correctedRawTokens[i + 1]}`);
  }
  const fullNormalizedQuery = normalizePhraseText(correctedRawTokens.join(" "));

  const queryFeatures = [
    ...baseStems.map((t) => ({ key: `s:${t}`, weight: 1.0 })),
    ...expandedTerms
      .filter((t) => !baseStems.includes(t))
      .map((t) => ({ key: `s:${t}`, weight: 0.4 })),
    ...charTrigrams(correctedRawTokens).map((g) => ({ key: `g:${g}`, weight: 0.35 })),
  ];

  const queryVec = new Map<string, number>();
  for (const feat of queryFeatures) {
    queryVec.set(feat.key, (queryVec.get(feat.key) ?? 0) + feat.weight);
  }
  const queryNorm =
    Math.sqrt(
      Array.from(queryVec.values()).reduce((sum, v) => sum + v * v, 0)
    ) || 1;

  const N = corpus.length;
  const k1 = 1.5;
  const b = 0.75;
  const baseStemSet = new Set(baseStems);

  const scored = corpus.map((chunk, idx) => {
    const counts = index.docTermCounts[idx];
    const fields = index.docFields[idx];
    let bm25fScore = 0;
    const matchedTerms = new Set<string>();
    const matchedBaseStems = new Set<string>();

    for (const stem of expandedTerms) {
      const pseudoTf =
        (counts.titleTf.get(stem) ?? 0) * 2.6 +
        (counts.tagsTf.get(stem) ?? 0) * 2.0 +
        (counts.bodyTf.get(stem) ?? 0) * 1.0;

      if (pseudoTf === 0) continue;

      const isBase = baseStemSet.has(stem);
      if (isBase) {
        matchedBaseStems.add(stem);
        matchedTerms.add(stem);
      }

      const df = index.fieldDocFreq.get(stem) ?? 0;
      const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
      const tfNorm =
        (pseudoTf * (k1 + 1)) /
        (pseudoTf + k1 * (1 - b + b * (counts.weightedLen / index.avgWeightedLen)));
      bm25fScore += idf * tfNorm * (isBase ? 1.0 : 0.35);
    }

    let phraseHits = 0;
    for (const bigram of queryBigramPhrases) {
      if (fields.phraseText.includes(bigram)) {
        phraseHits += 1;
      }
    }
    if (phraseHits > 0) {
      bm25fScore += phraseHits * 0.75;
    }

    const dMap = index.docFeatureMaps[idx];
    let dot = 0;
    for (const [key, qVal] of queryVec) {
      const dVal = dMap.get(key);
      if (dVal) {
        dot += qVal * dVal;
        if (key.startsWith("s:")) {
          matchedTerms.add(key.slice(2));
        }
      }
    }
    const cosineScore = dot / (queryNorm * index.docNorms[idx]);
    const coverage = matchedBaseStems.size / Math.max(1, baseStems.length);

    return {
      chunk,
      bm25fScore,
      cosineScore,
      coverage,
      phraseHits,
      matchedTerms: Array.from(matchedTerms),
    };
  });

  const bm25fRankMap = new Map<string, number>();
  [...scored]
    .filter((s) => s.bm25fScore > 0)
    .sort((a, b) => b.bm25fScore - a.bm25fScore)
    .forEach((s, i) => bm25fRankMap.set(s.chunk.id, i + 1));

  const cosineRankMap = new Map<string, number>();
  [...scored]
    .filter((s) => s.cosineScore > 0)
    .sort((a, b) => b.cosineScore - a.cosineScore)
    .forEach((s, i) => cosineRankMap.set(s.chunk.id, i + 1));

  const maxRrf = 2 / (rrfK + 1);
  const rerankedAll: RagTraceItem[] = scored
    .map((item) => {
      const bm25fRank = bm25fRankMap.get(item.chunk.id) ?? null;
      const cosineRank = cosineRankMap.get(item.chunk.id) ?? null;
      const rrfScore =
        (bm25fRank !== null ? 1 / (rrfK + bm25fRank) : 0) +
        (cosineRank !== null ? 1 / (rrfK + cosineRank) : 0);

      const normalizedRrf = rrfScore / maxRrf;
      const intentPrior = preferredKinds.has(item.chunk.kind) ? 0.14 : 0;
      const phraseBonus = Math.min(0.15, item.phraseHits * 0.06);
      const rerankScore =
        normalizedRrf * 0.62 + item.coverage * 0.28 + intentPrior + phraseBonus;

      return {
        id: item.chunk.id,
        title: item.chunk.title,
        kind: item.chunk.kind,
        href: item.chunk.href,
        bm25fScore: Number(item.bm25fScore.toFixed(3)),
        bm25fRank,
        cosineScore: Number(item.cosineScore.toFixed(3)),
        cosineRank,
        rrfScore: Number(rrfScore.toFixed(5)),
        rerankScore: Number(rerankScore.toFixed(4)),
        coverage: Number(item.coverage.toFixed(2)),
        matchedTerms: item.matchedTerms,
      };
    })
    .filter((item) => item.rrfScore > 0)
    .sort((a, b) => b.rerankScore - a.rerankScore);

  const trace = rerankedAll.slice(0, 7);
  const top = trace[0];

  if (
    !top ||
    (top.bm25fScore < 0.45 && top.cosineScore < 0.16) ||
    (top.coverage === 0 && top.cosineScore < 0.22)
  ) {
    return {
      query: trimmedQuery,
      routedIntent,
      corpusSize,
      fuzzyCorrections,
      expandedTerms,
      rrfK,
      confidence: "low",
      abstained: true,
      answer:
        "No high-confidence match was found in the portfolio corpus for that query. Rather than guessing, this retriever abstains — try asking about client services, bio, contact/CV, Agentic RAG, Arabizi NLP, ML drift, or Next.js/Django experience.",
      citations: [],
      trace,
    };
  }

  const selectedChunks: RagChunk[] = [];
  const selectedScores: number[] = [];
  const usedGroups = new Set<string>();

  for (const item of rerankedAll) {
    if (selectedChunks.length >= 3) break;
    const chunk = chunkMap.get(item.id);
    if (!chunk) continue;
    if (usedGroups.has(chunk.groupKey)) continue;
    if (item.coverage === 0 && item.cosineScore < 0.15) continue;

    usedGroups.add(chunk.groupKey);
    selectedChunks.push(chunk);
    selectedScores.push(item.rrfScore);
  }

  const citations: RagCitation[] = selectedChunks.map((chunk, index) => ({
    index: index + 1,
    id: chunk.id,
    title: chunk.title,
    kind: chunk.kind,
    summary: chunk.summary,
    href: chunk.href,
    rrfScore: selectedScores[index],
  }));

  const confidence: "high" | "medium" | "low" =
    top.coverage >= 0.5 && top.bm25fScore >= 1.2
      ? "high"
      : top.bm25fScore >= 0.6 || top.cosineScore >= 0.2
        ? "medium"
        : "low";

  const answer =
    selectGroundedSentences(citations, baseStemSet, fullNormalizedQuery) ||
    `${citations[0].summary} [1]`;

  return {
    query: trimmedQuery,
    routedIntent,
    corpusSize,
    fuzzyCorrections,
    expandedTerms,
    rrfK,
    confidence,
    abstained: false,
    answer,
    citations,
    trace,
  };
}
