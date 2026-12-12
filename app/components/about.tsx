import React from "react";
import CopyEmailButton from "./copy-email-button";
import SectionHeader from "./section-header";
import { AUTHOR_EMAIL } from "@/lib/site";
import { PROFILE } from "@/app/data/profile";

function About() {
  return (
    <section
      id="about"
      className="mb-16 scroll-mt-16 md:mb-24 lg:mb-28 lg:scroll-mt-24"
      aria-label="Overview and services"
    >
      <SectionHeader title="Overview & Services" />

      <div className="max-w-prose space-y-4 text-left text-slate-400">
        {PROFILE.aboutParagraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}

        <div className="flex flex-wrap items-center gap-2 pt-2 text-sm">
          <span>Reach out directly at</span>
          <a
            className="font-medium text-slate-200 hover:text-teal-300 focus-visible:text-teal-300"
            href={`mailto:${AUTHOR_EMAIL}?subject=${encodeURIComponent(
              PROFILE.inquirySubject
            )}`}
          >
            {AUTHOR_EMAIL}
          </a>
          <CopyEmailButton email={AUTHOR_EMAIL} />
          <span className="text-xs text-slate-400">
            &middot; {PROFILE.location} &middot; {PROFILE.languages.join(" / ")}
          </span>
        </div>
      </div>

      {/* What I Build — Client Services */}
      <div className="mt-8">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-300">
          What I Build
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          {PROFILE.services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-slate-900/45 p-4"
            >
              <div>
                <h4 className="text-sm font-semibold text-slate-100">
                  {service.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {service.description}
                </p>
              </div>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="rounded bg-teal-400/10 px-2 py-0.5 font-mono text-[10px] text-teal-300"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default About;
