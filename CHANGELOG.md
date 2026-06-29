# Changelog

All notable changes to the SpecLens project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.2.0] - 2026-06-29

### Added
- **Dynamic Sandbox Diff Parser:** Upgraded the Sandbox Diff playground to parse multi-file unified git diffs dynamically, rendering interactive multi-file tabs for customized audits.

## [0.1.0] - 2026-06-29

### Added
- **GitHub PR Diff Fetcher:** Integrated a client-side PR fetch input panel in the Sandbox to retrieve, parse, and visually verify public pull request diff patches in real-time.
- **Node CORS-Bypassing Proxy Route:** Added a backend server `/api/proxy-diff` proxy to fetch GitHub diff payloads and automatically follow server redirect paths.
- **Branding Assets:** Added official matched glowing blue hexagon logo (`logo.png`) and premium horizontal theme banner (`banner.png`).
- **Dashboard Logo Integration:** Integrated the new matched brand logo directly into the application's header menu.

## [0.0.1] - 2026-06-29

### Added
- **Obsidian Dark Dashboard UI:** High-fidelity 3-panel responsive web grid utilizing smooth GPU-composited CSS transitions.
- **Spec-to-Code Trace Matrix:** Hover mechanics that dynamically highlight corresponding added/deleted lines in code diffs based on specific requirements.
- **Inline Audit Warning Drawer:** Interactive annotations overlaying diff blocks with expandable drawers detailing AI hallucinations (**SECURITY**), duplicate code helper warnings (**SLOP**), and spec deviations (**DRIFT**).
- **Agent Action Timeline:** Step-by-step logs visualizing tool calls and outcomes from agent runs.
- **Interactive Sandbox Upload:** Real-time client-side Git diff and Markdown spec parser for sandboxed verification.
- **Correction Prompt Compiler:** Auto-generates structured instructions to send back to coding agents when violations are clicked.
- **Static Content Server:** Portable, zero-dependency Node.js HTTP static server logic.

[0.1.0]: https://github.com/dhia-bechattaoui/speclens/compare/v0.0.1...v0.1.0
[0.0.1]: https://github.com/dhia-bechattaoui/speclens/releases/tag/v0.0.1
