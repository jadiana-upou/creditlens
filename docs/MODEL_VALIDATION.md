# Model Validation Report

> Generated automatically by `node tests/generate-docs.js` from an actual run of `tests/rule-engine.test.js`.
> Do not edit numbers by hand. Re-run the script after any change to `assets/js/model-data.js`.

- **Run at:** 2026-11-25T09:30:08.909Z
- **Node.js:** v26.13.1
- **Model version:** 1.0.0
- **Result:** 40 / 40 tests passed (0 failed)

## 1. Technical verification vs. academic validation

| Type | Question it answers | Performed by | Status |
|---|---|---|---|
| Technical verification | Does the code implement the documented rules correctly and robustly? | Automated tests below | Passing (40/40) |
| Academic validation | Do the cited sources support each rule direction? Are weights defensible? Are perspectives missing? | Group members (human review) | **Pending group review** |

Passing tests do **not** show that the ethical assumptions or weights are correct.

## 2. Test results

| # | Group | Test | Result | Detail |
|---|---|---|---|---|
| 1 | Direct rules | Every direct rule contributes exactly its declared effect when its option is selected | PASS | 111 direct rules checked |
| 2 | Direct rules | Rules for unselected options are never applied | PASS | 30 rules applied for all-B |
| 3 | Direct rules | Worked example: all-B Financial Inclusion = 50 + 10 + 5 + 0 + 5 + 5(INT-01a) = 75 | PASS | INC = 75 |
| 4 | Interactions | Each interaction branch applies its declared effects only when its conditions hold | PASS | 13 branches checked |
| 5 | Interactions | Interactions are not triggered when only one of the two conditions holds | PASS | Partial conditions correctly inactive |
| 6 | Interactions | Branches of the same interaction are mutually exclusive across all 6,561 configurations | PASS | No overlapping branch conditions |
| 7 | Interactions | At least four interactions involve unique variable pairs | PASS | 6 unique pairs: V1×V2, V2×V4, V5×V6, V1×V7, V3×V5, V4×V8 |
| 8 | Duplicates | No rule or interaction is applied more than once in any configuration | PASS | Checked 6,561 configurations |
| 9 | Duplicates | All rule IDs are unique | PASS | 124 unique IDs |
| 10 | Coverage | Every indicator is influenced by at least three different decision variables | PASS | INC:4 FAIR:6 GOV:6 SUS:5 PRIV:4 RISK:8 SEC:5 OPS:8 |
| 11 | Coverage | Every decision option has at least one non-zero modeled consequence | PASS | 24 options checked |
| 12 | Coverage | Every decision option affects at least two indicators except where documented | PASS | Documented single-effect option: V3B |
| 13 | Coverage | Each indicator receives contributions from several variables in a single configuration | PASS | 8 of 8 indicators have ≥2 contributing variables under all-B |
| 14 | Bounds | Bounds are applied only after summing (raw may exceed, final may not) | PASS | Data-intensive FAIR raw -5 → final 0 |
| 15 | Bounds | Clamp function enforces 0–100 | PASS | ok |
| 16 | Validation | Invalid configurations are rejected with informative errors | PASS | 10 invalid inputs rejected |
| 17 | Validation | Lower-case and padded option values are normalized | PASS | normalized |
| 18 | Validation | Out-of-range sensitivity multipliers are rejected | PASS | ok |
| 19 | Presets | Every preset is a valid configuration processed by the same rule engine | PASS | 6 presets |
| 20 | Presets | No preset is best on every indicator | PASS | No universally best preset |
| 21 | Presets | Unknown preset throws | PASS | ok |
| 22 | Comparison | Score differences equal B − A and are fully attributed to changed decisions and interactions | PASS | 6 changed decisions; attribution exact for 8 indicators |
| 23 | Comparison | Comparing a policy with itself yields zero differences | PASS | ok |
| 24 | Sensitivity | Multipliers scale every contribution exactly | PASS | ok |
| 25 | Sensitivity | Direct and interaction multipliers can be set independently | PASS | ok |
| 26 | Sensitivity | No option dominates another at 80%, 100%, or 120% weights | PASS | Checked 3 × 6,561 configurations |
| 27 | Sensitivity | Sensitivity analysis reports stability for each indicator | PASS | Inclusion-first: 5/8 bands stable |
| 28 | Reset | Default (reset) configuration is all-B and valid | PASS | ok |
| 29 | Determinism | Identical inputs produce identical serialized results | PASS | 178 configurations recomputed identically |
| 30 | Determinism | Config encoding round-trips | PASS | ok |
| 31 | Exhaustive | All 6,561 configurations produce numeric scores within 0–100 (no NaN/undefined) | PASS | 6,561 × 8 = 52,488 scores valid |
| 32 | Exhaustive | Every interaction branch is reachable | PASS | INT-01a:1458 INT-01b:729 INT-02a:729 INT-02b:729 INT-03a:2916 INT-03b:1458 INT-04a:729 INT-04b:729 INT-05a:1458 INT-05b:729 INT-06a:729 INT-06b:729 INT-06c:729 |
| 33 | Exhaustive | No option is universally superior to another option of the same variable (mean scores) | PASS | No dominance found |
| 34 | Exhaustive | Scores do not excessively saturate (≤ 10% of configurations at 0 or 100 per indicator) | PASS | INC 3.7%, FAIR 1.6%, GOV 1.5%, SUS 1.6%, PRIV 3.7%, RISK 0.2%, SEC 0.8%, OPS 1.0% |
| 35 | Exhaustive | Every indicator spans a wide range across configurations (max − min ≥ 50) | PASS | INC 15–100, FAIR 0–100, GOV 0–100, SUS 0–85, PRIV 0–90, RISK 0–100, SEC 0–80, OPS 0–100 |
| 36 | Documentation | All rules map to rationale, sources, stakeholders, assumptions and limitations | PASS | 124 rules documented |
| 37 | Documentation | All weights use the ±5/10/15/20 ordinal scale | PASS | ok |
| 38 | Documentation | Persona notes reference existing rules and never contain numbers that look like scores | PASS | 32 persona rules |
| 39 | Documentation | Stakeholder and framework references are valid | PASS | ok |
| 40 | Documentation | The three required IS 201 dimensions shape indicators and rules | PASS | ok |

## 3. Exhaustive diagnostics (all 6,561 configurations, 100% weights)

| Indicator | Min | Mean | Max | Configs at 0 | Configs at 100 | Raw < 0 | Raw > 100 | Variables affecting |
|---|---|---|---|---|---|---|---|---|
| Financial Inclusion | 15 | 62.2 | 100 | 0 | 243 | 0 | 0 | 4 |
| Algorithmic Fairness | 0 | 51.2 | 100 | 90 | 18 | 45 | 0 | 6 |
| Governance and Accountability | 0 | 53.9 | 100 | 81 | 18 | 45 | 0 | 6 |
| Computing Sustainability | 0 | 46.1 | 85 | 108 | 0 | 27 | 0 | 5 |
| Privacy and Digital Rights | 0 | 49.5 | 90 | 243 | 0 | 81 | 0 | 4 |
| Credit Risk Management | 0 | 62.8 | 100 | 6 | 8 | 1 | 0 | 8 |
| Cybersecurity Resilience | 0 | 47.8 | 80 | 54 | 0 | 0 | 0 | 5 |
| Operational Efficiency | 0 | 40 | 100 | 64 | 3 | 16 | 1 | 8 |

- Invalid (NaN/undefined/out-of-range) values: **0**
- Direct rules: **111**; interaction branches: **13** across **6** interactions with **6** unique variable pairs
- Unreachable interaction branches: **none**
- Options with no consequences: **none**
- Options dominated on mean scores by another option of the same variable: **0**
- Rules missing rationale/source mapping: **0**

### Interaction branch reachability

| Branch | Active in N configurations |
|---|---|
| INT-01a | 1458 |
| INT-01b | 729 |
| INT-02a | 729 |
| INT-02b | 729 |
| INT-03a | 2916 |
| INT-03b | 1458 |
| INT-04a | 729 |
| INT-04b | 729 |
| INT-05a | 1458 |
| INT-05b | 729 |
| INT-06a | 729 |
| INT-06b | 729 |
| INT-06c | 729 |

## 4. Sensitivity (80% / 100% / 120% of all weights)

| Weights | Invalid values | Dominated options |
|---|---|---|
| 80% | 0 | 0 |
| 100% | 0 | 0 |
| 120% | 0 | 0 |

| Preset | Bands stable (of 8) | Directions stable (of 8) | Weight-dependent indicators (80/100/120) |
|---|---|---|---|
| Traditional Conservative Lending | 4 | 8 | SUS (70/75/80); PRIV (58/60/62); RISK (58/60/62); OPS (58/60/62) |
| Data-Intensive Automated Lending | 7 | 8 | OPS (70/75/80) |
| Financial Inclusion First | 5 | 8 | FAIR (78/85/92); GOV (70/75/80); PRIV (58/60/62) |
| Privacy-First Credit Evaluation | 8 | 8 | none |
| Responsible Innovation | 4 | 8 | INC (70/75/80); GOV (78/85/92); SUS (58/60/62); RISK (70/75/80) |
| Sustainability-Focused Lending | 3 | 8 | FAIR (78/85/92); GOV (74/80/86); SUS (70/75/80); PRIV (58/60/62); SEC (58/60/62) |

## 5. Preset outcomes (computed by the rule engine; presets carry no fixed scores)

| Preset | Config | Inclusion | Fairness | Governance | Sustainability | Privacy | Credit risk | Security | Efficiency |
|---|---|---|---|---|---|---|---|---|---|
| Traditional Conservative Lending | `AAAACABB` | 25 | 30 | 45 | 75 | 60 | 60 | 70 | 60 |
| Data-Intensive Automated Lending | `CCBAAAAA` | 70 | 0 | 0 | 20 | 0 | 70 | 5 | 75 |
| Financial Inclusion First | `BBCBBBBB` | 95 | 85 | 75 | 50 | 60 | 70 | 55 | 20 |
| Privacy-First Credit Evaluation | `AABBBCCB` | 35 | 70 | 90 | 65 | 90 | 55 | 70 | 45 |
| Responsible Innovation | `BBBCBCBC` | 75 | 90 | 85 | 60 | 65 | 75 | 55 | 10 |
| Sustainability-Focused Lending | `BABBBBBC` | 65 | 85 | 80 | 75 | 60 | 70 | 60 | 25 |

No preset is best on every indicator (verified by test).

## 6. Weight calibration history

Initial weights were tested against all configurations; the following magnitude-only changes were made (directions never changed):

- **Governance: V5-C +15→+10, V6-C +15→+10, V6-A −15→−10, V2-C −15→−10, INT-03a +10→+5, INT-01b −10→−5** — Initial draft let Governance reach the 0/100 bounds in about 11% of configurations, hiding differences between strong policies.
- **Security: V7-A −20→−15, INT-04a −15→−10** — Security hit 0 in about 7% of configurations; weak controls remain the dominant negative lever.
- **Sustainability: V4-C −10→−5, V1-C −10→−5, INT-06a −10→−5** — Sustainability hit 0 in about 5% of configurations; infrastructure (V8) is kept as the dominant lever.
- **Privacy: V6-A −10→−5, INT-04a −10→−5; Fairness: V4-A −10→−5** — Reduced floor saturation while keeping V1 and V7 as the dominant privacy levers.
- **Efficiency: V6-C, V7-C, V8-A −10→−5** — Nearly every safeguard carried a cost, pushing the mean Efficiency score to 35; the group judged several costs to be limited rather than moderate.
- **Oversight: V5-B Governance +10→+5; V5-C Inclusion +5→+10** — After the above changes, borderline review (V5-B) dominated mandatory review (V5-C) on every indicator. Mandatory review gives every declined applicant a human look and more complete accountability, so the distinction was made explicit.

## 7. Bugs found by testing and fixed during development

- Non-numeric sensitivity values (e.g. the string `"x"`) were silently treated as 100% instead of being rejected. Fixed in `normalizeSensitivity()`; covered by the “Out-of-range sensitivity multipliers are rejected” test.
- After calibration, option V5-B dominated V5-C on every indicator; resolved by an explicit, documented distinction (see calibration log).
- `h()` DOM helper ignored camelCase style keys; fixed before release (styles now converted to kebab-case).

## 8. Browser checks performed during development

Headless Google Chrome via the DevTools protocol, against a local static server emulating a GitHub Pages project path (`/is201-creditlens-ethics-simulator/`):

- All four pages and `tests/validation.html` loaded with **no console errors or warnings and no failed (4xx/5xx) requests**.
- No horizontal page overflow at 1440 px and 390 px widths.
- Simulator flow exercised: reset, preset loading, Save as Policy A/B, decision change → “Custom”, comparison tab, sensitivity at 120%, persona and stakeholder tabs, arrow-key tab navigation, calculation formula, URL-encoded configuration restore, theme toggle, print-to-PDF.
- `tests/validation.html` and the “Run all automated tests” button on `model.html` reported 40/40 in the browser.

**Not yet performed (group to do):** manual screen-reader testing (NVDA/VoiceOver), physical mobile devices, Safari/Firefox, and checks on the deployed GitHub Pages URL. WCAG conformance is **not** claimed.
