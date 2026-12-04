// Hold uploaded move-out photo and count-down timer in memory
let uploadedClaimPhoto = "";
let priceTimerId = null;

// Switch between Step 1 (Claims) and Step 2 (Price Check)
function showPlanBStep(stepNum) {
  const step1Panel = document.getElementById("planBStep1Panel");
  const step2Panel = document.getElementById("planBStep2Panel");
  const tab1 = document.getElementById("planBStep1Tab");
  const tab2 = document.getElementById("planBStep2Tab");

  step1Panel.classList.toggle("is-hidden", stepNum !== 1);
  step2Panel.classList.toggle("is-hidden", stepNum !== 2);
  tab1.classList.toggle("is-active", stepNum === 1);
  tab2.classList.toggle("is-active", stepNum === 2);
}

// Show only the signed-in user's role controls
function applyPlanBRoleVisibility() {
  const role = getCurrentRole();
  const tenantBox = document.getElementById("tenantDefenseSection");
  const addBar = document.getElementById("landlordAddBar");
  const addSection = document.getElementById("landlordClaimSection");

  if (role === "tenant") {
    tenantBox.classList.remove("is-hidden");
    addBar.classList.add("is-hidden");
    addSection.classList.add("is-hidden");
  } else if (role === "landlord") {
    tenantBox.classList.add("is-hidden");
    addBar.classList.remove("is-hidden");
  }
}

// Find the active claim inside state.planB.claims
function getActiveClaim(state) {
  const claims = state.planB.claims;
  for (let i = 0; i < claims.length; i++) {
    if (claims[i].id === state.planB.activeClaimId) {
      return claims[i];
    }
  }
  return claims[0] || null;
}

// Grade blind evidence and refresh 4-check text
function gradeClaimEvidence(claim) {
  const hasLandlord = Boolean(claim.landlordEvidence && claim.landlordEvidence.trim());
  const hasTenant = Boolean(claim.tenantEvidence && claim.tenantEvidence.trim());

  if (hasLandlord && hasTenant) {
    claim.proofGrade = "Strong";
  } else if (hasLandlord || hasTenant || claim.photo) {
    claim.proofGrade = "Supporting";
  } else {
    claim.proofGrade = "Claim only";
    claim.verdict = "Unproven";
    claim.fairShare = 0;
  }

  claim.checks = {
    existence: hasLandlord || claim.photo ? "Move-out proof added." : "No move-out proof yet.",
    nature: hasTenant ? "Tenant context reviewed." : "Needs move-in context.",
    responsibility: claim.responsibility || "Shared",
    price: "Fair share " + formatRupees(claim.fairShare || 0)
  };
}

// Save blind evidence for only the signed-in role
function saveBlindNote(claimId, sideRole, noteText) {
  if (getCurrentRole() !== sideRole) {
    return;
  }
  const state = loadState();
  const claims = state.planB.claims;
  for (let i = 0; i < claims.length; i++) {
    if (claims[i].id === claimId) {
      if (sideRole === "landlord") {
        claims[i].landlordEvidence = noteText;
      } else {
        claims[i].tenantEvidence = noteText;
      }
    }
  }
  saveState(state);
  drawPlanB();
}

// Build one blind-evidence box (editable only by its owner role)
function buildBlindBox(claim, sideRole, titleText, savedValue) {
  const box = document.createElement("div");
  box.className = "blind-side-card";

  const heading = document.createElement("h4");
  heading.className = "sub-heading";
  heading.textContent = titleText;
  box.appendChild(heading);

  if (savedValue && savedValue.trim()) {
    const saved = document.createElement("p");
    saved.className = "caption-text";
    saved.textContent = "Saved blindly until reveal.";
    box.appendChild(saved);
    return box;
  }

  if (getCurrentRole() !== sideRole) {
    const locked = document.createElement("p");
    locked.className = "caption-text";
    locked.textContent = "Only the " + sideRole + " can submit this side.";
    box.appendChild(locked);
    return box;
  }

  const input = document.createElement("input");
  input.type = "text";
  input.className = "text-input";
  input.placeholder = "Add dated message or photo note";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-secondary";
  btn.textContent = "Save blindly";
  btn.addEventListener("click", function () {
    const text = input.value.trim();
    if (text) {
      saveBlindNote(claim.id, sideRole, text);
    }
  });

  box.appendChild(input);
  box.appendChild(btn);
  return box;
}

// Build the single focused claim card shown in Step 1
function buildActiveClaimCard(claim) {
  const card = document.createElement("article");
  card.className = "claim-card";
  const isLandlord = getCurrentRole() === "landlord";

  const title = document.createElement("h3");
  title.className = "claim-item-title";
  title.textContent = claim.item + " (" + (claim.verdict || "Unproven") + ")";
  card.appendChild(title);

  const amounts = document.createElement("p");
  amounts.className = "claim-amount-line";
  amounts.textContent = "Claimed: " + formatRupees(claim.claimedAmount) + " · Fair share: " + formatRupees(claim.fairShare || 0) + " · Proof: " + (claim.proofGrade || "Claim only");
  card.appendChild(amounts);

  if (claim.photo) {
    const img = document.createElement("img");
    img.className = "photo-img";
    img.src = claim.photo;
    img.alt = "Move-out photo";
    card.appendChild(img);
  }

  if (!claim.evidenceRevealed) {
    const blindGrid = document.createElement("div");
    blindGrid.className = "blind-evidence-grid";
    blindGrid.appendChild(buildBlindBox(claim, "landlord", "Landlord evidence", claim.landlordEvidence));
    blindGrid.appendChild(buildBlindBox(claim, "tenant", "Tenant evidence", claim.tenantEvidence));
    card.appendChild(blindGrid);

    const revealBtn = document.createElement("button");
    revealBtn.type = "button";
    revealBtn.className = "btn-secondary";
    revealBtn.textContent = "Reveal both & grade";
    revealBtn.addEventListener("click", function () {
      const state = loadState();
      const target = getActiveClaim(state);
      if (target) {
        target.evidenceRevealed = true;
        gradeClaimEvidence(target);
        syncPlanBToSettlement(state);
        saveState(state);
        drawPlanB();
      }
    });
    card.appendChild(revealBtn);
    return card;
  }

  // Show 4 simple check lines once revealed
  const checks = claim.checks || {};
  const checkSummary = document.createElement("div");
  checkSummary.className = "checks-grid";
  checkSummary.innerHTML =
    "<div class=\"check-item\"><p class=\"check-label\">1. Existence</p><p class=\"check-value\">" + (checks.existence || "-") + "</p></div>" +
    "<div class=\"check-item\"><p class=\"check-label\">2. Nature</p><p class=\"check-value\">" + (checks.nature || "-") + "</p></div>" +
    "<div class=\"check-item\"><p class=\"check-label\">3. Responsibility</p><p class=\"check-value\">" + (checks.responsibility || "-") + "</p></div>" +
    "<div class=\"check-item\"><p class=\"check-label\">4. Price</p><p class=\"check-value\">" + (checks.price || "-") + "</p></div>";
  card.appendChild(checkSummary);

  // Show action buttons (Landlord can set verdicts/remove; both can open Price Check)
  const actions = document.createElement("div");
  actions.className = "claim-card-actions";

  if (isLandlord) {
    const verdicts = ["Fair", "Partly fair", "Not fair", "Unproven"];
    for (let i = 0; i < verdicts.length; i++) {
      const label = verdicts[i];
      const vBtn = document.createElement("button");
      vBtn.type = "button";
      vBtn.className = claim.verdict === label ? "btn-secondary is-active" : "btn-secondary";
      vBtn.textContent = label;
      vBtn.addEventListener("click", function () {
        setClaimVerdict(claim.id, label);
      });
      actions.appendChild(vBtn);
    }

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-secondary";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", function () {
      removePlanBClaim(claim.id);
    });
    actions.appendChild(removeBtn);
  }

  const priceBtn = document.createElement("button");
  priceBtn.type = "button";
  priceBtn.className = "btn-secondary";
  priceBtn.textContent = "Check fair price →";
  priceBtn.addEventListener("click", function () {
    showPlanBStep(2);
  });
  actions.appendChild(priceBtn);

  card.appendChild(actions);
  return card;
}

// Set verdict and update fair share (Landlord only)
function setClaimVerdict(claimId, verdictLabel) {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  for (let i = 0; i < state.planB.claims.length; i++) {
    const c = state.planB.claims[i];
    if (c.id === claimId) {
      c.verdict = verdictLabel;
      const base = typeof c.reviewerFairPrice === "number" ? c.reviewerFairPrice : c.claimedAmount;
      if (verdictLabel === "Fair") {
        c.fairShare = base;
      } else if (verdictLabel === "Not fair" || verdictLabel === "Unproven") {
        c.fairShare = 0;
      } else {
        c.fairShare = calculateFairShare(base, c.assumedLifeMonths || 36, c.usedMonths || 12);
      }
      gradeClaimEvidence(c);
    }
  }
  syncPlanBToSettlement(state);
  saveState(state);
  drawPlanB();
}

// Delete a claim (Landlord only)
function removePlanBClaim(claimId) {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  const kept = [];
  for (let i = 0; i < state.planB.claims.length; i++) {
    if (state.planB.claims[i].id !== claimId) {
      kept.push(state.planB.claims[i]);
    }
  }
  state.planB.claims = kept;
  syncPlanBToSettlement(state);
  saveState(state);
  drawPlanB();
}

// Animate fair share count-down cleanly
function animateFairPrice(startVal, endVal) {
  if (priceTimerId !== null) {
    clearInterval(priceTimerId);
    priceTimerId = null;
  }
  const display = document.getElementById("priceFairShareDisplay");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || startVal === endVal) {
    display.textContent = formatRupees(endVal);
    return;
  }
  let step = 0;
  priceTimerId = setInterval(function () {
    step = step + 1;
    const val = Math.round(startVal + ((endVal - startVal) * step) / 30);
    display.textContent = formatRupees(val);
    if (step >= 30) {
      clearInterval(priceTimerId);
      priceTimerId = null;
      display.textContent = formatRupees(endVal);
    }
  }, 30);
}

// Draw Step 2 Independent Price Check panel
function drawPriceCheck(state) {
  const claim = getActiveClaim(state);
  const select = document.getElementById("priceCheckClaimSelect");
  select.innerHTML = "";

  for (let i = 0; i < state.planB.claims.length; i++) {
    const item = state.planB.claims[i];
    const opt = document.createElement("option");
    opt.value = item.id;
    opt.textContent = item.item + " (" + formatRupees(item.claimedAmount) + ")";
    if (claim && item.id === claim.id) {
      opt.selected = true;
    }
    select.appendChild(opt);
  }

  if (!claim) {
    return;
  }

  const fairPrice = typeof claim.reviewerFairPrice === "number" ? claim.reviewerFairPrice : claim.claimedAmount;
  const life = claim.assumedLifeMonths || 36;
  const used = typeof claim.usedMonths === "number" ? claim.usedMonths : 0;
  const remaining = Math.max(0, life - used);
  const share = calculateFairShare(fairPrice, life, used);

  document.getElementById("priceCheckClaimLabel").textContent = claim.item;
  document.getElementById("priceReviewerInput").value = String(fairPrice);
  document.getElementById("priceLifeInput").value = String(life);
  document.getElementById("priceUsedInput").value = String(used);
  document.getElementById("priceClaimedDisplay").textContent = formatRupees(claim.claimedAmount);
  document.getElementById("priceFairShareDisplay").textContent = formatRupees(share);
  document.getElementById("priceFormulaText").textContent = formatRupees(fairPrice) + " × " + remaining + " / " + life + " = " + formatRupees(share);

  // Private offer inputs locked per role for Unproven claims
  const offersBox = document.getElementById("privateOffersBox");
  if (claim.verdict !== "Unproven") {
    offersBox.classList.add("is-hidden");
    return;
  }
  offersBox.classList.remove("is-hidden");
  const role = getCurrentRole();
  const landlordInput = document.getElementById("landlordOfferInput");
  const tenantInput = document.getElementById("tenantOfferInput");
  landlordInput.disabled = role !== "landlord";
  tenantInput.disabled = role !== "tenant";
  landlordInput.value = role === "landlord" && typeof claim.landlordOffer === "number" ? String(claim.landlordOffer) : "";
  tenantInput.value = role === "tenant" && typeof claim.tenantOffer === "number" ? String(claim.tenantOffer) : "";
}

// Refresh all Plan B elements from localStorage
function drawPlanB() {
  const state = loadState();
  const claims = state.planB.claims;

  document.getElementById("claimsCountBadge").textContent = claims.length + " claims";

  let totalClaimed = 0;
  let totalFair = 0;
  let unrevealed = 0;
  for (let i = 0; i < claims.length; i++) {
    totalClaimed = totalClaimed + (claims[i].claimedAmount || 0);
    totalFair = totalFair + (claims[i].fairShare || 0);
    if (!claims[i].evidenceRevealed) {
      unrevealed = unrevealed + 1;
    }
  }
  document.getElementById("tenantTotalClaimedDisplay").textContent = formatRupees(totalClaimed);
  document.getElementById("tenantTotalFairDisplay").textContent = formatRupees(totalFair);
  document.getElementById("tenantUnrevealedBadge").textContent = unrevealed + " awaiting proof";

  // Populate focused single-claim dropdown
  const picker = document.getElementById("planBClaimPicker");
  const activeClaim = getActiveClaim(state);
  picker.innerHTML = "";
  for (let j = 0; j < claims.length; j++) {
    const opt = document.createElement("option");
    opt.value = claims[j].id;
    opt.textContent = claims[j].item + " — " + formatRupees(claims[j].claimedAmount);
    if (activeClaim && claims[j].id === activeClaim.id) {
      opt.selected = true;
    }
    picker.appendChild(opt);
  }

  const listBox = document.getElementById("planBClaimsList");
  listBox.innerHTML = "";
  if (activeClaim) {
    listBox.appendChild(buildActiveClaimCard(activeClaim));
  } else {
    listBox.innerHTML = "<p class=\"section-note\">No claims added yet.</p>";
  }

  drawPriceCheck(state);
}

// Wire step navigation tabs
document.getElementById("planBStep1Tab").addEventListener("click", function () { showPlanBStep(1); });
document.getElementById("planBStep2Tab").addEventListener("click", function () { showPlanBStep(2); });
document.getElementById("toPlanBStep2Btn").addEventListener("click", function () { showPlanBStep(2); });

// Toggle Landlord add-claim form cleanly
document.getElementById("toggleAddClaimBtn").addEventListener("click", function () {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  document.getElementById("landlordClaimSection").classList.toggle("is-hidden");
});

// Switch focused claim in Step 1 or Step 2
document.getElementById("planBClaimPicker").addEventListener("change", function () {
  const state = loadState();
  state.planB.activeClaimId = this.value;
  saveState(state);
  drawPlanB();
});

document.getElementById("priceCheckClaimSelect").addEventListener("change", function () {
  const state = loadState();
  state.planB.activeClaimId = this.value;
  saveState(state);
  drawPlanB();
});

// Read move-out photo with FileReader
document.getElementById("claimPhotoInput").addEventListener("change", function () {
  const file = this.files[0];
  if (!file) {
    uploadedClaimPhoto = "";
    return;
  }
  document.getElementById("claimPhotoPreview").textContent = "Selected: " + file.name;
  const reader = new FileReader();
  reader.onload = function (event) {
    uploadedClaimPhoto = event.target.result;
  };
  reader.readAsDataURL(file);
});

// Save a new Landlord deduction claim
document.getElementById("addClaimForm").addEventListener("submit", function (event) {
  event.preventDefault();
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const item = document.getElementById("claimItemInput").value.trim();
  const amount = Number(document.getElementById("claimAmountInput").value);
  const quote = document.getElementById("claimQuoteInput").value.trim();
  if (!item || amount <= 0 || !quote) {
    return;
  }

  const state = loadState();
  const newClaim = {
    id: "claim-" + Date.now(),
    item: item,
    claimedAmount: amount,
    reviewerFairPrice: amount,
    assumedLifeMonths: 36,
    usedMonths: 12,
    fairShare: 0,
    quote: quote,
    photo: uploadedClaimPhoto,
    proofGrade: "Claim only",
    verdict: "Unproven",
    responsibility: "Unproven",
    reason: quote,
    landlordEvidence: "",
    tenantEvidence: "",
    evidenceRevealed: false,
    checks: {}
  };
  state.planB.claims.unshift(newClaim);
  state.planB.activeClaimId = newClaim.id;
  syncPlanBToSettlement(state);
  saveState(state);

  this.reset();
  uploadedClaimPhoto = "";
  document.getElementById("claimPhotoPreview").textContent = "";
  document.getElementById("landlordClaimSection").classList.add("is-hidden");
  drawPlanB();
});

// Run Price Check depreciation calculation and animate count-down
document.getElementById("runPriceCheckBtn").addEventListener("click", function () {
  const state = loadState();
  const claim = getActiveClaim(state);
  if (!claim) {
    return;
  }
  const fairPrice = Number(document.getElementById("priceReviewerInput").value);
  const life = Number(document.getElementById("priceLifeInput").value);
  const used = Number(document.getElementById("priceUsedInput").value);
  const share = calculateFairShare(fairPrice, life, used);

  claim.reviewerFairPrice = fairPrice;
  claim.assumedLifeMonths = life;
  claim.usedMonths = used;
  claim.fairShare = share;
  gradeClaimEvidence(claim);
  syncPlanBToSettlement(state);
  saveState(state);
  drawPlanB();
  animateFairPrice(claim.claimedAmount, share);
});

// Save private final offer for only the logged-in role
document.getElementById("savePrivateOffersBtn").addEventListener("click", function () {
  const role = getCurrentRole();
  const state = loadState();
  const claim = getActiveClaim(state);
  if (!claim || !role) {
    return;
  }
  if (role === "landlord") {
    claim.landlordOffer = Number(document.getElementById("landlordOfferInput").value);
  } else {
    claim.tenantOffer = Number(document.getElementById("tenantOfferInput").value);
  }
  if (typeof claim.landlordOffer === "number" && typeof claim.tenantOffer === "number" && claim.tenantOffer >= claim.landlordOffer) {
    claim.fairShare = Math.round((claim.landlordOffer + claim.tenantOffer) / 2);
  }
  syncPlanBToSettlement(state);
  saveState(state);
  drawPlanB();
});

// Start Plan B when signed in
if (getCurrentRole() !== "") {
  applyPlanBRoleVisibility();
  drawPlanB();
  showPlanBStep(window.location.hash === "#priceCheckSection" ? 2 : 1);
}
