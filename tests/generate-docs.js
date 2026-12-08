/*
 * Regenerates docs/MODEL_VALIDATION.md and docs/RESEARCH_VERIFICATION.md from
 * the live model and an ACTUAL test run. Usage: node tests/generate-docs.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('../assets/js/rule-engine.js');
const M = E.MODEL;
const summary = require('./rule-engine.test.js');
const d = summary.diagnostics;
const esc = (x) => String(x).replace(/\|/g, '/');

const L = [];
L.push('# Model Validation Report', '');
L.push('> Generated automatically by `node tests/generate-docs.js` from an actual run of `tests/rule-engine.test.js`.');
L.push('> Do not edit numbers by hand. Re-run the script after any change to `assets/js/model-data.js`.', '');
L.push(`- **Run at:** ${summary.ranAt}`, `- **Node.js:** ${process.version}`, `- **Model version:** ${M.META.version}`,
  `- **Result:** ${summary.passed} / ${summary.total} tests passed (${summary.failed} failed)`, '');
L.push('## 1. Technical verification vs. academic validation', '');
L.push('| Type | Question it answers | Performed by | Status |', '|---|---|---|---|');
L.push(`| Technical verification | Does the code implement the documented rules correctly and robustly? | Automated tests below | ${summary.failed === 0 ? 'Passing' : 'FAILING'} (${summary.passed}/${summary.total}) |`);
L.push('| Academic validation | Do the cited sources support each rule direction? Are weights defensible? Are perspectives missing? | Group members (human review) | **Pending group review** |', '');
L.push('Passing tests do **not** show that the ethical assumptions or weights are correct.', '');

L.push('## 2. Test results', '');
L.push('| # | Group | Test | Result | Detail |', '|---|---|---|---|---|');
summary.results.forEach((r, i) => L.push(`| ${i + 1} | ${r.group} | ${esc(r.name)} | ${r.pass ? 'PASS' : '**FAIL**'} | ${esc(r.detail)} |`));

L.push('', '## 3. Exhaustive diagnostics (all 6,561 configurations, 100% weights)', '');
L.push('| Indicator | Min | Mean | Max | Configs at 0 | Configs at 100 | Raw < 0 | Raw > 100 | Variables affecting |', '|---|---|---|---|---|---|---|---|---|');
M.INDICATORS.forEach((i) => {
  const s = d.indicatorStats[i.id];
  L.push(`| ${i.name} | ${s.min} | ${s.mean} | ${s.max} | ${s.atZero} | ${s.atHundred} | ${s.clampedLow} | ${s.clampedHigh} | ${d.coverageCounts[i.id]} |`);
});
L.push('', `- Invalid (NaN/undefined/out-of-range) values: **${d.invalidValues}**`);
L.push(`- Direct rules: **${d.directRuleCount}**; interaction branches: **${d.interactionBranchCount}** across **${d.interactionCount}** interactions with **${d.uniqueInteractionPairs}** unique variable pairs`);
L.push(`- Unreachable interaction branches: **${d.unreachableBranches.length ? d.unreachableBranches.join(', ') : 'none'}**`);
L.push(`- Options with no consequences: **${d.optionsWithoutRules.length ? d.optionsWithoutRules.join(', ') : 'none'}**`);
L.push(`- Options dominated on mean scores by another option of the same variable: **${d.dominance.length}**`);
L.push(`- Rules missing rationale/source mapping: **${d.unmappedRules.length}**`, '');
L.push('### Interaction branch reachability', '', '| Branch | Active in N configurations |', '|---|---|');
Object.keys(d.branchReach).forEach((k) => L.push(`| ${k} | ${d.branchReach[k]} |`));

L.push('', '## 4. Sensitivity (80% / 100% / 120% of all weights)', '');
L.push('| Weights | Invalid values | Dominated options |', '|---|---|---|');
[0.8, 1, 1.2].forEach((m) => { const x = E.runModelDiagnostics(m); L.push(`| ${Math.round(m * 100)}% | ${x.invalidValues} | ${x.dominance.length} |`); });
L.push('', '| Preset | Bands stable (of 8) | Directions stable (of 8) | Weight-dependent indicators (80/100/120) |', '|---|---|---|---|');
M.PRESETS.forEach((p) => {
  const s = E.runSensitivityAnalysis(E.loadPreset(p.id));
  const u = s.indicators.filter((i) => !i.bandStable).map((i) => `${i.indicator} (${i.values.join('/')})`).join('; ') || 'none';
  L.push(`| ${p.name} | ${s.indicators.filter((i) => i.bandStable).length} | ${s.indicators.filter((i) => i.directionStable).length} | ${u} |`);
});

L.push('', '## 5. Preset outcomes (computed by the rule engine; presets carry no fixed scores)', '');
L.push('| Preset | Config | ' + M.INDICATORS.map((i) => i.short).join(' | ') + ' |', '|---|---|' + M.INDICATORS.map(() => '---').join('|') + '|');
M.PRESETS.forEach((p) => {
  const r = E.calculateConsequences(p.config);
  L.push(`| ${p.name} | \`${E.encodeConfig(p.config)}\` | ` + M.INDICATORS.map((i) => r.scores[i.id]).join(' | ') + ' |');
});
L.push('', 'No preset is best on every indicator (verified by test).', '');

L.push('## 6. Weight calibration history', '', 'Initial weights were tested against all configurations; the following magnitude-only changes were made (directions never changed):', '');
M.CALIBRATION.forEach((c) => L.push(`- **${c.change}** — ${c.reason}`));

L.push('', '## 7. Bugs found by testing and fixed during development', '');
L.push('- Non-numeric sensitivity values (e.g. the string `"x"`) were silently treated as 100% instead of being rejected. Fixed in `normalizeSensitivity()`; covered by the “Out-of-range sensitivity multipliers are rejected” test.');
L.push('- After calibration, option V5-B dominated V5-C on every indicator; resolved by an explicit, documented distinction (see calibration log).');
L.push('- `h()` DOM helper ignored camelCase style keys; fixed before release (styles now converted to kebab-case).', '');

L.push('## 8. Browser checks performed during development', '');
L.push('Headless Google Chrome via the DevTools protocol, against a local static server emulating a GitHub Pages project path (`/is201-creditlens-ethics-simulator/`):', '');
L.push('- All four pages and `tests/validation.html` loaded with **no console errors or warnings and no failed (4xx/5xx) requests**.');
L.push('- No horizontal page overflow at 1440 px and 390 px widths.');
L.push('- Simulator flow exercised: reset, preset loading, Save as Policy A/B, decision change → “Custom”, comparison tab, sensitivity at 120%, persona and stakeholder tabs, arrow-key tab navigation, calculation formula, URL-encoded configuration restore, theme toggle, print-to-PDF.');
L.push('- `tests/validation.html` and the “Run all automated tests” button on `model.html` reported 40/40 in the browser.', '');
L.push('**Not yet performed (group to do):** manual screen-reader testing (NVDA/VoiceOver), physical mobile devices, Safari/Firefox, and checks on the deployed GitHub Pages URL. WCAG conformance is **not** claimed.');
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'MODEL_VALIDATION.md'), L.join('\n') + '\n');

const R = [];
R.push('# Research Verification Register', '');
R.push('> Generated from `assets/js/model-data.js` by `node tests/generate-docs.js`. Update source entries in the data file, then regenerate.', '');
R.push('## Status definitions', '');
R.push('- **Located online (AI-assisted):** during development the AI assistant confirmed online that the document exists at (or matches) the listed URL/record. Nobody has yet read the cited section to confirm it supports each rule.');
R.push('- **PENDING VERIFICATION:** bibliographic details come from the AI assistant’s training knowledge and have not been checked. Authors, year, title, venue, pages, DOI/URL, and the cited section must all be confirmed.');
R.push('- **Group verified:** not used yet. A member changes an entry to this status only after reading the source.', '');
const nC = M.SOURCES.filter((s) => s.verification === 'checked').length;
R.push(`Summary: ${M.SOURCES.length} sources; ${nC} located online; ${M.SOURCES.length - nC} pending verification; 0 group-verified.`, '');
R.push('## Register', '');
R.push('| ID | Type | Jurisdiction | Status | APA 7 entry | URL / DOI | Section relied on | What it supports | Rules citing it | Verified by | Date |', '|---|---|---|---|---|---|---|---|---|---|---|');
M.SOURCES.forEach((s) => {
  const ids = E.RULES.filter((r) => r.sources.includes(s.id)).map((r) => r.id).concat(E.BRANCHES.filter((b) => b.sources.includes(s.id)).map((b) => b.id));
  R.push(`| ${s.id} | ${s.type} | ${esc(s.jurisdiction)} | ${s.verification === 'checked' ? 'Located online' : '**PENDING VERIFICATION**'} | ${esc(s.apa)} | ${s.url} | ${esc(s.section)} | ${esc(s.supports)} | ${ids.length ? ids.join(', ') : 'context only'} | [ ] | [ ] |`);
});
R.push('', '## Specific items to check', '');
R.push('- **S06 BSP Circular 1160:** web search indicated it was issued in 2022 (not 2023) to implement RA 11765; the bsp.gov.ph URL pattern used is unconfirmed.');
R.push('- **S09 BSP 2021 Financial Inclusion Survey:** the 56% (2021) vs 29% (2019) account-ownership figures came from PSA and press coverage; confirm against the BSP report and cite it directly.');
R.push('- **S01 RA 10173:** confirm section numbers (Secs. 11, 16, 20) against the official text.');
R.push('- **S07 BSP Circular 982:** URL is an ADB Legal Portal copy; prefer the BSP original if available.');
R.push('- **S04/S05 NPC Circulars 20-01 and 2022-02:** confirm the provisions on unnecessary permissions, contact lists, and retention.');
R.push('- A CFPB circular on adverse-action notices for complex algorithms (2022-03) was considered and **excluded** because search results indicate it was withdrawn in May 2025.');
R.push('- **Foreign sources** (S11–S15, S39) must never be described as Philippine legal obligations.');
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'RESEARCH_VERIFICATION.md'), R.join('\n') + '\n');
console.log('Wrote docs/MODEL_VALIDATION.md and docs/RESEARCH_VERIFICATION.md');
