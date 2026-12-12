import React from "react";

interface SectionHeaderProps {
  title: string;
  children?: React.ReactNode;
}

export default function SectionHeader({ title, children }: SectionHeaderProps) {
  return (
    <div className="sticky top-0 z-20 -mx-6 mb-5 bg-sky-900/85 px-6 py-4 backdrop-blur md:-mx-12 md:px-12 lg:relative lg:top-auto lg:mx-auto lg:bg-transparent lg:px-0 lg:py-0">
      <h2 className="text-sm font-bold uppercase tracking-widest text-slate-200">
        {title}
      </h2>
      {children}
    </div>
  );
}
