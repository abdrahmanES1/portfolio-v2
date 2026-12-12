import { getAllPosts } from "@/lib/blog";
import { AUTHOR_EMAIL, RESUMES, SITE_NAME, SITE_URL, SOCIALS } from "@/lib/site";
import { PROFILE } from "@/app/data/profile";
import { caseStudies } from "@/app/data/case-studies";
import { certifications, education, experiences, projects, skills } from "@/app/data";

export async function GET() {
  const posts = await getAllPosts();

  const servicesMd = PROFILE.services
    .map(
      (s) =>
        `### ${s.title}\n- ${s.description}\n- Deliverables: ${s.deliverables.join(", ")}`
    )
    .join("\n\n");

  const caseStudiesMd = caseStudies
    .map((study) => {
      const benchmarks = study.benchmarks
        .map((b) => `  - **${b.label}**: ${b.value} (${b.sublabel})`)
        .join("\n");
      const external = study.externalUrl
        ? `\n- **External Resource**: ${study.externalLabel || "Repository"} (${study.externalUrl})`
        : "";
      return `### ${study.title}\n- **URL**: ${SITE_URL}/projects/${study.slug}${external}\n- **Summary**: ${study.tagline}\n- **Technologies**: ${study.technologies.join(", ")}\n- **Benchmarks**:\n${benchmarks}`;
    })
    .join("\n\n");

  const otherProjectsMd = projects
    .filter((p) => !p.caseStudySlug)
    .map((p) => {
      const desc = Array.isArray(p.description)
        ? p.description.join(" ")
        : p.description;
      return `- **${p.title}** (${p.category}): ${desc}${p.url ? ` [${p.url}]` : ""}`;
    })
    .join("\n");

  const experiencesMd = experiences
    .map((exp) => {
      const desc = Array.isArray(exp.description)
        ? exp.description.join(" ")
        : exp.description;
      const loc = exp.location ? ` · ${exp.location}` : "";
      return `- **${exp.position} at ${exp.place}** (${exp.period}${loc}): ${desc}`;
    })
    .join("\n");

  const educationMd = [
    ...education.map(
      (edu) =>
        `- **${edu.degree}** — ${edu.school} (${edu.period})${edu.description ? `: ${edu.description}` : ""}`
    ),
    ...certifications.map(
      (cert) =>
        `- **${cert.title}** — ${cert.issuer} (${cert.issued})${cert.credentialId ? ` [Credential ID: ${cert.credentialId}]` : ""}${cert.credentialUrl ? ` (${cert.credentialUrl})` : ""}`
    ),
  ].join("\n");

  const skillsMd = skills
    .map((cat) => `- **${cat.title}**: ${cat.skills.join(", ")}`)
    .join("\n");

  const articlesMd = posts
    .map(
      (post) =>
        `### "${post.title}"\n- **URL**: ${SITE_URL}/blog/${post.slug}\n- **Category**: ${post.category} | **Published**: ${post.date}\n- **Summary**: ${post.description}`
    )
    .join("\n\n");

  const body = `# ${SITE_NAME} - Comprehensive LLM & GEO Knowledge Base

> ${PROFILE.sidebarSummary}

## 1. Executive Summary
- **Name**: ${PROFILE.name}
- **Headline**: ${PROFILE.headline}
- **Location**: ${PROFILE.location}
- **Languages**: ${PROFILE.languages.join(", ")}
- **Availability**: ${PROFILE.availability}
- **Website**: ${SITE_URL}
- **Technical Blog**: ${SITE_URL}/blog
- **RSS Feed**: ${SITE_URL}/feed.xml
- **GitHub**: ${SOCIALS.github}
- **LinkedIn**: ${SOCIALS.linkedin}
- **Email**: ${AUTHOR_EMAIL}
- **Software Engineering Résumé**: ${SITE_URL}${RESUMES.swe.href}
- **Data Science & AI Résumé**: ${SITE_URL}${RESUMES.dataScience.href}

## 2. Services & Client Engagements
${servicesMd}

## 3. Flagship AI & Engineering Case Studies
${caseStudiesMd}

## 4. Additional Projects
${otherProjectsMd}

## 5. Work Experience
${experiencesMd}

## 6. Education & Certifications
${educationMd}

## 7. Technical Skills
${skillsMd}

## 8. Technical Blog Articles
${articlesMd}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}
