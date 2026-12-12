export interface CaseStudyBenchmark {
  label: string;
  value: string;
  sublabel: string;
  comparison?: {
    oursLabel: string;
    oursValue: number;
    baselineLabel: string;
    baselineValue: number;
    unit?: string;
    max: number;
  };
}

export interface CaseStudyStage {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  inputs: string;
  outputs: string;
  implementation: string;
  tradeoff: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  shortTitle: string;
  category: "AI & Data Science";
  tagline: string;
  problem: string;
  constraints: string[];
  collaborators?: string[];
  externalUrl?: string;
  externalLabel?: string;
  technologies: string[];
  benchmarks: CaseStudyBenchmark[];
  stages: CaseStudyStage[];
  takeaways: string[];
  relatedBlogSlug: string;
  relatedBlogTitle: string;
  publishedDate: string;
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "multilingual-agentic-rag",
    title: "Multilingual Agentic RAG System for Moroccan Public Services",
    shortTitle: "Multilingual Agentic RAG",
    category: "AI & Data Science",
    externalUrl: "https://github.com/abdrahmanES1/agentic-rag",
    externalLabel: "View Code on GitHub",
    tagline:
      "11-stage agentic retrieval and NLI-verified generation resolving Moroccan public-service inquiries across Modern Standard Arabic, Darija, Arabizi, and French on a single consumer GPU.",
    problem:
      "Standard vector-only RAG pipelines fail on low-resource, code-switched queries (Moroccan Darija and Latin-script Arabizi with phonetic numbers like 3, 7, 9) and frequently hallucinate procedural or legal requirements in high-stakes public-service contexts.",
    constraints: [
      "Single consumer GPU deployment with a quantized 4B open-weights generator",
      "4 languages & scripts: Modern Standard Arabic, Moroccan Darija, Arabizi, and French",
      "Strict grounding requirement: abstain rather than fabricate unsupported legal claims",
    ],
    technologies: [
      "Agentic RAG",
      "BM25",
      "BGE-M3",
      "Reciprocal Rank Fusion",
      "Cross-Encoder Reranking",
      "NLI Verification",
      "Multilingual NLP",
      "Python",
    ],
    benchmarks: [
      {
        label: "Arabizi-Normalized F1",
        value: "0.289",
        sublabel: "8.5x over next-best of 6 published RAG methods (0.034)",
        comparison: {
          oursLabel: "This System",
          oursValue: 0.289,
          baselineLabel: "Next-Best Baseline",
          baselineValue: 0.034,
          max: 0.35,
        },
      },
      {
        label: "Multi-Hop Success Rate",
        value: "0.66",
        sublabel: "Evaluated on a hand-curated 124-item multilingual test suite",
      },
      {
        label: "Abstain F1 Score",
        value: "0.667",
        sublabel: "Reliable abstention on ambiguous or out-of-domain queries",
      },
      {
        label: "Compute Footprint",
        value: "1 GPU",
        sublabel: "4B open-weights generator running locally without cloud LLM APIs",
      },
    ],
    stages: [
      {
        id: "normalize",
        step: "01",
        title: "Query Normalization & Language ID",
        subtitle: "Script & Arabizi handling",
        inputs: "Raw user query (MSA, Darija, Arabizi, or French)",
        outputs: "Normalized query + canonical script/phonetic variants",
        implementation:
          "Detects script/language mix and normalizes Latin-script Arabizi phonetic substitutions (e.g., 3, 7, 9) alongside Arabic/French orthography so downstream lexical and dense retrievers align.",
        tradeoff:
          "Lightweight deterministic normalization adds negligible latency compared to invoking an LLM translation step, while preserving exact administrative terms.",
      },
      {
        id: "router",
        step: "02",
        title: "Single-Call LLM Router",
        subtitle: "6 routing signals",
        inputs: "Normalized query & conversation context",
        outputs: "Execution route + decomposition decision",
        implementation:
          "A single-call LLM router evaluates six routing signals to classify whether a question can be answered directly, requires hybrid retrieval, or needs multi-hop decomposition.",
        tradeoff:
          "Consolidating six routing signals into one structured call avoids multi-turn planner overhead on a 4B local model.",
      },
      {
        id: "hybrid-rrf",
        step: "03",
        title: "Hybrid Retrieval (BM25 + BGE-M3 + RRF)",
        subtitle: "Sparse + dense fusion",
        inputs: "Sub-queries & normalized query variants",
        outputs: "Top fused candidate passages",
        implementation:
          "Runs sparse BM25 (capturing exact legal articles, form names, and administrative identifiers) in parallel with dense BGE-M3 embeddings, then merges ordinal ranks via Reciprocal Rank Fusion.",
        tradeoff:
          "Rank-based RRF avoids brittle score calibration between unbounded BM25 scores and cosine similarity across four languages.",
      },
      {
        id: "rerank",
        step: "04",
        title: "Cross-Encoder Reranking",
        subtitle: "Joint query-passage scoring",
        inputs: "Top fused candidates from RRF",
        outputs: "Precision-ranked evidence set",
        implementation:
          "Scores query-document pairs jointly with a cross-encoder reranker to filter out topically adjacent noise before feeding context into the 4B generator.",
        tradeoff:
          "Limits context window bloat and mitigates 'Lost in the Middle' degradation while keeping inference bounded on a single GPU.",
      },
      {
        id: "agent-loop",
        step: "05",
        title: "Plan-Execute-Reflect-Synthesise Loop",
        subtitle: "5 deterministic tools",
        inputs: "Routed multi-hop query + reranked evidence",
        outputs: "Draft grounded answer with candidate citations",
        implementation:
          "Executes an iterative plan-execute-reflect-synthesise loop backed by five deterministic tools to resolve multi-step prerequisites (documents, eligibility, fees, offices).",
        tradeoff:
          "Constraining the agent to five deterministic tools prevents unbounded tool-calling loops on small open-weights models.",
      },
      {
        id: "nli-verify",
        step: "06",
        title: "NLI Claim Verification & Grounding",
        subtitle: "Zero-hallucination gate",
        inputs: "Draft claims + retrieved evidence chunks",
        outputs: "Cited answer or calibrated abstention",
        implementation:
          "Scores each generated claim against retrieved evidence via Natural Language Inference, injects per-claim citations, and triggers abstention when evidence is insufficient.",
        tradeoff:
          "Trades slightly conservative recall for high factual precision in a government-accuracy setting.",
      },
    ],
    takeaways: [
      "Hybrid BM25 + BGE-M3 with Arabizi normalization outperformed 6 published RAG baselines by over 8x on Arabizi-normalized F1 (0.289 vs 0.034).",
      "Deterministic tool constraints and a single-call 6-signal router make agentic multi-hop reasoning viable on a 4B local model.",
      "Explicit NLI claim verification converts abstention into a measurable quality metric (0.667 Abstain F1) rather than silent hallucination.",
    ],
    relatedBlogSlug: "architecting-multilingual-agentic-rag-single-gpu",
    relatedBlogTitle:
      "Architecting an 11-Stage Multilingual Agentic RAG Pipeline on a Single GPU",
    publishedDate: "2026-04-15",
  },
  {
    slug: "automated-fact-checking-slm-rag",
    title: "Automated Fact-Checking Pipeline via LLM Fine-Tuning & RAG",
    shortTitle: "Fact-Checking SLM + RAG",
    category: "AI & Data Science",
    externalUrl: "https://zenodo.org/records/18642248",
    externalLabel: "Zenodo Dataset (DOI)",
    tagline:
      "Combining QLoRA fine-tuned Mistral-Nemo 12B with Knowledge Distillation from Gemini 2.5 Pro and ChromaDB retrieval—matching 91% of Gemini 2.5 Pro's quality at 7× lower cost, with a citable Zenodo DOI dataset.",
    problem:
      "Off-the-shelf language models struggle to separate nuanced factual claims from spin without hallucinating reasoning steps, while zero-shot frontier APIs are expensive to run at scale.",
    constraints: [
      "Parameter-efficient fine-tuning of a 12B Small Language Model (Mistral-Nemo)",
      "Ground every verdict in retrieved investigative sources (Politifact, Snopes)",
      "Synthesize structured verification reasoning traces via teacher distillation",
    ],
    collaborators: ["Hassan Aabidi", "Hamza Ouarir"],
    technologies: [
      "Python",
      "LLM Fine-Tuning",
      "Unsloth (QLoRA)",
      "LangChain",
      "ChromaDB",
      "Mistral-Nemo 12B",
      "Gemini 2.5 Pro",
      "Knowledge Distillation",
    ],
    benchmarks: [
      {
        label: "Quality vs Frontier Teacher",
        value: "91%",
        sublabel: "Matches 91% of Gemini 2.5 Pro's quality using a local 12B SLM",
        comparison: {
          oursLabel: "Mistral-Nemo 12B (QLoRA)",
          oursValue: 91,
          baselineLabel: "Gemini 2.5 Pro Teacher",
          baselineValue: 100,
          unit: "%",
          max: 100,
        },
      },
      {
        label: "Inference Cost Reduction",
        value: "7× Lower",
        sublabel: "Substantially lower serving cost than frontier cloud APIs",
      },
      {
        label: "QLoRA Training Loss",
        value: "0.92",
        sublabel: "Converged fine-tuning loss on Mistral-Nemo 12B via Unsloth",
      },
      {
        label: "Published Dataset",
        value: "Zenodo DOI",
        sublabel: "Atomic-Claim CNN/DailyMail synthetic reasoning-trace dataset",
      },
    ],
    stages: [
      {
        id: "distillation",
        step: "01",
        title: "Knowledge Distillation Dataset",
        subtitle: "Synthetic reasoning traces",
        inputs: "Fact-check claims & verified investigative records",
        outputs: "Structured reasoning-trace training dataset",
        implementation:
          "Used Gemini 2.5 Pro as a teacher model to synthesize step-by-step claim verification reasoning traces grounded in factual evidence.",
        tradeoff:
          "Upfront teacher distillation cost yields a compact 12B student model that replicates structured verification reasoning locally.",
      },
      {
        id: "qlora",
        step: "02",
        title: "Unsloth QLoRA Fine-Tuning",
        subtitle: "Mistral-Nemo 12B",
        inputs: "Distilled reasoning dataset",
        outputs: "Fine-tuned SLM adapter (0.92 training loss)",
        implementation:
          "Fine-tuned Mistral-Nemo 12B using Unsloth QLoRA to optimize VRAM efficiency and training throughput, reaching a final training loss of 0.92.",
        tradeoff:
          "4-bit QLoRA adapters preserve base language fluency while specializing the model on claim decomposition and verdict formatting.",
      },
      {
        id: "extraction",
        step: "03",
        title: "Atomic Claim Extraction",
        subtitle: "Check-worthy filtering",
        inputs: "Raw article or user statement",
        outputs: "Normalized verifiable claims",
        implementation:
          "Extracts check-worthy factual assertions from long-form text so retrieval queries target concrete entities, dates, and statistics.",
        tradeoff:
          "Separating claim extraction from retrieval avoids noisy full-paragraph vector queries.",
      },
      {
        id: "retrieval",
        step: "04",
        title: "Evidence Retrieval (LangChain + ChromaDB)",
        subtitle: "Politifact & Snopes grounding",
        inputs: "Extracted claims",
        outputs: "Top verified evidence snippets",
        implementation:
          "Queries a ChromaDB vector index populated with verified investigative fact-checks from Politifact and Snopes via LangChain.",
        tradeoff:
          "Constraining retrieval to curated fact-check sources eliminates open-web SEO spam from the verification context.",
      },
      {
        id: "verdict",
        step: "05",
        title: "Grounded Verdict Synthesis",
        subtitle: "Evidence-backed output",
        inputs: "Claim + retrieved evidence snippets",
        outputs: "Verdict with step-by-step justification",
        implementation:
          "The fine-tuned Mistral-Nemo 12B model cross-examines the claim against retrieved evidence and emits a grounded verdict with explicit reasoning.",
        tradeoff:
          "Requires retrieved context at inference time, preventing the model from relying purely on stale parametric memory.",
      },
    ],
    takeaways: [
      "Distilling reasoning traces from Gemini 2.5 Pro into Mistral-Nemo 12B via Unsloth QLoRA (0.92 loss) achieves 91% of frontier quality at 7× lower inference cost.",
      "Published the Atomic-Claim CNN/DailyMail synthetic reasoning-trace dataset on Zenodo with a citable DOI for reproducible verification research.",
      "Pairing fine-tuned SLMs with ChromaDB retrieval over Politifact and Snopes substantially reduces ungrounded verdict hallucinations.",
    ],
    relatedBlogSlug: "architecting-multilingual-agentic-rag-single-gpu",
    relatedBlogTitle:
      "Architecting an 11-Stage Multilingual Agentic RAG Pipeline on a Single GPU",
    publishedDate: "2026-04-15",
  },
  {
    slug: "distributed-multi-agent-anomaly-detection",
    title: "Distributed Multi-Agent Anomaly Detection System",
    shortTitle: "Multi-Agent Anomaly Detection",
    category: "AI & Data Science",
    tagline:
      "Fault-tolerant fleet of 20+ autonomous XMPP agents running online streaming ML (River HalfSpaceTrees) with self-healing topology and sub-200ms trust-weighted consensus.",
    problem:
      "Centralized batch anomaly detectors create single points of failure, suffer from stale thresholds under concept drift, and flood operators with false positives in distributed sensor networks.",
    constraints: [
      "Decentralized coordination across 20+ autonomous agents over XMPP",
      "Continuous streaming learning with zero batch-retraining downtime",
      "Sub-200ms consensus and resilience under 30% simulated node loss",
    ],
    collaborators: ["Hamza Ouarir"],
    technologies: [
      "Multi-Agent Systems",
      "XMPP",
      "River",
      "HalfSpaceTrees",
      "Online Learning",
      "Anomaly Detection",
      "Streamlit",
      "Python",
    ],
    benchmarks: [
      {
        label: "Consensus Latency",
        value: "< 200ms",
        sublabel: "Trust-weighted agreement across peer agents to cut false positives",
      },
      {
        label: "Resilience Under Failure",
        value: "100%",
        sublabel: "Full operational continuity under 30% simulated node loss",
        comparison: {
          oursLabel: "Operational Continuity",
          oursValue: 100,
          baselineLabel: "Simulated Node Loss",
          baselineValue: 30,
          unit: "%",
          max: 100,
        },
      },
      {
        label: "Fleet Scale",
        value: "20+ Agents",
        sublabel: "Autonomous XMPP peers with heartbeat & reputation scoring",
      },
      {
        label: "Learning Mode",
        value: "Streaming",
        sublabel: "Incremental adaptation to concept drift via River HalfSpaceTrees",
      },
    ],
    stages: [
      {
        id: "ingest",
        step: "01",
        title: "Streaming Telemetry Ingestion",
        subtitle: "Per-node event stream",
        inputs: "Real-time distributed sensor events",
        outputs: "Feature vectors per agent",
        implementation:
          "Each autonomous agent ingests its local sensor telemetry stream independently without shipping raw data to a central bottleneck.",
        tradeoff:
          "Local ingestion preserves bandwidth and eliminates a central point of failure.",
      },
      {
        id: "online-ml",
        step: "02",
        title: "Online ML (River HalfSpaceTrees)",
        subtitle: "Incremental drift adaptation",
        inputs: "Streaming feature vectors",
        outputs: "Local anomaly score",
        implementation:
          "Uses River's HalfSpaceTrees streaming anomaly detector so each agent learns incrementally and adapts continuously to concept drift without periodic batch retraining.",
        tradeoff:
          "Bounded memory and O(1) per-event updates at the cost of approximate windowing over historical distributions.",
      },
      {
        id: "xmpp-mesh",
        step: "03",
        title: "XMPP Mesh & Heartbeat Self-Healing",
        subtitle: "Dynamic topology & trust",
        inputs: "Agent heartbeats & peer messages",
        outputs: "Healthy peer graph + reputation weights",
        implementation:
          "20+ agents coordinate over XMPP, exchanging heartbeats to prune unresponsive peers automatically and updating trust/reputation scores to isolate noisy or unreliable nodes.",
        tradeoff:
          "Lightweight heartbeat intervals balance rapid fault detection against XMPP messaging overhead.",
      },
      {
        id: "consensus",
        step: "04",
        title: "Trust-Weighted Consensus",
        subtitle: "Sub-200ms validation",
        inputs: "Local anomaly alerts + neighbor reputation scores",
        outputs: "Validated fleet-wide anomaly decision (< 200ms)",
        implementation:
          "When an agent flags a candidate anomaly, neighbors vote weighted by their reputation scores, reaching collaborative agreement in under 200ms to suppress isolated false positives.",
        tradeoff:
          "Requires brief peer round-trip communication before raising a fleet alert, trading a <200ms delay for dramatically fewer false alarms.",
      },
      {
        id: "war-room",
        step: "05",
        title: "Streamlit War Room & Chaos Harness",
        subtitle: "Live observability",
        inputs: "Fleet heartbeats, topology graph, chaos triggers",
        outputs: "Real-time fleet health & fault-injection metrics",
        implementation:
          "Built an interactive Streamlit 'War Room' dashboard visualizing live network topology, agent health, and chaos-engineering tests validating 100% continuity under 30% node loss.",
        tradeoff:
          "Decoupled observability UI lets operators inject faults without interrupting agent consensus loops.",
      },
    ],
    takeaways: [
      "Streaming HalfSpaceTrees via River removes batch retraining pipelines and adapts naturally to non-stationary sensor drift.",
      "Trust-weighted XMPP consensus cuts false positives while maintaining < 200ms agreement latency.",
      "Heartbeat-based peer pruning keeps the fleet 100% operational even under 30% simulated node loss.",
    ],
    relatedBlogSlug: "real-time-anomaly-detection-multi-agent-river",
    relatedBlogTitle:
      "Real-Time Anomaly Detection Across 20+ Autonomous Agents with River and XMPP",
    publishedDate: "2026-04-02",
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return caseStudies.find((study) => study.slug === slug);
}
