# <img src="assets/logo.png" align="right" width="100" /> SpecLens // AI-PR Auditor & Spec Verifier

![SpecLens Banner](assets/banner.png)

> **Version 0.2.0** • Premium Obsidian Dark-Mode developer dashboard designed to bridge the trust gap in AI-assisted code review pipelines.

In 2026, AI coding agents generate features rapidly, but reviewing their output introduces a high cognitive load. **SpecLens** acts as the verification and audit layer, enabling developers to visually trace code changes against raw specification rules (`SPEC.md`), identify AI "slop" (redundant helper files, bloated code structures), and intercept hidden logic or security vulnerabilities.

---

## Key Features

*   **Spec-to-Code Traceability Matrix:** Hover over specifications in the dashboard to instantly highlight all corresponding added, edited, or deleted lines of code inside the diff viewer.
*   **Inline Audit Drawer:** Scans code changes and overlays interactive warning alerts (e.g. `[SLOP]`, `[SECURITY]`, `[DRIFT]`) directly on the code diff. Click any alert tag to slide open explanations and correction metrics.
*   **Agent Execution Stepper:** Integrates visual timeline logs capturing the exact sequence of steps the AI agent took (reading files, executing shell tests, modifying layers) to solve the task.
*   **GitHub PR Diff Fetcher:** Paste any public GitHub Pull Request URL into the Sandbox panel to fetch and load live code diffs automatically via our CORS-bypassing proxy.
*   **Interactive Sandbox Upload:** Fully-fledged testing playground where developers can paste their own raw specifications and standard git diff patches to generate visual audit compliance checks on the fly.
*   **Correction Prompt Generator:** Click on any requirement drift or inline code warning to auto-compile a precise, context-rich Markdown instruction sheet to paste directly back into your AI coding assistant (like Claude Code or PR-Agent) to correct the bug.

---

## Tech Stack & Architecture

To achieve maximum rendering speed and zero layout lag when handling code diffs containing thousands of lines, SpecLens utilizes a compile-free, framework-free frontend:

*   **Frontend:** Pure HTML5, CSS Grid (GPU-composited micro-animations), and Vanilla ES6 JavaScript (direct DOM operations, zero virtual DOM overhead).
*   **Backend:** Portable, zero-dependency Node.js HTTP Server (`server.js`) mapping correct MIME types.
*   **Database:** Structured scenario catalog (`scenarios.js`) modeling real-world AI failures.

---

## Getting Started

### Prerequisites

*   [Node.js](https://nodejs.org/) (Version 12+)

### Run Locally

1. Clone or download the repository into your local environment.
2. Launch the developer server by running:
   ```bash
   npm start
   ```
   *Alternatively, run `node server.js` directly.*
3. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## Project Structure

```
speclens/
├── index.html        # Dashboard layout grid structures
├── styles.css        # Neon-slate color themes, custom scrollbars, and layouts
├── app.js            # Hover event controllers, circular score gauges, and sandbox parser
├── scenarios.js      # Structured mock scenario dataset
├── server.js         # Port mapper & static content server
├── package.json      # NPM version descriptor & commands
└── README.md         # Documentation
```

---

## License

This project is licensed under the MIT License.
