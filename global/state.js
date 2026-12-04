// Key used to store all app data in localStorage
const STORAGE_KEY = "handshakeAppState";

// Format a number as Indian rupees
function formatRupees(amount) {
  let num = 0;
  if (typeof amount === "number" && !isNaN(amount)) {
    num = amount;
  }
  return "₹" + num.toLocaleString("en-IN");
}

// Find the relative path prefix from the current HTML page
function getBasePath() {
  return document.body.getAttribute("data-base") || "./";
}

// Build a full asset path relative to the current page
function getAssetPath(fileName) {
  return getBasePath() + "assets/" + fileName;
}

// Fix sample image paths so they work from any subfolder
function resolvePhotoUrl(photoValue, fallbackFile) {
  if (!photoValue) {
    return getAssetPath(fallbackFile);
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

// Calculate fair tenant share using remaining item lifespan
function calculateFairShare(price, lifeMonths, usedMonths) {
  if (typeof price !== "number" || typeof lifeMonths !== "number" || typeof usedMonths !== "number") {
    return 0;
  }
  if (price <= 0 || lifeMonths <= 0) {
    return 0;
  }
  let used = usedMonths;
  if (used < 0) {
    used = 0;
  }
  if (used >= lifeMonths) {
    return 0;
  }
  const remaining = lifeMonths - used;
  return Math.round((price * remaining) / lifeMonths);
}

// Create default sample data for first-time visitors
function getDemoCase() {
  const beforeUrl = getAssetPath("move-in-sample.svg");
  const afterUrl = getAssetPath("move-out-sample.svg");
  const repaintShare = calculateFairShare(7500, 36, 24);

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
      moveOutItems: [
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
      ],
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
              note: "Pre-existing mark recorded at move-in.",
              landlordNote: ""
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
              note: "Minor wall mark noted before key handover.",
              landlordNote: ""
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
          fairShare: repaintShare,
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
        fairShare: repaintShare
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

// Save app state to localStorage as JSON
function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.log("Could not save state.");
  }
}

// Load saved state from localStorage or create demo data
function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const fresh = getDemoCase();
    saveState(fresh);
    return fresh;
  }

  let saved = null;
  try {
    saved = JSON.parse(raw);
  } catch (error) {
    const fresh = getDemoCase();
    saveState(fresh);
    return fresh;
  }

  if (!saved || typeof saved !== "object" || !saved.planA || !saved.planB) {
    const fresh = getDemoCase();
    saveState(fresh);
    return fresh;
  }
  if (!saved.session || typeof saved.session !== "object") {
    saved.session = { loggedIn: false, role: "", flatCode: "FLAT-402" };
  }
  return saved;
}

// Get CSS class name for a verdict badge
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

// Copy Plan A move-out items into the Settlement Sheet list
function syncPlanAToSettlement(state) {
  const kept = [];
  for (let i = 0; i < state.settlementItems.length; i++) {
    if (state.settlementItems[i].source !== "planA") {
      kept.push(state.settlementItems[i]);
    }
  }

  for (let j = 0; j < state.planA.moveOutItems.length; j++) {
    const item = state.planA.moveOutItems[j];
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
      claimedAmount: item.claimedAmount,
      fairShare: item.fairShare,
      reason: item.reason
    });
  }
  state.settlementItems = kept;
}

// Copy Plan B claims into the Settlement Sheet list
function syncPlanBToSettlement(state) {
  const kept = [];
  for (let i = 0; i < state.settlementItems.length; i++) {
    if (state.settlementItems[i].source !== "planB") {
      kept.push(state.settlementItems[i]);
    }
  }

  for (let j = 0; j < state.planB.claims.length; j++) {
    const claim = state.planB.claims[j];
    kept.push({
      id: claim.id,
      source: "planB",
      item: claim.item,
      proofGrade: claim.proofGrade,
      verdict: claim.verdict,
      reason: claim.reason || claim.quote || "Reviewed under Plan B.",
      claimedAmount: claim.claimedAmount,
      fairShare: claim.fairShare
    });
  }
  state.settlementItems = kept;
}

// Return the active signed-in role ("tenant", "landlord", or "")
function getCurrentRole() {
  const state = loadState();
  if (state.session && state.session.loggedIn) {
    if (state.session.role === "tenant" || state.session.role === "landlord") {
      return state.session.role;
    }
  }
  return "";
}

// Return the active session object
function getActiveSession() {
  return loadState().session;
}

// Save Tenant or Landlord sign-in
function signInAsRole(role, flatCode) {
  const state = loadState();
  state.session = {
    loggedIn: true,
    role: role === "landlord" ? "landlord" : "tenant",
    flatCode: flatCode ? flatCode.trim().toUpperCase() : "FLAT-402"
  };
  saveState(state);
}

// Clear active login session
function signOutSession() {
  const state = loadState();
  state.session.loggedIn = false;
  state.session.role = "";
  saveState(state);
}

// Build mobile hamburger button and show active role in header
function setupNavbar() {
  const headerInner = document.querySelector(".header-inner");
  const topNav = document.querySelector(".top-nav");
  const navCta = document.querySelector(".nav-cta");
  if (!headerInner || !topNav) {
    return;
  }

  // Create mobile menu button if not already on page
  if (!document.getElementById("navMenuBtn")) {
    const menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.id = "navMenuBtn";
    menuBtn.className = "nav-menu-btn";
    menuBtn.setAttribute("aria-label", "Toggle navigation menu");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.innerHTML = "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"><line x1=\"4\" y1=\"7\" x2=\"20\" y2=\"7\"></line><line x1=\"4\" y1=\"12\" x2=\"20\" y2=\"12\"></line><line x1=\"4\" y1=\"17\" x2=\"20\" y2=\"17\"></line></svg>";

    menuBtn.addEventListener("click", function () {
      const isOpen = topNav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    headerInner.appendChild(menuBtn);
  }

  const oldGroup = headerInner.querySelector(".session-header-group");
  if (oldGroup) {
    oldGroup.remove();
  }
  if (navCta) {
    navCta.classList.add("is-hidden");
  }

  const base = getBasePath();
  const session = getActiveSession();
  const group = document.createElement("div");
  group.className = "session-header-group";

  if (!session || !session.loggedIn) {
    const tLink = document.createElement("a");
    tLink.href = base + "login/tenant.html";
    tLink.className = "nav-cta";
    tLink.textContent = "Tenant Login";

    const lLink = document.createElement("a");
    lLink.href = base + "login/landlord.html";
    lLink.className = "nav-cta";
    lLink.textContent = "Landlord Login";

    group.appendChild(tLink);
    group.appendChild(lLink);
  } else {
    const rolePill = document.createElement("a");
    rolePill.href = base + "dashboard/index.html";
    rolePill.className = "role-badge session-pill " + (session.role === "tenant" ? "is-tenant" : "is-landlord");
    rolePill.textContent = (session.role === "tenant" ? "Tenant" : "Landlord") + " · " + session.flatCode;
    group.appendChild(rolePill);
  }

  headerInner.appendChild(group);
}

// Keep alias so login.js works smoothly
function updateHeaderSessionUI() {
  setupNavbar();
}

// Ask visitor to log in before opening Plan A, Plan B, or Settlement
function checkWorkspaceLoginGate() {
  const path = window.location.pathname;
  const isProtected = path.indexOf("/plan-a/") !== -1 || path.indexOf("/plan-b/") !== -1 || path.indexOf("/settlement/") !== -1;
  if (!isProtected || getCurrentRole() !== "") {
    return true;
  }

  const mainEl = document.querySelector("main.app-container");
  if (!mainEl) {
    return false;
  }
  for (let i = 0; i < mainEl.children.length; i++) {
    mainEl.children[i].classList.add("is-hidden");
  }

  const base = getBasePath();
  const card = document.createElement("section");
  card.className = "surface-card role-gate-card";
  card.innerHTML = "<span class=\"role-badge\">LOGIN REQUIRED</span><h1 class=\"section-title\">Sign in as Tenant or Landlord</h1><p class=\"section-note\">Each side has its own workspace. Pick your portal to continue.</p><div class=\"role-gate-actions\"><a href=\"" + base + "login/tenant.html\" class=\"btn-primary\">Tenant Login</a><a href=\"" + base + "login/landlord.html\" class=\"btn-secondary\">Landlord Login</a></div>";
  mainEl.appendChild(card);
  return false;
}

// Run shared navbar and login gate when any page loads
setupNavbar();
checkWorkspaceLoginGate();
