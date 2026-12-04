// Hold pending photos only while the user fills out the flaw form
let closeUpPhotoData = "";
let wideShotPhotoData = "";

// Switch between the 3 calm steps in Plan A
function showPlanAStep(stepNum) {
  const panels = [
    document.getElementById("planAStep1Panel"),
    document.getElementById("planAStep2Panel"),
    document.getElementById("planAStep3Panel")
  ];
  const tabs = [
    document.getElementById("planAStep1Tab"),
    document.getElementById("planAStep2Tab"),
    document.getElementById("planAStep3Tab")
  ];

  for (let i = 0; i < panels.length; i++) {
    const active = (i + 1) === stepNum;
    panels[i].classList.toggle("is-hidden", !active);
    tabs[i].classList.toggle("is-active", active);
  }

  // Resize slider image width if step 3 is now visible
  if (stepNum === 3) {
    const slider = document.getElementById("compareSliderInput");
    updateSliderPosition(slider.value);
  }
}

// Show only the signed-in user's role part (Tenant or Landlord)
function applyRoleVisibility() {
  const role = getCurrentRole();
  const tenantBox = document.getElementById("tenantSection");
  const landlordBox = document.getElementById("landlordSection");

  if (role === "tenant") {
    tenantBox.classList.remove("is-hidden");
    landlordBox.classList.add("is-hidden");
  } else if (role === "landlord") {
    tenantBox.classList.add("is-hidden");
    landlordBox.classList.remove("is-hidden");
  }
}

// Find the selected room object inside state
function getSelectedRoom(state) {
  const rooms = state.planA.rooms;
  for (let i = 0; i < rooms.length; i++) {
    if (rooms[i].id === state.planA.selectedRoomId) {
      return rooms[i];
    }
  }
  return rooms[0] || null;
}

// Show all rooms as simple clickable rows
function drawRoomList(state) {
  const roomList = document.getElementById("roomList");
  const countLabel = document.getElementById("roomCountLabel");
  const rooms = state.planA.rooms;

  roomList.innerHTML = "";
  countLabel.textContent = rooms.length + " rooms";

  for (let i = 0; i < rooms.length; i++) {
    const room = rooms[i];
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "room-row-btn";
    if (room.id === state.planA.selectedRoomId) {
      btn.classList.add("is-selected");
    }
    btn.textContent = room.name + " (" + room.flaws.length + " flaws)";

    btn.addEventListener("click", function () {
      const latest = loadState();
      latest.planA.selectedRoomId = room.id;
      saveState(latest);
      drawPlanA();
    });

    li.appendChild(btn);
    roomList.appendChild(li);
  }
}

// Build one simple flaw card (editable only for Landlord review)
function buildFlawCard(flaw, isLandlord, isLocked) {
  const card = document.createElement("article");
  card.className = "flaw-card";

  const title = document.createElement("h3");
  title.className = "flaw-title";
  let statusWord = "Pending";
  if (flaw.landlordDecision === "accept") {
    statusWord = "Accepted";
  } else if (flaw.landlordDecision === "dispute") {
    statusWord = "Disputed";
  }
  title.textContent = flaw.title + " — " + statusWord;
  card.appendChild(title);

  // Show close-up or wide photo if uploaded
  if (flaw.closeUp || flaw.wideShot) {
    const photos = document.createElement("div");
    photos.className = "flaw-photo-pair";
    if (flaw.closeUp) {
      const img1 = document.createElement("img");
      img1.className = "photo-img";
      img1.src = flaw.closeUp;
      img1.alt = "Close-up photo";
      photos.appendChild(img1);
    }
    if (flaw.wideShot) {
      const img2 = document.createElement("img");
      img2.className = "photo-img";
      img2.src = flaw.wideShot;
      img2.alt = "Wide-shot photo";
      photos.appendChild(img2);
    }
    card.appendChild(photos);
  }

  const tenantNote = document.createElement("p");
  tenantNote.className = "caption-text";
  tenantNote.textContent = "Tenant note: " + (flaw.note || "None");
  card.appendChild(tenantNote);

  if (!isLandlord) {
    if (flaw.landlordNote) {
      const landlordNote = document.createElement("p");
      landlordNote.className = "caption-text";
      landlordNote.textContent = "Landlord note: " + flaw.landlordNote;
      card.appendChild(landlordNote);
    }
    return card;
  }

  // Landlord review buttons and note input
  const row = document.createElement("div");
  row.className = "flaw-actions";

  const acceptBtn = document.createElement("button");
  acceptBtn.type = "button";
  acceptBtn.className = flaw.landlordDecision === "accept" ? "btn-secondary is-active" : "btn-secondary";
  acceptBtn.textContent = "Accept";
  acceptBtn.disabled = isLocked;
  acceptBtn.addEventListener("click", function () {
    saveFlawDecision(flaw.id, "accept");
  });

  const disputeBtn = document.createElement("button");
  disputeBtn.type = "button";
  disputeBtn.className = flaw.landlordDecision === "dispute" ? "btn-secondary is-active" : "btn-secondary";
  disputeBtn.textContent = "Dispute";
  disputeBtn.disabled = isLocked;
  disputeBtn.addEventListener("click", function () {
    saveFlawDecision(flaw.id, "dispute");
  });

  row.appendChild(acceptBtn);
  row.appendChild(disputeBtn);
  card.appendChild(row);

  const noteInput = document.createElement("input");
  noteInput.type = "text";
  noteInput.className = "text-input";
  noteInput.value = flaw.landlordNote || "";
  noteInput.placeholder = "Add landlord note";
  noteInput.disabled = isLocked;
  noteInput.addEventListener("change", function () {
    saveLandlordNote(flaw.id, noteInput.value.trim());
  });
  card.appendChild(noteInput);

  return card;
}

// Save landlord accept or dispute decision on a flaw
function saveFlawDecision(flawId, decision) {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  const room = getSelectedRoom(state);
  if (!room) {
    return;
  }
  for (let i = 0; i < room.flaws.length; i++) {
    if (room.flaws[i].id === flawId) {
      room.flaws[i].landlordDecision = decision;
    }
  }
  saveState(state);
  drawPlanA();
}

// Save landlord review note without changing tenant note
function saveLandlordNote(flawId, noteText) {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  const room = getSelectedRoom(state);
  if (!room) {
    return;
  }
  for (let i = 0; i < room.flaws.length; i++) {
    if (room.flaws[i].id === flawId) {
      room.flaws[i].landlordNote = noteText;
    }
  }
  saveState(state);
}

// Show flaws for the active room in both Tenant and Landlord views
function drawSelectedRoomFlaws(state) {
  const room = getSelectedRoom(state);
  const landlordList = document.getElementById("flawList");
  const tenantList = document.getElementById("tenantLoggedFlawsList");
  const isLocked = Boolean(state.planA.signedByBoth);

  landlordList.innerHTML = "";
  tenantList.innerHTML = "";

  if (!room) {
    return;
  }
  document.getElementById("tenantRoomLabel").textContent = room.name;
  document.getElementById("selectedRoomTitle").textContent = room.name;
  document.getElementById("selectedRoomSummary").textContent = room.flaws.length + " flaws";

  for (let i = 0; i < room.flaws.length; i++) {
    landlordList.appendChild(buildFlawCard(room.flaws[i], true, isLocked));
    tenantList.appendChild(buildFlawCard(room.flaws[i], false, isLocked));
  }
}

// Update rules, sign-off checkboxes, and form locks for the active role
function drawRulesAndSignOff(state) {
  const role = getCurrentRole();
  const isLocked = Boolean(state.planA.signedByBoth);
  const isTenant = role === "tenant";
  const isLandlord = role === "landlord";

  document.getElementById("rulesAcceptedCheckbox").checked = Boolean(state.planA.rulesAccepted);
  document.getElementById("rulesAcceptedCheckbox").disabled = isLocked;

  document.getElementById("tenantSignCheckbox").checked = isLocked || Boolean(state.planA.tenantSigned);
  document.getElementById("landlordSignCheckbox").checked = isLocked || Boolean(state.planA.landlordSigned);
  document.getElementById("tenantSignCheckbox").disabled = isLocked || !isTenant;
  document.getElementById("landlordSignCheckbox").disabled = isLocked || !isLandlord;

  document.getElementById("newRoomInput").disabled = isLocked || !isTenant;
  document.getElementById("addRoomBtn").disabled = isLocked || !isTenant;
  document.getElementById("flawTitleInput").disabled = isLocked || !isTenant;
  document.getElementById("flawCloseUpInput").disabled = isLocked || !isTenant;
  document.getElementById("flawWideShotInput").disabled = isLocked || !isTenant;
  document.getElementById("flawNoteInput").disabled = isLocked || !isTenant;
  document.getElementById("addFlawBtn").disabled = isLocked || !isTenant;

  const badge = document.getElementById("planALockBadge");
  const lockBtn = document.getElementById("lockMoveInBtn");
  if (isLocked) {
    badge.textContent = "Locked";
    badge.classList.add("is-locked");
    lockBtn.textContent = "Move-in record locked";
    lockBtn.disabled = true;
    return;
  }

  badge.textContent = "Draft";
  badge.classList.remove("is-locked");
  lockBtn.textContent = "Lock and sign move-in record";
  lockBtn.disabled = !(state.planA.rulesAccepted && state.planA.tenantSigned && state.planA.landlordSigned);
}

// Slide the before/after divider across the photo stage
function updateSliderPosition(percent) {
  const stage = document.getElementById("compareStage");
  const beforeWrap = document.getElementById("compareBeforeWrap");
  const beforeImg = document.getElementById("compareBeforeImg");
  const divider = document.getElementById("compareDivider");
  const label = document.getElementById("compareSliderPercent");

  const value = Math.max(0, Math.min(100, Number(percent)));
  beforeWrap.style.width = value + "%";
  divider.style.left = value + "%";
  label.textContent = value + "% / " + (100 - value) + "%";
  if (stage.clientWidth > 0) {
    beforeImg.style.width = stage.clientWidth + "px";
  }
}

// Show Move-out photos and outcome summary cards
function drawMoveOutCompare(state) {
  const items = state.planA.moveOutItems;
  const select = document.getElementById("moveOutItemSelect");
  const isLandlord = getCurrentRole() === "landlord";

  select.innerHTML = "";
  let activeItem = items[0] || null;
  for (let i = 0; i < items.length; i++) {
    const opt = document.createElement("option");
    opt.value = items[i].id;
    opt.textContent = items[i].roomName + " — " + items[i].item;
    if (items[i].id === state.planA.selectedMoveOutId) {
      opt.selected = true;
      activeItem = items[i];
    }
    select.appendChild(opt);
  }

  if (activeItem) {
    document.getElementById("compareBeforeImg").src = resolvePhotoUrl(activeItem.beforePhoto, "move-in-sample.svg");
    document.getElementById("compareAfterImg").src = resolvePhotoUrl(activeItem.afterPhoto, "move-out-sample.svg");
    document.getElementById("verdictTenantBtn").classList.toggle("is-selected", activeItem.outcome === "tenant_pays");
    document.getElementById("verdictLandlordBtn").classList.toggle("is-selected", activeItem.outcome === "landlord_bears");
    document.getElementById("verdictSharedBtn").classList.toggle("is-selected", activeItem.outcome === "shared");
  }

  document.getElementById("moveOutRetakeInput").disabled = !isLandlord;
  document.getElementById("verdictTenantBtn").disabled = !isLandlord;
  document.getElementById("verdictLandlordBtn").disabled = !isLandlord;
  document.getElementById("verdictSharedBtn").disabled = !isLandlord;

  const grid = document.getElementById("moveOutOutcomesGrid");
  grid.innerHTML = "";
  for (let j = 0; j < items.length; j++) {
    const item = items[j];
    const card = document.createElement("article");
    card.className = "outcome-card";
    card.innerHTML = "<h4 class=\"outcome-item-title\">" + item.item + "</h4><p class=\"outcome-amount tabular-amount\">" + formatRupees(item.fairShare) + "</p><p class=\"caption-text\">" + item.reason + "</p>";
    grid.appendChild(card);
  }

  updateSliderPosition(document.getElementById("compareSliderInput").value);
}

// Refresh all Plan A sections from localStorage
function drawPlanA() {
  const state = loadState();
  drawRoomList(state);
  drawSelectedRoomFlaws(state);
  drawRulesAndSignOff(state);
  drawMoveOutCompare(state);
}

// Update the selected move-out item verdict (Landlord only)
function setMoveOutVerdict(outcomeValue) {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  const items = state.planA.moveOutItems;
  for (let i = 0; i < items.length; i++) {
    if (items[i].id === state.planA.selectedMoveOutId) {
      items[i].outcome = outcomeValue;
      if (outcomeValue === "tenant_pays") {
        items[i].fairShare = items[i].claimedAmount;
      } else if (outcomeValue === "landlord_bears") {
        items[i].fairShare = 0;
      } else {
        items[i].fairShare = calculateFairShare(items[i].claimedAmount, 36, 24);
      }
    }
  }
  syncPlanAToSettlement(state);
  saveState(state);
  drawMoveOutCompare(state);
}

// Wire step tab buttons
document.getElementById("planAStep1Tab").addEventListener("click", function () { showPlanAStep(1); });
document.getElementById("planAStep2Tab").addEventListener("click", function () { showPlanAStep(2); });
document.getElementById("planAStep3Tab").addEventListener("click", function () { showPlanAStep(3); });
document.getElementById("toPlanAStep2Btn").addEventListener("click", function () { showPlanAStep(2); });
document.getElementById("toPlanAStep3Btn").addEventListener("click", function () { showPlanAStep(3); });

// Read close-up image with FileReader when selected
document.getElementById("flawCloseUpInput").addEventListener("change", function () {
  const file = this.files[0];
  if (!file) {
    closeUpPhotoData = "";
    return;
  }
  document.getElementById("flawCloseUpPreview").textContent = "Selected: " + file.name;
  const reader = new FileReader();
  reader.onload = function (event) {
    closeUpPhotoData = event.target.result;
  };
  reader.readAsDataURL(file);
});

// Read wide-shot image with FileReader when selected
document.getElementById("flawWideShotInput").addEventListener("change", function () {
  const file = this.files[0];
  if (!file) {
    wideShotPhotoData = "";
    return;
  }
  document.getElementById("flawWideShotPreview").textContent = "Selected: " + file.name;
  const reader = new FileReader();
  reader.onload = function (event) {
    wideShotPhotoData = event.target.result;
  };
  reader.readAsDataURL(file);
});

// Add a new room (Tenant only)
document.getElementById("addRoomForm").addEventListener("submit", function (event) {
  event.preventDefault();
  if (getCurrentRole() !== "tenant") {
    return;
  }
  const input = document.getElementById("newRoomInput");
  const name = input.value.trim();
  if (!name) {
    return;
  }
  const state = loadState();
  const id = "room-" + Date.now();
  state.planA.rooms.push({ id: id, name: name, flaws: [] });
  state.planA.selectedRoomId = id;
  saveState(state);
  input.value = "";
  drawPlanA();
});

// Add a new flaw to the selected room (Tenant only)
document.getElementById("addFlawForm").addEventListener("submit", function (event) {
  event.preventDefault();
  if (getCurrentRole() !== "tenant") {
    return;
  }
  const titleInput = document.getElementById("flawTitleInput");
  const title = titleInput.value.trim();
  if (!title) {
    return;
  }
  const state = loadState();
  const room = getSelectedRoom(state);
  if (!room) {
    return;
  }
  room.flaws.push({
    id: "flaw-" + Date.now(),
    title: title,
    closeUp: closeUpPhotoData,
    wideShot: wideShotPhotoData,
    landlordDecision: "pending",
    note: document.getElementById("flawNoteInput").value.trim(),
    landlordNote: ""
  });
  saveState(state);
  this.reset();
  closeUpPhotoData = "";
  wideShotPhotoData = "";
  document.getElementById("flawCloseUpPreview").textContent = "";
  document.getElementById("flawWideShotPreview").textContent = "";
  drawPlanA();
});

// Save rules and role sign-off checkbox changes
document.getElementById("rulesAcceptedCheckbox").addEventListener("change", function () {
  const state = loadState();
  state.planA.rulesAccepted = this.checked;
  saveState(state);
  drawRulesAndSignOff(state);
});

document.getElementById("tenantSignCheckbox").addEventListener("change", function () {
  if (getCurrentRole() !== "tenant") {
    return;
  }
  const state = loadState();
  state.planA.tenantSigned = this.checked;
  saveState(state);
  drawRulesAndSignOff(state);
});

document.getElementById("landlordSignCheckbox").addEventListener("change", function () {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const state = loadState();
  state.planA.landlordSigned = this.checked;
  saveState(state);
  drawRulesAndSignOff(state);
});

document.getElementById("lockMoveInBtn").addEventListener("click", function () {
  const state = loadState();
  if (!state.planA.rulesAccepted || !state.planA.tenantSigned || !state.planA.landlordSigned) {
    return;
  }
  state.planA.signedByBoth = true;
  syncPlanAToSettlement(state);
  saveState(state);
  drawPlanA();
});

// Move-out item selector, photo upload, and slider events
document.getElementById("moveOutItemSelect").addEventListener("change", function () {
  const state = loadState();
  state.planA.selectedMoveOutId = this.value;
  saveState(state);
  drawMoveOutCompare(state);
});

document.getElementById("moveOutRetakeInput").addEventListener("change", function () {
  if (getCurrentRole() !== "landlord") {
    return;
  }
  const file = this.files[0];
  if (!file) {
    return;
  }
  const reader = new FileReader();
  reader.onload = function (event) {
    const state = loadState();
    const items = state.planA.moveOutItems;
    for (let i = 0; i < items.length; i++) {
      if (items[i].id === state.planA.selectedMoveOutId) {
        items[i].afterPhoto = event.target.result;
      }
    }
    saveState(state);
    drawMoveOutCompare(state);
  };
  reader.readAsDataURL(file);
});

document.getElementById("compareSliderInput").addEventListener("input", function () {
  updateSliderPosition(this.value);
});

document.getElementById("verdictTenantBtn").addEventListener("click", function () { setMoveOutVerdict("tenant_pays"); });
document.getElementById("verdictLandlordBtn").addEventListener("click", function () { setMoveOutVerdict("landlord_bears"); });
document.getElementById("verdictSharedBtn").addEventListener("click", function () { setMoveOutVerdict("shared"); });

// Start Plan A when signed in
if (getCurrentRole() !== "") {
  applyRoleVisibility();
  drawPlanA();
  showPlanAStep(1);
}
