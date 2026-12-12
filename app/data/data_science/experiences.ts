import { Experience } from "@/types";

export const experiences: Experience[] = [
  {
    id: "exp-uca-thesis-2026",
    period: "Feb 2026 – Jun 2026",
    position: "AI/ML Engineer — Master's Thesis",
    place: "Université Cadi Ayyad",
    location: "Internship · Remote",
    link: "https://github.com/abdrahmanES1/agentic-rag",
    description: [
      "Designed and built an 11-stage agentic RAG system answering Moroccan public-service questions in four languages (Modern Standard Arabic, Darija, Arabizi, and French), running locally on a single consumer GPU with a 4B open-weights generator.",
      "Architected hybrid retrieval (BM25 + BGE-M3 dense, fused with Reciprocal Rank Fusion) with cross-encoder reranking, a single-call LLM router producing six routing signals, and a plan-execute-reflect-synthesise agent loop with five deterministic tools.",
      "Built a Natural Language Inference verification stage that scores each claim against retrieved evidence and injects per-claim citations, reducing hallucination in a government-accuracy setting.",
      "Benchmarked against six published RAG methods on a hand-curated 124-item test set (0.66 multi-hop success rate, 0.289 Arabizi-normalised F1 vs 0.034 next-best, 0.667 abstain F1) and shipped a REST API and multilingual web interface.",
    ],
    technologies: [
      "Agentic RAG",
      "LLM",
      "BM25 + BGE-M3",
      "Cross-Encoder",
      "NLI Verification",
      "Python",
      "FastAPI",
    ],
    category: "Data_Science",
  },
];
