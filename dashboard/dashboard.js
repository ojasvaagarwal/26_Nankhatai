// Show the correct dashboard when the page opens
function showDashboard() {
  const state = loadState();
  const loginCard = document.getElementById("loginRequiredCard");
  const tenantBox = document.getElementById("tenantDashboardView");
  const landlordBox = document.getElementById("landlordDashboardView");

  loginCard.classList.add("is-hidden");
  tenantBox.classList.add("is-hidden");
  landlordBox.classList.add("is-hidden");

  if (!state.session || !state.session.loggedIn) {
    loginCard.classList.remove("is-hidden");
    return;
  }

  // Add up fair shares across all settlement items
  let totalFair = 0;
  for (let i = 0; i < state.settlementItems.length; i++) {
    totalFair = totalFair + (state.settlementItems[i].fairShare || 0);
  }

  if (state.session.role === "landlord") {
    landlordBox.classList.remove("is-hidden");
    document.getElementById("landlordFlatBadge").textContent = state.session.flatCode || "FLAT-402";
    document.getElementById("landlordFairShareTotal").textContent = formatRupees(totalFair);

    // Count move-in flaws waiting for landlord review
    let pendingCount = 0;
    for (let r = 0; r < state.planA.rooms.length; r++) {
      const flaws = state.planA.rooms[r].flaws;
      for (let f = 0; f < flaws.length; f++) {
        if (flaws[f].landlordDecision !== "accept" && flaws[f].landlordDecision !== "dispute") {
          pendingCount = pendingCount + 1;
        }
      }
    }
    document.getElementById("landlordPendingFlaws").textContent = String(pendingCount);
    return;
  }

  // Otherwise show the Tenant dashboard
  tenantBox.classList.remove("is-hidden");
  document.getElementById("tenantFlatBadge").textContent = state.session.flatCode || "FLAT-402";

  let refund = state.depositTotal - totalFair;
  if (refund < 0) {
    refund = 0;
  }
  document.getElementById("tenantExpectedRefund").textContent = formatRupees(refund);

  let flawCount = 0;
  for (let r = 0; r < state.planA.rooms.length; r++) {
    flawCount = flawCount + state.planA.rooms[r].flaws.length;
  }
  const totalActivity = flawCount + state.planB.claims.length;
  document.getElementById("tenantActivityCount").textContent = totalActivity + " items";
}

// Sign out and open that user's login page
function signOutUser() {
  const role = getCurrentRole();
  signOutSession();
  if (role === "landlord") {
    window.location.href = "../login/landlord.html";
    return;
  }
  window.location.href = "../login/tenant.html";
}

// Connect sign out buttons
document.getElementById("tenantSignOutBtn").addEventListener("click", signOutUser);
document.getElementById("landlordSignOutBtn").addEventListener("click", signOutUser);

// Load dashboard on startup
showDashboard();
