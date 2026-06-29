# SpecLens: The AI-PR Auditor & Spec Verifier

An interactive, high-fidelity developer dashboard designed to solve the growing developer cognitive load in 2026: **auditing, reviewing, and verifying AI-generated PRs against specifications** to eliminate code bloat ("slop"), logic hallucinations, and design drift.

## Problem Context
In 2026, AI coding agents generate code quickly, but developers spend hours:
1. Auditing if the changes actually match the original requirements (`SPEC.md`).
2. Detecting "slop" (unnecessary or bloated helper files, unused code patterns).
3. Catching subtle logic bugs, security violations, or placeholders (e.g., `// TODO: implement later`).
4. Reconstructing the agent's logical trace (tool inputs/outputs) to understand *why* a change was made.

**SpecLens** serves as the interactive verification and visualization layer that makes it easy for developers to audit AI PRs.

---

## Architectural Setup

### Tech Stack & Deployment Strategy
*   **Frontend:** Single-page application (SPA) using HTML5, Vanilla JavaScript, and Premium Vanilla CSS (custom design system, CSS variables, dark mode, smooth transitions).
*   **Design Theme:** Obsidian Dark theme (deep blacks, slate grays, glowing cyan/purple accent states, glassmorphic card boundaries, and clear green/red diff indicator highlights).
*   **Local Server:** Zero-dependency static files HTTP server mapped for standard MIME headers.

---

## Component Layout

```mermaid
graph TD
    App[app.js - Application State] --> Diffs[Interactive Diff Viewer]
    App --> Specs[Spec Traceability Panel]
    App --> Audit[Audit Report & Slop Meter]
    App --> Logs[Agent Reasoner Trace Timeline]
    App --> Scenarios[scenarios.js - Mock Scenarios & Diffs]
    Style[styles.css - Neon Dark Theme Design System] --> App
```

---

## Project Directory & Files Map

### 1. index.html
Features a responsive 3-column layout:
- **Left Panel:** Spec Requirements checklist & Agent reasoning timeline.
- **Center Panel:** High-fidelity interactive Diff File Viewer with hoverable inline audit notes.
- **Right Panel:** AI Auditing Scoreboard (Slop Meter, Risk Factors, and Interactive Correction Prompt playground).

### 2. styles.css
- CSS variables for premium theme colors (deep void black, neon teal for success/mapping, neon red for deletions/risks, purple for reasoning steps).
- Google Font imports (Outfit for headers, JetBrains Mono for code diffs).
- Glassmorphic card styling (`backdrop-filter: blur`, subtle translucent borders).

### 3. app.js
- Manages state (current selected scenario, active requirement filter, clicked lines, agent timeline position).
- Implements Spec-to-Code mapping: hovering over requirements highlights corresponding lines in the diff viewer.
- Renders dynamic "Slop & Drift Meter" based on the selected scenario.
- Simulates Git diff parsing and validation rules inside the Sandbox playground.

### 4. scenarios.js
1. **Scenario 1: Checkout API Refactor (AI Slop & Redundant Code)**
2. **Scenario 2: Auth Flow Security Risk (AI Hallucination & Drift)**
3. **Scenario 3: Flawless Execution (Success Reference)**

### 5. server.js
A lightweight Node.js server to host the project locally and map correct browser MIME headers.
