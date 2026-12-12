import type { Category } from "./constants";

export interface Experience {
  period: string;
  position: string;
  place: string;
  description: string | string[];
  technologies: string[];
  link?: string;
  category: Category;
}

export interface Project {
  title: string;
  description: string | string[];
  technologies: string[];
  imageUrl: string;
  url: string;
  caseStudySlug?: string;
  collaborators?: string[];
  category: Category;
}
