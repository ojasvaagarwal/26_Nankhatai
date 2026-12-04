// Select Plan B role and claim form elements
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

// Switch visible Landlord and Tenant sections
function applyPlanBRoleFilter(roleMode) {
  planBRoleAllBtn.classList.toggle("is-active", roleMode === "all");
  planBRoleLandlordBtn.classList.toggle("is-active", roleMode === "landlord");
  planBRoleTenantBtn.classList.toggle("is-active", roleMode === "tenant");

  planBRoleGrid.classList.toggle("is-single", roleMode !== "all");
  landlordClaimSection.classList.toggle("is-hidden", roleMode === "tenant");
  tenantDefenseSection.classList.toggle("is-hidden", roleMode === "landlord");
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

// Build blind evidence column for landlord or tenant
function createBlindSideCard(roleBadgeText, roleClass, sideTitle, savedValue, onSave) {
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
  } else {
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
  }
  return sideCard;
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
      const blindBox = document.createElement("div");
      blindBox.className = "blind-evidence-box";

      const blindHead = document.createElement("p");
      blindHead.className = "caption-text";
      blindHead.textContent = "Blind evidence step: Landlord and Tenant submit past proof before reveal.";
      blindBox.appendChild(blindHead);

      const blindGrid = document.createElement("div");
      blindGrid.className = "blind-evidence-grid";
      blindGrid.appendChild(createBlindSideCard("LANDLORD", "is-landlord", "Landlord evidence", claim.landlordEvidence, function (text) {
        const currentState = loadState();
        const target = currentState.planB.claims.find(function (c) { return c.id === claim.id; });
        if (target) {
          target.landlordEvidence = text;
          saveState(currentState);
          renderPlanB();
        }
      }));
      blindGrid.appendChild(createBlindSideCard("TENANT", "is-tenant", "Tenant evidence", claim.tenantEvidence, function (text) {
        const currentState = loadState();
        const target = currentState.planB.claims.find(function (c) { return c.id === claim.id; });
        if (target) {
          target.tenantEvidence = text;
          saveState(currentState);
          renderPlanB();
        }
      }));
      blindBox.appendChild(blindGrid);

      const revealBtn = document.createElement("button");
      revealBtn.type = "button";
      revealBtn.className = "btn-secondary";
      revealBtn.textContent = "Reveal both and grade";
      revealBtn.addEventListener("click", function () {
        const currentState = loadState();
        const target = currentState.planB.claims.find(function (c) { return c.id === claim.id; });
        if (target) {
          target.evidenceRevealed = true;
          evaluateClaimEvidence(target);
          syncPlanBToSettlement(currentState);
          saveState(currentState);
          renderPlanB();
        }
      });
      blindBox.appendChild(revealBtn);
      card.appendChild(blindBox);
    } else {
      const revealedGrid = document.createElement("div");
      revealedGrid.className = "revealed-evidence-grid";
      revealedGrid.appendChild(createCheckBox("Landlord submitted", claim.landlordEvidence || "No landlord note added."));
      revealedGrid.appendChild(createCheckBox("Tenant submitted", claim.tenantEvidence || "No tenant note added."));
      card.appendChild(revealedGrid);

      const checksGrid = document.createElement("div");
      checksGrid.className = "checks-grid";
      const checks = claim.checks || {};
      checksGrid.appendChild(createCheckBox("1. Existence", checks.existence || "Pending review"));
      checksGrid.appendChild(createCheckBox("2. Nature", checks.nature || "Pending review"));
      checksGrid.appendChild(createCheckBox("3. Responsibility", checks.responsibility || "Pending review"));
      checksGrid.appendChild(createCheckBox("4. Price", checks.price || "Pending review"));
      card.appendChild(checksGrid);

      const actionsBar = document.createElement("div");
      actionsBar.className = "claim-card-actions";

      const verdictBar = document.createElement("div");
      verdictBar.className = "verdict-inline-bar";
      const verdictOptions = ["Fair", "Partly fair", "Not fair", "Unproven"];
      verdictOptions.forEach(function (optionLabel) {
        const vBtn = document.createElement("button");
        vBtn.type = "button";
        vBtn.className = claim.verdict === optionLabel ? "btn-secondary is-active" : "btn-secondary";
        vBtn.textContent = optionLabel;
        vBtn.addEventListener("click", function () {
          const currentState = loadState();
          const target = currentState.planB.claims.find(function (c) { return c.id === claim.id; });
          if (target) {
            target.verdict = optionLabel;
            if (optionLabel === "Fair") {
              target.responsibility = "Tenant pays";
              target.fairShare = typeof target.reviewerFairPrice === "number" ? target.reviewerFairPrice : target.claimedAmount;
            } else if (optionLabel === "Not fair") {
              target.responsibility = "Landlord bears";
              target.fairShare = 0;
            } else if (optionLabel === "Unproven") {
              target.responsibility = "Unproven";
              target.fairShare = 0;
            } else {
              target.responsibility = "Shared";
              target.fairShare = calculateFairShare(
                typeof target.reviewerFairPrice === "number" ? target.reviewerFairPrice : target.claimedAmount,
                target.assumedLifeMonths || 36,
                target.usedMonths || 12
              );
            }
            currentState.planB.activeClaimId = target.id;
            evaluateClaimEvidence(target);
            syncPlanBToSettlement(currentState);
            saveState(currentState);
            renderPlanB();
          }
        });
        verdictBar.appendChild(vBtn);
      });
      actionsBar.appendChild(verdictBar);

      const disputeBtn = document.createElement("button");
      disputeBtn.type = "button";
      disputeBtn.className = claim.priceDisputed ? "btn-secondary is-active" : "btn-secondary";
      disputeBtn.textContent = claim.priceDisputed ? "Price disputed (Price Check queued)" : "Dispute price";
      disputeBtn.addEventListener("click", function () {
        const currentState = loadState();
        const target = currentState.planB.claims.find(function (c) { return c.id === claim.id; });
        if (target) {
          target.priceDisputed = !target.priceDisputed;
          currentState.planB.activeClaimId = target.id;
          evaluateClaimEvidence(target);
          syncPlanBToSettlement(currentState);
          saveState(currentState);
          renderPlanB();
        }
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
      card.appendChild(actionsBar);
    }

    planBClaimsList.appendChild(card);
  });

  renderPriceCheck();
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
  if (disputed) {
    return disputed;
  }
  return claims[0];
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

  if (claim.verdict === "Unproven") {
    privateOffersBox.classList.remove("is-hidden");
    landlordOfferInput.value = typeof claim.landlordOffer === "number" ? String(claim.landlordOffer) : "";
    tenantOfferInput.value = typeof claim.tenantOffer === "number" ? String(claim.tenantOffer) : "";
    if (typeof claim.landlordOffer === "number" && typeof claim.tenantOffer === "number") {
      if (claim.tenantOffer >= claim.landlordOffer) {
        const midway = Math.round((claim.landlordOffer + claim.tenantOffer) / 2);
        privateOffersNote.textContent = "Offers crossed. Midway settlement is " + formatRupees(midway) + ".";
      } else {
        privateOffersNote.textContent = "Offers did not cross. A neutral reviewer picks the fairer offer.";
      }
    } else {
      privateOffersNote.textContent = "If offers cross, settlement uses the midway figure. Otherwise a neutral reviewer picks one.";
    }
  } else {
    privateOffersBox.classList.add("is-hidden");
  }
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

// Apply role filter clicks on Plan B
planBRoleAllBtn.addEventListener("click", function () {
  applyPlanBRoleFilter("all");
});

// Show only Landlord section on Plan B
planBRoleLandlordBtn.addEventListener("click", function () {
  applyPlanBRoleFilter("landlord");
});

// Show only Tenant section on Plan B
planBRoleTenantBtn.addEventListener("click", function () {
  applyPlanBRoleFilter("tenant");
});

// Scroll to Claim Cards list from Tenant section
jumpToClaimsBtn.addEventListener("click", function () {
  claimsListSection.scrollIntoView({ behavior: "smooth" });
});

// Scroll to Price Check from Tenant section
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

// Add a new Plan B claim card with blind evidence pending
addClaimForm.addEventListener("submit", function (event) {
  event.preventDefault();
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

// Save optional private final offers for Unproven items
savePrivateOffersBtn.addEventListener("click", function () {
  const state = loadState();
  const claim = getActivePriceCheckClaim(state);
  if (!claim) {
    return;
  }
  const landlordVal = Number(landlordOfferInput.value);
  const tenantVal = Number(tenantOfferInput.value);
  if (landlordOfferInput.value === "" || tenantOfferInput.value === "" || landlordVal < 0 || tenantVal < 0) {
    console.log("Enter valid non-negative offer amounts.");
    return;
  }
  claim.landlordOffer = landlordVal;
  claim.tenantOffer = tenantVal;
  if (tenantVal >= landlordVal) {
    claim.fairShare = Math.round((landlordVal + tenantVal) / 2);
  }
  syncPlanBToSettlement(state);
  saveState(state);
  renderPlanB();
});

// Render Plan B when page loads
renderPlanB();
