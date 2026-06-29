---
trigger: always_on
---

# SpecLens Coding Agent Rules

This document governs the coding practices and architectural constraints that AI coding agents (such as Claude Code, Cursor, or PR-Agent) must adhere to when operating on the SpecLens codebase.

---

## 1. Code Simplification & DRY (Don't Repeat Yourself)
*   **Re-use Utility Layers:** Do not create duplicate helper files. Before writing validation or parsing functions, inspect `app.js` and existing utils.
*   **No Dependency Sprawl:** Avoid importing external libraries via `npm` or script tags unless explicitly requested by the user. Use native Web APIs, ES6 modules, and standard library methods.

## 2. Implementation Completeness
*   **No Placeholders:** Coding agents are strictly prohibited from committing unfinished functions, stub responses, or unresolved `TODO` comments.
*   **Error Handling:** Every async operation (network fetches, file uploads, file reads) must be wrapped in structured try/catch blocks with user-facing alerts or fallback indicators.

## 3. Styling Guidelines
*   **Theme Continuity:** Keep elements consistent with the Obsidian Neon theme defined in `styles.css`.
*   **CSS Variables:** Use the design tokens/variables (`--accent-cyan`, `--bg-card`, etc.) instead of hardcoded hex values to support global theme consistency.
*   **Responsiveness:** Use CSS Grid and Flexbox with responsive breakpoints to ensure the dashboard looks visually premium on both standard developer monitor layouts and laptop viewports.