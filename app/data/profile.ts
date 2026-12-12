import { SITE_NAME } from "@/lib/site";

interface ClientService {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
}

interface HomepageSection {
  id: string;
  label: string;
  navLabel: string;
}

export const HOMEPAGE_SECTIONS: HomepageSection[] = [
  { id: "about", label: "Overview & Services", navLabel: "Overview" },
  { id: "projects", label: "Selected Projects", navLabel: "Projects" },
  { id: "experience", label: "Experience", navLabel: "Experience" },
  { id: "skills", label: "Skills", navLabel: "Skills" },
  { id: "education", label: "Education", navLabel: "Education" },
  { id: "writing", label: "Writing", navLabel: "Writing" },
  { id: "rag-explorer", label: "Ask Portfolio (AI Search)", navLabel: "AI Search" },
];

export const PROFILE = {
  name: SITE_NAME,
  headline: "AI/ML & Full-Stack Engineer",
  roleSubtitle:
    "AI/ML & Full-Stack Engineer | LLM Fine-Tuning (QLoRA) · RAG · Generative AI",
  location: "Morocco (UTC+1)",
  languages: ["English", "French", "Arabic"] as const,
  availability: "Available for freelance & contract projects",
  inquirySubject: "Project Inquiry — Portfolio",
  sidebarSummary:
    "I design and ship production web applications, private RAG & AI systems, and real-time ML pipelines—from architecture to deployment.",
  aboutParagraphs: [
    `I am ${SITE_NAME}, a Full-Stack Software Developer and Data Scientist based in Morocco (UTC+1).`,
    "I partner with teams and clients to ship end-to-end web products (React, Next.js, Django, Node.js) and applied AI systems (PyTorch, TensorFlow, Agentic RAG, Multilingual NLP).",
    "Currently pursuing a Master's in Data Science & Analytics at Cadi Ayyad University (Oct 2024 – July 2026), I focus on verifiable, cost-efficient architectures—including a single-GPU multilingual Agentic RAG system across Arabic, Darija, Arabizi, and French.",
  ],
  services: [
    {
      id: "service-fullstack",
      title: "Full-Stack Web Apps & MVPs",
      description:
        "Production React, Next.js, and Django/Node.js applications engineered for speed, SEO, and clean maintainability.",
      deliverables: ["Next.js / React", "Django / Node.js", "PostgreSQL / MongoDB"],
    },
    {
      id: "service-rag-ai",
      title: "Production RAG & AI Agents",
      description:
        "Private document search and grounded LLM/SLM pipelines with hybrid retrieval, reranking, and NLI verification.",
      deliverables: ["BM25 + Dense RRF", "Cross-Encoder Reranking", "Single-GPU Deployment"],
    },
    {
      id: "service-ml-pipelines",
      title: "ML Pipelines & Data Engineering",
      description:
        "Online anomaly detection, drift monitoring, and containerized model serving with reproducible evaluation harnesses.",
      deliverables: ["Streaming ML (River)", "FastAPI + Docker", "Benchmarking & Drift"],
    },
  ] satisfies ClientService[],
};
