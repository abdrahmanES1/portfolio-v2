import { Project } from "@/types";
import Image from "next/image";
import Link from "next/link";
type ProjectProps = Project;

function ProjectCard({
  title,
  description,
  technologies,
  imageUrl,
  url,
  caseStudySlug,
  collaborators,
  category,
}: ProjectProps) {
  const caseStudyHref = caseStudySlug ? `/projects/${caseStudySlug}` : undefined;
  return (
    <li className="mb-12">
      <div className="group relative grid gap-4 pb-1 transition-all sm:grid-cols-8 sm:gap-8 md:gap-4 lg:hover:!opacity-100 lg:group-hover/list:opacity-50">
        <div className="absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-md transition motion-reduce:transition-none lg:-inset-x-6 lg:block lg:group-hover:bg-slate-800/50 lg:group-hover:shadow-[inset_0_1px_0_0_rgba(148,163,184,0.1)] lg:group-hover:drop-shadow-lg"></div>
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
                {category === "Data_Science"
                  ? "AI & Data Science"
                  : "Software Engineering"}
              </span>
            )}
            {caseStudyHref && (
              <span className="inline-block rounded-full border border-slate-700 bg-slate-900/70 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-300">
                Case Study
              </span>
            )}
          </div>
          <h3>
            {url ? (
              <a
                className="inline-flex items-baseline font-medium leading-tight text-slate-200 hover:text-teal-300 focus-visible:text-teal-300 group/link text-base"
                href={url}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`${title} (opens in a new tab)`}
              >
                <span className="absolute -inset-x-4 -inset-y-2.5 hidden rounded md:-inset-x-6 md:-inset-y-4 lg:block"></span>
                <span>
                  {title}
                  <span className="inline-block">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="inline-block h-4 w-4 shrink-0 transition-transform group-hover/link:-translate-y-1 group-hover/link:translate-x-1 group-focus-visible/link:-translate-y-1 group-focus-visible/link:translate-x-1 motion-reduce:transition-none ml-1 translate-y-px"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.22 14.78a.75.75 0 001.06 0l7.22-7.22v5.69a.75.75 0 001.5 0v-7.5a.75.75 0 00-.75-.75h-7.5a.75.75 0 000 1.5h5.69l-7.22 7.22a.75.75 0 000 1.06z"
                        clipRule="evenodd"
                      ></path>
                    </svg>
                  </span>
                </span>
              </a>
            ) : caseStudyHref ? (
              <Link
                className="inline-flex items-baseline font-medium leading-tight text-slate-200 hover:text-teal-300 focus-visible:text-teal-300 group/link text-base"
                href={caseStudyHref}
              >
                <span className="absolute -inset-x-4 -inset-y-2.5 hidden rounded md:-inset-x-6 md:-inset-y-4 lg:block"></span>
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
            ) : (
              <span className="inline-flex items-baseline font-medium leading-tight text-slate-200 text-base">
                {title}
              </span>
            )}
          </h3>
          <div className="mt-2 text-sm leading-normal">
            {typeof description == "string" ? (
              description
            ) : (
              <ul className="list-disc pl-4 space-y-1.5 text-slate-400">
                {description?.map((line: string, index: number) => (
                  <li key={index}>{line}</li>
                ))}
              </ul>
            )}
          </div>
          {collaborators && collaborators.length > 0 && (
            <p className="mt-2 text-xs text-slate-400">
              Co-authored with{" "}
              <span className="font-medium text-slate-300">
                {collaborators.join(", ")}
              </span>
            </p>
          )}
          <ul className="mt-2 flex flex-wrap" aria-label="Technologies used">
            {technologies.map((tech) => (
              <li key={tech} className="mr-1.5 mt-2">
                <div className="flex items-center rounded-full  bg-teal-400/10 px-3 py-1 text-xs font-medium leading-5 text-teal-300 ">
                  {tech}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-video overflow-hidden rounded border-2 border-slate-200/10 bg-slate-900/40 transition group-hover:border-slate-200/30 sm:order-1 sm:col-span-2 sm:translate-y-1">
          <Image
            alt={`${title} preview`}
            loading="lazy"
            fill
            sizes="(min-width: 640px) 160px, 100vw"
            src={imageUrl || "/project-placeholder.svg"}
            className="object-cover"
          />
        </div>
      </div>
    </li>
  );
}

export default ProjectCard;
