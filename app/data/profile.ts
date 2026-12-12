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
    "AI/ML & Full-Stack Engineer | LLM Fine-Tuning (QLoRA) · RAG · Generative AI | Python · PyTorch · React · FastAPI",
  location: "Marrakesh, Morocco (UTC+1)",
  languages: ["English", "French", "Arabic"] as const,
  availability: "Open to freelance projects & AI/ML / Full-Stack roles",
  inquirySubject: "Project Inquiry — Portfolio",
  sidebarSummary:
    "I build machine-learning systems end-to-end—from model design and QLoRA fine-tuning to production deployment—and ship the full stack around them.",
  aboutParagraphs: [
    "I build machine-learning systems end-to-end—from model design to production deployment—and I ship the full stack around them. I hold a Master's degree in Data Science and Analytics from Université Cadi Ayyad (Marrakesh, Morocco, UTC+1).",
    "For my master's thesis, I engineered an 11-stage agentic RAG system answering Moroccan public-service questions in four languages (Modern Standard Arabic, Darija, Arabizi, and French) running locally on a single consumer GPU. Beyond that, I fine-tuned Mistral-Nemo 12B into a fact-checking SLM matching 91% of Gemini 2.5 Pro's quality at 7× lower cost (dataset published on Zenodo with DOI), built a generative model for medical image synthesis cutting FID by 22%, and architected a distributed 20-agent anomaly-detection fleet with <200ms consensus latency.",
    "On the software engineering side, I have shipped production web applications, published the express-api-initializer npm package, and contributed to Magic UI (21.5k★ open-source library). I am open to AI/ML Engineer and Full-Stack roles (remote or Morocco) as well as freelance and contract engagements in applied AI, NLP, and custom web software.",
  ],
  services: [
    {
      id: "service-fullstack",
      title: "Cloud, SaaS & Web Applications",
      description:
        "Custom full-stack web and SaaS applications built with React, Next.js, FastAPI, Django, and Node.js—engineered for speed, SEO, and clean cloud deployment.",
      deliverables: ["SaaS & Custom Apps", "React / Next.js", "FastAPI / Django / Node.js"],
    },
    {
      id: "service-rag-ai",
      title: "Production RAG & Fine-Tuned LLMs",
      description:
        "Private document search, agentic RAG pipelines, and QLoRA fine-tuned SLMs with hybrid retrieval, reranking, and NLI verification on cost-efficient hardware.",
      deliverables: ["Hybrid BM25 + BGE-M3", "QLoRA Fine-Tuning", "Single-GPU Deployment"],
    },
    {
      id: "service-ml-pipelines",
      title: "Applied ML & Streaming Systems",
      description:
        "End-to-end machine learning pipelines, streaming anomaly detection, drift monitoring, and containerized model APIs with reproducible evaluation harnesses.",
      deliverables: ["PyTorch / River", "FastAPI + Docker", "Evaluation & Drift"],
    },
  ] satisfies ClientService[],
};
