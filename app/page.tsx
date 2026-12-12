import React from "react";
import Header from "./components/header";
import About from "./components/about";
import Experiences from "./components/experiences";
import Projects from "./components/projects";
import Skills from "./components/skills";
import Education from "./components/education";
import Footer from "./components/footer";
import Writings from "./components/writings";
import ScrollSpy from "./components/scroll-spy";
import RagExplorer from "./components/rag-explorer";
import { certifications, experiences, projects, skills, education } from "@/app/data";
import { getAllPosts, getBlogRagSections } from "@/lib/blog";

export default async function Home() {
  const [posts, blogSections] = await Promise.all([
    getAllPosts(),
    getBlogRagSections(),
  ]);

  return (
    <div className="mx-auto min-h-screen max-w-[1440px] px-6 py-12 font-sans md:px-12 md:py-16 lg:px-14 lg:py-0 xl:px-16">
      <ScrollSpy />
      <a
        href="#content"
        className="absolute left-0 top-0 block -translate-x-full rounded bg-teal-400 px-4 py-3 text-sm font-bold uppercase tracking-widest text-sky-950 focus-visible:translate-x-0"
      >
        Skip to Content
      </a>
      <div className="lg:grid lg:grid-cols-[minmax(300px,360px)_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[minmax(320px,380px)_minmax(0,1fr)] xl:gap-16">
        <Header />
        <main id="content" className="min-w-0 pt-16 lg:py-16 xl:py-20">
          <About />
          <Projects projects={projects} />
          <Experiences experiences={experiences} />
          <Skills skills={skills} />
          <Education education={education} certifications={certifications} />
          <Writings posts={posts} />
          <RagExplorer posts={posts} blogSections={blogSections} />
          <Footer />
        </main>
      </div>
    </div>
  );
}
