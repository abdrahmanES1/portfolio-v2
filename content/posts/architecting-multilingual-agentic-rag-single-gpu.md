---
title: "Architecting an 11-Stage Multilingual Agentic RAG Pipeline on a Single GPU"
description: "How to engineer a local 4B open-weights Agentic RAG system handling Modern Standard Arabic, Moroccan Darija, Arabizi, and French with BM25 + BGE-M3 + RRF, a 6-signal router, and NLI claim verification."
date: "2026-04-15"
category: "AI"
tags: ["Agentic RAG", "Multilingual NLP", "Darija", "Arabizi", "BM25", "Python"]
author: "Abderrahman ES-SEBYITY"
---

Most Retrieval-Augmented Generation tutorials assume clean English prose and a frontier cloud API. In real public-service deployments across Morocco, user questions arrive in **Modern Standard Arabic (MSA)**, **Moroccan Darija**, **Latin-script Arabizi** (with phonetic numerals like `3`, `7`, and `9`), and **French**—all while running under strict data-privacy and hardware constraints.

In this post, we break down the architecture behind our 11-stage Multilingual Agentic RAG system running locally on a **single consumer GPU** with a **4B open-weights generator**.

---

## Why Standard Vector RAG Fails on Darija & Arabizi

Off-the-shelf dense retrievers struggle with code-switched queries for two reasons:

1. **Orthographic variance in Arabizi**: Users write the same administrative term in multiple Latin spellings mixed with digits (`3`, `7`, `9`).
2. **Exact procedural identifiers**: Public-service procedures reference specific forms, legal articles, and fee tiers that semantic embeddings frequently blur together.

> [!IMPORTANT]
> In a government-accuracy setting, retrieving a *plausible-sounding* wrong procedure is worse than returning no answer. Both retrieval precision and post-generation verification are mandatory.

---

## Arabizi Normalization & Hybrid Retrieval

Before touching the vector index, we normalize incoming queries and pair **sparse BM25** with **dense BGE-M3** embeddings via **Reciprocal Rank Fusion (RRF)**:

```python title="arabizi_normalizer.py"
import re

ARABIZI_PHONETIC_MAP = {
    "3": "ع",
    "7": "ح",
    "9": "ق",
    "5": "خ",
    "2": "أ",
}

def prepare_hybrid_query(raw_query: str) -> dict[str, str]:
    cleaned = raw_query.strip() # [!code --]
    cleaned = re.sub(r"\s+", " ", raw_query.strip().lower()) # [!code ++]
    phonetic_hint = cleaned # [!code ++]
    for digit, arabic_char in ARABIZI_PHONETIC_MAP.items(): # [!code ++]
        phonetic_hint = phonetic_hint.replace(digit, arabic_char) # [!code ++]

    return {
        "lexical_query": cleaned,
        "dense_query": phonetic_hint,
    }
```

We fuse the ordinal ranks from BM25 and BGE-M3 with RRF, then pass the top candidates through a **cross-encoder reranker** so the 4B generator only sees high-signal evidence chunks.

> [!TIP]
> Keeping Arabizi normalization deterministic adds sub-millisecond latency compared to running an extra LLM translation pass—and avoids mangling French or Arabic proper nouns.

---

## Single-Call 6-Signal Router & Bounded 5-Tool Loop

Small open-weights models degrade quickly when given unconstrained multi-turn tool-calling loops. Instead, we use a **single-call LLM router** that evaluates **six routing signals** up front and dispatches into a bounded **plan-execute-reflect-synthesise** loop backed by **five deterministic tools**:

```python title="router_and_loop.py" {4-10}
from dataclasses import dataclass

@dataclass
class RouteDecision:
    needs_retrieval: bool
    is_multi_hop: bool
    detected_languages: list[str]
    requires_fee_lookup: bool
    requires_eligibility_check: bool
    is_out_of_domain: bool

def run_agentic_cycle(query: str, route: RouteDecision, tools: dict) -> dict:
    if route.is_out_of_domain:
        return {"abstain": True, "claims": [], "evidence": []}

    sub_queries = tools["decompose"](query) if route.is_multi_hop else [query]
    evidence = []
    for sub_q in sub_queries:
        candidates = tools["hybrid_rrf_search"](sub_q)
        evidence.extend(tools["rerank"](sub_q, candidates, top_k=5))

    return tools["synthesize_with_reflection"](query, evidence)
```

---

## NLI Claim Verification & Calibrated Abstention

To prevent hallucinations, every generated sentence is treated as an unverified claim until a **Natural Language Inference (NLI)** stage scores it against the retrieved passages:

```python title="nli_verifier.py" {7-12}
def verify_and_cite(claims: list[str], evidence_chunks: list[dict], nli_model, threshold: float = 0.65) -> dict:
    verified = []

    for claim in claims:
        scores = [nli_model.entailment_score(chunk["text"], claim) for chunk in evidence_chunks]
        best_idx = max(range(len(scores)), key=lambda idx: scores[idx])

        if scores[best_idx] >= threshold:
            verified.append({"claim": claim, "citation_id": evidence_chunks[best_idx]["id"]})

    if not verified:
        return {"abstained": True, "answer": "Insufficient grounded evidence to answer safely."}

    return {"abstained": False, "claims": verified}
```

When entailment falls below threshold across all claims, the system **abstains** explicitly rather than guessing.

---

## Benchmarks on the 124-Item Multilingual Test Suite

Evaluated against **six published RAG methods** on a hand-curated **124-item** test set covering MSA, Darija, Arabizi, and French:

- **Arabizi-Normalized F1**: **0.289** (over **8.5x** the next-best baseline at **0.034**)
- **Multi-Hop Success Rate**: **0.66**
- **Abstain F1 Score**: **0.667**
- **Hardware Footprint**: **1 consumer GPU** with a **4B open-weights generator**

For the interactive stage-by-stage architecture breakdown and benchmark comparisons, explore the [Multilingual Agentic RAG Case Study](/projects/multilingual-agentic-rag).
