---
description: 
---

# SpecLens Agent Workflows

This document outlines the standard multi-step workflows that AI coding agents should follow when developing features or resolving issues for SpecLens.

---

## Workflow 1: Spec-Driven Feature Addition

```mermaid
graph TD
    Spec[1. Read SPEC.md] --> Research[2. Scan Existing Helpers]
    Research --> Edit[3. Surgical Implementation]
    Edit --> Scenario[4. Register Mock Scenario]
    Scenario --> Verify[5. Local Server Verification]
```

### Steps:
1.  **Read and Understand the Spec:** Inspect `SPEC.md` or task check sheets. Do not begin writing code based on vague prompts.
2.  **Codebase Scans:** Scan active files (`app.js`, `scenarios.js`) to find overlapping utility functions or visual components.
3.  **Surgical Implementation:** Apply minimal, highly targeted changes. Maintain clean separation between styling and application logic.
4.  **Register Mock Scenarios:** If adding a new audit checker rule, add a mock demonstration scenario to `scenarios.js` so developers can visually verify it in the dashboard.
5.  **Local Server Verification:** Run the local server (`node server.js`), inspect the output, and verify that circular score gauges and hover events trigger correctly.

---

## Workflow 2: Static Analysis Audit Rule Updates
When extending the static analyzer (for sandbox diff verification):
1.  Add new keyword rules to the `performSandboxAudit` function in `app.js`.
2.  Create corresponding check configurations in `renderCompliance` to display the status properly.
3.  Test your new rule in the **Sandbox Upload** tab using custom code diff text inputs.
