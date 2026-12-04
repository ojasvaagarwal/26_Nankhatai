// Select Settlement Sheet elements from the DOM
const settlementLockBadge = document.getElementById("settlementLockBadge");
const settlementDepositInput = document.getElementById("settlementDepositInput");
const settlementClaimedTotal = document.getElementById("settlementClaimedTotal");
const settlementFairTotal = document.getElementById("settlementFairTotal");
const settlementRefundTotal = document.getElementById("settlementRefundTotal");
const settlementItemCount = document.getElementById("settlementItemCount");
const settlementLedgerBody = document.getElementById("settlementLedgerBody");
const settlementSignOffStatus = document.getElementById("settlementSignOffStatus");
const tenantRefundSummaryLine = document.getElementById("tenantRefundSummaryLine");
const landlordKeepSummaryLine = document.getElementById("landlordKeepSummaryLine");
const settlementTenantSignCheckbox = document.getElementById("settlementTenantSignCheckbox");
const settlementLandlordSignCheckbox = document.getElementById("settlementLandlordSignCheckbox");
const lockSettlementBtn = document.getElementById("lockSettlementBtn");
const seedNextTenancyBtn = document.getElementById("seedNextTenancyBtn");
const resetDemoBtn = document.getElementById("resetDemoBtn");

// Calculate claimed total, fair share total, and deposit returned
function computeSettlementTotals(items, depositAmount) {
  let totalClaimed = 0;
  let totalFairShare = 0;

  items.forEach(function (entry) {
    totalClaimed += typeof entry.claimedAmount === "number" ? entry.claimedAmount : 0;
    totalFairShare += typeof entry.fairShare === "number" ? entry.fairShare : 0;
  });

  let depositReturned = depositAmount - totalFairShare;
  if (depositReturned < 0) {
    depositReturned = 0;
  }

  return {
    totalClaimed: totalClaimed,
    totalFairShare: totalFairShare,
    depositReturned: depositReturned
  };
}

// Create one table cell with mobile data-label support
function createLedgerCell(labelText, content, extraClass) {
  const cell = document.createElement("td");
  cell.setAttribute("data-label", labelText);
  if (extraClass) {
    cell.className = extraClass;
  }
  if (typeof content === "string") {
    cell.textContent = content;
  } else {
    cell.appendChild(content);
  }
  return cell;
}

// Remove one item from the settlement ledger and refresh the view (Landlord only)
function removeSettlementItem(itemId) {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  state.settlementItems = state.settlementItems.filter(function (rowItem) {
    return rowItem.id !== itemId;
  });
  saveState(state);
  renderSettlementSheet();
}

// Build one itemized ledger table row with verdict and remove action
function createSettlementRow(entry, isLocked) {
  const row = document.createElement("tr");
  const sourceLabel = entry.source === "planA" ? "Plan A · " : "Plan B · ";

  const proofBadge = document.createElement("span");
  proofBadge.className = "proof-tag";
  proofBadge.textContent = entry.proofGrade || "Claim only";

  const verdictBadge = document.createElement("span");
  verdictBadge.className = "verdict-badge " + getVerdictBadgeClass(entry.verdict);
  verdictBadge.textContent = entry.verdict || "Unproven";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn-secondary btn-row-remove";
  removeBtn.textContent = "Remove";
  removeBtn.disabled = isLocked || getCurrentRole() !== "landlord";
  removeBtn.addEventListener("click", function () {
    removeSettlementItem(entry.id);
  });

  row.appendChild(createLedgerCell("Item", sourceLabel + entry.item, ""));
  row.appendChild(createLedgerCell("Proof", proofBadge, ""));
  row.appendChild(createLedgerCell("Verdict", verdictBadge, ""));
  row.appendChild(createLedgerCell("Reason", entry.reason || "", ""));
  row.appendChild(createLedgerCell("Claimed ₹", formatRupees(entry.claimedAmount), "num-col amount-tabular"));
  row.appendChild(createLedgerCell("Fair share ₹", formatRupees(entry.fairShare), "num-col amount-tabular"));
  row.appendChild(createLedgerCell("Action", removeBtn, ""));
  return row;
}

// Render the top summary cards and role-specific refund lines
function renderSettlementSummary(items, deposit, isLocked) {
  const totals = computeSettlementTotals(items, deposit);

  settlementDepositInput.value = String(deposit);
  settlementDepositInput.disabled = isLocked || getCurrentRole() !== "landlord";
  settlementClaimedTotal.textContent = formatRupees(totals.totalClaimed);
  settlementFairTotal.textContent = formatRupees(totals.totalFairShare);
  settlementRefundTotal.textContent = formatRupees(totals.depositReturned);
  tenantRefundSummaryLine.textContent = "Tenant receives " + formatRupees(totals.depositReturned) + " back from deposit.";
  landlordKeepSummaryLine.textContent = "Landlord retains " + formatRupees(totals.totalFairShare) + " for fair repair share.";
  settlementItemCount.textContent = items.length + " items";
}

// Render dual sign-off checkboxes and role-locked action controls
function renderSettlementLockControls(state, isLocked) {
  const activeRole = getCurrentRole();
  const isTenant = activeRole === "tenant";
  const isLandlord = activeRole === "landlord";

  settlementTenantSignCheckbox.checked = isLocked || Boolean(state.settlementTenantSigned);
  settlementLandlordSignCheckbox.checked = isLocked || Boolean(state.settlementLandlordSigned);
  settlementTenantSignCheckbox.disabled = isLocked || !isTenant;
  settlementLandlordSignCheckbox.disabled = isLocked || !isLandlord;
  seedNextTenancyBtn.classList.toggle("is-hidden", !isLandlord);

  if (isLocked) {
    settlementLockBadge.textContent = "Signed and settled";
    settlementLockBadge.classList.add("is-locked");
    settlementSignOffStatus.textContent = "Final settlement is signed by both parties and saved locally.";
    lockSettlementBtn.textContent = "Settlement locked";
    lockSettlementBtn.disabled = true;
    return;
  }

  settlementLockBadge.textContent = "Pending sign-off";
  settlementLockBadge.classList.remove("is-locked");
  settlementSignOffStatus.textContent = "Both tenant and landlord must confirm on their own login before locking.";
  lockSettlementBtn.textContent = "Sign and lock settlement";
  lockSettlementBtn.disabled = !(state.settlementTenantSigned && state.settlementLandlordSigned);
}

// Render the complete Settlement Sheet page from saved state
function renderSettlementSheet() {
  const state = loadState();
  const items = Array.isArray(state.settlementItems) ? state.settlementItems : [];
  const deposit = typeof state.depositTotal === "number" ? state.depositTotal : 100000;
  const isLocked = Boolean(state.settlementSignedByBoth);

  renderSettlementSummary(items, deposit, isLocked);
  settlementLedgerBody.innerHTML = "";

  if (items.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 7;
    emptyCell.textContent = "No settlement items recorded yet.";
    emptyRow.appendChild(emptyCell);
    settlementLedgerBody.appendChild(emptyRow);
  } else {
    items.forEach(function (entry) {
      settlementLedgerBody.appendChild(createSettlementRow(entry, isLocked));
    });
  }

  renderSettlementLockControls(state, isLocked);
}

// Recalculate deposit refund live when deposit amount changes (Landlord only)
settlementDepositInput.addEventListener("input", function () {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const newDeposit = Number(settlementDepositInput.value);
  if (isNaN(newDeposit) || newDeposit < 0) {
    return;
  }
  const state = loadState();
  state.depositTotal = newDeposit;
  saveState(state);

  const items = Array.isArray(state.settlementItems) ? state.settlementItems : [];
  const totals = computeSettlementTotals(items, newDeposit);
  settlementRefundTotal.textContent = formatRupees(totals.depositReturned);
  tenantRefundSummaryLine.textContent = "Tenant receives " + formatRupees(totals.depositReturned) + " back from deposit.";
});

// Save tenant sign-off confirmation (Tenant login only)
settlementTenantSignCheckbox.addEventListener("change", function () {
  if (getCurrentRole() !== "tenant") {
    return;
  }
  const state = loadState();
  state.settlementTenantSigned = settlementTenantSignCheckbox.checked;
  saveState(state);
  renderSettlementSheet();
});

// Save landlord sign-off confirmation (Landlord login only)
settlementLandlordSignCheckbox.addEventListener("change", function () {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  state.settlementLandlordSigned = settlementLandlordSignCheckbox.checked;
  saveState(state);
  renderSettlementSheet();
});

// Lock the final settlement once both sides confirm
lockSettlementBtn.addEventListener("click", function () {
  const state = loadState();
  if (!state.settlementTenantSigned || !state.settlementLandlordSigned) {
    return;
  }
  state.settlementSignedByBoth = true;
  saveState(state);
  renderSettlementSheet();
});

// Seed a new Plan A move-in baseline from settled items (Landlord only)
seedNextTenancyBtn.addEventListener("click", function () {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  const items = Array.isArray(state.settlementItems) ? state.settlementItems : [];
  const seededFlaws = [];

  items.forEach(function (entry, index) {
    seededFlaws.push({
      id: "seed-flaw-" + (index + 1),
      title: entry.item,
      closeUp: "",
      wideShot: "",
      landlordDecision: "accept",
      note: "Prior settlement (" + entry.verdict + "): " + entry.reason
    });
  });

  state.planA.rulesAccepted = false;
  state.planA.signedByBoth = false;
  state.planA.tenantSigned = false;
  state.planA.landlordSigned = false;
  state.planA.selectedRoomId = "room-living";
  state.planA.rooms = [
    {
      id: "room-living",
      name: "Prior Tenancy Baseline",
      flaws: seededFlaws
    }
  ];
  state.settlementItems = [];
  state.settlementSignedByBoth = false;
  state.settlementTenantSigned = false;
  state.settlementLandlordSigned = false;
  saveState(state);
  window.location.href = "../plan-a/index.html";
});

// Reset demo state to default sample case
resetDemoBtn.addEventListener("click", function () {
  saveState(getDemoCase());
  renderSettlementSheet();
});

// Initialize Settlement Sheet when signed in
if (getCurrentRole() !== "") {
  renderSettlementSheet();
}
