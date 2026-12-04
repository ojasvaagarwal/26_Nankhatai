// Storage key for persisting app state in localStorage
const STORAGE_KEY = "handshakeAppState";

// Select view containers from the DOM
const entryGateView = document.getElementById("entryGateView");
const planAView = document.getElementById("planAView");
const planBView = document.getElementById("planBView");
const settlementView = document.getElementById("settlementView");

// Select navigation buttons from the DOM
const brandHomeLink = document.getElementById("brandHomeLink");
const choosePlanABtn = document.getElementById("choosePlanABtn");
const choosePlanBBtn = document.getElementById("choosePlanBBtn");
const backFromPlanABtn = document.getElementById("backFromPlanABtn");
const backFromPlanBBtn = document.getElementById("backFromPlanBBtn");
const backFromSettlementBtn = document.getElementById("backFromSettlementBtn");

// Build sample demo data for Plan A, Plan B, and settlement ledger
function getDemoCase() {
  const repaintFairShare = calculateFairShare(7500, 36, 24);
  return {
    currentView: "entry",
    depositTotal: 100000,
    planA: {
      rulesAccepted: false,
      signedByBoth: false,
      graceWindowDays: 7,
      rooms: [
        {
          id: "room-living",
          name: "Living Room",
          flaws: [
            {
              id: "flaw-1",
              title: "Hairline plaster crack near window",
              closeUp: "",
              wideShot: "",
              landlordDecision: "accept",
              note: "Pre-existing mark recorded at move-in."
            }
          ]
        },
        {
          id: "room-bedroom",
          name: "Master Bedroom",
          flaws: [
            {
              id: "flaw-2",
              title: "Scuff mark behind door",
              closeUp: "",
              wideShot: "",
              landlordDecision: "accept",
              note: "Minor wall mark noted before key handover."
            }
          ]
        }
      ]
    },
    planB: {
      claims: [
        {
          id: "claim-repainting",
          item: "Full flat repainting",
          claimedAmount: 9000,
          reviewerFairPrice: 7500,
          assumedLifeMonths: 36,
          usedMonths: 24,
          fairShare: repaintFairShare,
          proofGrade: "Supporting",
          verdict: "Partly fair",
          responsibility: "Shared",
          reason: "Paint has 12 of 36 months left on a 7500 rupee base price.",
          landlordEvidence: "Move-out wall photo and local painter quote for 9000 rupees.",
          tenantEvidence: "Dated stay message noting minor wall marks at move-in.",
          evidenceRevealed: true,
          checks: {
            existence: "Confirmed on south living room wall.",
            nature: "Mix of normal wear and extra scuffs.",
            responsibility: "Shared under 36-month paint lifespan.",
            price: "Reviewer fair price is 7500 rupees."
          }
        },
        {
          id: "claim-balcony-glass",
          item: "Cracked balcony door glass",
          claimedAmount: 3200,
          reviewerFairPrice: 3200,
          assumedLifeMonths: 60,
          usedMonths: 0,
          fairShare: 3200,
          proofGrade: "Strong",
          verdict: "Fair",
          responsibility: "Tenant pays",
          reason: "Dated repair photo confirms accidental damage during stay.",
          landlordEvidence: "Clear close-up photo and glass vendor invoice.",
          tenantEvidence: "Tenant acknowledges accidental handle impact.",
          evidenceRevealed: true,
          checks: {
            existence: "Confirmed broken corner pane.",
            nature: "Accidental damage, not normal wear.",
            responsibility: "Tenant pays full replacement.",
            price: "Vendor bill matches standard 3200 rupee rate."
          }
        },
        {
          id: "claim-tap-washer",
          item: "Bathroom tap washer replacement",
          claimedAmount: 1500,
          reviewerFairPrice: 0,
          assumedLifeMonths: 24,
          usedMonths: 24,
          fairShare: 0,
          proofGrade: "Strong",
          verdict: "Not fair",
          responsibility: "Landlord bears",
          reason: "Routine plumbing seal wear after full 24-month lifespan.",
          landlordEvidence: "Plumber receipt for routine washer change.",
          tenantEvidence: "Chat log reporting slow drip in month 22.",
          evidenceRevealed: true,
          checks: {
            existence: "Confirmed worn rubber washer.",
            nature: "Normal wear and tear.",
            responsibility: "Landlord bears routine maintenance.",
            price: "Tenant share is 0 rupees."
          }
        },
        {
          id: "claim-cabinet-hinge",
          item: "Kitchen cabinet hinge alignment",
          claimedAmount: 1800,
          reviewerFairPrice: 1800,
          assumedLifeMonths: 48,
          usedMonths: 24,
          fairShare: 900,
          proofGrade: "Supporting",
          verdict: "Partly fair",
          responsibility: "Shared",
          reason: "Hinge has 24 of 48 months left, so cost splits equally.",
          landlordEvidence: "Photo of loose upper cabinet door.",
          tenantEvidence: "Move-in video shows slight tilt at start.",
          evidenceRevealed: true,
          checks: {
            existence: "Confirmed loose hinge bracket.",
            nature: "Partial wear plus heavy use.",
            responsibility: "Shared equally by both sides.",
            price: "Fair share is 900 rupees."
          }
        }
      ]
    },
    settlementItems: [
      {
        id: "claim-repainting",
        item: "Full flat repainting",
        proofGrade: "Supporting",
        verdict: "Partly fair",
        responsibility: "Shared",
        reason: "12 of 36 months remaining on 7500 rupee base price.",
        claimedAmount: 9000,
        fairShare: repaintFairShare
      },
      {
        id: "claim-balcony-glass",
        item: "Cracked balcony door glass",
        proofGrade: "Strong",
        verdict: "Fair",
        responsibility: "Tenant pays",
        reason: "Confirmed accidental damage during tenancy.",
        claimedAmount: 3200,
        fairShare: 3200
      },
      {
        id: "claim-tap-washer",
        item: "Bathroom tap washer replacement",
        proofGrade: "Strong",
        verdict: "Not fair",
        responsibility: "Landlord bears",
        reason: "Routine wear after full 24-month lifespan.",
        claimedAmount: 1500,
        fairShare: 0
      },
      {
        id: "claim-cabinet-hinge",
        item: "Kitchen cabinet hinge alignment",
        proofGrade: "Supporting",
        verdict: "Partly fair",
        responsibility: "Shared",
        reason: "24 of 48 months remaining on 1800 rupee repair.",
        claimedAmount: 1800,
        fairShare: 900
      }
    ],
    settlementSignedByBoth: false
  };
}

// Compute depreciated tenant share from fair price and remaining lifespan
function calculateFairShare(price, lifeMonths, usedMonths) {
  if (typeof price !== "number" || typeof lifeMonths !== "number" || typeof usedMonths !== "number") {
    console.log("Invalid number input for calculateFairShare.");
    return 0;
  }
  if (price <= 0 || lifeMonths <= 0) {
    return 0;
  }
  let safeUsedMonths = usedMonths;
  if (safeUsedMonths < 0) {
    safeUsedMonths = 0;
  }
  if (safeUsedMonths >= lifeMonths) {
    return 0;
  }
  const remainingMonths = lifeMonths - safeUsedMonths;
  const rawShare = (price * remainingMonths) / lifeMonths;
  return Math.round(rawShare);
}

// Load saved state from localStorage or seed demo data
function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return getDemoCase();
  }
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object") {
    console.log("Invalid saved state format, resetting to demo case.");
    return getDemoCase();
  }
  return parsed;
}

// Save application state to localStorage as JSON
function saveState(state) {
  if (!state || typeof state !== "object") {
    console.log("Cannot save invalid state object.");
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Build default state object when no saved state exists
function createDefaultState() {
  return getDemoCase();
}

// Read saved state from localStorage safely
function readSavedState() {
  return loadState();
}

// Write current state to localStorage
function writeSavedState(state) {
  saveState(state);
}

// Show only the selected view container
function renderView(viewName) {
  entryGateView.classList.add("is-hidden");
  planAView.classList.add("is-hidden");
  planBView.classList.add("is-hidden");
  settlementView.classList.add("is-hidden");

  if (viewName === "planA") {
    planAView.classList.remove("is-hidden");
  } else if (viewName === "planB") {
    planBView.classList.remove("is-hidden");
  } else if (viewName === "settlement") {
    settlementView.classList.remove("is-hidden");
  } else {
    entryGateView.classList.remove("is-hidden");
  }
}

// Update active view and save to localStorage
function navigateTo(viewName) {
  const state = readSavedState();
  state.currentView = viewName;
  writeSavedState(state);
  renderView(viewName);
}

// Initialize app view on page load
function initApp() {
  const state = readSavedState();
  writeSavedState(state);
  renderView(state.currentView);
}

// Route to entry gate when brand logo is clicked
brandHomeLink.addEventListener("click", function (event) {
  event.preventDefault();
  navigateTo("entry");
});

// Route to Plan A when user has a signed move-in record
choosePlanABtn.addEventListener("click", function () {
  navigateTo("planA");
});

// Route to Plan B when user has no move-in record
choosePlanBBtn.addEventListener("click", function () {
  navigateTo("planB");
});

// Return to entry gate from Plan A placeholder
backFromPlanABtn.addEventListener("click", function () {
  navigateTo("entry");
});

// Return to entry gate from Plan B placeholder
backFromPlanBBtn.addEventListener("click", function () {
  navigateTo("entry");
});

// Return to entry gate from Settlement placeholder
backFromSettlementBtn.addEventListener("click", function () {
  navigateTo("entry");
});

// Start the app when the script loads
initApp();
