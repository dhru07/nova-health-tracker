# Part D Write-Up — Employee Health Cover Verification Tool

## 1. The Hook (Why an Employee Opens It Within 24 Hours)
Employees ignore formal *"please verify your HR details"* emails because spreadsheets feel like admin chores with zero personal upside. We flip the framing from **data entry** to **activating a ₹5,00,000 financial asset**:

> *"Your ₹5L Cashless Health Card goes live on 1 April — confirm your card in 30 seconds so you're never turned away at a hospital."*

Delivered via a WhatsApp magic link with a 1-tap 4-digit OTP, the very first screen renders their personalized **Nova Cashless Health E-Card** with any HR-flagged error (e.g., invalid DOB or missing spouse) highlighted directly on the card.

## 2. The Social Reward (What Makes Them Finish & Nudge Colleagues)
- **Team Milestone Reward:** Every department that reaches **100% verified** unlocks a **₹250/person Team Chai & Snacks Treat** + a Gold Team Badge on HR's company-wide leaderboard.
- **Friendly Peer Pressure & Frictionless Nudge:** Employees see their team's live `%` bar (e.g., *"80% of Engineering has verified — 1 teammate left to unlock 100%"*), verified teammates' first names, and a 1-tap **Nudge on WhatsApp / Copy Slack Nudge** button pre-filled with the exact count left to unlock the team treat.

## 3. The Guardrail (Privacy & Health Information Boundaries)
- **Zero Sensitive Health Data:** The tool never asks for or displays medical history, pre-existing conditions, claims, or clinical disclosures.
- **Peer Privacy Isolation:** Colleagues only see aggregate team completion (`%`) and first-name `"Verified ✓"` pills — never another employee's DOB, Employee ID, phone number, or family/dependent details.
- **Clean-File Gate:** HR's export blocks unverified or invalid rows by default (`Clean Verified Only`) so malformed dates (`1994-02-30`, `2028-04-01`) and duplicate IDs never enter Nova's insurer upload.

## 4. The Impact (Reducing the 15% Error Rate & Pilot Measurement)
- **Expected Reduction:** Moving verification from passive HR spreadsheets to employee self-service with real-time calendar, age-range, and duplicate-ID validation eliminates **~80–90% of pre-submission roster errors** (cutting the **15%** error rate down to **~1.5–3%**, mostly edge-case dependent omissions).
- **How to Measure in a Pilot:** Run across 2–3 renewing SMEs (~300–500 lives) and track:
  1. **24h & 72h Completion Rate** (% of employees locking their card within 24h/72h of WhatsApp dispatch).
  2. **Pre-Submission Catch Rate** (% of HR-seeded/dirty records fixed by employees before export).
  3. **Post-Upload Insurer Rejection Rate** (% of records rejected by TPA/insurer compared to historical 15% baseline).
  4. **Median Time-to-Verify** (target: `< 30 seconds`).
