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

// Render the itemized Settlement Sheet ledger and refund summary
function renderSettlementSheet() {
  const state = loadState();
  const items = Array.isArray(state.settlementItems) ? state.settlementItems : [];
  const deposit = typeof state.depositTotal === "number" ? state.depositTotal : 100000;
  const isLocked = Boolean(state.settlementSignedByBoth);

  let totalClaimed = 0;
  let totalFairShare = 0;
  items.forEach(function (entry) {
    totalClaimed += typeof entry.claimedAmount === "number" ? entry.claimedAmount : 0;
    totalFairShare += typeof entry.fairShare === "number" ? entry.fairShare : 0;
  });

  let depositReturned = deposit - totalFairShare;
  if (depositReturned < 0) {
    depositReturned = 0;
  }

  settlementDepositInput.value = String(deposit);
  settlementDepositInput.disabled = isLocked;
  settlementClaimedTotal.textContent = formatRupees(totalClaimed);
  settlementFairTotal.textContent = formatRupees(totalFairShare);
  settlementRefundTotal.textContent = formatRupees(depositReturned);
  tenantRefundSummaryLine.textContent = "Tenant receives " + formatRupees(depositReturned) + " back from deposit.";
  landlordKeepSummaryLine.textContent = "Landlord retains " + formatRupees(totalFairShare) + " for fair repair share.";
  settlementItemCount.textContent = `${items.length} items`;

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
      const row = document.createElement("tr");

      const itemCell = document.createElement("td");
      itemCell.setAttribute("data-label", "Item");
      const sourceLabel = entry.source === "planA" ? "Plan A · " : "Plan B · ";
      itemCell.textContent = sourceLabel + entry.item;

      const proofCell = document.createElement("td");
      proofCell.setAttribute("data-label", "Proof");
      const proofSpan = document.createElement("span");
      proofSpan.className = "proof-tag";
      proofSpan.textContent = entry.proofGrade || "Claim only";
      proofCell.appendChild(proofSpan);

      const verdictCell = document.createElement("td");
      verdictCell.setAttribute("data-label", "Verdict");
      const verdictSpan = document.createElement("span");
      verdictSpan.className = "verdict-badge " + getVerdictBadgeClass(entry.verdict);
      verdictSpan.textContent = entry.verdict || "Unproven";
      verdictCell.appendChild(verdictSpan);

      const reasonCell = document.createElement("td");
      reasonCell.setAttribute("data-label", "Reason");
      reasonCell.textContent = entry.reason || "";

      const claimedCell = document.createElement("td");
      claimedCell.setAttribute("data-label", "Claimed ₹");
      claimedCell.className = "num-col amount-tabular";
      claimedCell.textContent = formatRupees(entry.claimedAmount);

      const fairCell = document.createElement("td");
      fairCell.setAttribute("data-label", "Fair share ₹");
      fairCell.className = "num-col amount-tabular";
      fairCell.textContent = formatRupees(entry.fairShare);

      const actionCell = document.createElement("td");
      actionCell.setAttribute("data-label", "Action");
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn-secondary btn-row-remove";
      removeBtn.textContent = "Remove";
      removeBtn.disabled = isLocked;
      removeBtn.addEventListener("click", function () {
        const currentState = loadState();
        currentState.settlementItems = currentState.settlementItems.filter(function (rowItem) {
          return rowItem.id !== entry.id;
        });
        saveState(currentState);
        renderSettlementSheet();
      });
      actionCell.appendChild(removeBtn);

      row.appendChild(itemCell);
      row.appendChild(proofCell);
      row.appendChild(verdictCell);
      row.appendChild(reasonCell);
      row.appendChild(claimedCell);
      row.appendChild(fairCell);
      row.appendChild(actionCell);
      settlementLedgerBody.appendChild(row);
    });
  }

  settlementTenantSignCheckbox.checked = isLocked || Boolean(state.settlementTenantSigned);
  settlementLandlordSignCheckbox.checked = isLocked || Boolean(state.settlementLandlordSigned);
  settlementTenantSignCheckbox.disabled = isLocked;
  settlementLandlordSignCheckbox.disabled = isLocked;

  if (isLocked) {
    settlementLockBadge.textContent = "Signed and settled";
    settlementLockBadge.classList.add("is-locked");
    settlementSignOffStatus.textContent = "Final settlement is signed by both parties and saved locally.";
    lockSettlementBtn.textContent = "Settlement locked";
    lockSettlementBtn.disabled = true;
  } else {
    settlementLockBadge.textContent = "Pending sign-off";
    settlementLockBadge.classList.remove("is-locked");
    settlementSignOffStatus.textContent = "Both tenant and landlord must confirm before locking the final settlement.";
    lockSettlementBtn.textContent = "Sign and lock settlement";
    const canSign = Boolean(state.settlementTenantSigned && state.settlementLandlordSigned);
    lockSettlementBtn.disabled = !canSign;
  }
}

// Update security deposit total and recalculate refund live
settlementDepositInput.addEventListener("input", function () {
  const newDeposit = Number(settlementDepositInput.value);
  if (isNaN(newDeposit) || newDeposit < 0) {
    return;
  }
  const state = loadState();
  state.depositTotal = newDeposit;
  saveState(state);

  const items = Array.isArray(state.settlementItems) ? state.settlementItems : [];
  let totalFairShare = 0;
  items.forEach(function (entry) {
    totalFairShare += typeof entry.fairShare === "number" ? entry.fairShare : 0;
  });
  let refund = newDeposit - totalFairShare;
  if (refund < 0) {
    refund = 0;
  }
  settlementRefundTotal.textContent = formatRupees(refund);
  tenantRefundSummaryLine.textContent = "Tenant receives " + formatRupees(refund) + " back from deposit.";
});

// Save tenant settlement sign-off checkbox state
settlementTenantSignCheckbox.addEventListener("change", function () {
  const state = loadState();
  state.settlementTenantSigned = settlementTenantSignCheckbox.checked;
  saveState(state);
  renderSettlementSheet();
});

// Save landlord settlement sign-off checkbox state
settlementLandlordSignCheckbox.addEventListener("change", function () {
  const state = loadState();
  state.settlementLandlordSigned = settlementLandlordSignCheckbox.checked;
  saveState(state);
  renderSettlementSheet();
});

// Lock the final settlement after dual sign-off
lockSettlementBtn.addEventListener("click", function () {
  const state = loadState();
  if (!state.settlementTenantSigned || !state.settlementLandlordSigned) {
    return;
  }
  state.settlementSignedByBoth = true;
  saveState(state);
  renderSettlementSheet();
});

// Seed a fresh Plan A move-in baseline from the settled move-out record
seedNextTenancyBtn.addEventListener("click", function () {
  const state = loadState();
  const items = Array.isArray(state.settlementItems) ? state.settlementItems : [];
  const seededFlaws = [];

  items.forEach(function (entry, index) {
    seededFlaws.push({
      id: `seed-flaw-${index + 1}`,
      title: entry.item,
      closeUp: "",
      wideShot: "",
      landlordDecision: "accept",
      note: `Prior settlement (${entry.verdict}): ${entry.reason}`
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

// Reset all localStorage demo data to default initial state
resetDemoBtn.addEventListener("click", function () {
  const freshState = getDemoCase();
  saveState(freshState);
  renderSettlementSheet();
});

// Render Settlement Sheet when page loads
renderSettlementSheet();
