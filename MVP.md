# Minimum Viable Product (MVP): Move-in Handshake

## 1. MVP Goal

The **Move-in Handshake** MVP demonstrates an end-to-end, client-side interactive prototype covering both the preventive move-in workflow (**Plan A**) and the retroactive move-out dispute workflow (**Plan B**), connected through **Independent Price Check** and a shared **Settlement Sheet**.

### Core Demo Story
1. **No-Proof Problem:** Start at the entry gate when a tenant and landlord disagree at move-out without a signed record.
2. **Plan B Deduction Trial & Price Check:** Run the pre-seeded `₹9,000` full-flat repainting claim through blind evidence reveal, 4-check grading, and Independent Price Check (`₹7,500` fair price, `36`-month paint life, `24` months used -> **`₹2,500`** maximum tenant share).
3. **Plan A Prevention:** Show how a co-signed move-in record with close-up/wide photos and agreed lifespan rules prevents disputes.
4. **Move-Out & Settlement:** Compare move-in vs. move-out photos across three outcomes (**Tenant pays**, **Landlord bears**, **Shared**) and finalize the deposit refund on the Settlement Sheet.

---

## 2. Implemented MVP Features

| Module | What Is Included in the MVP |
|---|---|
| **Entry Gate** | Single-question routing (*"Do you have a signed move-in record?"*) to Plan A or Plan B, with persisted view state. |
| **Plan A: Move-in Handshake** | Room list and add-room flow; pre-existing flaw logging with close-up and wide-shot photo previews (`FileReader`); landlord accept/dispute/note controls; wear-and-tear lifespan table; 7-day grace window notice; dual sign-off lock. |
| **Plan A: Move-out Comparison** | Interactive Before/After comparison slider (pointer drag and keyboard range input) with three pre-seeded outcomes (**Tenant pays**, **Landlord bears**, **Shared**) synced to the Settlement Sheet. |
| **Plan B: Deduction Trial** | Add deduction claim form (item, `₹` amount, quote/reason, optional photo); blind evidence submission for landlord and tenant prior to reveal; automatic evidence grading (**Strong**, **Supporting**, **Claim only**); 4-check breakdown (**Existence**, **Nature**, **Responsibility**, **Price**); animated verdict stamps; **Dispute price** trigger. |
| **Independent Price Check** | Verified reviewer report card with no-relationship declaration, transparent lifespan formula, animated `₹9,000` -> `₹2,500` count-down (respecting `prefers-reduced-motion`), and private final offer inputs for `Unproven` items. |
| **Settlement Sheet** | Itemized deduction ledger table, total claimed vs. total fair share, deposit returned calculation (`Deposit - Total Fair Share`), dual sign-off, and *"Use as next tenant's move-in baseline"* reset flow. |

---

## 3. Technical Architecture & Design System

- **Stack:** Pure static web application (`index.html`, `style.css`, `script.js`) using HTML5, CSS3, Vanilla JavaScript, and browser `localStorage` (`handshakeAppState`)—no backend server, database, or external UI frameworks.
- **Visual Direction ("Home Plum" Light Mode):**
  - Warm off-white background (`#FAF7FA`), flat white cards (`#FFFFFF`), `1px` hairline borders (`#EADDE9`), deep plum-ink text (`#2B1830`), and single primary accent (`#7A2E73`).
  - Semantic verdict colors paired with explicit text labels: **Fair** (`#18723F`), **Partly fair** (`#8F5700`), **Not fair** (`#B3303A`), and **Unproven** (`#6C5870`).
  - Typography: `Sora` headings and `Manrope` body copy with `tabular-nums` on all `₹` figures.

---

## 4. MVP Limitations & Next Steps

- **Local Persistence Only:** All records, uploaded photo previews, and signatures are stored locally in the browser's `localStorage` with pre-seeded sample cases for demonstration.
- **No Live Escrow or Auth:** User accounts, real-time two-device sync, payment/escrow transfers, and live reviewer dispatch are out of scope for the MVP.
- **Post-MVP Roadmap:** Add authenticated two-party accounts, server-side photo/EXIF verification, and a live locality pilot with verified independent reviewers.
