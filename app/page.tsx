import React from "react";
import Header from "./components/header";
import About from "./components/about";
import RagExplorer from "./components/rag-explorer";
import Experiences from "./components/experiences";
import Projects from "./components/projects";
import Skills from "./components/skills";
import Education from "./components/education";
import Footer from "./components/footer";
import Writings from "./components/writings";
import ScrollSpy from "./components/scroll-spy";
import { experiences, projects, skills, education } from "@/app/data";
import { getAllPosts, getBlogRagSections } from "@/lib/blog";

export default async function Home() {
  const [posts, blogSections] = await Promise.all([
    getAllPosts(),
    getBlogRagSections(),
  ]);

  return (
    <div className="mx-auto min-h-screen max-w-screen-xl px-6 py-12 font-sans md:px-12 md:py-20 lg:px-24 lg:py-0">
      <ScrollSpy />
      <a
        href="#content"
        className="absolute left-0 top-0 block -translate-x-full rounded bg-teal-400 px-4 py-3 text-sm font-bold uppercase tracking-widest text-sky-950 focus-visible:translate-x-0"
      >
        Skip to Content
      </a>
      <div className="lg:flex lg:justify-between lg:gap-4">
        <Header />
        <main id="content" className="pt-24 lg:w-1/2 lg:py-24">
          <About />
          <RagExplorer posts={posts} blogSections={blogSections} />
          <Skills skills={skills} />
          <Experiences experiences={experiences} />
          <Education education={education} />
          <Projects projects={projects} />
          <Writings posts={posts} />
          <Footer />
        </main>
        <div>
        </div>
      </div>
    </div>
  );
}
