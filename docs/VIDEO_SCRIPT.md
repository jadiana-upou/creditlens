# CreditLens — Presentation and Demo Script (target 11:00)

**Required order (official checklist):** 1) Scenario and why it matters → 2) Model walkthrough (variables, indicators, key rules, including an interaction) → 3) Demo (how to use the website, then contrasting decisions and how outcomes differ) → 4) Ethical insights and limitations (who gains and loses, what the model can't capture).
**Rules:** 10–12 minutes · every member speaks **and appears on camera as a talking head** · upload to YouTube as public or unlisted · embed on the Home page.

Length check: about 1,280 spoken words ≈ 10 minutes at a natural pace, plus about 1 minute of on-screen actions. Trim or expand Part 3 to land between 10:00 and 12:00.

Presenters are placeholders: **P1–P5** = Members 1–5. With four members, P5’s lines go to P4. Rewrite the lines in your own words; this is a draft. All numbers below were produced by the live rule engine (model v1.0.0, 100% weights) and will change if you change the weights. Re-check them in the simulator before recording.

| Part | Time | Presenter(s) | Screen |
|---|---|---|---|
| 1. Scenario and why it matters | 0:00–2:15 | P1, P2 | Talking head → Home page |
| 2. Model walkthrough | 2:15–5:15 | P3, P4 | How the Model Works page |
| 3. Demo | 5:15–8:45 | P5, P1 | Simulator |
| 4. Ethical insights and limitations | 8:45–10:45 | P2, P3, P4 | Talking heads + Stakeholders/Sensitivity tabs |
| Close and contributions | 10:45–11:00 | All | Group shot or quick sequence |

**Recording tips:** record talking heads in landscape at eye level with a quiet background; record the screen at 1920×1080 with the browser at 110–125% zoom; clear the simulator first (**Reset**). Before Part 3, clear saved policies (Compare tab → Clear). Use picture-in-picture so presenters stay visible during screen segments.

---

## Part 1 — Scenario and why it matters (0:00–2:15)

**[P1 — on camera, then Home page hero]**
> Hi, we are **Isko-Iska.Technology**, and this is CreditLens, our IS 201 ethics simulator for Scenario 09: AI credit scoring. Our guiding question is: *how can financial institutions use AI to expand access to credit without compromising fairness, privacy, accountability, financial stability, and environmental sustainability?*
>
> Lenders traditionally decide using credit bureau records and payslips. But many Filipinos — sari-sari store owners, freelancers, farmers, first-time borrowers — have a "thin file": little or no formal credit history. That doesn't mean they can't repay. It means the system can't see them.

**[P2 — on camera, then scroll to Scenario overview and Stakeholders table]**
> The BSP reported that account ownership roughly doubled to about 56 percent of adults in 2021, mostly through e-wallets. But an e-wallet is not a credit history. AI promises to fill that gap with alternative data like cash flow and bill payments, and some lenders go further, using phone, app, and contact-list data. The National Privacy Commission issued Circular 20-01 partly because online lenders were harvesting borrowers' contacts.
>
> So the same technology can include people or surveil them. Our scenario is a fictional bank, Bayanihan Rural and Digital Bank, deciding how to use AI. We model nine stakeholder groups — from thin-file borrowers and informal workers to loan officers, data protection officers, regulators, and the environment.

## Part 2 — Model walkthrough (2:15–5:15)

**[P3 — How the Model Works, Section 1 flow diagram]**
> The bank makes **eight decisions**, each with three options: what data to use, what kind of algorithm, how strict the approval threshold is, how bias is audited, how much human oversight and appeal there is, what applicants are told, how data is protected, and how the computing is run. That's 6,561 possible policies.
>
> We measure **eight indicators** on a 0-to-100 scale where higher is always better: financial inclusion, algorithmic fairness, governance and accountability, computing sustainability, privacy, credit risk management, cybersecurity, and operational efficiency. The first four carry the course's required dimensions — equity, governance, and sustainability. We deliberately do *not* add them into one ethics score, because that would hide the trade-offs.

**[P3 — scroll to Section 4 formula]**
> Every indicator starts at a baseline of 50. That's a reference point meaning "no modeled advantage or disadvantage," not a measurement. Each chosen option adds or subtracts points through documented rules, then interactions add their effects, and only at the end do we cap the result between 0 and 100.

**[P4 — Section 7, filter Search: "R-V1C-PRIV"]**
> Here's one direct rule. *IF* the bank uses extensive behavioral, device, and contact data, *THEN* Privacy drops by 20, *BECAUSE* that collection goes far beyond what's needed to assess credit — which is exactly what NPC Circular 20-01 restricts. Minus 20 is the top of our scale, and we explain why: we judged this the dominant privacy lever. Every rule shows its sources, stakeholders, ethical frameworks, assumption, limitation, and verification status.
>
> Our weights use a fixed scale — 5, 10, 15, 20. The literature tells us the *direction* of an effect, not its exact size, so every number is labeled as a hypothetical group judgment.

**[P4 — Section 8, INT-05 card]**
> Now an interaction. **INT-05: Lending threshold times human oversight.** An inclusion-oriented threshold lowers credit risk management by 15 on its own. But if loan officers review borderline cases and appeals, INT-05a adds 10 back, because people can check affordability. If decisions are fully automated, INT-05b subtracts another 10 instead, because nobody catches over-indebtedness. The combined effect is different from the two decisions separately — that's what makes it an interaction. We have six interactions, each on a different pair of variables.

## Part 3 — Demo (5:15–8:45)

**[P5 — Simulator, Reset; point to each area]**
> Here's the simulator. On the left are the eight decisions; each option shows an evidence note. In the middle are the eight indicator cards — each shows the score, a text label and symbol, and the change from baseline, so meaning never depends on color alone. Below are the radar chart and a bar chart separating direct effects from interaction effects. The summary strip shows how many interactions are active and any legal or assumption warnings.

**[P5 — choose preset "1. Traditional Conservative Lending", then Save as Policy A]**
> Let's contrast two policies. First, Traditional Conservative Lending: traditional records, a simple scorecard, a strict threshold, and officer sign-off. Inclusion is just **25** — a significant concern — while sustainability is **75** and security **70**. I'll save this as Policy A.

**[P1 — choose preset "3. Financial Inclusion First", Save as Policy B, open Compare tab]**
> Now Financial Inclusion First: proportionate cash-flow data, explainable ML, an inclusion-oriented threshold, periodic audits, and borderline review with appeals. Inclusion rises from 25 to **95**, fairness from 30 to **85**, governance from 45 to **75**, and credit risk management goes *up* from 60 to **70**, because cash-flow data informs affordability and INT-05a is active.
>
> But look at the costs. Operational efficiency falls from 60 to **20**, sustainability from 75 to **50**, and security from 70 to **55**. The comparison table explains every point of difference by the decision or interaction that caused it. Notice it doesn't recommend either policy.

**[P1 — Load Policy B, change V5 to "A · Fully automated"]**
> Watch one decision change. I'll keep everything else and switch to full automation. Credit risk management drops from 70 to **40**: 10 points from the oversight rules themselves, and 20 from the interaction flipping from INT-05a to INT-05b. Governance drops from 75 to **50**. Efficiency improves to 40. That's the core lesson: inclusion without a human affordability check can harm the very people it means to help.

**[P5 — Stakeholders tab, then Borrower perspectives tab]**
> The explanations update automatically. The stakeholder cards list each group's benefits, harms, rights affected, and possible mitigations — generated from the active rules, not by AI. The borrower perspectives show how Maria, Carlo, Ana, and Ben, our fictional personas, are affected. For example, under full automation, Ben, our rural applicant, has nobody to notice that his records are *incomplete* rather than negative. These perspectives are never credit scores or approval chances.

**[P5 — Data-Intensive preset; point to warnings]**
> One more: Data-Intensive Automated Lending gets inclusion of 70 — but fairness, governance, and privacy all hit **zero**, and legal warnings appear. A good number on one indicator never excuses a legal violation.

## Part 4 — Ethical insights and limitations (8:45–10:45)

**[P2 — on camera]**
> So who gains and who loses? Under inclusion-focused policies, thin-file borrowers and informal workers gain the most; regulators gain accountability. But the institution and loan officers carry the workload, and the environment carries extra computing cost. Under data-intensive automation, the institution gains efficiency while applicants bear the privacy, security, and discrimination risks. A utilitarian might accept some costs for wider access; a rights-based view asks whether people should have to trade their privacy for credit at all; justice asks who bears the errors. No single framework resolves every trade-off, and our tool doesn't pretend to.

**[P3 — on camera, then Sensitivity tab]**
> Our model has real limits. The weights are our judgments, not measurements. We tested them: at 80 and 120 percent of every weight, the direction of every preset's indicators stays the same and no option becomes universally best, but some scores sit right on a band boundary, so we treat band labels there as approximate. The model doesn't include interest rates, loan sizes, or collection practices, which drive many real harms in Philippine digital lending. One fairness score can't capture every definition of fairness. And much of our empirical evidence comes from the U.S. and Europe.

**[P4 — on camera]**
> We may also miss perspectives: borrowers' own voices, cooperatives and rural banks, Islamic finance norms, and collection agents. And none of this is legal advice or a compliance check. What CreditLens does show is that the ethics of AI credit scoring is not one decision but a combination of decisions — and that the same AI can include or exclude, protect or surveil, depending on how people design and govern it.

## Close (10:45–11:00)

**[All — quick sequence, each member on camera]**
> **[P1]** Generative AI helped us plan, code, and document this project, but it does not calculate anything in the simulator, and we take responsibility for verifying every source and weight. **[P2–P5, one line each]** I'm [name], and I worked on [actual contribution]. **[All]** Thank you — try CreditLens at [GitHub Pages link].

---

### Checklist before uploading
- [ ] Duration between 10:00 and 12:00
- [ ] All four parts present in the required order
- [ ] Every member speaks **and** appears on camera
- [ ] One direct rule and one interaction explained (R-V1C-PRIV and INT-05)
- [ ] Contrasting decisions demonstrated with outcome differences
- [ ] Numbers re-checked against the live simulator after any weight change
- [ ] Uploaded as public or unlisted; `youtubeId` set in `assets/js/main.js`; embed plays on the Home page
