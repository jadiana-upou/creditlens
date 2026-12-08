# CreditLens User Guide

CreditLens is an educational simulator. Scores are hypothetical modeled outcomes from documented rules — not credit scores, lending decisions, predictions, or compliance assessments.

## 1. Pages
| Page | Use it to |
|---|---|
| **Home** | Understand the scenario, stakeholders, objectives, and watch the group video |
| **Simulator** | Make decisions and see consequences |
| **How the Model Works** | Read every rule, weight, interaction, limitation, and the live validation results |
| **References, AI Use & Contributions** | Check sources, verification status, AI use, and who did what |

## 2. Using the simulator
1. **Pick a preset** (top right) or start from **Reset** (all decisions = option B, weights = 100%).
2. **Change decisions** in the left panel. Each option shows an *Evidence note* explaining the research behind it. On phones, use **Hide/Show** to collapse the panel.
3. **Read the indicators.** Each card shows the score (0–100), a symbol and label (▲▲ strong, ▲ favorable with limitations, ◆ moderate concern, ▼ significant concern), and the change from the baseline of 50. Higher is always more favorable. Hover or focus a card for its definition.
4. **Check warnings** below the summary strip. *Legal* warnings flag options that may conflict with Philippine law; *Assumption* warnings explain modeling choices.
5. **Explore the tabs** (use ← → arrow keys to move between tabs):
   - *Why scores changed* — every active rule and interaction, with rationale and source IDs (click to open the reference).
   - *Stakeholders* — benefits, harms, rights affected, distribution, and mitigation ideas for nine groups.
   - *Trade-offs* — tensions between indicators, what each decision gains and costs, and ethical framework lenses.
   - *Borrower perspectives* — how policy choices may help or hinder four fictional personas (no scores or approval chances).
   - *Calculation* — the exact formula for each indicator, term by term.
   - *Compare policies* — side-by-side comparison of two saved policies.
   - *Sensitivity* — the same configuration at 80%, 100%, and 120% of all weights.

## 3. Comparing two policies
1. Set up a policy → **Save as Policy A**.
2. Change decisions or choose another preset → **Save as Policy B**.
3. Open **Compare policies**. Every score difference is attributed to the decision changes and interactions that caused it. The tool never recommends a policy.

## 4. Weight sensitivity
The **Weight sensitivity** selector scales every rule weight to 80% or 120%. It tests the model’s assumptions; it is not a policy decision. If an indicator’s band changes between levels, treat that result as weight-dependent.

## 5. Saving and sharing
- **Copy link** — the URL encodes the configuration (e.g. `simulator.html?c=BBCBBBBB`), so anyone opening it sees the same policy.
- **Export JSON / CSV** — downloads the configuration, indicator scores, and all applied rules with sources.
- **Print report** — prints all tabs, including the calculation and comparison, with a header and disclaimer. Choose “Save as PDF” to keep a copy.
- Your theme, last configuration, and saved policies are stored only in your own browser (localStorage). No data is sent anywhere.

## 6. Keyboard and accessibility
- `Tab` moves through controls; arrow keys change the selected option within a decision; `Space` selects.
- In the analysis tabs, `←`/`→`, `Home`, and `End` switch tabs.
- Every chart has a text description and a “View chart data as a table” option.
- Use the theme button in the header to switch between light and dark themes. Motion is reduced automatically if your system requests it.

## 7. For the group: editing content
- Group name, members, contributions, YouTube ID: `assets/js/main.js` (CONFIG).
- Rules, weights, sources, presets, persona notes: `assets/js/model-data.js` only. Then run `node tests/rule-engine.test.js` and `node tests/generate-docs.js`.
- AI-use declaration and acknowledgments: `references.html`.
