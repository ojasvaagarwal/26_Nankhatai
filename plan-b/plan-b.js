// ============================================================================
// 1. DOM ELEMENTS
// ============================================================================

// Select Plan B role filter and summary elements
const planBRoleFilterBar = document.querySelector(".role-filter-bar");
const planBRoleGrid = document.getElementById("planBRoleGrid");
const planBRoleAllBtn = document.getElementById("planBRoleAllBtn");
const planBRoleLandlordBtn = document.getElementById("planBRoleLandlordBtn");
const planBRoleTenantBtn = document.getElementById("planBRoleTenantBtn");
const landlordClaimSection = document.getElementById("landlordClaimSection");
const tenantDefenseSection = document.getElementById("tenantDefenseSection");
const tenantUnrevealedBadge = document.getElementById("tenantUnrevealedBadge");
const tenantTotalClaimedDisplay = document.getElementById("tenantTotalClaimedDisplay");
const tenantTotalFairDisplay = document.getElementById("tenantTotalFairDisplay");
const jumpToClaimsBtn = document.getElementById("jumpToClaimsBtn");
const jumpToPriceCheckBtn = document.getElementById("jumpToPriceCheckBtn");
const claimsListSection = document.getElementById("claimsListSection");

// Select Landlord add-claim form and claims list elements
const addClaimForm = document.getElementById("addClaimForm");
const claimItemInput = document.getElementById("claimItemInput");
const claimAmountInput = document.getElementById("claimAmountInput");
const claimQuoteInput = document.getElementById("claimQuoteInput");
const claimPhotoInput = document.getElementById("claimPhotoInput");
const claimPhotoPreview = document.getElementById("claimPhotoPreview");
const planBClaimsList = document.getElementById("planBClaimsList");
const claimsCountBadge = document.getElementById("claimsCountBadge");

// Select Independent Price Check elements from the DOM
const priceCheckSection = document.getElementById("priceCheckSection");
const priceCheckClaimLabel = document.getElementById("priceCheckClaimLabel");
const priceCheckClaimSelect = document.getElementById("priceCheckClaimSelect");
const priceReviewerInput = document.getElementById("priceReviewerInput");
const priceLifeInput = document.getElementById("priceLifeInput");
const priceUsedInput = document.getElementById("priceUsedInput");
const priceClaimedDisplay = document.getElementById("priceClaimedDisplay");
const priceFairShareDisplay = document.getElementById("priceFairShareDisplay");
const priceReviewerValue = document.getElementById("priceReviewerValue");
const priceLifeValue = document.getElementById("priceLifeValue");
const priceUsedValue = document.getElementById("priceUsedValue");
const priceRemainingValue = document.getElementById("priceRemainingValue");
const priceFormulaText = document.getElementById("priceFormulaText");
const privateOffersBox = document.getElementById("privateOffersBox");
const privateOffersNote = document.getElementById("privateOffersNote");
const landlordOfferInput = document.getElementById("landlordOfferInput");
const tenantOfferInput = document.getElementById("tenantOfferInput");
const savePrivateOffersBtn = document.getElementById("savePrivateOffersBtn");
const runPriceCheckBtn = document.getElementById("runPriceCheckBtn");

// Hold pending claim photo data URL and countdown timer ID
let pendingClaimPhotoData = "";
let priceCountDownTimer = null;

// ============================================================================
// 2. ROLE & EVIDENCE LOGIC HELPERS
// ============================================================================

// Switch visible Landlord and Tenant sections while enforcing strict role access
function applyPlanBRoleFilter(roleMode) {
  const activeRole = getCurrentRole();
  let effectiveMode = roleMode;

  if (activeRole === "tenant" || activeRole === "landlord") {
    effectiveMode = activeRole;
    if (planBRoleFilterBar) {
      planBRoleFilterBar.classList.add("is-hidden");
    }
  }

  planBRoleAllBtn.classList.toggle("is-active", effectiveMode === "all");
  planBRoleLandlordBtn.classList.toggle("is-active", effectiveMode === "landlord");
  planBRoleTenantBtn.classList.toggle("is-active", effectiveMode === "tenant");

  planBRoleGrid.classList.toggle("is-single", effectiveMode !== "all");
  landlordClaimSection.classList.toggle("is-hidden", effectiveMode === "tenant");
  tenantDefenseSection.classList.toggle("is-hidden", effectiveMode === "landlord");
}

// Grade evidence and update 4-check verdict when blind evidence is revealed
function evaluateClaimEvidence(claim) {
  const hasLandlord = Boolean(claim.landlordEvidence && claim.landlordEvidence.trim());
  const hasTenant = Boolean(claim.tenantEvidence && claim.tenantEvidence.trim());
  const lifeMonths = claim.assumedLifeMonths || 36;
  const usedMonths = claim.usedMonths || 12;
  const basePrice = typeof claim.reviewerFairPrice === "number" ? claim.reviewerFairPrice : claim.claimedAmount;

  if (hasLandlord && hasTenant) {
    claim.proofGrade = "Strong";
    if (claim.verdict === "Unproven") {
      claim.verdict = "Partly fair";
      claim.responsibility = "Shared";
      claim.fairShare = calculateFairShare(basePrice, lifeMonths, usedMonths);
    }
  } else if (hasLandlord || hasTenant || claim.photo) {
    claim.proofGrade = "Supporting";
    if (claim.verdict === "Unproven") {
      claim.verdict = "Partly fair";
      claim.responsibility = "Shared";
      claim.fairShare = calculateFairShare(basePrice, lifeMonths, usedMonths);
    }
  } else {
    claim.proofGrade = "Claim only";
    claim.verdict = "Unproven";
    claim.responsibility = "Unproven";
    claim.fairShare = 0;
  }

  claim.checks = {
    existence: hasLandlord || claim.photo ? "Damage photo or landlord note provided." : "No move-out photo or damage proof yet.",
    nature: hasTenant ? "Tenant past note reviewed alongside claim." : "Needs move-in context to separate wear from damage.",
    responsibility: claim.responsibility + " (" + claim.proofGrade + " proof).",
    price: claim.priceDisputed ? "Price disputed — ready for Price Check." : "Claimed " + formatRupees(claim.claimedAmount) + ", fair share " + formatRupees(claim.fairShare) + "."
  };
}

// Apply a manual verdict selection to a claim and compute its fair share
function applyVerdictToClaim(claim, optionLabel) {
  const basePrice = typeof claim.reviewerFairPrice === "number" ? claim.reviewerFairPrice : claim.claimedAmount;
  claim.verdict = optionLabel;

  if (optionLabel === "Fair") {
    claim.responsibility = "Tenant pays";
    claim.fairShare = basePrice;
    return;
  }
  if (optionLabel === "Not fair") {
    claim.responsibility = "Landlord bears";
    claim.fairShare = 0;
    return;
  }
  if (optionLabel === "Unproven") {
    claim.responsibility = "Unproven";
    claim.fairShare = 0;
    return;
  }

  claim.responsibility = "Shared";
  claim.fairShare = calculateFairShare(basePrice, claim.assumedLifeMonths || 36, claim.usedMonths || 12);
}

// Load state, update one claim by ID, sync settlement, save, and re-render
function mutateClaimById(claimId, shouldEvaluate, updaterFn) {
  const state = loadState();
  const target = state.planB.claims.find(function (item) {
    return item.id === claimId;
  });
  if (!target) {
    return;
  }

  updaterFn(target, state);
  if (shouldEvaluate) {
    evaluateClaimEvidence(target);
  }
  syncPlanBToSettlement(state);
  saveState(state);
  renderPlanB();
}

// Find the active or disputed Plan B claim for Price Check
function getActivePriceCheckClaim(state) {
  const claims = state.planB.claims || [];
  if (claims.length === 0) {
    return null;
  }
  if (state.planB.activeClaimId) {
    const selected = claims.find(function (c) {
      return c.id === state.planB.activeClaimId;
    });
    if (selected) {
      return selected;
    }
  }
  const disputed = claims.find(function (c) {
    return c.priceDisputed === true;
  });
  return disputed || claims[0];
}

// ============================================================================
// 3. UI BUILDERS & RENDERERS
// ============================================================================

// Build a single check item box for the 4-check grid
function createCheckBox(labelText, valueText) {
  const box = document.createElement("div");
  box.className = "check-item";

  const label = document.createElement("p");
  label.className = "check-label";
  label.textContent = labelText;

  const value = document.createElement("p");
  value.className = "check-value";
  value.textContent = valueText;

  box.appendChild(label);
  box.appendChild(value);
  return box;
}

// Build blind evidence column for landlord or tenant (editable only by that role)
function createBlindSideCard(roleBadgeText, roleClass, sideTitle, savedValue, canEdit, onSave) {
  const sideCard = document.createElement("div");
  sideCard.className = "blind-side-card";

  const roleBadge = document.createElement("span");
  roleBadge.className = "role-badge " + roleClass;
  roleBadge.textContent = roleBadgeText;
  sideCard.appendChild(roleBadge);

  const heading = document.createElement("h4");
  heading.className = "sub-heading";
  heading.textContent = sideTitle;
  sideCard.appendChild(heading);

  if (savedValue && savedValue.trim()) {
    const savedMsg = document.createElement("p");
    savedMsg.className = "caption-text";
    savedMsg.textContent = "Saved blindly — hidden until both sides reveal.";
    sideCard.appendChild(savedMsg);
    return sideCard;
  }

  if (!canEdit) {
    const lockedMsg = document.createElement("p");
    lockedMsg.className = "caption-text";
    lockedMsg.textContent = "Only the " + roleBadgeText.toLowerCase() + " account can submit this side.";
    sideCard.appendChild(lockedMsg);
    return sideCard;
  }

  const inputRow = document.createElement("div");
  inputRow.className = "blind-input-row";

  const input = document.createElement("input");
  input.type = "text";
  input.className = "text-input";
  input.placeholder = "Add past photo note or dated message";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "btn-secondary";
  saveBtn.textContent = "Save blindly";
  saveBtn.addEventListener("click", function () {
    const text = input.value.trim();
    if (!text) {
      console.log("Enter evidence text before saving.");
      return;
    }
    onSave(text);
  });

  inputRow.appendChild(input);
  inputRow.appendChild(saveBtn);
  sideCard.appendChild(inputRow);
  return sideCard;
}

// Build the unrevealed blind evidence section for a claim
function createBlindEvidenceBox(claim) {
  const activeRole = getCurrentRole();
  const blindBox = document.createElement("div");
  blindBox.className = "blind-evidence-box";

  const blindHead = document.createElement("p");
  blindHead.className = "caption-text";
  blindHead.textContent = "Blind evidence step: Each side submits only their own proof before reveal.";
  blindBox.appendChild(blindHead);

  const blindGrid = document.createElement("div");
  blindGrid.className = "blind-evidence-grid";

  blindGrid.appendChild(createBlindSideCard("LANDLORD", "is-landlord", "Landlord evidence", claim.landlordEvidence, activeRole === "landlord", function (text) {
    mutateClaimById(claim.id, false, function (target) {
      target.landlordEvidence = text;
    });
  }));

  blindGrid.appendChild(createBlindSideCard("TENANT", "is-tenant", "Tenant evidence", claim.tenantEvidence, activeRole === "tenant", function (text) {
    mutateClaimById(claim.id, false, function (target) {
      target.tenantEvidence = text;
    });
  }));
  blindBox.appendChild(blindGrid);

  const revealBtn = document.createElement("button");
  revealBtn.type = "button";
  revealBtn.className = "btn-secondary";
  revealBtn.textContent = "Reveal both and grade";
  revealBtn.addEventListener("click", function () {
    mutateClaimById(claim.id, true, function (target) {
      target.evidenceRevealed = true;
    });
  });

  blindBox.appendChild(revealBtn);
  return blindBox;
}

// Build the revealed 4-check evidence and role-gated controls for a claim
function createRevealedClaimBody(claim) {
  const isLandlord = getCurrentRole() === "landlord";
  const fragment = document.createDocumentFragment();

  const revealedGrid = document.createElement("div");
  revealedGrid.className = "revealed-evidence-grid";
  revealedGrid.appendChild(createCheckBox("Landlord submitted", claim.landlordEvidence || "No landlord note added."));
  revealedGrid.appendChild(createCheckBox("Tenant submitted", claim.tenantEvidence || "No tenant note added."));
  fragment.appendChild(revealedGrid);

  const checksGrid = document.createElement("div");
  checksGrid.className = "checks-grid";
  const checks = claim.checks || {};
  checksGrid.appendChild(createCheckBox("1. Existence", checks.existence || "Pending review"));
  checksGrid.appendChild(createCheckBox("2. Nature", checks.nature || "Pending review"));
  checksGrid.appendChild(createCheckBox("3. Responsibility", checks.responsibility || "Pending review"));
  checksGrid.appendChild(createCheckBox("4. Price", checks.price || "Pending review"));
  fragment.appendChild(checksGrid);

  const actionsBar = document.createElement("div");
  actionsBar.className = "claim-card-actions";

  if (isLandlord) {
    const verdictBar = document.createElement("div");
    verdictBar.className = "verdict-inline-bar";
    const verdictOptions = ["Fair", "Partly fair", "Not fair", "Unproven"];
    verdictOptions.forEach(function (optionLabel) {
      const vBtn = document.createElement("button");
      vBtn.type = "button";
      vBtn.className = claim.verdict === optionLabel ? "btn-secondary is-active" : "btn-secondary";
      vBtn.textContent = optionLabel;
      vBtn.addEventListener("click", function () {
        mutateClaimById(claim.id, true, function (target, state) {
          applyVerdictToClaim(target, optionLabel);
          state.planB.activeClaimId = target.id;
        });
      });
      verdictBar.appendChild(vBtn);
    });
    actionsBar.appendChild(verdictBar);
  }

  const disputeBtn = document.createElement("button");
  disputeBtn.type = "button";
  disputeBtn.className = claim.priceDisputed ? "btn-secondary is-active" : "btn-secondary";
  disputeBtn.textContent = claim.priceDisputed ? "Price disputed (Price Check queued)" : "Dispute price";
  disputeBtn.addEventListener("click", function () {
    mutateClaimById(claim.id, true, function (target, state) {
      target.priceDisputed = !target.priceDisputed;
      state.planB.activeClaimId = target.id;
    });
  });
  actionsBar.appendChild(disputeBtn);

  const openPriceCheckBtn = document.createElement("button");
  openPriceCheckBtn.type = "button";
  openPriceCheckBtn.className = "btn-secondary";
  openPriceCheckBtn.textContent = "Inspect Price Check";
  openPriceCheckBtn.addEventListener("click", function () {
    const currentState = loadState();
    currentState.planB.activeClaimId = claim.id;
    saveState(currentState);
    renderPriceCheck();
    priceCheckSection.scrollIntoView({ behavior: "smooth" });
  });
  actionsBar.appendChild(openPriceCheckBtn);

  if (isLandlord) {
    const removeClaimBtn = document.createElement("button");
    removeClaimBtn.type = "button";
    removeClaimBtn.className = "btn-secondary";
    removeClaimBtn.textContent = "Remove claim";
    removeClaimBtn.addEventListener("click", function () {
      const currentState = loadState();
      currentState.planB.claims = currentState.planB.claims.filter(function (c) {
        return c.id !== claim.id;
      });
      syncPlanBToSettlement(currentState);
      saveState(currentState);
      renderPlanB();
    });
    actionsBar.appendChild(removeClaimBtn);
  }

  fragment.appendChild(actionsBar);
  return fragment;
}

// Build one complete claim card element
function createClaimCardElement(claim) {
  const card = document.createElement("article");
  card.className = "claim-card";

  const topRow = document.createElement("div");
  topRow.className = "claim-card-top";

  const titleGroup = document.createElement("div");
  titleGroup.className = "claim-title-group";

  const titleEl = document.createElement("h3");
  titleEl.className = "claim-item-title";
  titleEl.textContent = claim.item;

  const amountEl = document.createElement("p");
  amountEl.className = "claim-amount-line";
  amountEl.textContent = "Claimed: " + formatRupees(claim.claimedAmount) + " · Fair share: " + formatRupees(claim.fairShare || 0);

  titleGroup.appendChild(titleEl);
  titleGroup.appendChild(amountEl);

  const statusGroup = document.createElement("div");
  statusGroup.className = "claim-status-group";

  const gradeEl = document.createElement("span");
  gradeEl.className = "grade-tag";
  gradeEl.textContent = claim.proofGrade || "Claim only";

  const verdictEl = document.createElement("span");
  verdictEl.className = "verdict-badge verdict-stamp " + getVerdictBadgeClass(claim.verdict);
  verdictEl.textContent = claim.verdict || "Unproven";

  statusGroup.appendChild(gradeEl);
  statusGroup.appendChild(verdictEl);
  topRow.appendChild(titleGroup);
  topRow.appendChild(statusGroup);
  card.appendChild(topRow);

  if (claim.photo) {
    const photoWrap = document.createElement("div");
    photoWrap.className = "claim-photo-wrap";
    const img = document.createElement("img");
    img.className = "photo-img";
    img.src = claim.photo;
    img.alt = "Move-out photo for " + claim.item;
    photoWrap.appendChild(img);
    card.appendChild(photoWrap);
  }

  if (!claim.evidenceRevealed) {
    card.appendChild(createBlindEvidenceBox(claim));
  } else {
    card.appendChild(createRevealedClaimBody(claim));
  }

  return card;
}

// Render Tenant summary totals above claim cards
function renderTenantDefenseSummary(claims) {
  let totalClaimed = 0;
  let totalFair = 0;
  let unrevealedCount = 0;

  claims.forEach(function (claim) {
    totalClaimed += typeof claim.claimedAmount === "number" ? claim.claimedAmount : 0;
    totalFair += typeof claim.fairShare === "number" ? claim.fairShare : 0;
    if (!claim.evidenceRevealed) {
      unrevealedCount += 1;
    }
  });

  tenantTotalClaimedDisplay.textContent = formatRupees(totalClaimed);
  tenantTotalFairDisplay.textContent = formatRupees(totalFair);
  tenantUnrevealedBadge.textContent = unrevealedCount + " awaiting proof";
}

// Render all Plan B claim cards from state
function renderPlanB() {
  const state = loadState();
  const claims = state.planB.claims || [];
  claimsCountBadge.textContent = claims.length + (claims.length === 1 ? " claim" : " claims");
  renderTenantDefenseSummary(claims);
  planBClaimsList.innerHTML = "";

  if (claims.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "section-note";
    emptyMsg.textContent = "No claims added yet.";
    planBClaimsList.appendChild(emptyMsg);
    renderPriceCheck();
    return;
  }

  claims.forEach(function (claim) {
    planBClaimsList.appendChild(createClaimCardElement(claim));
  });

  renderPriceCheck();
}

// Animate fair tenant share count-down while respecting reduced motion
function animatePriceCountDown(startAmount, endAmount) {
  if (priceCountDownTimer !== null) {
    clearInterval(priceCountDownTimer);
    priceCountDownTimer = null;
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || startAmount === endAmount) {
    priceFairShareDisplay.textContent = formatRupees(endAmount);
    runPriceCheckBtn.classList.remove("is-loading");
    runPriceCheckBtn.removeAttribute("aria-busy");
    return;
  }

  runPriceCheckBtn.classList.add("is-loading");
  runPriceCheckBtn.setAttribute("aria-busy", "true");
  const totalSteps = 40;
  let currentStep = 0;
  priceFairShareDisplay.textContent = formatRupees(startAmount);

  priceCountDownTimer = setInterval(function () {
    currentStep = currentStep + 1;
    const progress = currentStep / totalSteps;
    const currentValue = Math.round(startAmount + (endAmount - startAmount) * progress);
    priceFairShareDisplay.textContent = formatRupees(currentValue);
    if (currentStep >= totalSteps) {
      clearInterval(priceCountDownTimer);
      priceCountDownTimer = null;
      priceFairShareDisplay.textContent = formatRupees(endAmount);
      runPriceCheckBtn.classList.remove("is-loading");
      runPriceCheckBtn.removeAttribute("aria-busy");
    }
  }, 30);
}

// Render optional private final offers for Unproven items (each role edits only its own offer)
function renderPrivateOffersPanel(claim) {
  if (claim.verdict !== "Unproven") {
    privateOffersBox.classList.add("is-hidden");
    return;
  }

  const activeRole = getCurrentRole();
  privateOffersBox.classList.remove("is-hidden");
  landlordOfferInput.disabled = activeRole !== "landlord";
  tenantOfferInput.disabled = activeRole !== "tenant";

  landlordOfferInput.value = activeRole === "landlord" && typeof claim.landlordOffer === "number" ? String(claim.landlordOffer) : "";
  tenantOfferInput.value = activeRole === "tenant" && typeof claim.tenantOffer === "number" ? String(claim.tenantOffer) : "";
  landlordOfferInput.placeholder = activeRole === "landlord" ? "Enter your private offer" : "Hidden (Landlord only)";
  tenantOfferInput.placeholder = activeRole === "tenant" ? "Enter your private offer" : "Hidden (Tenant only)";

  if (typeof claim.landlordOffer !== "number" || typeof claim.tenantOffer !== "number") {
    privateOffersNote.textContent = "If offers cross, settlement uses the midway figure. Otherwise a neutral reviewer picks one.";
    return;
  }
  if (claim.tenantOffer >= claim.landlordOffer) {
    const midway = Math.round((claim.landlordOffer + claim.tenantOffer) / 2);
    privateOffersNote.textContent = "Offers crossed. Midway settlement is " + formatRupees(midway) + ".";
    return;
  }
  privateOffersNote.textContent = "Offers did not cross. A neutral reviewer picks the fairer offer.";
}

// Render the Sample Reviewer Report and private offers panel
function renderPriceCheck() {
  const state = loadState();
  const claims = state.planB.claims || [];
  const claim = getActivePriceCheckClaim(state);

  priceCheckClaimSelect.innerHTML = "";
  claims.forEach(function (item) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.item + " (" + formatRupees(item.claimedAmount) + ")";
    if (claim && item.id === claim.id) {
      option.selected = true;
    }
    priceCheckClaimSelect.appendChild(option);
  });

  if (!claim) {
    priceCheckClaimLabel.textContent = "No claims available";
    return;
  }

  const fairPrice = typeof claim.reviewerFairPrice === "number" ? claim.reviewerFairPrice : claim.claimedAmount;
  const lifeMonths = claim.assumedLifeMonths || 36;
  const usedMonths = typeof claim.usedMonths === "number" ? claim.usedMonths : 0;
  let remainingMonths = lifeMonths - usedMonths;
  if (remainingMonths < 0) {
    remainingMonths = 0;
  }
  const fairShare = calculateFairShare(fairPrice, lifeMonths, usedMonths);

  priceReviewerInput.value = String(fairPrice);
  priceLifeInput.value = String(lifeMonths);
  priceUsedInput.value = String(usedMonths);

  priceCheckClaimLabel.textContent = "Reviewer Report: " + claim.item;
  priceClaimedDisplay.textContent = formatRupees(claim.claimedAmount);
  priceFairShareDisplay.textContent = formatRupees(fairShare);
  priceReviewerValue.textContent = formatRupees(fairPrice);
  priceLifeValue.textContent = lifeMonths + " months";
  priceUsedValue.textContent = usedMonths + " months";
  priceRemainingValue.textContent = remainingMonths + " months";
  priceFormulaText.textContent = formatRupees(fairPrice) + " × " + remainingMonths + " / " + lifeMonths + " = " + formatRupees(fairShare);

  renderPrivateOffersPanel(claim);
}

// Update active claim reviewer inputs and refresh Price Check
function updateActivePriceInputs() {
  const state = loadState();
  const claim = getActivePriceCheckClaim(state);
  if (!claim) {
    return;
  }
  const fairVal = Number(priceReviewerInput.value);
  const lifeVal = Number(priceLifeInput.value);
  const usedVal = Number(priceUsedInput.value);

  if (fairVal >= 0) {
    claim.reviewerFairPrice = fairVal;
  }
  if (lifeVal > 0) {
    claim.assumedLifeMonths = lifeVal;
  }
  if (usedVal >= 0) {
    claim.usedMonths = usedVal;
  }

  claim.fairShare = calculateFairShare(claim.reviewerFairPrice, claim.assumedLifeMonths, claim.usedMonths);
  if (claim.checks) {
    claim.checks.price = "Reviewer fair share is " + formatRupees(claim.fairShare) + ".";
  }
  syncPlanBToSettlement(state);
  saveState(state);
  renderPlanB();
}

// ============================================================================
// 4. EVENT HANDLERS & INITIALIZATION
// ============================================================================

// Wire role filter clicks on Plan B
planBRoleAllBtn.addEventListener("click", function () {
  applyPlanBRoleFilter("all");
});

planBRoleLandlordBtn.addEventListener("click", function () {
  applyPlanBRoleFilter("landlord");
});

planBRoleTenantBtn.addEventListener("click", function () {
  applyPlanBRoleFilter("tenant");
});

// Wire smooth scroll links from Tenant summary card
jumpToClaimsBtn.addEventListener("click", function () {
  claimsListSection.scrollIntoView({ behavior: "smooth" });
});

jumpToPriceCheckBtn.addEventListener("click", function () {
  priceCheckSection.scrollIntoView({ behavior: "smooth" });
});

// Read selected move-out photo for new Plan B claim
claimPhotoInput.addEventListener("change", function () {
  const file = claimPhotoInput.files[0];
  if (!file) {
    pendingClaimPhotoData = "";
    claimPhotoPreview.textContent = "";
    return;
  }
  claimPhotoPreview.textContent = "Selected: " + file.name;
  const reader = new FileReader();
  reader.addEventListener("load", function () {
    pendingClaimPhotoData = reader.result;
  });
  reader.readAsDataURL(file);
});

// Add a new Plan B claim card with blind evidence pending (Landlord only)
addClaimForm.addEventListener("submit", function (event) {
  event.preventDefault();
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const itemText = claimItemInput.value.trim();
  const amountVal = Number(claimAmountInput.value);
  const quoteText = claimQuoteInput.value.trim();

  if (!itemText || !amountVal || amountVal <= 0 || !quoteText) {
    console.log("Enter valid claim item, amount, and quote.");
    return;
  }

  const state = loadState();
  const newClaim = {
    id: "claim-" + Date.now(),
    item: itemText,
    claimedAmount: amountVal,
    reviewerFairPrice: amountVal,
    assumedLifeMonths: 36,
    usedMonths: 12,
    fairShare: 0,
    quote: quoteText,
    photo: pendingClaimPhotoData,
    proofGrade: "Claim only",
    verdict: "Unproven",
    responsibility: "Unproven",
    reason: quoteText,
    landlordEvidence: "",
    tenantEvidence: "",
    evidenceRevealed: false,
    priceDisputed: false,
    checks: {
      existence: "Waiting for blind evidence reveal.",
      nature: "Waiting for blind evidence reveal.",
      responsibility: "Waiting for blind evidence reveal.",
      price: "Claimed " + formatRupees(amountVal) + "."
    }
  };

  state.planB.claims.unshift(newClaim);
  state.planB.activeClaimId = newClaim.id;
  syncPlanBToSettlement(state);
  saveState(state);

  addClaimForm.reset();
  claimPhotoPreview.textContent = "";
  pendingClaimPhotoData = "";
  renderPlanB();
});

// Switch active claim inside Independent Price Check selector
priceCheckClaimSelect.addEventListener("change", function () {
  const state = loadState();
  state.planB.activeClaimId = priceCheckClaimSelect.value;
  saveState(state);
  renderPriceCheck();
});

// Recalculate when reviewer fair price, lifespan, or stay age changes
priceReviewerInput.addEventListener("change", updateActivePriceInputs);
priceLifeInput.addEventListener("change", updateActivePriceInputs);
priceUsedInput.addEventListener("change", updateActivePriceInputs);

// Run Price Check calculation, sync settlement, and animate count-down
runPriceCheckBtn.addEventListener("click", function () {
  const state = loadState();
  const claim = getActivePriceCheckClaim(state);
  if (!claim) {
    console.log("No Plan B claim selected for Price Check.");
    return;
  }
  const fairPrice = typeof claim.reviewerFairPrice === "number" ? claim.reviewerFairPrice : claim.claimedAmount;
  const lifeMonths = claim.assumedLifeMonths || 36;
  const usedMonths = typeof claim.usedMonths === "number" ? claim.usedMonths : 0;
  const computedShare = calculateFairShare(fairPrice, lifeMonths, usedMonths);

  claim.fairShare = computedShare;
  if (claim.checks) {
    claim.checks.price = "Reviewer fair share is " + formatRupees(computedShare) + ".";
  }
  syncPlanBToSettlement(state);
  saveState(state);
  renderPlanB();
  animatePriceCountDown(claim.claimedAmount, computedShare);
});

// Save optional private final offer for the signed-in role only
savePrivateOffersBtn.addEventListener("click", function () {
  const activeRole = getCurrentRole();
  const state = loadState();
  const claim = getActivePriceCheckClaim(state);
  if (!claim || !activeRole) {
    return;
  }

  if (activeRole === "landlord") {
    const landlordVal = Number(landlordOfferInput.value);
    if (landlordOfferInput.value === "" || landlordVal < 0) {
      console.log("Enter a valid non-negative landlord offer.");
      return;
    }
    claim.landlordOffer = landlordVal;
  } else {
    const tenantVal = Number(tenantOfferInput.value);
    if (tenantOfferInput.value === "" || tenantVal < 0) {
      console.log("Enter a valid non-negative tenant offer.");
      return;
    }
    claim.tenantOffer = tenantVal;
  }

  if (typeof claim.landlordOffer === "number" && typeof claim.tenantOffer === "number" && claim.tenantOffer >= claim.landlordOffer) {
    claim.fairShare = Math.round((claim.landlordOffer + claim.tenantOffer) / 2);
  }
  syncPlanBToSettlement(state);
  saveState(state);
  renderPlanB();
});

// Focus strict role workspace for the signed-in user
applyPlanBRoleFilter(getDefaultRoleFilter());
if (getCurrentRole() !== "") {
  renderPlanB();
}
