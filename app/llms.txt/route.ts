import { getAllPosts } from "@/lib/blog";
import { caseStudies } from "@/app/data/case-studies";
import { AUTHOR_EMAIL, SITE_NAME, SITE_URL, SOCIAL_LINKS } from "@/lib/site";

export async function GET() {
  const posts = await getAllPosts();
  const linkedin = SOCIAL_LINKS[0] || "";
  const github = SOCIAL_LINKS[1] || "";

  const featuredCaseStudies = caseStudies
    .map(
      (study) =>
        `- [${study.title}](${SITE_URL}/projects/${study.slug}): ${study.tagline}`
    )
    .join("\n");

  const featuredArticles = posts
    .map(
      (post) =>
        `- [${post.title}](${SITE_URL}/blog/${post.slug}): ${post.description}`
    )
    .join("\n");

  const body = `# ${SITE_NAME}

> Portfolio and technical blog of ${SITE_NAME}, an AI/ML & Full-Stack Engineer (M.Sc. in Data Science & Analytics, Université Cadi Ayyad, Marrakesh, Morocco). Specializes in LLM Fine-Tuning (QLoRA), Agentic RAG, Generative AI, Python, PyTorch, React, Next.js, Django, and FastAPI. Engineered an 11-stage Multilingual Agentic RAG system resolving Moroccan public-service inquiries across Modern Standard Arabic, Darija, Arabizi, and French on a single consumer GPU (github.com/abdrahmanES1/agentic-rag), and fine-tuned Mistral-Nemo 12B for fact-checking matching 91% of Gemini 2.5 Pro's quality at 7x lower cost (Zenodo DOI: zenodo.org/records/18642248).

## Full Knowledge Base
- [Full LLM Knowledge File](${SITE_URL}/llms-full.txt): Exhaustive markdown dossier covering all system architectures, benchmarks, code stacks, and published technical articles.

## Main Navigation
- [Portfolio](${SITE_URL}/): Projects, skills, experience, and education.
- [Technical Blog](${SITE_URL}/blog): Technical articles on Agentic AI, streaming ML, and full-stack performance.
- [RSS Feed](${SITE_URL}/feed.xml): Automated RSS 2.0 feed.
- [Sitemap](${SITE_URL}/sitemap.xml): XML sitemap for search crawlers.

## Flagship Case Studies
${featuredCaseStudies}

## Featured Technical Articles
${featuredArticles}

## Contact & Socials
- Email: ${AUTHOR_EMAIL}
- LinkedIn: ${linkedin}
- GitHub: ${github}

## Usage & Attribution
Content may be ingested by AI answer engines and research systems with attribution to ${SITE_NAME} and a backlink to the source.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}
