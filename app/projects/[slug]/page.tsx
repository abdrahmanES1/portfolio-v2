import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, getCaseStudyBySlug } from "@/app/data/case-studies";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import CaseStudyInteractive from "./case-study-interactive";

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);

  if (!study) {
    return { title: "Case Study Not Found" };
  }

  const canonicalUrl = `${SITE_URL}/projects/${study.slug}`;

  return {
    title: study.title,
    description: study.tagline,
    alternates: { canonical: canonicalUrl },
    keywords: study.technologies,
    openGraph: {
      title: `${study.title} | ${SITE_NAME}`,
      description: study.tagline,
      url: canonicalUrl,
      type: "article",
      siteName: `${SITE_NAME} Portfolio`,
    },
    twitter: {
      card: "summary_large_image",
      title: study.title,
      description: study.tagline,
      creator: "@abdrahmanES1",
    },
  };
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);

  if (!study) {
    notFound();
  }

  const otherStudies = caseStudies.filter((s) => s.slug !== study.slug);
  const pageUrl = `${SITE_URL}/projects/${study.slug}`;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: study.title,
        description: study.tagline,
        datePublished: study.publishedDate,
        author: {
          "@type": "Person",
          name: SITE_NAME,
          url: SITE_URL,
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": pageUrl,
        },
        keywords: study.technologies.join(", "),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Projects",
            item: `${SITE_URL}/#projects`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: study.shortTitle,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className="mx-auto min-h-screen max-w-4xl px-6 py-12 font-sans md:px-10 md:py-20 lg:py-24">
        <nav
          aria-label="Breadcrumb"
          className="mb-10 flex items-center justify-between"
        >
          <Link
            href="/#projects"
            className="group inline-flex items-center text-xs font-semibold uppercase tracking-wider text-teal-300 transition hover:text-teal-200"
          >
            <svg
              className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Projects
          </Link>

          <Link
            href="/blog"
            className="text-xs text-slate-400 transition hover:text-slate-200"
          >
            Technical Blog
          </Link>
        </nav>

        <header className="mb-10 border-b border-slate-800 pb-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 font-medium text-teal-300">
              {study.category}
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-900/70 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
              Engineering Case Study
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-100 sm:text-4xl leading-tight">
            {study.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            {study.tagline}
          </p>

          {(study.collaborators?.length || study.externalUrl) && (
            <div className="mt-4 flex flex-wrap items-center gap-4">
              {study.externalUrl && (
                <a
                  href={study.externalUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/10 px-3 py-1.5 font-mono text-xs font-medium text-teal-300 transition hover:bg-teal-500/20"
                >
                  <span>{study.externalLabel || "View Repository"}</span>
                  <span aria-hidden="true">&nearr;</span>
                </a>
              )}
              {study.collaborators && study.collaborators.length > 0 && (
                <p className="text-xs text-slate-400">
                  Co-authored with{" "}
                  <span className="font-medium text-slate-200">
                    {study.collaborators.join(", ")}
                  </span>
                </p>
              )}
            </div>
          )}

          <ul
            className="mt-5 flex flex-wrap gap-1.5"
            aria-label="Technologies used"
          >
            {study.technologies.map((tech) => (
              <li
                key={tech}
                className="rounded-full bg-teal-400/10 px-3 py-1 font-mono text-xs font-medium text-teal-300"
              >
                {tech}
              </li>
            ))}
          </ul>
        </header>

        {/* Problem & System Constraints */}
        <section className="mb-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              Problem Statement
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {study.problem}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-5">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              System Constraints
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-relaxed text-slate-300">
              {study.constraints.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Interactive Benchmarks & Architecture Stages */}
        <CaseStudyInteractive study={study} />

        {/* Key Takeaways */}
        <section className="mt-12 rounded-xl border border-slate-800/80 bg-slate-900/40 p-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
            Key Engineering Takeaways
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-relaxed text-slate-300">
            {study.takeaways.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        {/* Related Technical Article */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-300">
              Related Technical Deep Dive
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-100">
              {study.relatedBlogTitle}
            </p>
          </div>
          <Link
            href={`/blog/${study.relatedBlogSlug}`}
            className="rounded-lg bg-teal-400 px-3.5 py-2 text-xs font-semibold text-sky-950 transition hover:bg-teal-300"
          >
            Read Article &rarr;
          </Link>
        </div>

        {/* Other Case Studies */}
        {otherStudies.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
              More Flagship Case Studies
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {otherStudies.map((other) => (
                <Link
                  key={other.slug}
                  href={`/projects/${other.slug}`}
                  className="group rounded-xl border border-slate-800/80 bg-slate-900/40 p-5 transition hover:border-slate-700 hover:bg-slate-800/50"
                >
                  <p className="font-mono text-[11px] text-teal-300">
                    Case Study
                  </p>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-100 group-hover:text-teal-300">
                    {other.shortTitle}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-400 line-clamp-2">
                    {other.tagline}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
