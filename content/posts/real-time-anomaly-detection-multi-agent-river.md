---
title: "Real-Time Anomaly Detection Across 20+ Autonomous Agents with River and XMPP"
description: "Designing a fault-tolerant distributed anomaly detection fleet using streaming HalfSpaceTrees, heartbeat-based self-healing, and sub-200ms trust-weighted consensus."
date: "2026-04-02"
category: "Data Science"
tags: ["Multi-Agent Systems", "Online Learning", "River", "XMPP", "Anomaly Detection", "Python"]
author: "Abderrahman ES-SEBYITY"
---

Centralized batch anomaly detectors look clean on paper, but they break down in distributed sensor networks: a single collector becomes a bottleneck, periodic batch models go stale under concept drift, and isolated noisy sensors trigger costly false alarms.

In this architecture note, we examine how **20+ autonomous agents** coordinating over **XMPP** can detect anomalies continuously in real time—maintaining **100% operational continuity under 30% node loss** and reaching consensus in **under 200ms**.

---

## Why Batch Detectors Break in Distributed Sensor Networks

When telemetry streams evolve continuously, waiting for nightly or weekly retraining windows introduces blind spots. Even worse, shipping raw sensor payloads to one central inference node creates a single point of failure when network links degrade.

> [!NOTE]
> Moving inference and incremental learning directly onto each autonomous agent turns fault tolerance into a network property rather than a single-server problem.

---

## Streaming Learning with River `HalfSpaceTrees`

Each agent runs an independent **River `HalfSpaceTrees`** model, updating incrementally on every incoming observation with bounded memory and no batch retraining pipeline:

```python title="streaming_agent.py" {6-10}
from river import anomaly

class StreamingSensorAgent:
    def __init__(self, n_trees: int = 25, height: int = 8, window_size: int = 250):
        self.detector = anomaly.HalfSpaceTrees(
            n_trees=n_trees,
            height=height,
            window_size=window_size,
            seed=42,
        )

    def process_event(self, features: dict[str, float], threshold: float = 0.78) -> tuple[float, bool]:
        score = self.detector.score_one(features)
        self.detector.learn_one(features)
        return score, score >= threshold
```

Because `score_one` precedes `learn_one`, each observation is evaluated against the agent's current model before updating its streaming trees—naturally adapting to **concept drift**.

---

## Self-Healing XMPP Topology & Reputation Scoring

Agents communicate over an **XMPP** messaging mesh, exchanging periodic heartbeats to maintain an up-to-date peer graph. Unresponsive peers are pruned automatically, while each neighbor carries a dynamic **trust/reputation score**:

```python title="peer_health.py" {5-9}
import time

def prune_and_update_peers(peers: dict[str, dict], timeout_s: float = 3.0) -> dict[str, dict]:
    now = time.monotonic()
    healthy = {}
    for jid, meta in peers.items():
        if now - meta["last_heartbeat"] <= timeout_s:
            healthy[jid] = meta
    return healthy
```

Noisy or erratic nodes lose reputation weight over time so they cannot hijack fleet-wide alerts.

---

## Sub-200ms Trust-Weighted Consensus

Instead of raising a fleet alert on a single node's spike, an agent broadcasts candidate anomalies to healthy peers. Neighbor votes are weighted by their reputation scores, reaching collaborative agreement in **under 200ms**:

```python title="trust_consensus.py" {7-11}
def evaluate_consensus(votes: list[tuple[bool, float]], quorum_ratio: float = 0.6) -> bool:
    total_trust = sum(trust for _, trust in votes)
    if total_trust <= 0:
        return False

    positive_trust = sum(trust for is_anomaly, trust in votes if is_anomaly)
    return (positive_trust / total_trust) >= quorum_ratio
```

> [!WARNING]
> Always normalize against `total_trust` of *active* healthy peers rather than static fleet size—otherwise, losing 30% of nodes could permanently block quorum.

---

## Chaos Testing Under 30% Node Loss

To validate resilience outside happy-path simulations, we built a **Streamlit "War Room"** dashboard visualizing live XMPP topology, fleet health, and chaos-engineering fault injection:

- **Fleet Scale**: **20+ autonomous XMPP agents**
- **Consensus Latency**: **< 200ms** trust-weighted agreement
- **Chaos Resilience**: **100% operational continuity** under **30% simulated node loss**

Explore the interactive stage-by-stage breakdown and metrics in the [Distributed Multi-Agent Anomaly Detection Case Study](/projects/distributed-multi-agent-anomaly-detection).
