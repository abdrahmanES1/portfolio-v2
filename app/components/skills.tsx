import React from "react";
import { SkillCategory } from "@/app/data/skills";
import SectionHeader from "./section-header";

interface SkillsProps {
  skills: SkillCategory[];
}

export default function SkillsList({ skills }: SkillsProps) {
  return (
    <section
      id="skills"
      className="mb-16 scroll-mt-16 md:mb-24 lg:mb-28 lg:scroll-mt-24"
      aria-label="Skills"
    >
      <SectionHeader title="Skills" />
      <div className="grid gap-6 md:grid-cols-2">
        {skills.map((category) => (
          <div
            key={category.title}
            className="rounded-xl border border-slate-800/70 bg-slate-900/35 p-4"
          >
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-200">
              {category.title}
            </h3>
            <ul
              className="flex flex-wrap gap-1.5"
              aria-label={`Skills in ${category.title}`}
            >
              {category.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full bg-teal-400/10 px-2.5 py-0.5 text-xs font-medium leading-5 text-teal-300"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
