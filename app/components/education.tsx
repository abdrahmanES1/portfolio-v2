import React from "react";
import { Certification, Education } from "@/app/data/education";
import SectionHeader from "./section-header";

interface EducationProps {
  education: Education[];
  certifications?: Certification[];
}

export default function EducationList({
  education,
  certifications = [],
}: EducationProps) {
  return (
    <section
      id="education"
      className="mb-16 scroll-mt-16 md:mb-24 lg:mb-28 lg:scroll-mt-24"
      aria-label="Education"
    >
      <SectionHeader title="Education" />
      <div>
        <ol className="group/list">
          {education.map((edu) => (
            <li key={edu.id} className="mb-10">
              <div className="group relative grid pb-1 transition-all sm:grid-cols-8 sm:gap-6 md:gap-4 lg:hover:!opacity-100 lg:group-hover/list:opacity-50">
                <div className="absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-md lg:-inset-x-6 lg:block lg:group-hover:bg-slate-800/50 lg:group-hover:shadow-[inset_0_1px_0_0_rgba(148,163,184,0.1)] lg:group-hover:drop-shadow-lg" />
                <header
                  className="z-10 mb-2 mt-1 text-xs font-semibold uppercase tracking-wide text-slate-400 sm:col-span-2"
                  aria-label={edu.period}
                >
                  {edu.period}
                </header>
                <div className="z-10 sm:col-span-6">
                  <h3 className="font-medium leading-snug text-slate-200">
                    <span className="inline-flex items-baseline text-base font-medium leading-tight text-slate-200">
                      <span>
                        {edu.degree} &middot;{" "}
                        <span className="inline-block">{edu.school}</span>
                      </span>
                    </span>
                  </h3>
                  {edu.description && (
                    <p className="mt-2 max-w-prose text-sm leading-normal text-slate-400">
                      {edu.description}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>

        {certifications.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-300">
              Licenses &amp; Certifications
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4"
                >
                  <p className="text-sm font-semibold text-slate-200">
                    {cert.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {cert.issuer} &middot; {cert.issued}
                  </p>
                  {cert.credentialId && (
                    <p className="mt-1.5 font-mono text-[11px] text-teal-300">
                      ID: {cert.credentialId}
                    </p>
                  )}
                  {cert.credentialUrl && (
                    <div className="mt-2">
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-teal-300 hover:underline"
                      >
                        <span>Show credential</span>
                        <span aria-hidden="true">&nearr;</span>
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
