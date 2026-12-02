# Nova Benefits — Employee Health Cover Verification Tool (Part D Prototype)

A mobile-first & desktop-responsive React prototype built for **Client C — Acme Tech Pvt Ltd** (Policy Start: **01 Apr 2027**, ₹5,00,000 Cashless Health Cover) to get employees to verify their own details and add dependents in under 30 seconds before HR submits the final roster to Nova Benefits.

## What's Inside

### 1. Employee Experience (`Employee View`)
- **30-Second Hook & Live E-Card Preview:** Displays a live digital **Nova Care ₹5,00,000 Cashless Health Card** that updates instantaneously as employees fix their name, DOB, gender, Employee ID, or dependents.
- **Quick Entry Demo Switcher:** Jump directly into 3 pre-seeded employee scenarios (*Rohan Mehta — Engineering / DOB mismatch*, *Priya Nair — Product / Missing spouse*, *Ananya Sharma — Sales / Verified*) plus an optional 4-digit WhatsApp OTP preview (`4829`).
- **Smart Inline Validation:** Blocks invalid calendar dates (e.g., `1994-02-30`), future DOBs, out-of-range ages, and duplicate Employee IDs (`ACME-1042`) with a 1-tap ID fix suggestion.
- **Social Proof & Social Reward:** Live department progress bar, team leaderboard rank, first-name `"Verified ✓"` peer pills only, a **₹250/person Team Chai & Snacks Treat** 100% milestone reward, and 1-tap WhatsApp / Slack nudge sharing.
- **Privacy Guardrail:** Zero medical history or health questions; peers never see another employee's DOB, ID, or dependents.

### 2. HR Renewal Command Center (`HR Dashboard`)
- **Nova Clean-File Gate:** Defaults to **Clean Verified Only** export (`nova-acme-tech-clean-roster-2027.csv`), strictly excluding pending or invalid records so dirty data never reaches Nova. Includes a toggle for **Full Audit** (`nova-acme-tech-full-audit-2027.csv`) and an inline **Preview CSV** drawer.
- **Department Leaderboard & Social Rewards:** Ranks Engineering, Product, Sales, Operations, and Design by `% verified`, shows `Reward Unlocked` vs `X left for treat`, and offers 1-click **Nudge Team**.
- **Audit Trail & Local Persistence:** Highlights live fixes (`DOB corrected`, `Dependent added`, etc.) and persists changes in `localStorage` with a **Reset Demo Data** button.

---

## Run Locally

```bash
npm install
npm run dev
```

Run automated roster validation & CSV checks:

```bash
npm run verify
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Push to GitHub & Host on GitHub Pages (via GitHub Actions)

This repository includes pre-configured workflows in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) and [`.github/workflows/ci.yml`](.github/workflows/ci.yml), plus dynamic `VITE_BASE_PATH` support in [`vite.config.js`](vite.config.js).

### Step 1: Create a new GitHub repository
Create an empty repository on GitHub (e.g., `nova-health-tracker`) without initializing a README or `.gitignore`.

### Step 2: Push this project to `main`
```bash
cd "/Users/dhruvsingh/Downloads/Projects/Nova Health Tracker"
git init -b main
git add .
git commit -m "Add Nova Health Tracker prototype and GitHub Pages workflow"
git remote add origin https://github.com/<your-username>/nova-health-tracker.git
git push -u origin main
```

### Step 3: Enable GitHub Pages (GitHub Actions)
1. Open your repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` (or click **Actions → Deploy to GitHub Pages → Run workflow**).
4. Once the workflow finishes, your live URL will appear in the **Deploy to GitHub Pages** job summary (e.g., `https://<your-username>.github.io/<your-repo>/`).

---

## Repository Structure

```text
├── .github/workflows/
│   ├── ci.yml                # Runs npm run verify & build on pull requests
│   └── deploy.yml            # Builds & deploys dist/ to GitHub Pages on push to main
├── docs/
│   └── PART_D_WRITEUP.md     # <1-page Part D summary (Hook, Social Reward, Guardrail, Impact)
├── scripts/
│   └── verify-roster.mjs     # Automated validation & Clean CSV verification script
├── src/
│   ├── components/           # EmployeeView, ECardPreview, AddDependentSheet, TeamProgressCard, HrDashboard
│   ├── data/seedEmployees.js # 18 dummy Acme Tech employees with pre-seeded roster errors
│   └── utils/                # validation.js, csvExport.js, teamStats.js
├── .gitignore
├── package.json
└── vite.config.js
```
