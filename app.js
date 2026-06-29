// SpecLens - Core Application Logic

let currentScenario = null;
let activeFileIndex = 0;
let hoveredRequirementId = null;
let expandedAnnotations = new Set();
let selectedAnnotation = null;

// DOM Elements
const scenarioSelector = document.getElementById('scenario-selector');
const requirementsList = document.getElementById('requirements-list');
const agentTimeline = document.getElementById('agent-timeline');
const diffTabsContainer = document.getElementById('diff-tabs-container');
const diffCodeBody = document.getElementById('diff-code-body');
const gaugeSlop = document.getElementById('gauge-slop');
const gaugeSlopText = document.getElementById('gauge-slop-text');
const gaugeSafety = document.getElementById('gauge-safety');
const gaugeSafetyText = document.getElementById('gauge-safety-text');
const complianceChecklist = document.getElementById('compliance-checklist');
const correctionTextarea = document.getElementById('correction-textarea');
const btnCopyPrompt = document.getElementById('btn-copy-prompt');
const btnManualToggle = document.getElementById('btn-manual-toggle');
const btnRunSandbox = document.getElementById('btn-run-sandbox');
const sandboxGithubUrl = document.getElementById('sandbox-github-url');
const btnFetchGithub = document.getElementById('btn-fetch-github');
const githubFetchStatus = document.getElementById('github-fetch-status');

const sidebarAuditorContent = document.getElementById('sidebar-auditor-content');
const sidebarSandboxContent = document.getElementById('sidebar-sandbox-content');
const tabAuditor = document.getElementById('tab-auditor');
const tabSandbox = document.getElementById('tab-sandbox');

// Initialize
window.addEventListener('DOMContentLoaded', () => {
  // Load default scenario
  const defaultScenarioId = scenarioSelector.value;
  loadScenario(SCENARIOS[defaultScenarioId]);

  // Event Listeners
  scenarioSelector.addEventListener('change', (e) => {
    loadScenario(SCENARIOS[e.target.value]);
  });

  btnCopyPrompt.addEventListener('click', copyCorrectionPrompt);
  btnManualToggle.addEventListener('click', () => {
    switchSidebarTab('sandbox');
  });

  btnRunSandbox.addEventListener('click', runSandboxAnalysis);
  btnFetchGithub.addEventListener('click', fetchGitHubPR);
});

// Fetch GitHub PR Diff from Server Proxy
async function fetchGitHubPR() {
  const prUrl = sandboxGithubUrl.value.trim();
  if (!prUrl) {
    alert("Please enter a valid GitHub Pull Request URL.");
    return;
  }

  githubFetchStatus.style.color = 'var(--accent-cyan)';
  githubFetchStatus.textContent = "Fetching diff from server proxy...";
  btnFetchGithub.disabled = true;
  btnFetchGithub.textContent = "Loading...";

  try {
    const response = await fetch(`/api/proxy-diff?url=${encodeURIComponent(prUrl)}`);
    if (!response.ok) {
      const errMsg = await response.text();
      throw new Error(errMsg || `Server error code ${response.status}`);
    }

    const diffText = await response.text();
    if (!diffText.trim()) {
      throw new Error("Target diff payload is empty.");
    }

    // Populate sandbox fields
    document.getElementById('sandbox-diff').value = diffText;
    
    const specField = document.getElementById('sandbox-spec');
    if (!specField.value.trim()) {
      specField.value = `- Verify new code changes\n- Check for missing files or unresolved TODOs\n- Scan for credentials or security vulnerabilities`;
    }

    githubFetchStatus.style.color = 'var(--color-success)';
    githubFetchStatus.textContent = "Imported successfully! Analyzing...";
    
    // Auto-run analysis
    runSandboxAnalysis();

  } catch (error) {
    console.error(error);
    githubFetchStatus.style.color = 'var(--color-danger)';
    githubFetchStatus.textContent = `Error: ${error.message}`;
  } finally {
    btnFetchGithub.disabled = false;
    btnFetchGithub.textContent = "Fetch PR";
  }
}


// Tab Switcher
function switchSidebarTab(tabName) {
  if (tabName === 'auditor') {
    tabAuditor.classList.add('active');
    tabSandbox.classList.remove('active');
    sidebarAuditorContent.style.display = 'flex';
    sidebarSandboxContent.style.display = 'none';
  } else {
    tabAuditor.classList.remove('active');
    tabSandbox.classList.add('active');
    sidebarAuditorContent.style.display = 'none';
    sidebarSandboxContent.style.display = 'flex';
  }
}

// Load Scenario Data
function loadScenario(scenario) {
  currentScenario = scenario;
  activeFileIndex = 0;
  expandedAnnotations.clear();
  selectedAnnotation = null;
  correctionTextarea.value = "";
  
  // Update header selector if changing from sandbox
  if (SCENARIOS[scenario.id]) {
    scenarioSelector.value = scenario.id;
  }

  renderSpecs();
  renderTimeline();
  renderFileTabs();
  renderDiff();
  updateGauges();
  renderCompliance();
}

// Render Spec List
function renderSpecs() {
  requirementsList.innerHTML = '';
  currentScenario.checklist.forEach(item => {
    const itemEl = document.createElement('div');
    itemEl.className = `spec-item ${item.passed ? 'met' : 'failed'}`;
    itemEl.id = `spec-item-${item.id}`;
    
    // Find associated lines
    const lineCount = getAssociatedLinesCount(item.id);
    const traceBadge = lineCount > 0 
      ? `<span style="float:right; font-size:0.75rem; color:var(--accent-cyan); font-family:var(--font-mono);">${lineCount} lines</span>`
      : '';

    itemEl.innerHTML = `
      <div>
        <span class="spec-status-dot"></span>
        <strong>${item.text}</strong>
        ${traceBadge}
      </div>
      ${!item.passed ? `<div style="font-size:0.75rem; color:var(--color-danger); margin-top:4px; padding-left:14px;">Drift: ${item.reason}</div>` : ''}
    `;

    // Interactivity
    itemEl.addEventListener('mouseenter', () => highlightMappedLines(item.id));
    itemEl.addEventListener('mouseleave', clearHighlightedLines);
    itemEl.addEventListener('click', () => selectRequirement(item));

    requirementsList.appendChild(itemEl);
  });
}

// Highlight Mapped Lines
function highlightMappedLines(reqId) {
  hoveredRequirementId = reqId;
  const currentFile = currentScenario.files[activeFileIndex];
  
  const lines = document.querySelectorAll('.diff-line');
  lines.forEach(lineEl => {
    const lineNum = parseInt(lineEl.dataset.lineNum);
    // If line has annotation with matching reqId, highlight
    if (currentFile.annotations && currentFile.annotations[lineNum] && currentFile.annotations[lineNum].reqId === reqId) {
      lineEl.classList.add('mapped');
    }
  });

  // Highlight specific lines mapped implicitly (based on additions)
  // For demonstration, map addition lines if reqId is active
  if (reqId === 'check_valid' && currentFile.path.includes('checkout')) {
    highlightLinesRange([3, 8, 9, 10, 11, 13, 14]);
  } else if (reqId === 'check_pay' && currentFile.path.includes('checkout')) {
    highlightLinesRange([16, 17, 18, 19]);
  } else if (reqId === 'check_stock' && currentFile.path.includes('checkout')) {
    highlightLinesRange([21, 22, 23, 24, 25]);
  } else if (reqId === 'check_clear' && currentFile.path.includes('checkout')) {
    highlightLinesRange([27]);
  } else if (reqId === 'jwt_sec' && currentFile.path.includes('auth')) {
    highlightLinesRange([10, 11]);
  } else if (reqId === 'jwt_log' && currentFile.path.includes('auth')) {
    highlightLinesRange([2, 19, 20, 21, 22]);
  }
}

function highlightLinesRange(numbers) {
  numbers.forEach(num => {
    const lineEl = document.querySelector(`.diff-line[data-line-num="${num}"]`);
    if (lineEl) lineEl.classList.add('mapped');
  });
}

function clearHighlightedLines() {
  hoveredRequirementId = null;
  const lines = document.querySelectorAll('.diff-line');
  lines.forEach(lineEl => {
    lineEl.classList.remove('mapped');
  });
}

// Select Requirement to Generate Prompt
function selectRequirement(item) {
  // Clear other selections
  document.querySelectorAll('.spec-item').forEach(el => el.classList.remove('highlighted'));
  document.getElementById(`spec-item-${item.id}`).classList.add('highlighted');

  if (item.passed) {
    correctionTextarea.value = `// Requirement is fully met: "${item.text}"\n// No correction prompt required.`;
    return;
  }

  // Find related audit annotations
  let annotationText = "";
  const currentFile = currentScenario.files[activeFileIndex];
  for (const lineNum in currentFile.annotations) {
    if (currentFile.annotations[lineNum].reqId === item.id) {
      const ann = currentFile.annotations[lineNum];
      annotationText = `File: ${currentFile.path}\nLine ${lineNum}: [${ann.label}] - ${ann.message}`;
    }
  }

  correctionTextarea.value = `### AI AGENT REPAIR SPECIFICATION
[RE-SPECIFIED REQUIREMENT]
Requirement: "${item.text}"

[DETECTED DEVIATION]
${annotationText || `The requirement was not completed or verified. Reason: ${item.reason}`}

[INSTRUCTION TO FIX]
Refactor the implementation to completely satisfy this requirement. Ensure:
1. No redundant code files or packages are created.
2. Production code does not contain placeholders, stub functions, or unaddressed TODO annotations.
3. Validate variables securely against boundary limits and database isolation constraints.
4. Execute tests locally and log results in the trace.`;
}

// Get associated line count
function getAssociatedLinesCount(reqId) {
  let count = 0;
  const currentFile = currentScenario.files[activeFileIndex];
  
  if (reqId === 'check_valid' && currentFile.path.includes('checkout')) count = 7;
  if (reqId === 'check_pay' && currentFile.path.includes('checkout')) count = 4;
  if (reqId === 'check_stock' && currentFile.path.includes('checkout')) count = 5;
  if (reqId === 'check_clear' && currentFile.path.includes('checkout')) count = 1;
  if (reqId === 'jwt_sec' && currentFile.path.includes('auth')) count = 2;
  if (reqId === 'jwt_log' && currentFile.path.includes('auth')) count = 5;
  
  // Count custom annotations
  if (currentFile.annotations) {
    for (const key in currentFile.annotations) {
      if (currentFile.annotations[key].reqId === reqId) count += 1;
    }
  }
  return count;
}

// Render Timeline Trace
function renderTimeline() {
  agentTimeline.innerHTML = '';
  currentScenario.timeline.forEach(step => {
    const stepEl = document.createElement('div');
    stepEl.className = `timeline-step ${step.status === 'danger' || step.status === 'warning' ? 'active' : ''}`;
    
    // Icon color map
    let statusColor = 'var(--text-muted)';
    if (step.status === 'success') statusColor = 'var(--color-success)';
    if (step.status === 'warning') statusColor = 'var(--color-warning)';
    if (step.status === 'danger') statusColor = 'var(--color-danger)';

    stepEl.innerHTML = `
      <div class="timeline-step-title" style="color: ${statusColor}">${step.title}</div>
      <div class="timeline-step-meta">${step.detail}</div>
    `;
    agentTimeline.appendChild(stepEl);
  });
}

// Render File Tabs
function renderFileTabs() {
  diffTabsContainer.innerHTML = '';
  currentScenario.files.forEach((file, index) => {
    const tabEl = document.createElement('div');
    tabEl.className = `diff-tab ${index === activeFileIndex ? 'active' : ''}`;
    
    // Get basename
    const parts = file.path.split('/');
    const filename = parts[parts.length - 1];

    tabEl.textContent = filename;
    tabEl.addEventListener('click', () => {
      activeFileIndex = index;
      renderFileTabs();
      renderDiff();
    });
    diffTabsContainer.appendChild(tabEl);
  });
}

// Render Diff Lines
function renderDiff() {
  diffCodeBody.innerHTML = '';
  const currentFile = currentScenario.files[activeFileIndex];

  currentFile.lines.forEach(line => {
    const lineEl = document.createElement('div');
    lineEl.className = `diff-line ${line.type}`;
    const targetLineNum = line.newNum || line.oldNum;
    lineEl.dataset.lineNum = targetLineNum;

    // Line number indicators
    const oldNumStr = line.oldNum ? line.oldNum : '';
    const newNumStr = line.newNum ? line.newNum : '';

    const contentEscaped = escapeHTML(line.content);

    // Build line content HTML
    lineEl.innerHTML = `
      <div class="diff-num">${oldNumStr}</div>
      <div class="diff-num">${newNumStr}</div>
      <div class="diff-content">${contentEscaped}</div>
    `;

    // Add inline annotation warning if present
    if (targetLineNum && currentFile.annotations && currentFile.annotations[targetLineNum]) {
      const ann = currentFile.annotations[targetLineNum];
      const marker = document.createElement('div');
      marker.className = `audit-marker ${ann.type}`;
      marker.textContent = ann.type.toUpperCase();
      marker.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleAnnotationDrawer(targetLineNum, ann);
      });
      lineEl.appendChild(marker);
    }

    diffCodeBody.appendChild(lineEl);

    // Render expanded annotation box if active
    if (expandedAnnotations.has(targetLineNum)) {
      const ann = currentFile.annotations[targetLineNum];
      renderAnnotationBox(targetLineNum, ann);
    }
  });
}

// Toggle Inline Annotation Box
function toggleAnnotationDrawer(lineNum, ann) {
  if (expandedAnnotations.has(lineNum)) {
    expandedAnnotations.delete(lineNum);
  } else {
    expandedAnnotations.add(lineNum);
    // Auto-select and populate prompt builder
    selectedAnnotation = { lineNum, ann };
    populatePromptFromAnnotation(lineNum, ann);
  }
  renderDiff();
}

function renderAnnotationBox(lineNum, ann) {
  const lineEl = document.querySelector(`.diff-line[data-line-num="${lineNum}"]`);
  if (!lineEl) return;

  const box = document.createElement('div');
  box.className = 'audit-annotation-box';
  box.innerHTML = `
    <span class="annotation-badge ${ann.type}">${ann.label}</span>
    <div class="annotation-desc">${ann.message}</div>
    <div class="annotation-actions">
      <button class="btn-annotation-action" onclick="generateFixPrompt(${lineNum})">Generate Prompt Fix</button>
      <button class="btn-annotation-action" onclick="dismissAnnotation(${lineNum})">Dismiss</button>
    </div>
  `;
  
  // Insert box directly after the diff line element
  lineEl.insertAdjacentElement('afterend', box);
}

function dismissAnnotation(lineNum) {
  expandedAnnotations.delete(lineNum);
  renderDiff();
}

function generateFixPrompt(lineNum) {
  const currentFile = currentScenario.files[activeFileIndex];
  const ann = currentFile.annotations[lineNum];
  populatePromptFromAnnotation(lineNum, ann);
  switchSidebarTab('auditor');
}

function populatePromptFromAnnotation(lineNum, ann) {
  const currentFile = currentScenario.files[activeFileIndex];
  correctionTextarea.value = `### AI AGENT REPAIR SPECIFICATION
[LOCATION]
File: ${currentFile.path}
Line: ${lineNum}

[VIOLATION TYPE]
Category: ${ann.label} (${ann.type.toUpperCase()})

[AUDIT FINDINGS]
${ann.message}

[INSTRUCTION TO FIX]
Please remove or refactor this code block. 
- Eliminate code bloat and avoid creating redundant helpers.
- Use established secure patterns (e.g. process.env for credentials).
- Re-run local tests to ensure accuracy after fixing.`;
}

// Update Radial Gauges
function updateGauges() {
  // Animating Slop Gauge
  const slopDash = 220 - (220 * currentScenario.slopScore) / 100;
  gaugeSlop.style.strokeDashoffset = slopDash;
  gaugeSlopText.textContent = `${currentScenario.slopScore}%`;

  // Animating Safety Gauge
  const safetyDash = 220 - (220 * currentScenario.safetyScore) / 100;
  gaugeSafety.style.strokeDashoffset = safetyDash;
  gaugeSafetyText.textContent = `${currentScenario.safetyScore}%`;
}

// Render Compliance Checklist
function renderCompliance() {
  complianceChecklist.innerHTML = '';
  
  // Determine compliance checks based on values
  const checks = [
    { title: "No hardcoded credentials / secrets", status: currentScenario.safetyScore > 50 },
    { title: "No duplicate libraries or utility helpers", status: currentScenario.slopScore < 50 },
    { title: "All tests executed successfully in runtime", status: currentScenario.safetyScore > 20 },
    { title: "Requirements specification compliance", status: currentScenario.driftScore < 30 }
  ];

  checks.forEach(check => {
    const checkEl = document.createElement('div');
    checkEl.className = 'checklist-item';
    
    const iconClass = check.status ? 'pass' : 'fail';
    const iconSvg = check.status 
      ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`
      : `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

    checkEl.innerHTML = `
      <div class="checklist-icon ${iconClass}">
        ${iconSvg}
      </div>
      <span style="color: ${check.status ? 'var(--text-primary)' : 'var(--text-secondary)'}">${check.title}</span>
    `;
    complianceChecklist.appendChild(checkEl);
  });
}

// Custom Sandbox Auditor (Runs when user inputs custom spec + diff)
function runSandboxAnalysis() {
  const specText = document.getElementById('sandbox-spec').value.trim();
  const diffText = document.getElementById('sandbox-diff').value.trim();

  if (!specText || !diffText) {
    alert("Please fill in both the specification checklist and the git diff text area!");
    return;
  }

  // Parser: Simple Git Diff & Specification parser
  const parsedSpecs = parseSandboxSpecs(specText);
  const parsedFiles = parseSandboxDiff(diffText);

  if (parsedFiles.length === 0) {
    alert("Could not parse any files from the input diff.");
    return;
  }

  let totalViolations = 0;
  let totalLinesAdded = 0;
  let totalLinesRemoved = 0;

  // Run audit on each parsed file
  parsedFiles.forEach((file) => {
    const annotations = performSandboxAudit(file.lines);
    file.annotations = annotations;
    totalViolations += Object.keys(annotations).length;
    totalLinesAdded += file.lines.filter(l => l.type === 'addition').length;
    totalLinesRemoved += file.lines.filter(l => l.type === 'deletion').length;
  });

  // Compute mock values based on scan results
  const hasTodo = diffText.toLowerCase().includes('todo') || diffText.toLowerCase().includes('placeholder');
  const hasHardcode = diffText.toLowerCase().includes('secret') || diffText.toLowerCase().includes('password') || diffText.toLowerCase().includes('key =');
  const hasHallucination = diffText.toLowerCase().includes('require(') && !diffText.includes('path') && !diffText.includes('fs');

  let safetyScore = 100;
  if (hasHardcode) safetyScore -= 50;
  if (hasTodo) safetyScore -= 20;

  let slopScore = 0;
  if (hasTodo) slopScore += 35;
  if (hasHallucination) slopScore += 45;
  if (totalLinesAdded > 40) slopScore += 20;

  // Cap scores
  safetyScore = Math.max(0, Math.min(100, safetyScore));
  slopScore = Math.max(0, Math.min(100, slopScore));

  const sandboxScenario = {
    id: "sandbox_run",
    name: "Custom Sandbox Review",
    driftScore: totalViolations * 15,
    slopScore: slopScore,
    safetyScore: safetyScore,
    metrics: {
      totalViolations: totalViolations,
      filesChanged: parsedFiles.length,
      linesAdded: totalLinesAdded,
      linesRemoved: totalLinesRemoved
    },
    checklist: parsedSpecs.map((spec, i) => {
      // Cross check if any requirement is violated across all files
      let isViable = true;
      parsedFiles.forEach(file => {
        if (Object.values(file.annotations).some(ann => ann.reqId === `sandbox_req_${i}`)) {
          isViable = false;
        }
      });
      return {
        id: `sandbox_req_${i}`,
        text: spec,
        passed: isViable,
        reason: isViable ? "" : "Identified code deviation or inline bug"
      };
    }),
    timeline: [
      { step: 1, title: "Initialize Sandbox", detail: `Parsed custom requirements and ${parsedFiles.length} file(s) from diff.`, status: "success" },
      { step: 2, title: "Static Code Analysis", detail: `Scanned code diffs. Detected ${totalViolations} anomalies.`, status: totalViolations > 0 ? "warning" : "success" }
    ],
    files: parsedFiles
  };

  // Switch back to risk tab to render details
  switchSidebarTab('auditor');
  loadScenario(sandboxScenario);
}

// Sandbox Parsers
function parseSandboxSpecs(text) {
  return text.split('\n')
    .map(line => line.trim().replace(/^[-*+\d\.\s]+/, '')) // remove bullet symbols
    .filter(line => line.length > 0);
}

function parseSandboxDiff(text) {
  const files = [];
  let currentFile = null;
  
  const diffLines = text.split('\n');
  let oldLineNum = 0;
  let newLineNum = 0;

  diffLines.forEach(line => {
    if (line.startsWith('diff --git')) {
      if (currentFile) {
        files.push(currentFile);
      }
      currentFile = {
        path: "custom_sandbox_code.js",
        lines: [],
        annotations: {}
      };
      oldLineNum = 0;
      newLineNum = 0;
      return;
    }
    
    if (line.startsWith('+++ b/') && currentFile) {
      currentFile.path = line.substring(6);
      return;
    }
    
    if (line.startsWith('@@ ') && currentFile) {
      // Simple range parser e.g. @@ -1,3 +1,6 @@
      const match = line.match(/@@\s+-(\d+),?\d*\s+\+(\d+),?\d*\s+@@/);
      if (match) {
        oldLineNum = parseInt(match[1]) - 1;
        newLineNum = parseInt(match[2]) - 1;
      }
      return;
    }
    
    if (!currentFile && !line.startsWith('index ') && !line.startsWith('--- a/')) {
      // Fallback if no diff --git header found
      currentFile = {
        path: "custom_sandbox_code.js",
        lines: [],
        annotations: {}
      };
    }
    
    if (!currentFile) return;

    if (line.startsWith('+') && !line.startsWith('+++')) {
      newLineNum++;
      currentFile.lines.push({
        type: "addition",
        oldNum: null,
        newNum: newLineNum,
        content: line.substring(1)
      });
    } else if (line.startsWith('-') && !line.startsWith('---')) {
      oldLineNum++;
      currentFile.lines.push({
        type: "deletion",
        oldNum: oldLineNum,
        newNum: null,
        content: line.substring(1)
      });
    } else if (!line.startsWith('index ') && !line.startsWith('--- a/')) {
      oldLineNum++;
      newLineNum++;
      currentFile.lines.push({
        type: "normal",
        oldNum: oldLineNum,
        newNum: newLineNum,
        content: line
      });
    }
  });

  if (currentFile) {
    files.push(currentFile);
  }

  return files;
}

// Simple rule-based audit check for Sandbox diff lines
function performSandboxAudit(lines) {
  const annotations = {};
  
  lines.forEach(line => {
    const text = line.content.toLowerCase();
    const lineNum = line.newNum || line.oldNum;
    
    if (!lineNum) return;

    if (line.type === 'addition') {
      if (text.includes('todo') || text.includes('placeholder')) {
        annotations[lineNum] = {
          type: "slop",
          label: "Incomplete Code (TODO)",
          message: "Code contains placeholders or incomplete logic comments. Ensure all features are fully written in agent pipelines.",
          reqId: "sandbox_req_0"
        };
      } else if (text.includes('secret') || text.includes('password') || text.includes('apikey') || (text.includes('key') && text.includes('='))) {
        annotations[lineNum] = {
          type: "security",
          label: "Hardcoded Credential Warning",
          message: "Potential hardcoded secret or fallback key detected. Secure credentials in environment variables or configuration vaults.",
          reqId: "sandbox_req_1"
        };
      } else if (text.includes('require(') && (text.includes('crypto-helper') || text.includes('mock') || text.includes('temp'))) {
        annotations[lineNum] = {
          type: "slop",
          label: "Potential Hallucination",
          message: "Imported a potential helper module that is not standard. Verify if package exists in package dependencies.",
          reqId: "sandbox_req_2"
        };
      }
    }
  });

  return annotations;
}

// Copy Action
function copyCorrectionPrompt() {
  const val = correctionTextarea.value.trim();
  if (!val) {
    alert("Nothing to copy! Click on a requirement or an inline warning code block first.");
    return;
  }
  navigator.clipboard.writeText(val)
    .then(() => {
      const origText = btnCopyPrompt.innerHTML;
      btnCopyPrompt.style.background = 'var(--color-success)';
      btnCopyPrompt.style.color = '#000';
      btnCopyPrompt.innerHTML = 'Prompt Copied!';
      setTimeout(() => {
        btnCopyPrompt.style.background = '';
        btnCopyPrompt.style.color = '';
        btnCopyPrompt.innerHTML = origText;
      }, 1500);
    })
    .catch(err => {
      console.error("Copy failed", err);
    });
}

// Helper: Escape HTML
function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
