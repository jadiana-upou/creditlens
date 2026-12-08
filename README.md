# CreditLens: The Ethics of AI-Powered Credit Scoring

**Technology and Society Ethics Simulator** — IS 201 Computer Ethics Final Group Project
University of the Philippines Open University · Master of Information Systems
Scenario 09 — Credit Scoring: AI loan evaluation, including individuals with thin or nonexistent credit histories.

> **Educational simulation.** Fictional institution, fictional personas, hypothetical weights. CreditLens is not a production lending system, credit score, prediction tool, legal advice, or compliance assessment, and it is not an official UPOU service. It collects no personal or financial data.

**Guiding question:** *How can financial institutions use AI to expand access to credit without compromising fairness, privacy, accountability, financial stability, and environmental sustainability?*

**Group:** Isko-Iska.Technology — Asgar, Acsan M.; Diana, Jeffrey A.; Ponce, Billy Jan C.; Ramal, Jenevive T.; Tomenio, Deniel S.  
**Submitted to:** Dr. Reinald Adrian Pugoy, Faculty of Information and Communication Studies · **Live site:** `[GitHub Pages URL — after deployment]` · **Video:** `[YouTube URL — after upload]`

---

## Features

- **8 decision variables × 3 options** (6,561 possible policies): credit data, algorithm design, lending threshold, fairness auditing, human oversight, transparency, privacy/cybersecurity controls, computing lifecycle.
- **8 consequence indicators** (0–100, higher = more favorable): Financial Inclusion, Algorithmic Fairness, Governance & Accountability, Computing Sustainability, Privacy & Digital Rights, Credit Risk Management, Cybersecurity Resilience, Operational Efficiency. No aggregate “ethics score”.
- **Deterministic rule engine**: 111 documented direct rules + 6 interactions (13 mutually exclusive branches) on 6 unique variable pairs. `Indicator = 50 + Σ direct + Σ interaction`, bounded to 0–100 after summing.
- Live explanations: why scores changed, stakeholder impacts (9 groups), decision-level trade-offs, outcome tensions, ethical-framework lenses, borrower personas (Maria, Carlo, Ana, Ben), full calculation breakdown.
- 6 scenario presets + custom; side-by-side **policy comparison** with exact attribution of every score difference.
- **Sensitivity analysis** at 80% / 100% / 120% of weights (separate from policy decisions).
- Export JSON / CSV, copyable configuration links, print-friendly report, light/dark theme, keyboard-operable tabs and controls.
- Single source of truth (`assets/js/model-data.js`) for the simulator, documentation tables, references mapping, and tests.

## Technology

HTML5, CSS3, vanilla JavaScript (ES5-compatible syntax with ES6 APIs), inline SVG charts. No frameworks, no build step, no backend, no external libraries or CDNs, no API keys, no generative AI at runtime. `localStorage` is used only for theme, last configuration, saved Policy A/B, and selected tab.

## Project structure

```text
creditlens/
├── index.html              Page 1 · Home
├── simulator.html          Page 2 · Simulator
├── model.html              Page 3 · How the Model Works
├── references.html         Page 4 · References, AI Use, and Contributions
├── assets/
│   ├── css/  main.css · simulator.css · responsive.css · print.css
│   ├── js/   model-data.js   ← single source of truth (rules, weights, sources)
│   │         rule-engine.js  ← pure deterministic engine (browser + Node)
│   │         simulator.js · charts.js · comparison.js · model-page.js · references.js
│   │         main.js         ← SITE CONFIG (group name, members, YouTube ID), header/footer, theme
│   ├── images/ favicon.svg
│   └── vendor/ (empty — no third-party code is used)
├── tests/
│   ├── rule-engine.test.js  40 automated tests (Node + browser)
│   ├── validation.html      runs the same tests in a browser
│   └── generate-docs.js     regenerates validation & verification docs from a real run
├── docs/  REQUIREMENTS.md · MODEL_VALIDATION.md · RESEARCH_VERIFICATION.md · VIDEO_SCRIPT.md · USER_GUIDE.md
├── README.md · LICENSE · .nojekyll
```

## Before submission: fill in group details

Edit the `CONFIG` block at the top of `assets/js/main.js`:

```js
groupName: 'Your group name',
members: [{ name: 'Full Name', proposedRole: '…', actualContributions: '…' }, …],
youtubeId: 'XXXXXXXXXXX',   // the ID only, from https://youtu.be/XXXXXXXXXXX
repositoryUrl: 'https://github.com/<user>/is201-creditlens-ethics-simulator'
```

Then update the AI-use table in `references.html`, and replace the placeholders in this README.

## Local development

No installation is required. Either open `index.html` directly, or (recommended, closer to GitHub Pages) serve the folder:

```bash
# Python 3
python -m http.server 8000
# then open http://localhost:8000/
```

## Testing

```bash
node tests/rule-engine.test.js      # 40 tests incl. all 6,561 configurations (Node 14+)
node tests/generate-docs.js         # re-runs tests and regenerates docs/MODEL_VALIDATION.md and docs/RESEARCH_VERIFICATION.md
```

Or open `tests/validation.html` in a browser, or press **Run all automated tests** on the *How the Model Works* page. **Re-run the tests after any change to weights or rules.**

## Changing the model

All rules, weights, interactions, sources, presets, persona notes, and warnings live in `assets/js/model-data.js`. Change them there only; every page and test reads from it. Keep weights on the ±5/10/15/20 scale, give each rule a source ID, and update the calibration log if you change magnitudes.

## Model limitations (summary)

Weights are hypothetical ordinal judgments; evidence supports directions, not magnitudes. The model is additive with six specified interactions; it omits pricing, loan size, and collection practices; one fairness indicator cannot capture all fairness definitions; much empirical evidence is from outside the Philippines. Full list: *How the Model Works → Assumptions & limitations*.

## Deploying to GitHub Pages

Nothing has been pushed anywhere. When the group is ready (from inside the `creditlens` folder):

```bash
git init
git add .
git commit -m "CreditLens: IS 201 ethics simulator"
git branch -M main
# create an EMPTY public repository named is201-creditlens-ethics-simulator on GitHub first, then:
git remote add origin https://github.com/<your-username>/is201-creditlens-ethics-simulator.git
git push -u origin main
```

Or, with the GitHub CLI: `gh repo create is201-creditlens-ethics-simulator --public --source=. --push`

Then on GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save.** After a minute the site is live at `https://<your-username>.github.io/is201-creditlens-ethics-simulator/`. All paths are relative and `.nojekyll` is included, so no further setup is required. Open the link in a private window to confirm it loads and runs for anyone.

## License

Code: MIT (see `LICENSE`). Group members should confirm the license choice before publishing.
