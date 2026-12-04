// ============================================================================
// 1. DOM ELEMENTS
// ============================================================================

// Select Plan A role filter and header elements
const planALockBadge = document.getElementById("planALockBadge");
const roleFilterBar = document.querySelector(".role-filter-bar");
const planARoleGrid = document.getElementById("planARoleGrid");
const roleAllBtn = document.getElementById("roleAllBtn");
const roleTenantBtn = document.getElementById("roleTenantBtn");
const roleLandlordBtn = document.getElementById("roleLandlordBtn");
const tenantSection = document.getElementById("tenantSection");
const landlordSection = document.getElementById("landlordSection");
const tenantRoomLabel = document.getElementById("tenantRoomLabel");
const tenantLoggedFlawsList = document.getElementById("tenantLoggedFlawsList");
const addRoomBtn = document.getElementById("addRoomBtn");
const addFlawBtn = document.getElementById("addFlawBtn");
const graceWindowNotice = document.getElementById("graceWindowNotice");

// Select room list and flaw capture elements
const roomCountLabel = document.getElementById("roomCountLabel");
const roomList = document.getElementById("roomList");
const addRoomForm = document.getElementById("addRoomForm");
const newRoomInput = document.getElementById("newRoomInput");
const selectedRoomTitle = document.getElementById("selectedRoomTitle");
const selectedRoomSummary = document.getElementById("selectedRoomSummary");
const flawList = document.getElementById("flawList");
const addFlawForm = document.getElementById("addFlawForm");
const flawTitleInput = document.getElementById("flawTitleInput");
const flawCloseUpInput = document.getElementById("flawCloseUpInput");
const flawWideShotInput = document.getElementById("flawWideShotInput");
const flawCloseUpPreview = document.getElementById("flawCloseUpPreview");
const flawWideShotPreview = document.getElementById("flawWideShotPreview");
const flawNoteInput = document.getElementById("flawNoteInput");

// Select rules and dual sign-off elements
const rulesAcceptedCheckbox = document.getElementById("rulesAcceptedCheckbox");
const tenantSignCheckbox = document.getElementById("tenantSignCheckbox");
const landlordSignCheckbox = document.getElementById("landlordSignCheckbox");
const signOffStatusText = document.getElementById("signOffStatusText");
const lockMoveInBtn = document.getElementById("lockMoveInBtn");
const openMoveOutBtn = document.getElementById("openMoveOutBtn");

// Select Move-out comparison DOM elements
const moveOutSection = document.getElementById("moveOutSection");
const moveOutStatusBadge = document.getElementById("moveOutStatusBadge");
const moveOutItemSelect = document.getElementById("moveOutItemSelect");
const moveOutRetakeInput = document.getElementById("moveOutRetakeInput");
const compareStage = document.getElementById("compareStage");
const compareBeforeImg = document.getElementById("compareBeforeImg");
const compareAfterImg = document.getElementById("compareAfterImg");
const compareBeforeWrap = document.getElementById("compareBeforeWrap");
const compareDivider = document.getElementById("compareDivider");
const compareSliderInput = document.getElementById("compareSliderInput");
const compareSliderPercent = document.getElementById("compareSliderPercent");
const verdictTenantBtn = document.getElementById("verdictTenantBtn");
const verdictLandlordBtn = document.getElementById("verdictLandlordBtn");
const verdictSharedBtn = document.getElementById("verdictSharedBtn");
const moveOutOutcomesGrid = document.getElementById("moveOutOutcomesGrid");

// Track pending uploaded photos in memory
let pendingCloseUpData = "";
let pendingWideShotData = "";

// ============================================================================
// 2. LOOKUP & STATE HELPERS
// ============================================================================

// Switch visible Tenant and Landlord sections while enforcing strict role access
function applyRoleFilter(roleMode) {
  const activeRole = getCurrentRole();
  let effectiveMode = roleMode;

  if (activeRole === "tenant" || activeRole === "landlord") {
    effectiveMode = activeRole;
    if (roleFilterBar) {
      roleFilterBar.classList.add("is-hidden");
    }
  }

  roleAllBtn.classList.toggle("is-active", effectiveMode === "all");
  roleTenantBtn.classList.toggle("is-active", effectiveMode === "tenant");
  roleLandlordBtn.classList.toggle("is-active", effectiveMode === "landlord");

  planARoleGrid.classList.toggle("is-single", effectiveMode !== "all");
  tenantSection.classList.toggle("is-hidden", effectiveMode === "landlord");
  landlordSection.classList.toggle("is-hidden", effectiveMode === "tenant");
}

// Find a room object by ID inside Plan A state
function findRoomById(rooms, roomId) {
  return rooms.find(function (room) {
    return room.id === roomId;
  });
}

// Find the active move-out item by ID
function findMoveOutItem(items, itemId) {
  for (let i = 0; i < items.length; i++) {
    if (items[i].id === itemId) {
      return items[i];
    }
  }
  return items[0] || null;
}

// Compute a short status label for a room based on its flaws
function getRoomStatusLabel(room) {
  if (room.flaws.length === 0) {
    return "No flaws";
  }
  let disputedCount = 0;
  let pendingCount = 0;
  room.flaws.forEach(function (flaw) {
    if (flaw.landlordDecision === "dispute") {
      disputedCount += 1;
    } else if (flaw.landlordDecision !== "accept") {
      pendingCount += 1;
    }
  });
  if (disputedCount > 0) {
    return disputedCount + " disputed";
  }
  if (pendingCount > 0) {
    return pendingCount + " pending";
  }
  return "Accepted";
}

// Update a field on a flaw inside the currently selected room (Landlord-only review fields)
function updateSelectedRoomFlaw(flawId, fieldName, value, shouldRender) {
  if (getCurrentRole() === "tenant") {
    return;
  }
  const state = loadState();
  const targetRoom = findRoomById(state.planA.rooms, state.planA.selectedRoomId);
  if (!targetRoom) {
    return;
  }
  const targetFlaw = targetRoom.flaws.find(function (item) {
    return item.id === flawId;
  });
  if (!targetFlaw) {
    return;
  }
  targetFlaw[fieldName] = value;
  saveState(state);
  if (shouldRender) {
    renderPlanA();
  }
}

// Add or open a move-in flaw inside the Move-out comparison slider
function sendFlawToMoveOut(flaw, roomName) {
  const state = loadState();
  const moveOutId = "mo-" + flaw.id;
  let existing = state.planA.moveOutItems.find(function (item) {
    return item.id === moveOutId;
  });

  if (!existing) {
    existing = {
      id: moveOutId,
      roomName: roomName,
      item: flaw.title,
      outcome: "shared",
      claimedAmount: 2000,
      fairShare: 1000,
      reason: flaw.note || "Added from move-in record for move-out check.",
      beforePhoto: flaw.closeUp || flaw.wideShot || getAssetPath("move-in-sample.svg"),
      afterPhoto: getAssetPath("move-out-sample.svg")
    };
    state.planA.moveOutItems.push(existing);
  }

  state.planA.selectedMoveOutId = existing.id;
  syncPlanAToSettlement(state);
  saveState(state);
  renderMoveOutComparison(state);
  moveOutSection.scrollIntoView({ behavior: "smooth" });
}

// ============================================================================
// 3. UI BUILDERS & RENDERERS
// ============================================================================

// Create a photo frame element for close-up or wide-shot preview
function createPhotoFrame(imageData, emptyLabel) {
  const frame = document.createElement("div");
  frame.className = "photo-frame";

  if (imageData) {
    const img = document.createElement("img");
    img.className = "photo-img";
    img.src = imageData;
    img.alt = emptyLabel;
    frame.appendChild(img);
    return frame;
  }

  const empty = document.createElement("span");
  empty.className = "photo-empty";
  empty.textContent = emptyLabel;
  frame.appendChild(empty);
  return frame;
}

// Build the status badge for a flaw's landlord decision
function createDecisionTag(decision) {
  const tag = document.createElement("span");
  tag.className = "decision-tag";
  if (decision === "accept") {
    tag.classList.add("is-accept");
    tag.textContent = "Accepted";
  } else if (decision === "dispute") {
    tag.classList.add("is-dispute");
    tag.textContent = "Disputed";
  } else {
    tag.textContent = "Pending review";
  }
  return tag;
}

// Build an Accept or Dispute button for a flaw card
function createDecisionButton(label, decisionValue, flaw, isLocked) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-secondary";
  btn.textContent = label;
  btn.disabled = isLocked;
  if (flaw.landlordDecision === decisionValue) {
    btn.classList.add("is-active");
  }
  btn.addEventListener("click", function () {
    updateSelectedRoomFlaw(flaw.id, "landlordDecision", decisionValue, true);
  });
  return btn;
}

// Build one complete flaw review card for the Landlord panel (Tenant fields stay read-only)
function createFlawCard(flaw, activeRoomName, isLocked) {
  const isLandlord = getCurrentRole() === "landlord";
  const card = document.createElement("article");
  card.className = "flaw-card";

  const head = document.createElement("div");
  head.className = "flaw-card-head";

  const title = document.createElement("h3");
  title.className = "flaw-title";
  title.textContent = flaw.title;

  head.appendChild(title);
  head.appendChild(createDecisionTag(flaw.landlordDecision));
  card.appendChild(head);

  const photos = document.createElement("div");
  photos.className = "flaw-photo-pair";
  photos.appendChild(createPhotoFrame(flaw.closeUp, "No close-up photo"));
  photos.appendChild(createPhotoFrame(flaw.wideShot, "No wide-shot photo"));
  card.appendChild(photos);

  const tenantNoteLine = document.createElement("p");
  tenantNoteLine.className = "caption-text";
  tenantNoteLine.textContent = "Tenant note: " + (flaw.note || "No note added.");
  card.appendChild(tenantNoteLine);

  const actions = document.createElement("div");
  actions.className = "flaw-actions";
  actions.appendChild(createDecisionButton("Accept", "accept", flaw, isLocked || !isLandlord));
  actions.appendChild(createDecisionButton("Dispute", "dispute", flaw, isLocked || !isLandlord));

  const compareFlawBtn = document.createElement("button");
  compareFlawBtn.type = "button";
  compareFlawBtn.className = "btn-secondary";
  compareFlawBtn.textContent = "Compare in Move-out";
  compareFlawBtn.disabled = !isLandlord;
  compareFlawBtn.addEventListener("click", function () {
    sendFlawToMoveOut(flaw, activeRoomName);
  });
  actions.appendChild(compareFlawBtn);
  card.appendChild(actions);

  const noteGroup = document.createElement("div");
  noteGroup.className = "field-group";

  const noteLabel = document.createElement("label");
  noteLabel.className = "field-label";
  noteLabel.textContent = "Landlord review note";
  const noteInputId = "note-" + flaw.id;
  noteLabel.setAttribute("for", noteInputId);

  const noteInput = document.createElement("input");
  noteInput.type = "text";
  noteInput.id = noteInputId;
  noteInput.className = "text-input";
  noteInput.value = flaw.landlordNote || "";
  noteInput.placeholder = "Add landlord review note";
  noteInput.disabled = isLocked || !isLandlord;
  noteInput.addEventListener("change", function () {
    updateSelectedRoomFlaw(flaw.id, "landlordNote", noteInput.value.trim(), false);
  });

  noteGroup.appendChild(noteLabel);
  noteGroup.appendChild(noteInput);
  card.appendChild(noteGroup);
  return card;
}

// Build a read-only flaw status card inside Tenant section
function createTenantReadOnlyFlawCard(flaw) {
  const card = document.createElement("article");
  card.className = "flaw-card";

  const head = document.createElement("div");
  head.className = "flaw-card-head";

  const title = document.createElement("h3");
  title.className = "flaw-title";
  title.textContent = flaw.title;

  head.appendChild(title);
  head.appendChild(createDecisionTag(flaw.landlordDecision));
  card.appendChild(head);

  const photos = document.createElement("div");
  photos.className = "flaw-photo-pair";
  photos.appendChild(createPhotoFrame(flaw.closeUp, "No close-up photo"));
  photos.appendChild(createPhotoFrame(flaw.wideShot, "No wide-shot photo"));
  card.appendChild(photos);

  const noteLine = document.createElement("p");
  noteLine.className = "caption-text";
  noteLine.textContent = "Your note: " + (flaw.note || "None");
  card.appendChild(noteLine);

  if (flaw.landlordNote) {
    const landlordLine = document.createElement("p");
    landlordLine.className = "caption-text";
    landlordLine.textContent = "Landlord note: " + flaw.landlordNote;
    card.appendChild(landlordLine);
  }
  return card;
}

// Render the compact room selector list
function renderRoomList(state) {
  const rooms = state.planA.rooms;
  roomList.innerHTML = "";
  roomCountLabel.textContent = rooms.length + " rooms";

  if (rooms.length === 0) {
    return;
  }

  let activeRoom = findRoomById(rooms, state.planA.selectedRoomId);
  if (!activeRoom) {
    activeRoom = rooms[0];
    state.planA.selectedRoomId = activeRoom.id;
    saveState(state);
  }

  rooms.forEach(function (room) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "room-row-btn";
    if (room.id === state.planA.selectedRoomId) {
      btn.classList.add("is-selected");
    }

    const nameSpan = document.createElement("span");
    nameSpan.textContent = room.name;

    const metaSpan = document.createElement("span");
    metaSpan.className = "room-row-meta";
    metaSpan.textContent = room.flaws.length + " flaws • " + getRoomStatusLabel(room);

    btn.appendChild(nameSpan);
    btn.appendChild(metaSpan);
    btn.addEventListener("click", function () {
      const currentState = loadState();
      currentState.planA.selectedRoomId = room.id;
      saveState(currentState);
      renderPlanA();
    });

    li.appendChild(btn);
    roomList.appendChild(li);
  });
}

// Render flaws for the selected room in both Tenant (read-only status) and Landlord panels
function renderSelectedRoom(state) {
  const activeRoom = findRoomById(state.planA.rooms, state.planA.selectedRoomId);
  const isLocked = Boolean(state.planA.signedByBoth);

  flawList.innerHTML = "";
  if (tenantLoggedFlawsList) {
    tenantLoggedFlawsList.innerHTML = "";
  }

  if (!activeRoom) {
    selectedRoomTitle.textContent = "Select a room";
    tenantRoomLabel.textContent = "No room";
    selectedRoomSummary.textContent = "";
    return;
  }

  tenantRoomLabel.textContent = activeRoom.name;
  selectedRoomTitle.textContent = activeRoom.name;
  selectedRoomSummary.textContent = activeRoom.flaws.length + " recorded flaws";

  if (activeRoom.flaws.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "section-note";
    emptyMsg.textContent = "No pre-existing flaws recorded in this room yet.";
    flawList.appendChild(emptyMsg);
    return;
  }

  activeRoom.flaws.forEach(function (flaw) {
    flawList.appendChild(createFlawCard(flaw, activeRoom.name, isLocked));
    if (tenantLoggedFlawsList) {
      tenantLoggedFlawsList.appendChild(createTenantReadOnlyFlawCard(flaw));
    }
  });
}

// Render rules agreement, grace window, and role-locked sign-off controls
function renderPlanASignOff(state) {
  const planA = state.planA;
  const activeRole = getCurrentRole();
  const isLocked = Boolean(planA.signedByBoth);
  const isTenant = activeRole === "tenant";
  const isLandlord = activeRole === "landlord";
  const graceDays = planA.graceWindowDays || 7;

  graceWindowNotice.textContent = graceDays + "-day grace window: Either side can log missed pre-existing flaws within " + graceDays + " days of key handover.";
  rulesAcceptedCheckbox.checked = Boolean(planA.rulesAccepted);
  rulesAcceptedCheckbox.disabled = isLocked;

  tenantSignCheckbox.checked = isLocked || Boolean(planA.tenantSigned);
  landlordSignCheckbox.checked = isLocked || Boolean(planA.landlordSigned);
  tenantSignCheckbox.disabled = isLocked || !isTenant;
  landlordSignCheckbox.disabled = isLocked || !isLandlord;

  newRoomInput.disabled = isLocked || !isTenant;
  if (addRoomBtn) {
    addRoomBtn.disabled = isLocked || !isTenant;
  }
  flawTitleInput.disabled = isLocked || !isTenant;
  flawCloseUpInput.disabled = isLocked || !isTenant;
  flawWideShotInput.disabled = isLocked || !isTenant;
  flawNoteInput.disabled = isLocked || !isTenant;
  if (addFlawBtn) {
    addFlawBtn.disabled = isLocked || !isTenant;
  }

  moveOutRetakeInput.disabled = !isLandlord;
  verdictTenantBtn.disabled = !isLandlord;
  verdictLandlordBtn.disabled = !isLandlord;
  verdictSharedBtn.disabled = !isLandlord;

  if (isLocked) {
    planALockBadge.textContent = "Signed and locked";
    planALockBadge.classList.add("is-locked");
    signOffStatusText.textContent = "Move-in record is signed by both sides and locked for move-out comparison.";
    lockMoveInBtn.textContent = "Move-in record locked";
    lockMoveInBtn.disabled = true;
    return;
  }

  planALockBadge.textContent = "Draft";
  planALockBadge.classList.remove("is-locked");
  signOffStatusText.textContent = "Both tenant and landlord must confirm on their own login before locking.";
  lockMoveInBtn.textContent = "Lock and sign move-in record";
  lockMoveInBtn.disabled = !(planA.rulesAccepted && planA.tenantSigned && planA.landlordSigned);
}

// Update the Before/After slider divider position
function updateCompareSlider(percentValue) {
  const clamped = Math.max(0, Math.min(100, Number(percentValue)));
  compareBeforeWrap.style.width = clamped + "%";
  compareDivider.style.left = clamped + "%";
  compareSliderPercent.textContent = clamped + "% / " + (100 - clamped) + "%";
  const stageWidth = compareStage.clientWidth;
  if (stageWidth > 0) {
    compareBeforeImg.style.width = stageWidth + "px";
  }
}

// Return badge text and semantic class for a move-out outcome
function getOutcomeMeta(outcome) {
  if (outcome === "tenant_pays") {
    return { badgeText: "Fair · Tenant pays", badgeClass: "verdict-bad" };
  }
  if (outcome === "landlord_bears") {
    return { badgeText: "Not fair · Landlord bears", badgeClass: "verdict-ok" };
  }
  return { badgeText: "Partly fair · Shared", badgeClass: "verdict-warn" };
}

// Build one move-out summary outcome card
function createMoveOutOutcomeCard(item) {
  const meta = getOutcomeMeta(item.outcome);
  const card = document.createElement("article");
  card.className = "outcome-card";

  const top = document.createElement("div");
  top.className = "outcome-top";

  const title = document.createElement("h4");
  title.className = "outcome-item-title";
  title.textContent = item.item;

  const badge = document.createElement("span");
  badge.className = "verdict-badge " + meta.badgeClass;
  badge.textContent = meta.badgeText;

  top.appendChild(title);
  top.appendChild(badge);

  const amount = document.createElement("p");
  amount.className = "outcome-amount tabular-amount";
  amount.textContent = formatRupees(item.fairShare);

  const reason = document.createElement("p");
  reason.className = "caption-text";
  reason.textContent = item.roomName + " — " + item.reason;

  card.appendChild(top);
  card.appendChild(amount);
  card.appendChild(reason);
  return card;
}

// Render the Move-out comparison slider and three outcome cards
function renderMoveOutComparison(state) {
  const items = state.planA.moveOutItems;
  const activeItem = findMoveOutItem(items, state.planA.selectedMoveOutId);

  if (state.planA.signedByBoth) {
    moveOutStatusBadge.textContent = "Baseline locked";
    moveOutStatusBadge.classList.add("is-locked");
  } else {
    moveOutStatusBadge.textContent = "Preview mode";
    moveOutStatusBadge.classList.remove("is-locked");
  }

  moveOutItemSelect.innerHTML = "";
  items.forEach(function (item) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.roomName + " — " + item.item;
    if (activeItem && item.id === activeItem.id) {
      option.selected = true;
    }
    moveOutItemSelect.appendChild(option);
  });

  if (activeItem) {
    compareBeforeImg.src = resolvePhotoUrl(activeItem.beforePhoto, "move-in-sample.svg");
    compareAfterImg.src = resolvePhotoUrl(activeItem.afterPhoto, "move-out-sample.svg");
    verdictTenantBtn.classList.toggle("is-selected", activeItem.outcome === "tenant_pays");
    verdictLandlordBtn.classList.toggle("is-selected", activeItem.outcome === "landlord_bears");
    verdictSharedBtn.classList.toggle("is-selected", activeItem.outcome === "shared");
  }

  moveOutOutcomesGrid.innerHTML = "";
  items.forEach(function (item) {
    moveOutOutcomesGrid.appendChild(createMoveOutOutcomeCard(item));
  });

  updateCompareSlider(compareSliderInput.value);
}

// Render the full Plan A move-in and move-out workspace
function renderPlanA() {
  const state = loadState();
  renderRoomList(state);
  renderSelectedRoom(state);
  renderPlanASignOff(state);
  renderMoveOutComparison(state);
}

// ============================================================================
// 4. EVENT HANDLERS & INITIALIZATION
// ============================================================================

// Read an uploaded image file into a callback using FileReader
function bindPhotoUploadInput(fileInput, previewLabel, onLoaded) {
  fileInput.addEventListener("change", function () {
    const file = fileInput.files[0];
    if (!file) {
      previewLabel.textContent = "";
      onLoaded("");
      return;
    }
    previewLabel.textContent = "Selected: " + file.name;
    const reader = new FileReader();
    reader.onload = function (event) {
      onLoaded(event.target.result);
    };
    reader.readAsDataURL(file);
  });
}

// Apply selected verdict outcome to the active move-out item (Landlord only)
function setActiveMoveOutOutcome(outcomeValue) {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  const activeItem = findMoveOutItem(state.planA.moveOutItems, state.planA.selectedMoveOutId);
  if (!activeItem) {
    return;
  }

  activeItem.outcome = outcomeValue;
  if (outcomeValue === "tenant_pays") {
    activeItem.fairShare = activeItem.claimedAmount;
    activeItem.reason = "Confirmed new damage; tenant pays repair cost.";
  } else if (outcomeValue === "landlord_bears") {
    activeItem.fairShare = 0;
    activeItem.reason = "Normal wear and tear; landlord bears cost.";
  } else {
    activeItem.fairShare = calculateFairShare(activeItem.claimedAmount, 36, 24);
    activeItem.reason = "Shared repair based on remaining item lifespan.";
  }

  syncPlanAToSettlement(state);
  saveState(state);
  renderMoveOutComparison(state);
}

// Wire role section filter buttons
roleAllBtn.addEventListener("click", function () {
  applyRoleFilter("all");
});

roleTenantBtn.addEventListener("click", function () {
  applyRoleFilter("tenant");
});

roleLandlordBtn.addEventListener("click", function () {
  applyRoleFilter("landlord");
});

// Wire close-up and wide-shot photo inputs
bindPhotoUploadInput(flawCloseUpInput, flawCloseUpPreview, function (dataUrl) {
  pendingCloseUpData = dataUrl;
});

bindPhotoUploadInput(flawWideShotInput, flawWideShotPreview, function (dataUrl) {
  pendingWideShotData = dataUrl;
});

// Add a new room to Plan A and select it (Tenant only)
addRoomForm.addEventListener("submit", function (event) {
  event.preventDefault();
  if (getCurrentRole() !== "tenant") {
    return;
  }
  const roomName = newRoomInput.value.trim();
  if (!roomName) {
    return;
  }
  const state = loadState();
  if (state.planA.signedByBoth) {
    return;
  }
  const newRoomId = "room-" + Date.now();
  state.planA.rooms.push({ id: newRoomId, name: roomName, flaws: [] });
  state.planA.selectedRoomId = newRoomId;
  saveState(state);
  newRoomInput.value = "";
  renderPlanA();
});

// Add a new flaw with optional photo pair to the selected room (Tenant only)
addFlawForm.addEventListener("submit", function (event) {
  event.preventDefault();
  if (getCurrentRole() !== "tenant") {
    return;
  }
  const title = flawTitleInput.value.trim();
  if (!title) {
    return;
  }
  const state = loadState();
  if (state.planA.signedByBoth) {
    return;
  }
  const activeRoom = findRoomById(state.planA.rooms, state.planA.selectedRoomId);
  if (!activeRoom) {
    return;
  }

  activeRoom.flaws.push({
    id: "flaw-" + Date.now(),
    title: title,
    closeUp: pendingCloseUpData,
    wideShot: pendingWideShotData,
    landlordDecision: "pending",
    note: flawNoteInput.value.trim()
  });
  saveState(state);

  addFlawForm.reset();
  flawCloseUpPreview.textContent = "";
  flawWideShotPreview.textContent = "";
  pendingCloseUpData = "";
  pendingWideShotData = "";
  renderPlanA();
});

// Save rules and sign-off checkbox changes
rulesAcceptedCheckbox.addEventListener("change", function () {
  const state = loadState();
  state.planA.rulesAccepted = rulesAcceptedCheckbox.checked;
  saveState(state);
  renderPlanASignOff(state);
});

tenantSignCheckbox.addEventListener("change", function () {
  if (getCurrentRole() !== "tenant") {
    return;
  }
  const state = loadState();
  state.planA.tenantSigned = tenantSignCheckbox.checked;
  saveState(state);
  renderPlanASignOff(state);
});

landlordSignCheckbox.addEventListener("change", function () {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  state.planA.landlordSigned = landlordSignCheckbox.checked;
  saveState(state);
  renderPlanASignOff(state);
});

// Lock the move-in record after rules and dual confirmation
lockMoveInBtn.addEventListener("click", function () {
  const state = loadState();
  if (!state.planA.rulesAccepted || !state.planA.tenantSigned || !state.planA.landlordSigned) {
    return;
  }
  state.planA.signedByBoth = true;
  syncPlanAToSettlement(state);
  saveState(state);
  renderPlanA();
});

// Scroll smoothly to move-out comparison section
openMoveOutBtn.addEventListener("click", function () {
  moveOutSection.scrollIntoView({ behavior: "smooth" });
});

// Switch active move-out item in comparison slider
moveOutItemSelect.addEventListener("change", function () {
  const state = loadState();
  state.planA.selectedMoveOutId = moveOutItemSelect.value;
  saveState(state);
  renderMoveOutComparison(state);
});

// Load uploaded move-out retake photo into active comparison item
moveOutRetakeInput.addEventListener("change", function () {
  const file = moveOutRetakeInput.files[0];
  if (!file) {
    return;
  }
  const reader = new FileReader();
  reader.addEventListener("load", function () {
    const state = loadState();
    const activeItem = findMoveOutItem(state.planA.moveOutItems, state.planA.selectedMoveOutId);
    if (activeItem) {
      activeItem.afterPhoto = String(reader.result || "");
      saveState(state);
      renderMoveOutComparison(state);
    }
  });
  reader.readAsDataURL(file);
});

// Update Before/After slider on drag or resize
compareSliderInput.addEventListener("input", function () {
  updateCompareSlider(compareSliderInput.value);
});

window.addEventListener("resize", function () {
  updateCompareSlider(compareSliderInput.value);
});

// Wire move-out outcome buttons
verdictTenantBtn.addEventListener("click", function () {
  setActiveMoveOutOutcome("tenant_pays");
});

verdictLandlordBtn.addEventListener("click", function () {
  setActiveMoveOutOutcome("landlord_bears");
});

verdictSharedBtn.addEventListener("click", function () {
  setActiveMoveOutOutcome("shared");
});

// Focus strict role workspace for the signed-in user
applyRoleFilter(getDefaultRoleFilter());
if (getCurrentRole() !== "") {
  renderPlanA();
}
