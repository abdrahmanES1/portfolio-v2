"use client";

import React, { useState } from "react";
import type { CaseStudy } from "@/app/data/case-studies";

interface CaseStudyInteractiveProps {
  study: CaseStudy;
}

export default function CaseStudyInteractive({
  study,
}: CaseStudyInteractiveProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStage = study.stages[activeIndex] ?? study.stages[0];

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIndex((index + 1) % study.stages.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIndex((index - 1 + study.stages.length) % study.stages.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(study.stages.length - 1);
    }
  };

  return (
    <div className="space-y-12">
      {/* Benchmark Visuals */}
      <section aria-labelledby="benchmarks-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="benchmarks-heading"
            className="text-xs font-bold uppercase tracking-widest text-slate-300"
          >
            Benchmarks &amp; Observed Metrics
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {study.benchmarks.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-5"
            >
              <p className="text-xs font-medium text-slate-400">
                {metric.label}
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-teal-300 sm:text-3xl">
                {metric.value}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {metric.sublabel}
              </p>

              {metric.comparison && (
                <div className="mt-4 space-y-2 border-t border-slate-800/80 pt-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-200">
                        {metric.comparison.oursLabel}
                      </span>
                      <span className="text-teal-300">
                        {metric.comparison.oursValue}
                        {metric.comparison.unit ?? ""}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-teal-400"
                        style={{
                          width: `${Math.min(
                            100,
                            (metric.comparison.oursValue /
                              metric.comparison.max) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">
                        {metric.comparison.baselineLabel}
                      </span>
                      <span className="text-slate-400">
                        {metric.comparison.baselineValue}
                        {metric.comparison.unit ?? ""}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-slate-500"
                        style={{
                          width: `${Math.min(
                            100,
                            (metric.comparison.baselineValue /
                              metric.comparison.max) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Architecture Pipeline */}
      <section aria-labelledby="architecture-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="architecture-heading"
            className="text-xs font-bold uppercase tracking-widest text-slate-300"
          >
            Interactive Architecture Pipeline
          </h2>
          <span className="font-mono text-[11px] text-slate-400">
            Click a stage or use &larr; / &rarr; keys
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Architecture pipeline stages"
          className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {study.stages.map((stage, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                id={`stage-tab-${stage.id}`}
                aria-selected={isSelected}
                aria-controls={`stage-panel-${stage.id}`}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`group rounded-xl border p-3.5 text-left transition-all focus:outline-none focus:ring-1 focus:ring-teal-400 ${
                  isSelected
                    ? "border-teal-400/70 bg-slate-900/90 shadow-lg"
                    : "border-slate-800/80 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/70"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      isSelected ? "text-teal-300" : "text-slate-500"
                    }`}
                  >
                    STAGE {stage.step}
                  </span>
                  {isSelected && (
                    <span className="rounded-full bg-teal-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-teal-300">
                      Active
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1 text-sm font-semibold leading-snug ${
                    isSelected
                      ? "text-slate-100"
                      : "text-slate-300 group-hover:text-slate-100"
                  }`}
                >
                  {stage.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {stage.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {activeStage && (
          <div
            role="tabpanel"
            id={`stage-panel-${activeStage.id}`}
            aria-labelledby={`stage-tab-${activeStage.id}`}
            className="mt-4 rounded-xl border border-slate-800 bg-[#0b1120] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-teal-300">
                  STAGE {activeStage.step} &middot; {activeStage.subtitle}
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-100">
                  {activeStage.title}
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-400">
                {activeIndex + 1} / {study.stages.length}
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800/80 bg-slate-900/50 p-3.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Inputs
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {activeStage.inputs}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800/80 bg-slate-900/50 p-3.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Outputs
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {activeStage.outputs}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Implementation
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">
                  {activeStage.implementation}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800/80 border-l-2 border-l-teal-400 bg-slate-900/40 p-3.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                  Design Trade-off
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {activeStage.tradeoff}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
