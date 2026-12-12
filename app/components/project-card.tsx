import { Project } from "@/types";
import Image from "next/image";
import Link from "next/link";
type ProjectProps = Project;

function ProjectCard({
  title,
  period,
  summary,
  metrics,
  description,
  technologies,
  imageUrl,
  url,
  urlLabel,
  caseStudySlug,
  collaborators,
  category,
}: ProjectProps) {
  const caseStudyHref = caseStudySlug ? `/projects/${caseStudySlug}` : undefined;
  const domainLabel =
    category === "Data_Science" ? "AI & Data Science" : "Software Engineering";

  return (
    <li className="mb-10">
      <div className="group relative grid gap-4 pb-1 transition-all sm:grid-cols-8 sm:gap-6 md:gap-4 lg:hover:!opacity-100 lg:group-hover/list:opacity-50">
        <div className="absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-md transition motion-reduce:transition-none lg:-inset-x-6 lg:block lg:group-hover:bg-slate-800/50 lg:group-hover:shadow-[inset_0_1px_0_0_rgba(148,163,184,0.1)] lg:group-hover:drop-shadow-lg" />

        <div className="z-10 sm:order-2 sm:col-span-6">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            {category && (
              <span
                className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-wide ${
                  category === "Data_Science"
                    ? "border-teal-500/30 bg-teal-500/10 text-teal-300"
                    : "border-sky-500/30 bg-sky-500/10 text-sky-300"
                }`}
              >
                {domainLabel}
              </span>
            )}
            {caseStudyHref && (
              <span className="inline-block rounded-full border border-slate-700 bg-slate-900/70 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-300">
                Case Study
              </span>
            )}
            {period && (
              <span className="font-mono text-[10px] text-slate-400">
                {period}
              </span>
            )}
          </div>

          <h3>
            {caseStudyHref ? (
              <Link
                className="group/link inline-flex items-baseline text-base font-medium leading-tight text-slate-200 hover:text-teal-300 focus-visible:text-teal-300"
                href={caseStudyHref}
              >
                <span className="absolute -inset-x-4 -inset-y-2.5 hidden rounded md:-inset-x-6 md:-inset-y-4 lg:block" />
                <span>
                  {title}
                  <span
                    className="ml-1 inline-block transition-transform group-hover/link:translate-x-1 motion-reduce:transition-none"
                    aria-hidden="true"
                  >
                    &rarr;
                  </span>
                </span>
              </Link>
            ) : url ? (
              <a
                className="group/link inline-flex items-baseline text-base font-medium leading-tight text-slate-200 hover:text-teal-300 focus-visible:text-teal-300"
                href={url}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`${title} (opens in a new tab)`}
              >
                <span className="absolute -inset-x-4 -inset-y-2.5 hidden rounded md:-inset-x-6 md:-inset-y-4 lg:block" />
                <span>
                  {title}
                  <span className="inline-block">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="ml-1 inline-block h-4 w-4 shrink-0 translate-y-px transition-transform group-hover/link:-translate-y-1 group-hover/link:translate-x-1 group-focus-visible/link:-translate-y-1 group-focus-visible/link:translate-x-1 motion-reduce:transition-none"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.22 14.78a.75.75 0 001.06 0l7.22-7.22v5.69a.75.75 0 001.5 0v-7.5a.75.75 0 00-.75-.75h-7.5a.75.75 0 000 1.5h5.69l-7.22 7.22a.75.75 0 000 1.06z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                </span>
              </a>
            ) : (
              <span className="inline-flex items-baseline text-base font-medium leading-tight text-slate-200">
                {title}
              </span>
            )}
          </h3>

          <div className="mt-2 max-w-prose text-sm leading-normal text-slate-400">
            {summary ? (
              <p>{summary}</p>
            ) : typeof description === "string" ? (
              <p>{description}</p>
            ) : (
              <ul className="list-disc space-y-1.5 pl-4">
                {description.slice(0, 3).map((line) => (
                  <li key={line.slice(0, 32)}>{line}</li>
                ))}
              </ul>
            )}
          </div>

          {metrics && metrics.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {metrics.map((metric) => (
                <span
                  key={metric}
                  className="rounded border border-slate-700/80 bg-slate-900/70 px-2 py-0.5 font-mono text-[11px] text-slate-200"
                >
                  {metric}
                </span>
              ))}
            </div>
          )}

          {caseStudyHref && url && (
            <div className="relative z-20 mt-2.5">
              <a
                href={url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 font-mono text-xs font-medium text-teal-300 hover:underline"
              >
                <span>{urlLabel || "Live / Code"}</span>
                <span aria-hidden="true">&nearr;</span>
              </a>
            </div>
          )}

          {collaborators && collaborators.length > 0 && (
            <p className="mt-2 text-xs text-slate-400">
              Co-authored with{" "}
              <span className="font-medium text-slate-300">
                {collaborators.join(", ")}
              </span>
            </p>
          )}

          <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Technologies used">
            {technologies.slice(0, 6).map((tech) => (
              <li
                key={tech}
                className="rounded-full bg-teal-400/10 px-2.5 py-0.5 text-xs font-medium leading-5 text-teal-300"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>

        {/* Visual Preview or Clean Typographic Tile */}
        <div className="relative aspect-video overflow-hidden rounded border border-slate-700/60 bg-slate-900/60 transition group-hover:border-slate-600 sm:order-1 sm:col-span-2 sm:translate-y-1">
          {imageUrl ? (
            <Image
              alt={`${title} preview`}
              loading="lazy"
              fill
              sizes="(min-width: 1280px) 220px, (min-width: 640px) 180px, 100vw"
              src={imageUrl}
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between bg-[#0b1120] p-3">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-300">
                {caseStudyHref ? "Architecture" : domainLabel}
              </span>
              <span className="line-clamp-2 font-mono text-[11px] font-semibold leading-snug text-slate-200">
                {metrics?.[0] || technologies.slice(0, 2).join(" · ")}
              </span>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export default ProjectCard;
