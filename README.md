# Hisaab Barabar (`26_Nankhatai`)

> **Fairness, on the record.**  
> *Agree at move-in. And if you did not, you can still settle fairly.*

## Live Prototype

- **Prototype URL:** `https://<PROTOTYPE_URL_TBD>` *(Replace with your deployed Vercel or GitHub Pages URL)*

---

## Overview

**Hisaab Barabar** helps urban residential tenants and individual landlords record flat conditions at move-in and settle security-deposit deductions fairly at move-out.

Every disputed deduction hides four separate questions inside a single rupee figure:
1. **Existence:** Was the mark already there at move-in?
2. **Nature:** Is it damage, or normal wear and tear?
3. **Responsibility:** Is there evidence the tenant caused it?
4. **Price:** Does the repair amount match fair local rates?

---

## Key Features

- **Entry Gate (`choose-path.html`):** Interactive 4-step journey tracker routing between **Plan A** (with a signed move-in record) and **Plan B** (no starting record).
- **Plan A — Move-in Handshake (`plan-a/`):** Separate **Tenant** capture and **Landlord** review panels, room-by-room flaw logging with close-up and wide-shot photos, wear-and-tear lifespan rules, 7-day grace window, dual sign-off lock, and an interactive Before/After move-out comparison slider.
- **Plan B — Deduction Trial & Independent Price Check (`plan-b/`):** Separate **Landlord** claim entry and **Tenant** defense summary, blind past-evidence submission before reveal, 4-check breakdown, evidence grading (`Strong`, `Supporting`, `Claim only`), depreciation calculation (`₹9,000` -> `₹2,500` sample), and optional private final offers for `Unproven` items.
- **Settlement Sheet (`settlement/`):** Itemized deduction ledger, editable security deposit, separate Tenant and Landlord sign-off blocks, next-tenancy baseline seeding, and demo reset.

---

## Project Structure

```text
.
├── index.html               # Overview landing page
├── choose-path.html         # 4-step journey tracker and path chooser
├── global/
│   ├── global.css           # Shared Home Plum design tokens, header, nav, and animations
│   ├── overview.css         # Overview, hero, and path-chooser styles
│   └── state.js             # Shared localStorage state engine and depreciation math
├── plan-a/
│   ├── index.html           # Plan A: Move-in Handshake & Move-out Comparison
│   ├── plan-a.css           # Plan A and slider styles
│   └── plan-a.js            # Room walkthrough, role filter, sign-off, and slider logic
├── plan-b/
│   ├── index.html           # Plan B: Deduction Trial & Independent Price Check
│   ├── plan-b.css           # Claim cards, 4-check grid, and Price Check styles
│   └── plan-b.js            # Claims, blind evidence, grading, and Price Check logic
├── settlement/
│   ├── index.html           # Shared Settlement Sheet
│   ├── settlement.css       # Summary strip and responsive ledger styles
│   └── settlement.js        # Ledger totals, deposit calculation, and dual sign-off
├── assets/
│   ├── logo.png             # Brand logo
│   ├── move-in-sample.svg   # Sample move-in comparison image
│   └── move-out-sample.svg  # Sample move-out comparison image
├── PRD.md                   # Product Requirements Document
├── MVP.md                   # Minimum Viable Product Specification
└── LICENSE                  # MIT License
```

---

## Run Locally

This prototype uses pure **HTML5, CSS3, Vanilla JavaScript, and `localStorage`** with no build step or backend server.

1. Clone this repository.
2. Start any static HTTP server from the repository root:
   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` in your browser.

---

## Documentation & License

- [Product Requirements Document (PRD)](PRD.md)
- [Minimum Viable Product (MVP)](MVP.md)
- [MIT License](LICENSE)
