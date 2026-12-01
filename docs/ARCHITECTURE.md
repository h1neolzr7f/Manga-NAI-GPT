# System Architecture (`Manga-NAI-GPT`)

```mermaid
flowchart LR
    subgraph Browser["Browser Studio (Fabric.js + Vanilla ES)"]
        STORY["Story Director & Cast DNA"] --> PLAN["Page / Panel Planner"]
        PLAN --> CANVAS["Multi-Layer Manga Canvas"]
        CANVAS --> BALLOON["BalloonLayoutCore (RTL/LTR + Energy Map + Face Avoidance)"]
        BALLOON --> CJK["CjkBreak (CJK Kinsoku Typography)"]
        CANVAS --> EXPORT["PSD / PNG / ZIP Exporter"]
    end

    subgraph LocalHost["Local Server (127.0.0.1:8000)"]
        SRV["99_server.py (ThreadedTCPServer)"] --> GUARD["gpt_image_proxy.py (Origin / SSRF / Secret Guard)"]
        SRV --> CPUAI["Local CPU AI Sidecars (OCR / LaMa Inpaint / SAM2 Cutout)"]
    end

    subgraph External["Optional User-Supplied APIs"]
        GPT["OpenAI / Custom LLM & Image API"]
        NAI["NovelAI V4/V5 API"]
    end

    Browser <-->|Same-Origin HTTP| SRV
    GUARD -->|Sanitized Outbound| GPT
    GUARD -->|Sanitized Outbound| NAI
```

## Key Engineering Boundaries

- **Loopback-First Security**: `99_server.py` defaults to `127.0.0.1:8000` (configurable via `MNAI_PORT` / `NAI_BIND`), isolating local AI endpoints and credential proxies from LAN exposure unless explicitly opted in.
- **Zero-Cloud Layout & Typography Core**: Reading-order deduction (`BalloonLayoutCore.readingOrder`), artwork detail energy mapping (`energyMap`), face-avoidant balloon placement (`place`), and CJK Kinsoku line-breaking (`CjkBreak.breakLines`) all execute deterministically in pure JS — see reproducible numbers in [BENCHMARKS.md](BENCHMARKS.md).
- **Regression Discipline**: `npm test` and `npm run test:audit-regressions` guard canvas layout, PSD export privacy, proxy origin/SSRF boundaries, CJK breaking, and packaging portability.
