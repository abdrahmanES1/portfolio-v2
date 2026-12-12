import type { Category } from "./constants";

export interface Experience {
  id: string;
  period: string;
  position: string;
  place: string;
  location?: string;
  description: string | string[];
  technologies: string[];
  link?: string;
  category: Category;
}

export interface Project {
  id: string;
  title: string;
  period?: string;
  featured?: boolean;
  summary?: string;
  metrics?: string[];
  description: string | string[];
  technologies: string[];
  imageUrl: string;
  url: string;
  urlLabel?: string;
  caseStudySlug?: string;
  collaborators?: string[];
  category: Category;
}
