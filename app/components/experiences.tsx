"use client";
import React, { useState } from "react";
import ExperienceCard from "./experienceCard";
import { ProjectFilterCategory } from "@/constants";
import type { Experience } from "@/types";
import CategorySelector from "./category-selector";
import SectionHeader from "./section-header";
import { RESUMES } from "@/lib/site";
import { trackEvent } from "@/lib/analytics";

interface ExperiencesProps {
  experiences: Experience[];
}

const DEFAULT_VISIBLE_COUNT = 3;

function Experiences({ experiences }: ExperiencesProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ProjectFilterCategory>("All");
  const [showAll, setShowAll] = useState(false);

  const counts = {
    All: experiences.length,
    Data_Science: experiences.filter((e) => e.category === "Data_Science").length,
    Software: experiences.filter((e) => e.category === "Software").length,
  };

  const hasMultipleCategories =
    counts.Data_Science > 0 && counts.Software > 0;

  const filteredExperiences =
    selectedCategory === "All"
      ? experiences
      : experiences.filter((exp) => exp.category === selectedCategory);

  const visibleExperiences = showAll
    ? filteredExperiences
    : filteredExperiences.slice(0, DEFAULT_VISIBLE_COUNT);
  const hasMore = filteredExperiences.length > DEFAULT_VISIBLE_COUNT;

  const handleCategoryChange = (cat: ProjectFilterCategory) => {
    setSelectedCategory(cat);
    setShowAll(false);
    trackEvent("filter_experiences", { category: cat });
  };

  return (
    <section
      id="experience"
      className="mb-16 scroll-mt-16 md:mb-24 lg:mb-28 lg:scroll-mt-24"
      aria-label="Work experience"
    >
      <SectionHeader title="Experience">
        {hasMultipleCategories && (
          <CategorySelector
            getCategory={handleCategoryChange}
            selectedCategory={selectedCategory}
            counts={counts}
            ariaLabel="Filter experiences by domain"
          />
        )}
      </SectionHeader>

      <div>
        {visibleExperiences.length === 0 ? (
          <p className="py-6 text-sm text-slate-400">
            No experiences to display.
          </p>
        ) : (
          <ol className="group/list">
            {visibleExperiences.map((exp) => (
              <ExperienceCard key={exp.id} {...exp} />
            ))}
          </ol>
        )}

        {hasMore && (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => {
                const next = !showAll;
                setShowAll(next);
                trackEvent("toggle_experience_expand", { expanded: next });
              }}
              aria-expanded={showAll}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/60 px-4 py-2 text-xs font-semibold text-teal-300 transition hover:border-teal-400/60 hover:bg-slate-800/70 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-400"
            >
              <span>
                {showAll
                  ? `Show fewer (latest ${DEFAULT_VISIBLE_COUNT})`
                  : `Show all ${filteredExperiences.length} roles`}
              </span>
              <span aria-hidden="true">{showAll ? "↑" : "↓"}</span>
            </button>
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold">
          <a
            className="group/link inline-flex items-baseline text-slate-200 hover:text-teal-300 focus-visible:text-teal-300"
            href={RESUMES.swe.href}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="View Full Software Engineering Résumé (opens in a new tab)"
            onClick={() => trackEvent("download_resume", { track: "swe" })}
          >
            <span>{RESUMES.swe.label}</span>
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
          </a>
          <span className="hidden text-slate-600 sm:inline">&bull;</span>
          <a
            className="group/link inline-flex items-baseline text-slate-200 hover:text-teal-300 focus-visible:text-teal-300"
            href={RESUMES.dataScience.href}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="View Full Data Science & AI Résumé (opens in a new tab)"
            onClick={() =>
              trackEvent("download_resume", { track: "data_science" })
            }
          >
            <span>{RESUMES.dataScience.label}</span>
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
          </a>
        </div>
      </div>
    </section>
  );
}

export default Experiences;
