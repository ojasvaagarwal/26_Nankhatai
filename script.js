// Storage key for persisting app state in localStorage
const STORAGE_KEY = "handshakeAppState";

// Select view containers from the DOM
const entryGateView = document.getElementById("entryGateView");
const planAView = document.getElementById("planAView");
const planBView = document.getElementById("planBView");
const settlementView = document.getElementById("settlementView");

// Select navigation buttons from the DOM
const brandHomeLink = document.getElementById("brandHomeLink");
const choosePlanABtn = document.getElementById("choosePlanABtn");
const choosePlanBBtn = document.getElementById("choosePlanBBtn");
const backFromPlanABtn = document.getElementById("backFromPlanABtn");
const backFromPlanBBtn = document.getElementById("backFromPlanBBtn");
const backFromSettlementBtn = document.getElementById("backFromSettlementBtn");

// Build default state object when no saved state exists
function createDefaultState() {
  return {
    currentView: "entry",
    planA: {
      rooms: []
    },
    planB: {
      claims: []
    },
    settlementItems: []
  };
}

// Read saved state from localStorage safely
function readSavedState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return createDefaultState();
  }
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object") {
    console.log("Invalid saved state format, resetting to default.");
    return createDefaultState();
  }
  return parsed;
}

// Write current state to localStorage
function writeSavedState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Show only the selected view container
function renderView(viewName) {
  entryGateView.classList.add("is-hidden");
  planAView.classList.add("is-hidden");
  planBView.classList.add("is-hidden");
  settlementView.classList.add("is-hidden");

  if (viewName === "planA") {
    planAView.classList.remove("is-hidden");
  } else if (viewName === "planB") {
    planBView.classList.remove("is-hidden");
  } else if (viewName === "settlement") {
    settlementView.classList.remove("is-hidden");
  } else {
    entryGateView.classList.remove("is-hidden");
  }
}

// Update active view and save to localStorage
function navigateTo(viewName) {
  const state = readSavedState();
  state.currentView = viewName;
  writeSavedState(state);
  renderView(viewName);
}

// Initialize app view on page load
function initApp() {
  const state = readSavedState();
  writeSavedState(state);
  renderView(state.currentView);
}

// Route to entry gate when brand logo is clicked
brandHomeLink.addEventListener("click", function (event) {
  event.preventDefault();
  navigateTo("entry");
});

// Route to Plan A when user has a signed move-in record
choosePlanABtn.addEventListener("click", function () {
  navigateTo("planA");
});

// Route to Plan B when user has no move-in record
choosePlanBBtn.addEventListener("click", function () {
  navigateTo("planB");
});

// Return to entry gate from Plan A placeholder
backFromPlanABtn.addEventListener("click", function () {
  navigateTo("entry");
});

// Return to entry gate from Plan B placeholder
backFromPlanBBtn.addEventListener("click", function () {
  navigateTo("entry");
});

// Return to entry gate from Settlement placeholder
backFromSettlementBtn.addEventListener("click", function () {
  navigateTo("entry");
});

// Start the app when the script loads
initApp();
