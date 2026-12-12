"use client";
import React, { useState } from "react";
import { Project } from "@/types";
import ProjectCard from "./project-card";
import { ProjectFilterCategory } from "@/constants";
import CategorySelector from "./category-selector";
import SectionHeader from "./section-header";
import { trackEvent } from "@/lib/analytics";

interface ProjectsProps {
  projects: Project[];
}

const DEFAULT_VISIBLE_COUNT = 4;

function Projects({ projects }: ProjectsProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ProjectFilterCategory>("All");
  const [showAll, setShowAll] = useState(false);

  const counts = {
    All: projects.length,
    Data_Science: projects.filter((p) => p.category === "Data_Science").length,
    Software: projects.filter((p) => p.category === "Software").length,
  };

  const filteredProjects =
    selectedCategory === "All"
      ? projects
      : projects.filter((pro) => pro.category === selectedCategory);

  const visibleProjects = showAll
    ? filteredProjects
    : filteredProjects.slice(0, DEFAULT_VISIBLE_COUNT);
  const hasMore = filteredProjects.length > DEFAULT_VISIBLE_COUNT;

  const handleCategoryChange = (cat: ProjectFilterCategory) => {
    setSelectedCategory(cat);
    setShowAll(false);
    trackEvent("filter_projects", { category: cat });
  };

  const handleToggleShowAll = () => {
    const next = !showAll;
    setShowAll(next);
    trackEvent("toggle_projects_expand", {
      expanded: next,
      category: selectedCategory,
    });
  };

  return (
    <section
      id="projects"
      className="mb-16 scroll-mt-16 md:mb-24 lg:mb-28 lg:scroll-mt-24"
      aria-label="Selected projects"
    >
      <SectionHeader title="Projects">
        <CategorySelector
          getCategory={handleCategoryChange}
          selectedCategory={selectedCategory}
          counts={counts}
          ariaLabel="Filter projects by domain"
        />
      </SectionHeader>

      <div>
        {visibleProjects.length === 0 ? (
          <p className="py-6 text-sm text-slate-400">
            No projects to display in this category.
          </p>
        ) : (
          <ol className="group/list">
            {visibleProjects.map((project) => (
              <ProjectCard key={project.id} {...project} />
            ))}
          </ol>
        )}

        {hasMore && (
          <div className="mt-4">
            <button
              type="button"
              onClick={handleToggleShowAll}
              aria-expanded={showAll}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/60 px-4 py-2 text-xs font-semibold text-teal-300 transition hover:border-teal-400/60 hover:bg-slate-800/70 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-400"
            >
              <span>
                {showAll
                  ? `Show fewer (top ${DEFAULT_VISIBLE_COUNT})`
                  : `Show all ${filteredProjects.length} projects`}
              </span>
              <span aria-hidden="true">{showAll ? "↑" : "↓"}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Projects;
