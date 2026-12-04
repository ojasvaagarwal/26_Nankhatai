// Select active session banner elements from the DOM
const activeSessionBanner = document.getElementById("activeSessionBanner");
const activeSessionBadge = document.getElementById("activeSessionBadge");
const activeSessionText = document.getElementById("activeSessionText");
const signOutBtn = document.getElementById("signOutBtn");

// Select Tenant and Landlord login forms when present on the active page
const tenantLoginForm = document.getElementById("tenantLoginForm");
const tenantFlatInput = document.getElementById("tenantFlatInput");
const tenantCodeInput = document.getElementById("tenantCodeInput");
const tenantLoginError = document.getElementById("tenantLoginError");

const landlordLoginForm = document.getElementById("landlordLoginForm");
const landlordFlatInput = document.getElementById("landlordFlatInput");
const landlordCodeInput = document.getElementById("landlordCodeInput");
const landlordLoginError = document.getElementById("landlordLoginError");

// Define non-personal demo access codes for each separate portal
const DEMO_TENANT_CODE = "TENANT-2026";
const DEMO_LANDLORD_CODE = "OWNER-2026";

// Redirect role query links on login/index.html to separate Tenant or Landlord pages
function redirectIfRoleQueryPresent() {
  if (tenantLoginForm || landlordLoginForm) {
    return;
  }
  const query = window.location.search;
  if (query.indexOf("role=tenant") !== -1) {
    window.location.href = "tenant.html";
  } else if (query.indexOf("role=landlord") !== -1) {
    window.location.href = "landlord.html";
  }
}

// Show or hide the active session banner at the top of the page
function renderActiveSessionBanner() {
  if (!activeSessionBanner) {
    return;
  }
  const session = getActiveSession();
  if (!session || !session.loggedIn) {
    activeSessionBanner.classList.add("is-hidden");
    return;
  }

  activeSessionBanner.classList.remove("is-hidden");
  activeSessionBadge.className = "role-badge " + (session.role === "tenant" ? "is-tenant" : "is-landlord");
  activeSessionBadge.textContent = session.role === "tenant" ? "TENANT ACTIVE" : "LANDLORD ACTIVE";
  activeSessionText.textContent = "Signed in to " + session.flatCode + " as " + session.role + ".";
}

// Validate non-personal flat ID and access code inputs
function validateLoginInputs(flatCode, accessCode, expectedCode) {
  if (!flatCode) {
    return "Enter a Flat ID such as FLAT-402.";
  }
  if (accessCode !== expectedCode) {
    return "Incorrect demo access code. Use " + expectedCode + ".";
  }
  return "";
}

// Handle Tenant or Landlord sign-in and redirect to their dedicated dashboard
function submitRoleLogin(role, flatInput, codeInput, expectedCode, errorElement) {
  const flatCode = flatInput.value.trim().toUpperCase();
  const accessCode = codeInput.value.trim().toUpperCase();
  const errorMessage = validateLoginInputs(flatCode, accessCode, expectedCode);

  if (errorMessage) {
    errorElement.textContent = errorMessage;
    errorElement.classList.remove("is-hidden");
    return;
  }

  errorElement.classList.add("is-hidden");
  signInAsRole(role, flatCode);
  window.location.href = "../dashboard/index.html";
}

// Attach Tenant login submit handler when on tenant.html
if (tenantLoginForm) {
  tenantLoginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    submitRoleLogin("tenant", tenantFlatInput, tenantCodeInput, DEMO_TENANT_CODE, tenantLoginError);
  });
}

// Attach Landlord login submit handler when on landlord.html
if (landlordLoginForm) {
  landlordLoginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    submitRoleLogin("landlord", landlordFlatInput, landlordCodeInput, DEMO_LANDLORD_CODE, landlordLoginError);
  });
}

// Attach sign out handler when banner button is present
if (signOutBtn) {
  signOutBtn.addEventListener("click", function () {
    signOutSession();
    updateHeaderSessionUI();
    renderActiveSessionBanner();
  });
}

// Initialize separate login page behavior on load
redirectIfRoleQueryPresent();
renderActiveSessionBanner();
