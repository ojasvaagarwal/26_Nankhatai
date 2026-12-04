// Storage key for persisting app state in localStorage
const STORAGE_KEY = "handshakeAppState";

// Format rupee amounts with Indian grouping
function formatRupees(amount) {
  const safeAmount = typeof amount === "number" && !isNaN(amount) ? amount : 0;
  return "₹" + safeAmount.toLocaleString("en-IN");
}

// Resolve asset file path relative to current page depth
function getAssetPath(fileName) {
  const base = document.body.getAttribute("data-base") || "./";
  return base + "assets/" + fileName;
}

// Normalize saved sample photo paths across root and nested pages
function resolvePhotoUrl(photoValue, fallbackFileName) {
  if (!photoValue) {
    return getAssetPath(fallbackFileName);
  }
  if (photoValue.indexOf("data:") === 0 || photoValue.indexOf("http") === 0) {
    return photoValue;
  }
  if (photoValue.indexOf("move-in-sample.svg") !== -1) {
    return getAssetPath("move-in-sample.svg");
  }
  if (photoValue.indexOf("move-out-sample.svg") !== -1) {
    return getAssetPath("move-out-sample.svg");
  }
  return photoValue;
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

// Build default move-out comparison items showing all three outcomes
function getDefaultMoveOutItems() {
  const beforeUrl = getAssetPath("move-in-sample.svg");
  const afterUrl = getAssetPath("move-out-sample.svg");
  return [
    {
      id: "mo-glass",
      roomName: "Living Room",
      item: "Cracked balcony handle latch",
      outcome: "tenant_pays",
      claimedAmount: 1800,
      fairShare: 1800,
      reason: "New break absent at move-in; tenant pays repair.",
      beforePhoto: beforeUrl,
      afterPhoto: afterUrl
    },
    {
      id: "mo-paint",
      roomName: "Master Bedroom",
      item: "Normal wall fading near window",
      outcome: "landlord_bears",
      claimedAmount: 4500,
      fairShare: 0,
      reason: "Routine sunlight wear and tear; landlord bears cost.",
      beforePhoto: beforeUrl,
      afterPhoto: beforeUrl
    },
    {
      id: "mo-repaint",
      roomName: "Living Room",
      item: "South wall repainting after 24 months",
      outcome: "shared",
      claimedAmount: 9000,
      fairShare: 2500,
      reason: "12 of 36 paint months left on 7500 rupee base.",
      beforePhoto: beforeUrl,
      afterPhoto: afterUrl
    }
  ];
}

// Build sample demo data for session, Plan A, Plan B, and settlement ledger
function getDemoCase() {
  const repaintFairShare = calculateFairShare(7500, 36, 24);
  return {
    session: {
      loggedIn: false,
      role: "",
      flatCode: "FLAT-402"
    },
    depositTotal: 100000,
    planA: {
      rulesAccepted: false,
      signedByBoth: false,
      tenantSigned: false,
      landlordSigned: false,
      graceWindowDays: 7,
      selectedRoomId: "room-living",
      selectedMoveOutId: "mo-glass",
      moveOutItems: getDefaultMoveOutItems(),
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
      activeClaimId: "claim-repainting",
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
          priceDisputed: true,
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
          priceDisputed: false,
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
          priceDisputed: false,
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
          reason: "Hinges have 24 of 48 months left on an 1800 rupee repair.",
          landlordEvidence: "Move-out cabinet photo and carpenter estimate.",
          tenantEvidence: "Note that one screw was loose during move-in week.",
          evidenceRevealed: true,
          priceDisputed: false,
          checks: {
            existence: "Confirmed misaligned upper cabinet door.",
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
        source: "planB",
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
        source: "planB",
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
        source: "planB",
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
        source: "planB",
        item: "Kitchen cabinet hinge alignment",
        proofGrade: "Supporting",
        verdict: "Partly fair",
        responsibility: "Shared",
        reason: "24 of 48 months remaining on 1800 rupee repair.",
        claimedAmount: 1800,
        fairShare: 900
      }
    ],
    settlementSignedByBoth: false,
    settlementTenantSigned: false,
    settlementLandlordSigned: false
  };
}

// Load saved state from localStorage or repair missing fields with demo defaults
function loadState() {
  const defaults = getDemoCase();
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    saveState(defaults);
    return defaults;
  }
  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    console.log("Corrupted saved state JSON, resetting to demo case.");
    saveState(defaults);
    return defaults;
  }
  if (!parsed || typeof parsed !== "object" || !parsed.planA || !parsed.planB) {
    console.log("Invalid saved state format, resetting to demo case.");
    saveState(defaults);
    return defaults;
  }
  if (!Array.isArray(parsed.planA.rooms)) {
    parsed.planA.rooms = defaults.planA.rooms;
  }
  if (!Array.isArray(parsed.planA.moveOutItems) || parsed.planA.moveOutItems.length === 0) {
    parsed.planA.moveOutItems = defaults.planA.moveOutItems;
  }
  if (!Array.isArray(parsed.planB.claims)) {
    parsed.planB.claims = defaults.planB.claims;
  }
  if (!Array.isArray(parsed.settlementItems)) {
    parsed.settlementItems = defaults.settlementItems;
  }
  if (typeof parsed.depositTotal !== "number") {
    parsed.depositTotal = defaults.depositTotal;
  }
  if (!parsed.session || typeof parsed.session !== "object") {
    parsed.session = defaults.session;
  }
  return parsed;
}

// Save application state to localStorage as JSON
function saveState(state) {
  if (!state || typeof state !== "object") {
    console.log("Cannot save invalid state object.");
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.log("Could not save state to localStorage.");
  }
}

// Map verdict label to semantic CSS class
function getVerdictBadgeClass(verdict) {
  if (verdict === "Fair") {
    return "verdict-ok";
  }
  if (verdict === "Partly fair") {
    return "verdict-warn";
  }
  if (verdict === "Not fair") {
    return "verdict-bad";
  }
  return "verdict-muted";
}

// Sync Plan A move-out verdicts into state.settlementItems
function syncPlanAToSettlement(state) {
  const kept = state.settlementItems.filter(function (entry) {
    return entry.source !== "planA";
  });
  state.planA.moveOutItems.forEach(function (item) {
    let verdictText = "Partly fair";
    if (item.outcome === "tenant_pays") {
      verdictText = "Fair";
    } else if (item.outcome === "landlord_bears") {
      verdictText = "Not fair";
    }
    kept.push({
      id: item.id,
      source: "planA",
      item: item.roomName + ": " + item.item,
      proofGrade: state.planA.signedByBoth ? "Strong" : "Supporting",
      verdict: verdictText,
      outcome: item.outcome,
      claimedAmount: item.claimedAmount,
      fairShare: item.fairShare,
      reason: item.reason
    });
  });
  state.settlementItems = kept;
}

// Sync Plan B claim verdicts into state.settlementItems
function syncPlanBToSettlement(state) {
  const claimIds = state.planB.claims.map(function (c) {
    return c.id;
  });
  const kept = state.settlementItems.filter(function (entry) {
    return entry.source !== "planB" && claimIds.indexOf(entry.id) === -1;
  });
  state.planB.claims.forEach(function (claim) {
    kept.push({
      id: claim.id,
      source: "planB",
      item: claim.item,
      proofGrade: claim.proofGrade,
      verdict: claim.verdict,
      responsibility: claim.responsibility || "Shared",
      reason: claim.reason || claim.quote || "Reviewed under Plan B 4-check trial.",
      claimedAmount: claim.claimedAmount,
      fairShare: claim.fairShare
    });
  });
  state.settlementItems = kept;
}

// Return relative root path from current page depth
function getBasePath() {
  return document.body.getAttribute("data-base") || "./";
}

// Read current login session safely
function getActiveSession() {
  const state = loadState();
  return state.session;
}

// Save tenant or landlord sign-in session
function signInAsRole(role, flatCode) {
  const state = loadState();
  const safeRole = role === "landlord" ? "landlord" : "tenant";
  const cleanCode = flatCode ? flatCode.trim().toUpperCase() : "FLAT-402";
  state.session = {
    loggedIn: true,
    role: safeRole,
    flatCode: cleanCode || "FLAT-402"
  };
  saveState(state);
}

// Clear active role session on sign out
function signOutSession() {
  const state = loadState();
  state.session = {
    loggedIn: false,
    role: "",
    flatCode: state.session && state.session.flatCode ? state.session.flatCode : "FLAT-402"
  };
  saveState(state);
}

// Pick default Plan A/B workspace filter from logged-in role
function getDefaultRoleFilter() {
  const session = getActiveSession();
  if (session && session.loggedIn && (session.role === "tenant" || session.role === "landlord")) {
    return session.role;
  }
  return "all";
}

// Return active signed-in role ("tenant", "landlord", or "")
function getCurrentRole() {
  const session = getActiveSession();
  if (session && session.loggedIn && (session.role === "tenant" || session.role === "landlord")) {
    return session.role;
  }
  return "";
}

// Block protected workspace pages when no Tenant or Landlord session is active
function enforceRoleLoginGate() {
  const path = window.location.pathname;
  const isProtected = path.indexOf("/plan-a/") !== -1 || path.indexOf("/plan-b/") !== -1 || path.indexOf("/settlement/") !== -1;
  if (!isProtected) {
    return true;
  }
  if (getCurrentRole() !== "") {
    return true;
  }

  const mainEl = document.querySelector("main.app-container");
  if (!mainEl) {
    return false;
  }

  const base = getBasePath();
  for (let i = 0; i < mainEl.children.length; i++) {
    mainEl.children[i].classList.add("is-hidden");
  }

  const card = document.createElement("section");
  card.className = "surface-card role-gate-card";

  const badge = document.createElement("span");
  badge.className = "role-badge";
  badge.textContent = "LOGIN REQUIRED";

  const heading = document.createElement("h1");
  heading.className = "section-title";
  heading.textContent = "Sign in as Tenant or Landlord first";

  const note = document.createElement("p");
  note.className = "section-note";
  note.textContent = "Tenant and Landlord workspaces are separated. Sign in to view only your side.";

  const actions = document.createElement("div");
  actions.className = "role-gate-actions";

  const tenantLink = document.createElement("a");
  tenantLink.href = base + "login/tenant.html";
  tenantLink.className = "btn-primary";
  tenantLink.textContent = "Tenant Login";

  const landlordLink = document.createElement("a");
  landlordLink.href = base + "login/landlord.html";
  landlordLink.className = "btn-secondary";
  landlordLink.textContent = "Landlord Login";

  actions.appendChild(tenantLink);
  actions.appendChild(landlordLink);
  card.appendChild(badge);
  card.appendChild(heading);
  card.appendChild(note);
  card.appendChild(actions);
  mainEl.appendChild(card);
  return false;
}

// Add Dashboard link to shared navigation bar if missing
function ensureDashboardNavLink() {
  const topNav = document.querySelector(".top-nav");
  if (!topNav) {
    return;
  }
  const existingLink = topNav.querySelector("[data-nav-dashboard]");
  if (existingLink) {
    return;
  }
  const base = getBasePath();
  const link = document.createElement("a");
  link.href = base + "dashboard/index.html";
  link.className = "nav-link";
  link.setAttribute("data-nav-dashboard", "true");
  link.textContent = "Dashboard";
  if (window.location.pathname.indexOf("/dashboard/") !== -1) {
    link.classList.add("is-active");
  }
  topNav.appendChild(link);
}

// Update header action button to show active Tenant/Landlord account or Login
function updateHeaderSessionUI() {
  ensureDashboardNavLink();
  const headerInner = document.querySelector(".header-inner");
  const navCta = document.querySelector(".nav-cta");
  if (!headerInner || !navCta) {
    return;
  }

  const oldControls = headerInner.querySelector(".session-header-group");
  if (oldControls) {
    oldControls.remove();
  }

  const base = getBasePath();
  const session = getActiveSession();

  navCta.classList.add("is-hidden");

  const group = document.createElement("div");
  group.className = "session-header-group";

  if (!session || !session.loggedIn) {
    const tenantLoginLink = document.createElement("a");
    tenantLoginLink.href = base + "login/tenant.html";
    tenantLoginLink.className = "nav-cta";
    tenantLoginLink.textContent = "Tenant Login";

    const landlordLoginLink = document.createElement("a");
    landlordLoginLink.href = base + "login/landlord.html";
    landlordLoginLink.className = "nav-cta";
    landlordLoginLink.textContent = "Landlord Login";

    group.appendChild(tenantLoginLink);
    group.appendChild(landlordLoginLink);
    headerInner.appendChild(group);
    return;
  }

  const roleLink = document.createElement("a");
  roleLink.href = base + "dashboard/index.html";
  roleLink.className = "role-badge session-pill " + (session.role === "tenant" ? "is-tenant" : "is-landlord");
  const roleLabel = session.role === "tenant" ? "Tenant" : "Landlord";
  roleLink.textContent = roleLabel + " · " + session.flatCode;

  const switchLink = document.createElement("a");
  switchLink.href = base + (session.role === "tenant" ? "login/landlord.html" : "login/tenant.html");
  switchLink.className = "nav-cta";
  switchLink.textContent = session.role === "tenant" ? "Landlord Login" : "Tenant Login";

  group.appendChild(roleLink);
  group.appendChild(switchLink);
  headerInner.appendChild(group);
}

// Compute step completion count for Choose Path progress bar
function getCompletedJourneyStep(state) {
  let completed = 1;
  if (state.planA.rooms.length > 0 || state.planB.claims.length > 0) {
    completed = 2;
  }
  const hasRevealedClaim = state.planB.claims.some(function (claim) {
    return claim.evidenceRevealed;
  });
  if (state.planA.signedByBoth || hasRevealedClaim) {
    completed = 3;
  }
  if (state.settlementSignedByBoth) {
    completed = 4;
  }
  return completed;
}

// Initialize interactive 4-step progress bar on Choose Path page
function initChoosePathStepper() {
  const stepBarFill = document.getElementById("stepBarFill");
  const stepLabelText = document.getElementById("stepLabelText");
  const stepCompletionText = document.getElementById("stepCompletionText");
  const stepPreviewHint = document.getElementById("stepPreviewHint");
  const stepButtons = document.querySelectorAll(".step-btn");

  if (!stepBarFill || stepButtons.length === 0) {
    return;
  }

  const state = loadState();
  const completedSteps = getCompletedJourneyStep(state);
  const stepMeta = {
    1: { pct: 25, label: "STEP 1 OF 4 · CHOOSE PATH", hint: "Agree at move-in. And if you did not, you can still settle fairly." },
    2: { pct: 50, label: "STEP 2 OF 4 · RECORD OR CLAIM", hint: "Capture room flaws in Plan A or add deduction claims in Plan B." },
    3: { pct: 75, label: "STEP 3 OF 4 · REVIEW & PRICE", hint: "Reveal blind evidence, run 4 checks, and check fair repair prices." },
    4: { pct: 100, label: "STEP 4 OF 4 · SETTLEMENT", hint: "Review the itemized ledger, sign off, and calculate deposit return." }
  };

  // Update visual progress bar and active step label
  function setStepperDisplay(stepNumber) {
    const info = stepMeta[stepNumber] || stepMeta[1];
    stepBarFill.style.width = info.pct + "%";
    if (stepLabelText) {
      stepLabelText.textContent = info.label;
    }
    if (stepCompletionText) {
      stepCompletionText.textContent = info.pct + "% progress";
    }
    if (stepPreviewHint) {
      stepPreviewHint.textContent = info.hint;
    }
    stepButtons.forEach(function (btn) {
      const btnStep = Number(btn.getAttribute("data-step"));
      btn.classList.toggle("is-active", btnStep === stepNumber);
      btn.classList.toggle("is-done", btnStep < completedSteps);
    });
  }

  setStepperDisplay(1);

  // Wire hover, focus, and click handlers for each step button
  stepButtons.forEach(function (btn) {
    const btnStep = Number(btn.getAttribute("data-step"));
    const targetHref = btn.getAttribute("data-href");
    btn.addEventListener("mouseenter", function () {
      setStepperDisplay(btnStep);
    });
    btn.addEventListener("focus", function () {
      setStepperDisplay(btnStep);
    });
    btn.addEventListener("click", function () {
      setStepperDisplay(btnStep);
      if (targetHref && btnStep !== 1) {
        window.location.href = targetHref;
      }
    });
  });
}

// Initialize shared header session controls, login gate, and stepper on page load
updateHeaderSessionUI();
enforceRoleLoginGate();
initChoosePathStepper();
