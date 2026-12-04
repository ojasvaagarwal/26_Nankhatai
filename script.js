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

// Select Plan A UI elements from the DOM
const planALockBadge = document.getElementById("planALockBadge");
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
const flawNoteInput = document.getElementById("flawNoteInput");
const rulesAcceptedCheckbox = document.getElementById("rulesAcceptedCheckbox");
const tenantSignCheckbox = document.getElementById("tenantSignCheckbox");
const landlordSignCheckbox = document.getElementById("landlordSignCheckbox");
const signOffStatusText = document.getElementById("signOffStatusText");
const lockMoveInBtn = document.getElementById("lockMoveInBtn");

// Track active room selection and pending photo uploads in memory
let selectedRoomId = "room-living";
let pendingCloseUpData = "";
let pendingWideShotData = "";

// Build sample demo data for Plan A, Plan B, and settlement ledger
function getDemoCase() {
  const repaintFairShare = calculateFairShare(7500, 36, 24);
  return {
    currentView: "entry",
    depositTotal: 100000,
    planA: {
      rulesAccepted: false,
      signedByBoth: false,
      tenantSigned: false,
      landlordSigned: false,
      graceWindowDays: 7,
      rooms: [
        {
          id: "room-living",
          name: "Living Room",
          flaws: [
            {
              id: "flaw-1",
              title: "Hairline plaster crack near window",
              closeUp: "",
              wideShot: "",
              landlordDecision: "accept",
              note: "Pre-existing mark recorded at move-in."
            }
          ]
        },
        {
          id: "room-bedroom",
          name: "Master Bedroom",
          flaws: [
            {
              id: "flaw-2",
              title: "Scuff mark behind door",
              closeUp: "",
              wideShot: "",
              landlordDecision: "accept",
              note: "Minor wall mark noted before key handover."
            }
          ]
        }
      ]
    },
    planB: {
      claims: [
        {
          id: "claim-repainting",
          item: "Full flat repainting",
          claimedAmount: 9000,
          reviewerFairPrice: 7500,
          assumedLifeMonths: 36,
          usedMonths: 24,
          fairShare: repaintFairShare,
          proofGrade: "Supporting",
          verdict: "Partly fair",
          responsibility: "Shared",
          reason: "Paint has 12 of 36 months left on a 7500 rupee base price.",
          landlordEvidence: "Move-out wall photo and local painter quote for 9000 rupees.",
          tenantEvidence: "Dated stay message noting minor wall marks at move-in.",
          evidenceRevealed: true,
          checks: {
            existence: "Confirmed on south living room wall.",
            nature: "Mix of normal wear and extra scuffs.",
            responsibility: "Shared under 36-month paint lifespan.",
            price: "Reviewer fair price is 7500 rupees."
          }
        },
        {
          id: "claim-balcony-glass",
          item: "Cracked balcony door glass",
          claimedAmount: 3200,
          reviewerFairPrice: 3200,
          assumedLifeMonths: 60,
          usedMonths: 0,
          fairShare: 3200,
          proofGrade: "Strong",
          verdict: "Fair",
          responsibility: "Tenant pays",
          reason: "Dated repair photo confirms accidental damage during stay.",
          landlordEvidence: "Clear close-up photo and glass vendor invoice.",
          tenantEvidence: "Tenant acknowledges accidental handle impact.",
          evidenceRevealed: true,
          checks: {
            existence: "Confirmed broken corner pane.",
            nature: "Accidental damage, not normal wear.",
            responsibility: "Tenant pays full replacement.",
            price: "Vendor bill matches standard 3200 rupee rate."
          }
        },
        {
          id: "claim-tap-washer",
          item: "Bathroom tap washer replacement",
          claimedAmount: 1500,
          reviewerFairPrice: 0,
          assumedLifeMonths: 24,
          usedMonths: 24,
          fairShare: 0,
          proofGrade: "Strong",
          verdict: "Not fair",
          responsibility: "Landlord bears",
          reason: "Routine plumbing seal wear after full 24-month lifespan.",
          landlordEvidence: "Plumber receipt for routine washer change.",
          tenantEvidence: "Chat log reporting slow drip in month 22.",
          evidenceRevealed: true,
          checks: {
            existence: "Confirmed worn rubber washer.",
            nature: "Normal wear and tear.",
            responsibility: "Landlord bears routine maintenance.",
            price: "Tenant share is 0 rupees."
          }
        },
        {
          id: "claim-cabinet-hinge",
          item: "Kitchen cabinet hinge alignment",
          claimedAmount: 1800,
          reviewerFairPrice: 1800,
          assumedLifeMonths: 48,
          usedMonths: 24,
          fairShare: 900,
          proofGrade: "Supporting",
          verdict: "Partly fair",
          responsibility: "Shared",
          reason: "Hinges have 24 of 48 months left on an 1800 rupee repair.",
          landlordEvidence: "Move-out cabinet photo and carpenter estimate.",
          tenantEvidence: "Note that one screw was loose during move-in week.",
          evidenceRevealed: true,
          checks: {
            existence: "Confirmed misaligned upper cabinet door.",
            nature: "Partial wear plus heavy use.",
            responsibility: "Shared equally by both sides.",
            price: "Fair share is 900 rupees."
          }
        }
      ]
    },
    settlementItems: [
      {
        id: "claim-repainting",
        item: "Full flat repainting",
        proofGrade: "Supporting",
        verdict: "Partly fair",
        responsibility: "Shared",
        reason: "12 of 36 months remaining on 7500 rupee base price.",
        claimedAmount: 9000,
        fairShare: repaintFairShare
      },
      {
        id: "claim-balcony-glass",
        item: "Cracked balcony door glass",
        proofGrade: "Strong",
        verdict: "Fair",
        responsibility: "Tenant pays",
        reason: "Confirmed accidental damage during tenancy.",
        claimedAmount: 3200,
        fairShare: 3200
      },
      {
        id: "claim-tap-washer",
        item: "Bathroom tap washer replacement",
        proofGrade: "Strong",
        verdict: "Not fair",
        responsibility: "Landlord bears",
        reason: "Routine wear after full 24-month lifespan.",
        claimedAmount: 1500,
        fairShare: 0
      },
      {
        id: "claim-cabinet-hinge",
        item: "Kitchen cabinet hinge alignment",
        proofGrade: "Supporting",
        verdict: "Partly fair",
        responsibility: "Shared",
        reason: "24 of 48 months remaining on 1800 rupee repair.",
        claimedAmount: 1800,
        fairShare: 900
      }
    ],
    settlementSignedByBoth: false
  };
}

// Compute depreciated tenant share from fair price and remaining lifespan
function calculateFairShare(price, lifeMonths, usedMonths) {
  if (typeof price !== "number" || typeof lifeMonths !== "number" || typeof usedMonths !== "number") {
    console.log("Invalid number input for calculateFairShare.");
    return 0;
  }
  if (price <= 0 || lifeMonths <= 0) {
    return 0;
  }
  let safeUsedMonths = usedMonths;
  if (safeUsedMonths < 0) {
    safeUsedMonths = 0;
  }
  if (safeUsedMonths >= lifeMonths) {
    return 0;
  }
  const remainingMonths = lifeMonths - safeUsedMonths;
  const rawShare = (price * remainingMonths) / lifeMonths;
  return Math.round(rawShare);
}

// Load saved state from localStorage or seed demo data
function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return getDemoCase();
  }
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object") {
    console.log("Invalid saved state format, resetting to demo case.");
    return getDemoCase();
  }
  return parsed;
}

// Save application state to localStorage as JSON
function saveState(state) {
  if (!state || typeof state !== "object") {
    console.log("Cannot save invalid state object.");
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.log("Could not save state to localStorage.");
  }
}

// Build default state object when no saved state exists
function createDefaultState() {
  return getDemoCase();
}

// Read saved state from localStorage safely
function readSavedState() {
  return loadState();
}

// Write current state to localStorage
function writeSavedState(state) {
  saveState(state);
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

// Render the compact Linear-style room list in Plan A
function renderRoomList(state) {
  const rooms = state.planA.rooms;
  roomList.innerHTML = "";
  roomCountLabel.textContent = `${rooms.length} rooms`;

  if (rooms.length === 0) {
    return;
  }

  let activeRoom = findRoomById(rooms, selectedRoomId);
  if (!activeRoom) {
    activeRoom = rooms[0];
    selectedRoomId = activeRoom.id;
  }

  // Build one button row per room
  rooms.forEach(function (room) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "room-row-btn";
    if (room.id === selectedRoomId) {
      btn.classList.add("is-selected");
    }

    const nameSpan = document.createElement("span");
    nameSpan.textContent = room.name;

    const metaSpan = document.createElement("span");
    metaSpan.className = "room-row-meta";
    metaSpan.textContent = `${room.flaws.length} flaws • ${getRoomStatusLabel(room)}`;

    btn.appendChild(nameSpan);
    btn.appendChild(metaSpan);

    // Select this room when clicked
    btn.addEventListener("click", function () {
      selectedRoomId = room.id;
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
  const activeRoom = findRoomById(rooms, selectedRoomId);
  const isLocked = state.planA.signedByBoth;

  flawList.innerHTML = "";
  if (!activeRoom) {
    selectedRoomTitle.textContent = "Select a room";
    selectedRoomSummary.textContent = "";
    return;
  }

  selectedRoomTitle.textContent = activeRoom.name;
  selectedRoomSummary.textContent = `${activeRoom.flaws.length} recorded flaws`;

  if (activeRoom.flaws.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "section-note";
    emptyMsg.textContent = "No pre-existing flaws recorded in this room yet.";
    flawList.appendChild(emptyMsg);
    return;
  }

  // Render each flaw card with photo pair, decision toggles, and note input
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

    // Mark flaw as accepted by landlord
    acceptBtn.addEventListener("click", function () {
      const currentState = loadState();
      const targetRoom = findRoomById(currentState.planA.rooms, selectedRoomId);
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

    // Mark flaw as disputed by landlord
    disputeBtn.addEventListener("click", function () {
      const currentState = loadState();
      const targetRoom = findRoomById(currentState.planA.rooms, selectedRoomId);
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

    actions.appendChild(acceptBtn);
    actions.appendChild(disputeBtn);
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

    // Persist note edits immediately to localStorage
    noteInput.addEventListener("change", function () {
      const currentState = loadState();
      const targetRoom = findRoomById(currentState.planA.rooms, selectedRoomId);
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

// Render the full Plan A move-in handshake workspace
function renderPlanA() {
  const state = loadState();
  renderRoomList(state);
  renderSelectedRoom(state);
  renderPlanASignOff(state);
}

// Show only the selected view container
function renderView(viewName) {
  entryGateView.classList.add("is-hidden");
  planAView.classList.add("is-hidden");
  planBView.classList.add("is-hidden");
  settlementView.classList.add("is-hidden");

  if (viewName === "planA") {
    planAView.classList.remove("is-hidden");
    renderPlanA();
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

// Read selected close-up image file with FileReader
flawCloseUpInput.addEventListener("change", function () {
  const file = flawCloseUpInput.files[0];
  if (!file) {
    pendingCloseUpData = "";
    return;
  }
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
    return;
  }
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
  selectedRoomId = newRoomId;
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
  const activeRoom = findRoomById(state.planA.rooms, selectedRoomId);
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
  saveState(state);
  renderPlanA();
});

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

// Return to entry gate from Plan A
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
