# Requirements Traceability Matrix

Source of official requirements: <https://reinald-dp.github.io/is201/final-proj.html> (read on 2026-11-25). The submission checklist on that page is rendered by JavaScript; its 16 items were read from the page source and are reproduced **verbatim** below (IDs `CK-xx`). Additional requirements from the page body are `GL-xx`; requirements from the group’s development brief are `DB-xx`.

**Grading weights (from the official page):** Ethical reasoning and course concepts 30% · Quality and justification of the model 30% · Functionality and usability 25% · Presentation and demo 15%.
**Deadline:** December 20, 2026, 11:59:59 PM (GMT+8).

Statuses used: *Implemented and tested* · *Implemented but pending review* · *Pending research verification* · *Pending group information* · *Pending deployment* · *Pending video*.

## A. Official submission checklist (verbatim)

| ID | Original requirement | Implemented in | Implementation | Verification method | Status | Remaining action |
|---|---|---|---|---|---|---|
| CK-01 | **GitHub Pages link** — Built with HTML, CSS, and JavaScript; hosted publicly on GitHub Pages from a public repository; loads and runs as submitted for anyone with the link, with no setup or fixes needed | Whole repo; README §Deploying | Static HTML/CSS/vanilla JS, relative paths, `.nojekyll`, no build step or dependencies | Headless Chrome on a local server emulating the GitHub Pages project path: 0 console errors, 0 failed requests | **Pending deployment** | Create public repo, push, enable Pages, test link in a private window, submit link |
| CK-02 | **Group name and members** — Your group's name and the full names of all participating members | `index.html` (#groupTitle, #memberList), `main.js` CONFIG | Group “Isko-Iska.Technology” and five members rendered from one config block; group name also shown as the site header | Visual check | **Implemented but pending review** | Members to confirm spelling of names |
| CK-03 | **Scenario overview** — Context, societal significance, and affected stakeholders | `index.html` (#scenarioTitle, #problemTitle, #stakeTitle) | AI credit scoring, thin files, Philippine context, ethical problem cards, 9-stakeholder table generated from model data | Visual check | **Implemented but pending review** | Group to review wording and verify Philippine statistics (S09) |
| CK-04 | **Embedded YouTube video** — Your recorded presentation and demo, playable on the Home page (set to public or unlisted) | `index.html` (#videoFrame), `main.js` `youtubeId` | Privacy-enhanced YouTube iframe inserted when an ID is configured; placeholder otherwise | Will be checked after ID is set | **Pending video** | Record, upload (public/unlisted), set `youtubeId` |
| CK-05 | **Decision interface** — 5+ decision variables, with at least two meaningful options per variable | `simulator.html`, `simulator.js` | 8 variables × 3 options, radio groups with descriptions, evidence notes, legal note on V7 | Tests: every option has ≥1 consequence; no option dominates another (all 6,561 configs at 80/100/120%) | **Implemented and tested** | — |
| CK-06 | **Consequence dashboard** — 5+ distinct indicators covering equity, governance, and sustainability, plus others; updates automatically | `simulator.html`, `simulator.js`, `charts.js` | 8 indicators on 0–100 scale, cards + radar + delta bars, live update on change | Browser flow test; tests on coverage (each indicator affected by 4–8 variables) | **Implemented and tested** | — |
| CK-07 | **Ethical explanations** — Explanations that update with the user's choices: who gains, who loses, and which values are traded off | Simulator tabs: Why scores changed, Stakeholders, Trade-offs, Borrower perspectives | Deterministic text from active rules; framework lenses; outcome tensions; persona notes citing rule IDs | Browser flow test (9 stakeholder cards, 4 personas update) | **Implemented and tested** | Group to review explanation wording |
| CK-08 | **Rules and their justification** — For each rule, including the 4+ interactions: what it does, the evidence or ethical reasoning behind it, how its weight was set, the course concepts it applies, and any rule-specific assumption | `model.html` §6–§8, `model-page.js` | 111 direct rules + 13 interaction branches, each with IF/THEN/BECAUSE, weight justification, sources, concepts, frameworks, assumption, limitation, status | Test: all rules documented; all weights on ordinal scale | **Pending research verification** | Group must read sources and approve weights |
| CK-09 | **Model-wide assumptions and limitations** — What the whole model leaves out or simplifies, whose perspectives it may miss, and which values are hypothetical | `model.html` §12 (L-01…L-10), §4, §5 | Ten model-wide limitations incl. missing perspectives (L-07) and hypothetical values (L-01, L-03) | Visual check | **Implemented but pending review** | Group to add any further perspectives |
| CK-10 | **References** — Credible sources supporting the ethical analysis and model design | `references.html`, `references.js`, `model-data.js` SOURCES | 39 sources (laws, regulations, standards, peer-reviewed studies), APA 7, links, evidence-to-rule mapping | Online check of 8 sources; 31 flagged pending | **Pending research verification** | Verify all 39 entries; see `docs/RESEARCH_VERIFICATION.md` |
| CK-11 | **Declaration of AI use** — Which AI tools you used, for what tasks, and how you verified their outputs (or a statement that none were used) | `references.html` #ai-use | Table: tool, purpose, component, verification duties, stage, limitations; statements on no runtime AI | Visual check | **Pending group information** | Confirm ChatGPT date; add any other tools; record verification actually done |
| CK-12 | **Who did what** — A table listing each member and their specific contributions | `references.html` #contributions (from `main.js` CONFIG) | Proposed vs actual contributions table | Visual check | **Pending group information** | Fill actual contributions |
| CK-13 | Video: **Scenario and why it matters** — The societal context and who is affected | `docs/VIDEO_SCRIPT.md` Part 1 | Script segment | — | **Pending video** | Record |
| CK-14 | Video: **Model walkthrough** — Variables, indicators, and key rules, including an interaction | `docs/VIDEO_SCRIPT.md` Part 2 | Script explains R-V1C-PRIV and INT-05 | — | **Pending video** | Record |
| CK-15 | Video: **Demo** — How to use the website, then contrasting decisions and how the outcomes differ | `docs/VIDEO_SCRIPT.md` Part 3 | Traditional vs Financial Inclusion First comparison; V5 switch | — | **Pending video** | Record |
| CK-16 | Video: **Ethical insights and limitations** — Who gains and loses, and what your model can't capture | `docs/VIDEO_SCRIPT.md` Part 4 | Script segment | — | **Pending video** | Record (10–12 min; every member speaks and appears on camera) |

## B. Requirements from the official page body

| ID | Requirement | Implemented in | Verification | Status | Remaining action |
|---|---|---|---|---|---|
| GL-01 | Not a branching story or quiz; outcomes from combinations of decisions | `rule-engine.js` | Additive engine, 6,561 combinations | Implemented and tested | — |
| GL-02 | 4+ interactions, each a different pair of variables, with justification | `model-data.js` INTERACTIONS; `model.html` §8 | Test: 6 unique pairs; all 13 branches reachable | Implemented and tested | Group approval of interaction weights |
| GL-03 | Indicators cover Equity, Governance, Sustainability and shape the model | Indicators I1–I4 + concept tags on every rule | Test: each required dimension tagged on ≥10 rules | Implemented and tested | — |
| GL-04 | Apply at least two additional dimensions (not just mention) | Privacy (I5, V7), Cybersecurity (I7), AI accountability (V2/V4), SW development (V4/V8), Ethical frameworks (all rules) | Concept table in `model.html` §10 | Implemented and tested | — |
| GL-05 | Several variables affect the same indicator | All indicators | Test: each indicator affected by ≥4 variables | Implemented and tested | — |
| GL-06 | Real trade-offs, not simply right/wrong decisions | All options | Test: no dominated option at 80/100/120%; no preset best on all indicators | Implemented and tested | — |
| GL-07 | Rules IF–THEN–BECAUSE; no untraceable scores or AI judgments | `model.html` §7 | Every rule shows IF/THEN/BECAUSE + sources | Implemented and tested | — |
| GL-08 | Explain how scores/weights were set; label hypothetical values | `model.html` §5, calibration log | Every rule shows “Hypothetical — pending group approval” | Implemented but pending review | Group approval |
| GL-09 | Ground in credible evidence; state assumptions and limitations per key relationship | Rule cards | Test: all rules have source, assumption, limitation | Pending research verification | Verify sources |
| GL-10 | Libraries via CDN or repo allowed; no build-step frameworks | — | No libraries used at all | Implemented and tested | — |
| GL-11 | All explanations, rules, references inside the website (no separate report) | Four pages | `docs/` is supplementary only | Implemented and tested | — |
| GL-12 | Group of 4–5; every member on camera | Video script | — | Pending video | — |

## C. Selected development-brief requirements

| ID | Requirement | Where | Status |
|---|---|---|---|
| DB-01 | Exactly four primary pages with specified content | `index.html`, `simulator.html`, `model.html`, `references.html` | Implemented but pending review |
| DB-02 | Eight variables, eight indicators, 0–100, higher = better, no overall ethics score | Model + simulator | Implemented and tested |
| DB-03 | Score = 50 + direct + interaction, bounds applied last | `rule-engine.js` | Implemented and tested |
| DB-04 | Rule metadata: ID, variable, option, indicator, effect, rationale, source, assumptions, limitations, stakeholders, verification status | `rule-engine.js` compiled rules | Implemented and tested |
| DB-05 | Single declarative source of truth | `model-data.js` | Implemented and tested |
| DB-06 | Six proposed interactions with conditions, duplicate prevention, active status display | INT-01…INT-06 | Implemented and tested |
| DB-07 | Ordinal weight scale; sensitivity at 80/100/120%, separate from decisions | Toolbar selector; Sensitivity tab; `model.html` §13 | Implemented and tested |
| DB-08 | Nine stakeholders with dynamic benefits, harms, rights, distribution, mitigation | Stakeholders tab | Implemented and tested |
| DB-09 | Four personas; no scores/probabilities/decisions; proxy discussion | Borrower perspectives tab | Implemented and tested |
| DB-10 | Seven presets (6 + custom) through the same engine; no fixed scores | Preset selector | Implemented and tested |
| DB-11 | Compare two policies with deterministic attribution; no recommendation | Compare tab, `comparison.js` | Implemented and tested |
| DB-12 | Five ethical frameworks mapped to rule IDs | `model.html` §9, Trade-offs tab | Implemented but pending review |
| DB-13 | Export results, print-friendly report, reset | Toolbar | Implemented and tested (JSON/CSV/print/reset) |
| DB-14 | Test all 6,561 configurations; report actual results | `tests/`, `docs/MODEL_VALIDATION.md` | Implemented and tested |
| DB-15 | Light/dark theme, keyboard operation, not color-only | Theme toggle; radio inputs; ARIA tabs; band symbols ▲▲/▲/◆/▼ + text | Implemented but pending review (no manual screen-reader test yet) |
| DB-16 | Distinguish legal requirements / guidelines / empirical findings / assumptions; no foreign law as PH obligation | `references.html` #evidence-types, source `jurisdiction` field | Implemented but pending review |
| DB-17 | Use the university seal only if authorized | Not used | Implemented and tested |
| DB-18 | AI use declaration with required statements | `references.html` #ai-use | Pending group information |
| DB-19 | README, docs, deployment commands | `README.md`, `docs/` | Implemented and tested |

## D. Unresolved items (final list)

### Research verification (group)
1. Read and confirm all 39 sources; 31 are marked **PENDING VERIFICATION** and 8 were only located online. See `docs/RESEARCH_VERIFICATION.md`.
2. Confirm the BSP 2021 Financial Inclusion Survey figures (56% vs 29%) against the primary BSP report (currently from PSA/press coverage).
3. Confirm the BSP Circular 1160 (2022) URL, RA 10173 section numbers, and NPC Circular 20-01/2022-02 provisions.
4. Approve or revise every rule weight and interaction weight (all currently “Hypothetical — pending group approval”), and the calibration changes.
5. Review persona notes, stakeholder explanations, and trade-off texts for bias and for perspectives the model may miss.

### Group information
6. ~~Group name and members~~ — done (Isko-Iska.Technology; 5 members). Confirm spelling.
7. Actual contributions per member.
8. AI use declaration: ChatGPT date, any other tools, verification actually performed.
9. ~~Faculty acknowledgment~~ — done (Dr. Reinald Adrian Pugoy, FICS).

### Video
10. Record the 10–12 minute video following the official order (`docs/VIDEO_SCRIPT.md`), every member on camera; upload as public/unlisted; set `youtubeId`.

### Deployment
11. Create the public GitHub repository, push, enable Pages, and test the live link in a private browser window and on a phone.
12. Manual accessibility checks (keyboard-only pass, NVDA/VoiceOver, zoom 200%) on the deployed site; do not claim WCAG conformance unless tested.
