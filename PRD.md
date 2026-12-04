# Product Requirements Document (PRD): Move-in Handshake

> **Tagline:** *Agree at move-in. And if you didn't, you can still settle fairly.*

---

## 1. Product Overview

**Move-in Handshake: Fair Deposit Settlement** is a mobile-first web application that helps residential tenants and individual landlords document flat conditions at move-in and settle security deposit deductions transparently at move-out.

- **Primary Market:** Large Indian metropolitan rental markets (such as Bengaluru, Mumbai, and Delhi-NCR), with secondary applicability across the rest of India.
- **Core Proposition:** Replace informal memory and unstructured chat photos with pre-agreed wear-and-tear rules, graded evidence, and conflict-free repair pricing.

---

## 2. Problem Statement & Root Cause

When a tenant moves out, landlords often retain part of the security deposit for damage that the tenant believes was pre-existing or normal wear and tear. Because neither side has a shared, rule-backed baseline from day one, disputes escalate quickly.

Every disputed deduction hides **four separate arguments** inside a single rupee figure:
1. **Existence:** Was the mark or defect already present at move-in?
2. **Nature:** Is it accidental/tenant-caused damage, or normal wear and tear?
3. **Responsibility:** Did the tenant cause it?
4. **Price:** Is the quoted repair amount fair?

In practice, both sides rely on memory or informal messaging-app photos that strip metadata and lack agreed depreciation standards, while the landlord holds the deposit.

---

## 3. Users & Stakeholders

| Role | Needs & Goals |
|---|---|
| **Urban Residential Tenants** | Mobile-first experience to record pre-existing flaws quickly, answer deductions with structured proof, and avoid unfair deposit cuts. |
| **Individual Landlords** | Neutral, credible workflow that protects genuine damage claims with clear documentation and fair repair pricing. |
| **Independent Price Reviewers** | Verified local service professionals who provide unbiased repair cost estimates without performing the repair. |
| **Brokers, PG Operators & Housing Societies** | Standardized handover checklist that reduces move-out friction between residents and owners. |

---

## 4. Core Product Flows & Functional Requirements

### 4.1 Entry Gate
The application opens with a single question:
**"Do you have a signed move-in record?"**
- **Yes, we signed at move-in** -> Launches **Plan A (Move-in Handshake)**.
- **No record — settle a claim** -> Launches **Plan B (Deduction Trial)**.

*(If a move-in handshake was only partially completed, Plan A applies to signed rooms and Plan B applies to the remaining items.)*

### 4.2 Plan A: Move-in Handshake (Preventive Path)
1. **Guided Walkthrough:** Tenant captures walls, fixtures, and appliances room by room.
2. **Flaw Capture:** Each pre-existing flaw includes a close-up photo and a wide-angle shot for context.
3. **Landlord Review:** Landlord can accept, dispute, or add a note on each logged flaw.
4. **Shared Rules:** Both sides review and accept standard wear-and-tear definitions and item lifespans (such as paint, tap washers, and cabinet hinges).
5. **7-Day Grace Window:** Tenant has 7 days after key handover to log hidden issues for landlord confirmation.
6. **Dual Sign-Off & Lock:** Both parties sign to lock the move-in baseline.
7. **Move-Out Comparison:** At move-out, photos from the same angles are compared using an interactive Before/After slider. Only new changes are evaluated against the agreed rules, producing clear outcomes (**Tenant pays**, **Landlord bears**, or **Shared**).

### 4.3 Plan B: Deduction Trial (Fallback Path)
1. **Claim Cards:** Landlord adds each deduction claim with item name, claimed amount (`₹`), repair quote/reason, and optional move-out photo.
2. **Blind Evidence Submission:** Both landlord and tenant submit past evidence (listing photos, early chats, dated messages, bills) blindly—neither side sees the other's submission until both reveal.
3. **Four-Check Breakdown:** Each claim is evaluated across **Existence**, **Nature**, **Responsibility**, and **Price**.
4. **Evidence Grading:**
   - **Strong:** Dated evidence from the start of the tenancy or corroborated proof.
   - **Supporting:** Indirect or single-sided supporting context.
   - **Claim only:** Uncorroborated statement.
5. **Plain-Language Verdicts:** Every claim receives a clear verdict (**Fair**, **Partly fair**, **Not fair**, or **Unproven**) paired with a plain-language reason.
6. **Unproven Items:** Each side can submit one private final offer; if offers meet or cross, they settle midway, or an independent reviewer selects one.

### 4.4 Independent Price Check (Both Plans)
When a repair amount is disputed:
- An unrelated verified reviewer states the fair repair price (`₹`) and declares no relationship with either party and no involvement in doing the repair.
- **Depreciation Formula:** Tenant's maximum fair share is calculated from remaining useful life:
  `Fair Share = Reviewer Fair Price × (Assumed Life Months − Used Months) / Assumed Life Months`
  *(Example: `₹9,000` repainting claim -> `₹7,500` fair price over `36` months with `24` months used -> `₹2,500` maximum tenant share.)*
- **Fairness Safeguards:** Standard price list for small disputes (under `₹2,000`), flat upfront review fee split equally, one conflict-based rejection allowed, and optional second opinion paid by the requester.

### 4.5 Shared Ending: Settlement Sheet
- Itemized ledger showing every deduction, proof grade, verdict, plain-language reason, claimed `₹`, and fair share `₹`.
- Summary showing total deposit, total fair deductions, and final deposit returned.
- Dual sign-off block for tenant and landlord.
- **"Use as next tenant's move-in baseline"** action that seeds a fresh Plan A record from the settled move-out state.

---

## 5. Non-Functional, Legal & Privacy Requirements

- **Responsiveness & Accessibility:** Mobile-first layout (`375px`–`430px`) scaling cleanly to desktop (`960px` max-width), minimum `44×44px` touch targets, `≥ 4.5:1` text contrast, keyboard navigation, and `prefers-reduced-motion` support.
- **Privacy:** Follow data minimization principles (avoid capturing faces or government IDs in flat condition photos).
- **Legal Framing:** The tool provides structured documentation and fair-cost calculations; it does not act as a binding legal authority or force a settlement.

---

## 6. Success Metrics (Targets to Test)

| Metric | Target |
|---|---|
| 2BHK move-in handshake completion time | Under 20 minutes |
| Started move-in records signed by both sides | 80% or more |
| Move-outs with a handshake closed without dispute | 80% or more |
| Disputed deduction amount after Plan B checks | Reduced by 50% or more |
| Time to return the security deposit | Under 7 days |

---

## 7. Explicit Exclusions

- **Escrow / Money Holding:** The product does not hold deposits, process payments, or transfer funds.
- **Legal Enforcement:** The platform facilitates transparent agreement and evidence organization without legal enforcement powers.
