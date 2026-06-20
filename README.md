# Nexus Knowledge Engine

An AI Business Knowledge Engine — a RAG-based, source-cited assistant UI. A self-contained, zero-build static web app (HTML + CSS + vanilla JS).

## Features

- **AI Command Center** — conversational RAG chat with a simulated retrieval flow (embedding → ranking → grounded answer), reasoning steps, **source citations**, and **confidence** scoring. Topic-aware responses, plus hybrid / semantic / keyword search modes.
- **Knowledge Gap Detection** — dashboard of KPIs, risk-ranked knowledge gaps, risk-by-department, top unanswered questions, and an AI remediation panel.
- **Module screens** — sidebar navigation across 8 workspace modules.
- **Display settings** — toggle the right rail, confidence scores, and reduced motion (⚙ next to the user in the sidebar).

## Run locally

It's a static site — open `index.html` directly in a browser, or serve the folder:

```bash
npx serve .
# or
python -m http.server
```

## Deploy

No build step. Deploy the repo root as a static site (e.g. Vercel — framework preset: **Other**, output directory: root).

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | App shell, fonts, mount point |
| `styles.css` | Base styles, keyframes, reduced-motion |
| `app.js` | State, navigation, RAG simulation, all screen renderers |
