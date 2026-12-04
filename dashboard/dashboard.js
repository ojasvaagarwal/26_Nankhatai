// Select dashboard view containers and guard card from the DOM
const loginRequiredCard = document.getElementById("loginRequiredCard");
const tenantDashboardView = document.getElementById("tenantDashboardView");
const landlordDashboardView = document.getElementById("landlordDashboardView");

// Select Tenant dashboard elements from the DOM
const tenantFlatBadge = document.getElementById("tenantFlatBadge");
const tenantExpectedRefund = document.getElementById("tenantExpectedRefund");
const tenantDepositCaption = document.getElementById("tenantDepositCaption");
const tenantFlawsCount = document.getElementById("tenantFlawsCount");
const tenantGraceCaption = document.getElementById("tenantGraceCaption");
const tenantDefenseCount = document.getElementById("tenantDefenseCount");
const tenantClaimedCaption = document.getElementById("tenantClaimedCaption");
const tenantLockStatusBadge = document.getElementById("tenantLockStatusBadge");
const tenantClaimsSummaryList = document.getElementById("tenantClaimsSummaryList");
const tenantSignOutBtn = document.getElementById("tenantSignOutBtn");

// Select Landlord dashboard elements from the DOM
const landlordFlatBadge = document.getElementById("landlordFlatBadge");
const landlordFairShareTotal = document.getElementById("landlordFairShareTotal");
const landlordClaimedTotal = document.getElementById("landlordClaimedTotal");
const landlordPendingFlaws = document.getElementById("landlordPendingFlaws");
const landlordAcceptedCaption = document.getElementById("landlordAcceptedCaption");
const landlordClaimsCount = document.getElementById("landlordClaimsCount");
const landlordDisputedPricesCaption = document.getElementById("landlordDisputedPricesCaption");
const landlordSettlementBadge = document.getElementById("landlordSettlementBadge");
const landlordReviewList = document.getElementById("landlordReviewList");
const landlordSignOutBtn = document.getElementById("landlordSignOutBtn");

// Compute shared financial totals from settlement items
function computeDepositSummary(state) {
  const items = Array.isArray(state.settlementItems) ? state.settlementItems : [];
  const deposit = typeof state.depositTotal === "number" ? state.depositTotal : 100000;
  let totalClaimed = 0;
  let totalFairShare = 0;

  items.forEach(function (entry) {
    totalClaimed += typeof entry.claimedAmount === "number" ? entry.claimedAmount : 0;
    totalFairShare += typeof entry.fairShare === "number" ? entry.fairShare : 0;
  });

  let expectedRefund = deposit - totalFairShare;
  if (expectedRefund < 0) {
    expectedRefund = 0;
  }

  return {
    deposit: deposit,
    totalClaimed: totalClaimed,
    totalFairShare: totalFairShare,
    expectedRefund: expectedRefund
  };
}

// Count Plan A move-in flaws by landlord decision status
function countMoveInFlaws(rooms) {
  let total = 0;
  let pending = 0;
  let accepted = 0;
  let disputed = 0;

  rooms.forEach(function (room) {
    room.flaws.forEach(function (flaw) {
      total += 1;
      if (flaw.landlordDecision === "accept") {
        accepted += 1;
      } else if (flaw.landlordDecision === "dispute") {
        disputed += 1;
      } else {
        pending += 1;
      }
    });
  });

  return {
    total: total,
    pending: pending,
    accepted: accepted,
    disputed: disputed
  };
}

// Create one clean summary row element for dashboard lists
function createSummaryListRow(titleText, subtitleText, badgeText, badgeClass) {
  const li = document.createElement("li");
  li.className = "dash-summary-row";

  const info = document.createElement("div");
  info.className = "dash-summary-info";

  const title = document.createElement("strong");
  title.textContent = titleText;

  const sub = document.createElement("span");
  sub.className = "caption-text";
  sub.textContent = subtitleText;

  info.appendChild(title);
  info.appendChild(sub);

  const badge = document.createElement("span");
  badge.className = "verdict-badge " + badgeClass;
  badge.textContent = badgeText;

  li.appendChild(info);
  li.appendChild(badge);
  return li;
}

// Render Tenant dashboard metrics and deduction list
function renderTenantDashboard(state) {
  const money = computeDepositSummary(state);
  const flawCounts = countMoveInFlaws(state.planA.rooms);
  const claims = state.planB.claims;

  let unrevealedCount = 0;
  claims.forEach(function (claim) {
    if (!claim.evidenceRevealed) {
      unrevealedCount += 1;
    }
  });

  tenantFlatBadge.textContent = state.session.flatCode || "FLAT-402";
  tenantExpectedRefund.textContent = formatRupees(money.expectedRefund);
  tenantDepositCaption.textContent = "From " + formatRupees(money.deposit) + " security deposit";
  tenantFlawsCount.textContent = String(flawCounts.total);
  tenantGraceCaption.textContent = (state.planA.graceWindowDays || 7) + "-day grace window";
  tenantDefenseCount.textContent = String(unrevealedCount > 0 ? unrevealedCount : claims.length);
  tenantClaimedCaption.textContent = formatRupees(money.totalClaimed) + " total claimed";

  if (state.planA.signedByBoth) {
    tenantLockStatusBadge.textContent = "Move-in locked";
    tenantLockStatusBadge.classList.add("is-locked");
  } else {
    tenantLockStatusBadge.textContent = "In progress";
    tenantLockStatusBadge.classList.remove("is-locked");
  }

  tenantClaimsSummaryList.innerHTML = "";
  if (state.settlementItems.length === 0) {
    tenantClaimsSummaryList.appendChild(
      createSummaryListRow("No deductions logged", "Your full deposit is intact.", "Clear", "verdict-ok")
    );
    return;
  }

  state.settlementItems.forEach(function (entry) {
    const subtitle = "Claimed " + formatRupees(entry.claimedAmount) + " · Fair share " + formatRupees(entry.fairShare);
    const badgeClass = getVerdictBadgeClass(entry.verdict);
    tenantClaimsSummaryList.appendChild(
      createSummaryListRow(entry.item, subtitle, entry.verdict || "Unproven", badgeClass)
    );
  });
}

// Render Landlord dashboard metrics and review queue
function renderLandlordDashboard(state) {
  const money = computeDepositSummary(state);
  const flawCounts = countMoveInFlaws(state.planA.rooms);
  const claims = state.planB.claims;

  let disputedPrices = 0;
  claims.forEach(function (claim) {
    if (claim.priceDisputed) {
      disputedPrices += 1;
    }
  });

  landlordFlatBadge.textContent = state.session.flatCode || "FLAT-402";
  landlordFairShareTotal.textContent = formatRupees(money.totalFairShare);
  landlordClaimedTotal.textContent = "Out of " + formatRupees(money.totalClaimed) + " claimed";
  landlordPendingFlaws.textContent = String(flawCounts.pending);
  landlordAcceptedCaption.textContent = flawCounts.accepted + " accepted · " + flawCounts.disputed + " disputed";
  landlordClaimsCount.textContent = String(claims.length);
  landlordDisputedPricesCaption.textContent = disputedPrices + " price checks disputed";

  if (state.settlementSignedByBoth) {
    landlordSettlementBadge.textContent = "Signed";
    landlordSettlementBadge.classList.add("is-locked");
  } else {
    landlordSettlementBadge.textContent = "Pending sign-off";
    landlordSettlementBadge.classList.remove("is-locked");
  }

  landlordReviewList.innerHTML = "";
  state.planA.rooms.forEach(function (room) {
    room.flaws.forEach(function (flaw) {
      let badgeText = "Pending";
      let badgeClass = "verdict-warn";
      if (flaw.landlordDecision === "accept") {
        badgeText = "Accepted";
        badgeClass = "verdict-ok";
      } else if (flaw.landlordDecision === "dispute") {
        badgeText = "Disputed";
        badgeClass = "verdict-bad";
      }
      landlordReviewList.appendChild(
        createSummaryListRow(room.name + ": " + flaw.title, flaw.note || "No note added", badgeText, badgeClass)
      );
    });
  });

  claims.forEach(function (claim) {
    const subtitle = "Claimed " + formatRupees(claim.claimedAmount) + " · Fair " + formatRupees(claim.fairShare);
    landlordReviewList.appendChild(
      createSummaryListRow(claim.item, subtitle, claim.verdict || "Unproven", getVerdictBadgeClass(claim.verdict))
    );
  });
}

// Show only the dashboard matching the active signed-in role
function renderRoleDashboard() {
  const state = loadState();
  const session = state.session;

  loginRequiredCard.classList.add("is-hidden");
  tenantDashboardView.classList.add("is-hidden");
  landlordDashboardView.classList.add("is-hidden");

  if (!session || !session.loggedIn) {
    loginRequiredCard.classList.remove("is-hidden");
    return;
  }

  if (session.role === "landlord") {
    landlordDashboardView.classList.remove("is-hidden");
    renderLandlordDashboard(state);
    return;
  }

  tenantDashboardView.classList.remove("is-hidden");
  renderTenantDashboard(state);
}

// Sign out and return to that role's separate login page
function handleSignOutClick() {
  const previousRole = getCurrentRole();
  signOutSession();
  if (previousRole === "landlord") {
    window.location.href = "../login/landlord.html";
    return;
  }
  window.location.href = "../login/tenant.html";
}

// Attach sign out event listeners for both dashboards
tenantSignOutBtn.addEventListener("click", handleSignOutClick);
landlordSignOutBtn.addEventListener("click", handleSignOutClick);

// Render the appropriate dashboard on page load
renderRoleDashboard();
