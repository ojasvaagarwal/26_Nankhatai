// Draw all totals, itemized rows, and role sign-off locks
function drawSettlementSheet() {
  const state = loadState();
  const items = state.settlementItems || [];
  const deposit = typeof state.depositTotal === "number" ? state.depositTotal : 100000;
  const isLocked = Boolean(state.settlementSignedByBoth);
  const role = getCurrentRole();

  // Add up claimed and fair share totals
  let totalClaimed = 0;
  let totalFair = 0;
  for (let i = 0; i < items.length; i++) {
    totalClaimed = totalClaimed + (items[i].claimedAmount || 0);
    totalFair = totalFair + (items[i].fairShare || 0);
  }
  let refund = deposit - totalFair;
  if (refund < 0) {
    refund = 0;
  }

  const depositInput = document.getElementById("settlementDepositInput");
  depositInput.value = String(deposit);
  depositInput.disabled = isLocked || role !== "landlord";

  document.getElementById("settlementClaimedTotal").textContent = formatRupees(totalClaimed);
  document.getElementById("settlementFairTotal").textContent = formatRupees(totalFair);
  document.getElementById("settlementRefundTotal").textContent = formatRupees(refund);
  document.getElementById("tenantRefundSummaryLine").textContent = "Tenant receives " + formatRupees(refund) + " back.";
  document.getElementById("landlordKeepSummaryLine").textContent = "Landlord keeps " + formatRupees(totalFair) + " for repairs.";
  document.getElementById("settlementItemCount").textContent = items.length + " items";

  // Build ledger table rows
  const tbody = document.getElementById("settlementLedgerBody");
  tbody.innerHTML = "";
  if (items.length === 0) {
    tbody.innerHTML = "<tr><td colspan=\"7\">No settlement items recorded yet.</td></tr>";
  } else {
    for (let j = 0; j < items.length; j++) {
      const entry = items[j];
      const row = document.createElement("tr");
      const badgeClass = getVerdictBadgeClass(entry.verdict);

      row.innerHTML =
        "<td data-label=\"Item\">" + entry.item + "</td>" +
        "<td data-label=\"Proof\"><span class=\"proof-tag\">" + (entry.proofGrade || "Claim only") + "</span></td>" +
        "<td data-label=\"Verdict\"><span class=\"verdict-badge " + badgeClass + "\">" + (entry.verdict || "Unproven") + "</span></td>" +
        "<td data-label=\"Reason\">" + (entry.reason || "") + "</td>" +
        "<td data-label=\"Claimed ₹\" class=\"num-col amount-tabular\">" + formatRupees(entry.claimedAmount) + "</td>" +
        "<td data-label=\"Fair share ₹\" class=\"num-col amount-tabular\">" + formatRupees(entry.fairShare) + "</td>";

      const actionCell = document.createElement("td");
      actionCell.setAttribute("data-label", "Action");
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn-secondary btn-row-remove";
      removeBtn.textContent = "Remove";
      removeBtn.disabled = isLocked || role !== "landlord";
      removeBtn.addEventListener("click", function () {
        removeLedgerItem(entry.id);
      });
      actionCell.appendChild(removeBtn);
      row.appendChild(actionCell);
      tbody.appendChild(row);
    }
  }

  // Update role-locked sign-off boxes
  const tenantCheck = document.getElementById("settlementTenantSignCheckbox");
  const landlordCheck = document.getElementById("settlementLandlordSignCheckbox");
  const lockBadge = document.getElementById("settlementLockBadge");
  const lockBtn = document.getElementById("lockSettlementBtn");
  const seedBtn = document.getElementById("seedNextTenancyBtn");

  tenantCheck.checked = isLocked || Boolean(state.settlementTenantSigned);
  landlordCheck.checked = isLocked || Boolean(state.settlementLandlordSigned);
  tenantCheck.disabled = isLocked || role !== "tenant";
  landlordCheck.disabled = isLocked || role !== "landlord";
  seedBtn.classList.toggle("is-hidden", role !== "landlord");

  if (isLocked) {
    lockBadge.textContent = "Signed and settled";
    lockBadge.classList.add("is-locked");
    lockBtn.textContent = "Settlement locked";
    lockBtn.disabled = true;
    return;
  }

  lockBadge.textContent = "Pending sign-off";
  lockBadge.classList.remove("is-locked");
  lockBtn.textContent = "Sign and lock settlement";
  lockBtn.disabled = !(state.settlementTenantSigned && state.settlementLandlordSigned);
}

// Remove one row from the ledger (Landlord only)
function removeLedgerItem(itemId) {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  const kept = [];
  for (let i = 0; i < state.settlementItems.length; i++) {
    if (state.settlementItems[i].id !== itemId) {
      kept.push(state.settlementItems[i]);
    }
  }
  state.settlementItems = kept;
  saveState(state);
  drawSettlementSheet();
}

// Update deposit total live (Landlord only)
document.getElementById("settlementDepositInput").addEventListener("input", function () {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const val = Number(this.value);
  if (isNaN(val) || val < 0) {
    return;
  }
  const state = loadState();
  state.depositTotal = val;
  saveState(state);
  drawSettlementSheet();
});

// Save Tenant sign-off checkbox
document.getElementById("settlementTenantSignCheckbox").addEventListener("change", function () {
  if (getCurrentRole() !== "tenant") {
    return;
  }
  const state = loadState();
  state.settlementTenantSigned = this.checked;
  saveState(state);
  drawSettlementSheet();
});

// Save Landlord sign-off checkbox
document.getElementById("settlementLandlordSignCheckbox").addEventListener("change", function () {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  state.settlementLandlordSigned = this.checked;
  saveState(state);
  drawSettlementSheet();
});

// Lock settlement when both sides confirm
document.getElementById("lockSettlementBtn").addEventListener("click", function () {
  const state = loadState();
  if (!state.settlementTenantSigned || !state.settlementLandlordSigned) {
    return;
  }
  state.settlementSignedByBoth = true;
  saveState(state);
  drawSettlementSheet();
});

// Create next tenant's move-in baseline (Landlord only)
document.getElementById("seedNextTenancyBtn").addEventListener("click", function () {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  const seededFlaws = [];
  for (let i = 0; i < state.settlementItems.length; i++) {
    const item = state.settlementItems[i];
    seededFlaws.push({
      id: "seed-flaw-" + (i + 1),
      title: item.item,
      closeUp: "",
      wideShot: "",
      landlordDecision: "accept",
      note: "Prior settlement: " + item.reason,
      landlordNote: ""
    });
  }
  state.planA.rulesAccepted = false;
  state.planA.signedByBoth = false;
  state.planA.tenantSigned = false;
  state.planA.landlordSigned = false;
  state.planA.rooms = [{ id: "room-living", name: "Prior Tenancy Baseline", flaws: seededFlaws }];
  state.planA.selectedRoomId = "room-living";
  state.settlementItems = [];
  state.settlementSignedByBoth = false;
  state.settlementTenantSigned = false;
  state.settlementLandlordSigned = false;
  saveState(state);
  window.location.href = "../plan-a/index.html";
});

// Reset demo data cleanly while keeping current login session
document.getElementById("resetDemoBtn").addEventListener("click", function () {
  const current = loadState();
  const fresh = getDemoCase();
  fresh.session = current.session;
  saveState(fresh);
  drawSettlementSheet();
});

// Load Settlement Sheet when signed in
if (getCurrentRole() !== "") {
  drawSettlementSheet();
}
