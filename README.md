# QuantumLens | Team guide

Extract the entire ZIP. Open dist/index.html in Chrome or Edge. No install, internet or API keys are needed. Use Board report and Save as PDF for a snapshot. Changes live in memory until reset or reload. Run node test.js from this folder for automated checks.

## 90-second demo

0–15 s • Reset. “Meridian Bank has 56 suppliers and four shared providers. With one upgrade available, where would you spend it?” Explain that all records are synthetic.

15–30 s • Open Upgrade planner. MedArchive has the highest score, 98.5%. TrustRoot CA has the most modelled risk reduction per effort unit. Select TrustRoot CA from the table to start a preview.

30–50 s • Point out the green pulses. “Under an optimistic upgrade assumption, all 17 direct dependents improve. Eight entities including TrustRoot leave the high-risk band. The network average moves from 80.1% to 73.3%.” Apply to scenario and revisit the planner to see how the next choice changes.

50–70 s • Reset. Open Timeline. “At four years to migrate, one-year logs need protection for five years. Medical records need 34 years. Our scenario places Q-day seven to seventeen years out.” Drag the time slider to change the outcome.

70–90 s • Return to Network. Open Show maths. Close it, edit coverage to zero and apply. “Without evidence, readiness spans zero to one hundred percent. We ask for an inventory.” Undo and use Board report.

## Worked example

For TrustRoot CA, freshness is exp(−95/365) ≈ 0.771. Confidence is 0.83 × 0.771 × 0.90 ≈ 0.576. The supplier reports 35% readiness, so its conservative bound is 0.576 × 0.35 ≈ 20.2%. The remaining 42.4% is unknown. Its 22-year protection window exceeds the entire assumed Q-day range, giving 100% lifetime exposure. Direct risk is therefore 79.8%.

With a single dependency of weight 0.55, a supplier with direct risk 40% would score 1 − (1 − 0.40) × (1 − 0.55 × 0.798) ≈ 66.3%. If the provider's direct risk falls to zero, this supplier returns to 40%.

## Learn the code

Read dist/data.js first for the fictional data and link weights. Follow calc in dist/engine.js to understand the two passes. The first computes independent scores. The second adds the effects of shared providers. plans tries every candidate against the same baseline. A risk unit equals one full 0–1 score. The network index divides the summed scores by 60. The planner divides the reduction in that sum by estimated effort. Recompute after each action because benefits can overlap.

In dist/app.js, render reads the sliders and calculates baseline and preview separately. accept stores the old rows for undo. dist/network.js positions each supplier near its primary shared provider. The central bank is a visual anchor outside the 60 scored entities. Dashed edges are inferred. The four lines from the bank identify provider groups. Use Isolate for the selected entity's immediate connections.

## What the simulation assumes

There is one editable record per entity. Timeline adds two comparison examples. The bounds reflect unknown evidence, without Bayesian calibration. The Q-day window is a uniform scenario. Independent one-hop links, effort values and risk thresholds are illustrative. An upgrade assumes perfect evidence and full readiness for that entity. Dependencies can still leave residual risk. No TLS traffic, supplier systems or production records are accessed. Avoid presenting scores as breach probabilities or compliance findings.
