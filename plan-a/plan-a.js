// Select Plan A UI elements from the DOM
const planALockBadge = document.getElementById("planALockBadge");
const planARoleGrid = document.getElementById("planARoleGrid");
const roleAllBtn = document.getElementById("roleAllBtn");
const roleTenantBtn = document.getElementById("roleTenantBtn");
const roleLandlordBtn = document.getElementById("roleLandlordBtn");
const tenantSection = document.getElementById("tenantSection");
const landlordSection = document.getElementById("landlordSection");
const tenantRoomLabel = document.getElementById("tenantRoomLabel");
const graceWindowNotice = document.getElementById("graceWindowNotice");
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

// Switch visible Tenant and Landlord sections
function applyRoleFilter(roleMode) {
  roleAllBtn.classList.toggle("is-active", roleMode === "all");
  roleTenantBtn.classList.toggle("is-active", roleMode === "tenant");
  roleLandlordBtn.classList.toggle("is-active", roleMode === "landlord");

  planARoleGrid.classList.toggle("is-single", roleMode !== "all");
  tenantSection.classList.toggle("is-hidden", roleMode === "landlord");
  landlordSection.classList.toggle("is-hidden", roleMode === "tenant");
}

// Find a room object by ID inside Plan A state
function findRoomById(rooms, roomId) {
  return rooms.find(function (room) {
    return room.id === roomId;
  });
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
    return `${disputedCount} disputed`;
  }
  if (pendingCount > 0) {
    return `${pendingCount} pending`;
  }
  return "Accepted";
}

// Render the compact room list in Plan A
function renderRoomList(state) {
  const rooms = state.planA.rooms;
  roomList.innerHTML = "";
  roomCountLabel.textContent = `${rooms.length} rooms`;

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
    metaSpan.textContent = `${room.flaws.length} flaws • ${getRoomStatusLabel(room)}`;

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
  } else {
    const empty = document.createElement("span");
    empty.className = "photo-empty";
    empty.textContent = emptyLabel;
    frame.appendChild(empty);
  }
  return frame;
}

// Render flaws and landlord decision controls for the selected room
function renderSelectedRoom(state) {
  const rooms = state.planA.rooms;
  const activeRoom = findRoomById(rooms, state.planA.selectedRoomId);
  const isLocked = Boolean(state.planA.signedByBoth);

  flawList.innerHTML = "";
  if (!activeRoom) {
    selectedRoomTitle.textContent = "Select a room";
    tenantRoomLabel.textContent = "No room";
    selectedRoomSummary.textContent = "";
    return;
  }

  tenantRoomLabel.textContent = activeRoom.name;
  selectedRoomTitle.textContent = activeRoom.name;
  selectedRoomSummary.textContent = `${activeRoom.flaws.length} recorded flaws`;

  if (activeRoom.flaws.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "section-note";
    emptyMsg.textContent = "No pre-existing flaws recorded in this room yet.";
    flawList.appendChild(emptyMsg);
    return;
  }

  activeRoom.flaws.forEach(function (flaw) {
    const card = document.createElement("article");
    card.className = "flaw-card";

    const head = document.createElement("div");
    head.className = "flaw-card-head";

    const title = document.createElement("h3");
    title.className = "flaw-title";
    title.textContent = flaw.title;

    const tag = document.createElement("span");
    tag.className = "decision-tag";
    if (flaw.landlordDecision === "accept") {
      tag.classList.add("is-accept");
      tag.textContent = "Accepted";
    } else if (flaw.landlordDecision === "dispute") {
      tag.classList.add("is-dispute");
      tag.textContent = "Disputed";
    } else {
      tag.textContent = "Pending review";
    }

    head.appendChild(title);
    head.appendChild(tag);
    card.appendChild(head);

    const photos = document.createElement("div");
    photos.className = "flaw-photo-pair";
    photos.appendChild(createPhotoFrame(flaw.closeUp, "No close-up photo"));
    photos.appendChild(createPhotoFrame(flaw.wideShot, "No wide-shot photo"));
    card.appendChild(photos);

    const actions = document.createElement("div");
    actions.className = "flaw-actions";

    const acceptBtn = document.createElement("button");
    acceptBtn.type = "button";
    acceptBtn.className = "btn-secondary";
    acceptBtn.textContent = "Accept";
    acceptBtn.disabled = isLocked;
    if (flaw.landlordDecision === "accept") {
      acceptBtn.classList.add("is-active");
    }

    acceptBtn.addEventListener("click", function () {
      const currentState = loadState();
      const targetRoom = findRoomById(currentState.planA.rooms, currentState.planA.selectedRoomId);
      if (!targetRoom) {
        return;
      }
      const targetFlaw = targetRoom.flaws.find(function (item) {
        return item.id === flaw.id;
      });
      if (targetFlaw) {
        targetFlaw.landlordDecision = "accept";
        saveState(currentState);
        renderPlanA();
      }
    });

    const disputeBtn = document.createElement("button");
    disputeBtn.type = "button";
    disputeBtn.className = "btn-secondary";
    disputeBtn.textContent = "Dispute";
    disputeBtn.disabled = isLocked;
    if (flaw.landlordDecision === "dispute") {
      disputeBtn.classList.add("is-active");
    }

    disputeBtn.addEventListener("click", function () {
      const currentState = loadState();
      const targetRoom = findRoomById(currentState.planA.rooms, currentState.planA.selectedRoomId);
      if (!targetRoom) {
        return;
      }
      const targetFlaw = targetRoom.flaws.find(function (item) {
        return item.id === flaw.id;
      });
      if (targetFlaw) {
        targetFlaw.landlordDecision = "dispute";
        saveState(currentState);
        renderPlanA();
      }
    });

    const compareFlawBtn = document.createElement("button");
    compareFlawBtn.type = "button";
    compareFlawBtn.className = "btn-secondary";
    compareFlawBtn.textContent = "Compare in Move-out";
    compareFlawBtn.addEventListener("click", function () {
      const currentState = loadState();
      const moveOutId = "mo-" + flaw.id;
      let existing = currentState.planA.moveOutItems.find(function (item) {
        return item.id === moveOutId;
      });
      if (!existing) {
        existing = {
          id: moveOutId,
          roomName: activeRoom.name,
          item: flaw.title,
          outcome: "shared",
          claimedAmount: 2000,
          fairShare: 1000,
          reason: flaw.note || "Added from move-in record for move-out check.",
          beforePhoto: flaw.closeUp || flaw.wideShot || getAssetPath("move-in-sample.svg"),
          afterPhoto: getAssetPath("move-out-sample.svg")
        };
        currentState.planA.moveOutItems.push(existing);
      }
      currentState.planA.selectedMoveOutId = existing.id;
      syncPlanAToSettlement(currentState);
      saveState(currentState);
      renderMoveOutComparison(currentState);
      moveOutSection.scrollIntoView({ behavior: "smooth" });
    });

    actions.appendChild(acceptBtn);
    actions.appendChild(disputeBtn);
    actions.appendChild(compareFlawBtn);
    card.appendChild(actions);

    const noteGroup = document.createElement("div");
    noteGroup.className = "field-group";

    const noteLabel = document.createElement("label");
    noteLabel.className = "field-label";
    noteLabel.textContent = "Shared note";
    const noteInputId = `note-${flaw.id}`;
    noteLabel.setAttribute("for", noteInputId);

    const noteInput = document.createElement("input");
    noteInput.type = "text";
    noteInput.id = noteInputId;
    noteInput.className = "text-input";
    noteInput.value = flaw.note || "";
    noteInput.placeholder = "Add a note about this flaw";
    noteInput.disabled = isLocked;

    noteInput.addEventListener("change", function () {
      const currentState = loadState();
      const targetRoom = findRoomById(currentState.planA.rooms, currentState.planA.selectedRoomId);
      if (!targetRoom) {
        return;
      }
      const targetFlaw = targetRoom.flaws.find(function (item) {
        return item.id === flaw.id;
      });
      if (targetFlaw) {
        targetFlaw.note = noteInput.value.trim();
        saveState(currentState);
      }
    });

    noteGroup.appendChild(noteLabel);
    noteGroup.appendChild(noteInput);
    card.appendChild(noteGroup);
    flawList.appendChild(card);
  });
}

// Render rules agreement, grace window, and dual sign-off controls
function renderPlanASignOff(state) {
  const planA = state.planA;
  const isLocked = Boolean(planA.signedByBoth);
  const graceDays = planA.graceWindowDays || 7;

  graceWindowNotice.textContent = `${graceDays}-day grace window: Either side can log missed pre-existing flaws within ${graceDays} days of key handover.`;
  rulesAcceptedCheckbox.checked = Boolean(planA.rulesAccepted);
  rulesAcceptedCheckbox.disabled = isLocked;

  tenantSignCheckbox.checked = isLocked || Boolean(planA.tenantSigned);
  landlordSignCheckbox.checked = isLocked || Boolean(planA.landlordSigned);
  tenantSignCheckbox.disabled = isLocked;
  landlordSignCheckbox.disabled = isLocked;

  newRoomInput.disabled = isLocked;
  flawTitleInput.disabled = isLocked;
  flawCloseUpInput.disabled = isLocked;
  flawWideShotInput.disabled = isLocked;
  flawNoteInput.disabled = isLocked;

  if (isLocked) {
    planALockBadge.textContent = "Signed and locked";
    planALockBadge.classList.add("is-locked");
    signOffStatusText.textContent = "Move-in record is signed by both sides and locked for move-out comparison.";
    lockMoveInBtn.textContent = "Move-in record locked";
    lockMoveInBtn.disabled = true;
  } else {
    planALockBadge.textContent = "Draft";
    planALockBadge.classList.remove("is-locked");
    signOffStatusText.textContent = "Both tenant and landlord must confirm before locking the move-in record.";
    lockMoveInBtn.textContent = "Lock and sign move-in record";
    const canLock = Boolean(planA.rulesAccepted && planA.tenantSigned && planA.landlordSigned);
    lockMoveInBtn.disabled = !canLock;
  }
}

// Find the active move-out item by id
function findMoveOutItem(items, itemId) {
  for (let i = 0; i < items.length; i++) {
    if (items[i].id === itemId) {
      return items[i];
    }
  }
  return items[0] || null;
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

// Return label and CSS class for a move-out outcome
function getOutcomeMeta(outcome) {
  if (outcome === "tenant_pays") {
    return {
      badgeText: "Fair · Tenant pays",
      badgeClass: "verdict-bad"
    };
  }
  if (outcome === "landlord_bears") {
    return {
      badgeText: "Not fair · Landlord bears",
      badgeClass: "verdict-ok"
    };
  }
  return {
    badgeText: "Partly fair · Shared",
    badgeClass: "verdict-warn"
  };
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
    compareBeforeImg.src = activeItem.beforePhoto || getAssetPath("move-in-sample.svg");
    compareAfterImg.src = activeItem.afterPhoto || getAssetPath("move-out-sample.svg");
    verdictTenantBtn.classList.toggle("is-selected", activeItem.outcome === "tenant_pays");
    verdictLandlordBtn.classList.toggle("is-selected", activeItem.outcome === "landlord_bears");
    verdictSharedBtn.classList.toggle("is-selected", activeItem.outcome === "shared");
  }

  moveOutOutcomesGrid.innerHTML = "";
  items.forEach(function (item) {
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
    moveOutOutcomesGrid.appendChild(card);
  });

  updateCompareSlider(compareSliderInput.value);
}

// Render the full Plan A move-in handshake workspace
function renderPlanA() {
  const state = loadState();
  renderRoomList(state);
  renderSelectedRoom(state);
  renderPlanASignOff(state);
  renderMoveOutComparison(state);
}

// Apply role filter clicks
roleAllBtn.addEventListener("click", function () {
  applyRoleFilter("all");
});

// Show only Tenant section
roleTenantBtn.addEventListener("click", function () {
  applyRoleFilter("tenant");
});

// Show only Landlord section
roleLandlordBtn.addEventListener("click", function () {
  applyRoleFilter("landlord");
});

// Read selected close-up image file with FileReader
flawCloseUpInput.addEventListener("change", function () {
  const file = flawCloseUpInput.files[0];
  if (!file) {
    pendingCloseUpData = "";
    flawCloseUpPreview.textContent = "";
    return;
  }
  flawCloseUpPreview.textContent = "Selected: " + file.name;
  const reader = new FileReader();
  reader.onload = function (event) {
    pendingCloseUpData = event.target.result;
  };
  reader.readAsDataURL(file);
});

// Read selected wide-shot image file with FileReader
flawWideShotInput.addEventListener("change", function () {
  const file = flawWideShotInput.files[0];
  if (!file) {
    pendingWideShotData = "";
    flawWideShotPreview.textContent = "";
    return;
  }
  flawWideShotPreview.textContent = "Selected: " + file.name;
  const reader = new FileReader();
  reader.onload = function (event) {
    pendingWideShotData = event.target.result;
  };
  reader.readAsDataURL(file);
});

// Add a new room to Plan A and select it
addRoomForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const roomName = newRoomInput.value.trim();
  if (!roomName) {
    return;
  }
  const state = loadState();
  if (state.planA.signedByBoth) {
    return;
  }
  const newRoomId = `room-${Date.now()}`;
  state.planA.rooms.push({
    id: newRoomId,
    name: roomName,
    flaws: []
  });
  state.planA.selectedRoomId = newRoomId;
  saveState(state);
  newRoomInput.value = "";
  renderPlanA();
});

// Add a new flaw with optional photo pair to the selected room
addFlawForm.addEventListener("submit", function (event) {
  event.preventDefault();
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
    id: `flaw-${Date.now()}`,
    title: title,
    closeUp: pendingCloseUpData,
    wideShot: pendingWideShotData,
    landlordDecision: "pending",
    note: flawNoteInput.value.trim()
  });
  saveState(state);
  flawTitleInput.value = "";
  flawNoteInput.value = "";
  flawCloseUpInput.value = "";
  flawWideShotInput.value = "";
  flawCloseUpPreview.textContent = "";
  flawWideShotPreview.textContent = "";
  pendingCloseUpData = "";
  pendingWideShotData = "";
  renderPlanA();
});

// Save wear-and-tear rules acceptance state
rulesAcceptedCheckbox.addEventListener("change", function () {
  const state = loadState();
  state.planA.rulesAccepted = rulesAcceptedCheckbox.checked;
  saveState(state);
  renderPlanASignOff(state);
});

// Save tenant sign-off confirmation state
tenantSignCheckbox.addEventListener("change", function () {
  const state = loadState();
  state.planA.tenantSigned = tenantSignCheckbox.checked;
  saveState(state);
  renderPlanASignOff(state);
});

// Save landlord sign-off confirmation state
landlordSignCheckbox.addEventListener("change", function () {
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

// Update Before/After slider on pointer drag or keyboard arrow input
compareSliderInput.addEventListener("input", function () {
  updateCompareSlider(compareSliderInput.value);
});

// Keep before-image width aligned when window resizes
window.addEventListener("resize", function () {
  updateCompareSlider(compareSliderInput.value);
});

// Apply selected outcome to active move-out item and sync settlement
function setActiveMoveOutOutcome(outcomeValue) {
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

// Set verdict to Tenant pays
verdictTenantBtn.addEventListener("click", function () {
  setActiveMoveOutOutcome("tenant_pays");
});

// Set verdict to Landlord bears
verdictLandlordBtn.addEventListener("click", function () {
  setActiveMoveOutOutcome("landlord_bears");
});

// Set verdict to Shared
verdictSharedBtn.addEventListener("click", function () {
  setActiveMoveOutOutcome("shared");
});

// Render Plan A when page loads, and focus role section if hash matches
if (window.location.hash === "#landlordSection") {
  applyRoleFilter("landlord");
} else if (window.location.hash === "#tenantSection") {
  applyRoleFilter("tenant");
}
renderPlanA();
