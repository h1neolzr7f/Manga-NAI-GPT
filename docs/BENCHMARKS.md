# Reproducible Core Engine Benchmarks (`Manga-NAI-GPT`)

Run locally with zero external API keys:

```bash
node scripts/bench-core.cjs   # or: npm run bench / make bench
```

## Measured Baseline (`Node.js v24.23.0 · linux/x64`)

| Engine | Workload | Avg Latency | Throughput |
| --- | --- | ---: | ---: |
| `CjkBreak.breakLines` | 10,000 CJK Kinsoku line-breaking calls | **3.68 µs** | **271,375 ops/s** |
| `BalloonLayoutCore.readingOrder` | 10,000 asymmetric 6-panel RTL/LTR solves | **5.03 µs** | **198,772 ops/s** |
| `BalloonLayoutCore.energyMap` | 1024×1448 RGBA full comic page detail map | **6.27 ms** | ~159 pages/s |
| `BalloonLayoutCore.place` | 3-balloon placement avoiding 2 faces + busy art | **0.42 ms** | **2,369 pages/s** |
