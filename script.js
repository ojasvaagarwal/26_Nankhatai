// Storage key for persisting app state in localStorage
const STORAGE_KEY = "handshakeAppState";

// Select view containers from the DOM
const overviewView = document.getElementById("overviewView");
const entryGateView = document.getElementById("entryGateView");
const planAView = document.getElementById("planAView");
const planBView = document.getElementById("planBView");
const settlementView = document.getElementById("settlementView");

// Select navigation buttons from the DOM
const brandHomeLink = document.getElementById("brandHomeLink");
const navStartCaseBtn = document.getElementById("navStartCaseBtn");
const overviewStartBtn = document.getElementById("overviewStartBtn");
const bannerChoosePathBtn = document.getElementById("bannerChoosePathBtn");
const navLinks = document.querySelectorAll(".nav-link");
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
const toSettlementFromPlanABtn = document.getElementById("toSettlementFromPlanABtn");
const moveOutOutcomesGrid = document.getElementById("moveOutOutcomesGrid");

// Track active room selection and pending photo uploads in memory
let selectedRoomId = "room-living";
let pendingCloseUpData = "";
let pendingWideShotData = "";

// Build sample demo data for Plan A, Plan B, and settlement ledger
function getDemoCase() {
  const repaintFairShare = calculateFairShare(7500, 36, 24);
  return {
    currentView: "overview",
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

// Return sample SVG data URLs for move-in and move-out comparison
function getSampleComparisonPhotos() {
  const beforeSvg = "data:image/svg+xml;utf8," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'>" +
    "<rect width='640' height='360' fill='#FAF7FA'/>" +
    "<rect x='36' y='28' width='568' height='304' rx='8' fill='#FFFFFF' stroke='#EADDE9' stroke-width='2'/>" +
    "<rect x='90' y='70' width='180' height='150' fill='#F3EEF3' stroke='#6C5870' stroke-width='2'/>" +
    "<line x1='380' y1='130' x2='410' y2='155' stroke='#6C5870' stroke-width='2' stroke-linecap='round'/>" +
    "<text x='56' y='308' font-family='sans-serif' font-size='20' fill='#2B1830'>Move-in: Minor hairline mark only</text>" +
    "</svg>"
  );
  const afterSvg = "data:image/svg+xml;utf8," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'>" +
    "<rect width='640' height='360' fill='#F6EEF5'/>" +
    "<rect x='36' y='28' width='568' height='304' rx='8' fill='#FFFFFF' stroke='#EADDE9' stroke-width='2'/>" +
    "<rect x='90' y='70' width='180' height='150' fill='#F3EEF3' stroke='#6C5870' stroke-width='2'/>" +
    "<path d='M365 110 L430 165 M395 105 L445 148 M350 150 L420 185' stroke='#B3303A' stroke-width='4' stroke-linecap='round'/>" +
    "<text x='56' y='308' font-family='sans-serif' font-size='20' fill='#B3303A'>Move-out: Fresh deep wall gouge</text>" +
    "</svg>"
  );
  return {
    before: beforeSvg,
    after: afterSvg
  };
}

// Build default move-out comparison items showing all three outcomes
function getDefaultMoveOutItems() {
  const photos = getSampleComparisonPhotos();
  return [
    {
      id: "mo-glass",
      roomName: "Living Room",
      item: "Cracked balcony handle latch",
      outcome: "tenant_pays",
      claimedAmount: 1800,
      fairShare: 1800,
      reason: "New break absent at move-in; tenant pays repair.",
      beforePhoto: photos.before,
      afterPhoto: photos.after
    },
    {
      id: "mo-paint",
      roomName: "Master Bedroom",
      item: "Normal wall fading near window",
      outcome: "landlord_bears",
      claimedAmount: 4500,
      fairShare: 0,
      reason: "Routine sunlight wear and tear; landlord bears cost.",
      beforePhoto: photos.before,
      afterPhoto: photos.before
    },
    {
      id: "mo-repaint",
      roomName: "Living Room",
      item: "South wall repainting after 24 months",
      outcome: "shared",
      claimedAmount: 9000,
      fairShare: 2500,
      reason: "12 of 36 paint months left on 7500 rupee base.",
      beforePhoto: photos.before,
      afterPhoto: photos.after
    }
  ];
}

// Ensure move-out state and settlement items exist
function ensureMoveOutState(state) {
  if (!state.planA.moveOutItems || state.planA.moveOutItems.length === 0) {
    state.planA.moveOutItems = getDefaultMoveOutItems();
  }
  if (!state.planA.selectedMoveOutId) {
    state.planA.selectedMoveOutId = state.planA.moveOutItems[0].id;
  }
  syncMoveOutToSettlement(state);
}

// Sync Plan A move-out verdicts into state.settlementItems
function syncMoveOutToSettlement(state) {
  const kept = state.settlementItems.filter(function (entry) {
    return entry.source !== "planA";
  });
  state.planA.moveOutItems.forEach(function (item) {
    let verdictText = "Partly fair";
    if (item.outcome === "tenant_pays") {
      verdictText = "Fair";
    } else if (item.outcome === "landlord_bears") {
      verdictText = "Not fair";
    }
    kept.push({
      id: item.id,
      source: "planA",
      item: item.roomName + ": " + item.item,
      proofGrade: state.planA.signedByBoth ? "Strong" : "Supporting",
      verdict: verdictText,
      outcome: item.outcome,
      claimedAmount: item.claimedAmount,
      fairShare: item.fairShare,
      reason: item.reason
    });
  });
  state.settlementItems = kept;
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
  ensureMoveOutState(state);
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
    compareBeforeImg.src = activeItem.beforePhoto;
    compareAfterImg.src = activeItem.afterPhoto;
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
    amount.textContent = "₹" + item.fairShare.toLocaleString("en-IN");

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

// Update active state on top navigation links
function updateNavActiveState(viewName) {
  navLinks.forEach(function (link) {
    const target = link.getAttribute("data-nav");
    link.classList.toggle("is-active", target === viewName);
  });
}

// Show only the selected view container
function renderView(viewName) {
  overviewView.classList.add("is-hidden");
  entryGateView.classList.add("is-hidden");
  planAView.classList.add("is-hidden");
  planBView.classList.add("is-hidden");
  settlementView.classList.add("is-hidden");

  if (viewName === "entry") {
    entryGateView.classList.remove("is-hidden");
  } else if (viewName === "planA") {
    planAView.classList.remove("is-hidden");
    renderPlanA();
  } else if (viewName === "planB") {
    planBView.classList.remove("is-hidden");
    renderPlanB();
  } else if (viewName === "settlement") {
    settlementView.classList.remove("is-hidden");
    renderSettlementSheet();
  } else {
    overviewView.classList.remove("is-hidden");
    viewName = "overview";
  }

  updateNavActiveState(viewName);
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

// Route to overview landing when brand logo is clicked
brandHomeLink.addEventListener("click", function (event) {
  event.preventDefault();
  navigateTo("overview");
});

// Route topbar links to matching views
navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    const targetView = link.getAttribute("data-nav");
    if (targetView) {
      navigateTo(targetView);
    }
  });
});

// Route topbar Start a case button to path chooser
navStartCaseBtn.addEventListener("click", function () {
  navigateTo("entry");
});

// Route overview primary button to path chooser
overviewStartBtn.addEventListener("click", function () {
  navigateTo("entry");
});

// Route bottom banner button to path chooser
bannerChoosePathBtn.addEventListener("click", function () {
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

// Select Plan B elements from the DOM
const addClaimForm = document.getElementById("addClaimForm");
const claimItemInput = document.getElementById("claimItemInput");
const claimAmountInput = document.getElementById("claimAmountInput");
const claimQuoteInput = document.getElementById("claimQuoteInput");
const claimPhotoInput = document.getElementById("claimPhotoInput");
const planBClaimsList = document.getElementById("planBClaimsList");
const claimsCountBadge = document.getElementById("claimsCountBadge");

// Hold pending claim photo data URL before form submission
let pendingClaimPhotoData = "";

// Return to entry gate from Plan B
backFromPlanBBtn.addEventListener("click", function () {
  navigateTo("entry");
});

// Return to entry gate from Settlement placeholder
backFromSettlementBtn.addEventListener("click", function () {
  navigateTo("entry");
});

// Scroll smoothly to move-out comparison section
openMoveOutBtn.addEventListener("click", function () {
  moveOutSection.scrollIntoView({ behavior: "smooth" });
});

// Switch active move-out item in comparison slider
moveOutItemSelect.addEventListener("change", function () {
  const state = loadState();
  ensureMoveOutState(state);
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
    ensureMoveOutState(state);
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
  ensureMoveOutState(state);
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
  syncMoveOutToSettlement(state);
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

// Navigate to Settlement Sheet from Plan A move-out section
toSettlementFromPlanABtn.addEventListener("click", function () {
  navigateTo("settlement");
});

// Map verdict label to semantic CSS class
function getVerdictBadgeClass(verdict) {
  if (verdict === "Fair") {
    return "verdict-ok";
  }
  if (verdict === "Partly fair") {
    return "verdict-warn";
  }
  if (verdict === "Not fair") {
    return "verdict-bad";
  }
  return "verdict-muted";
}

// Sync Plan B claim verdicts into state.settlementItems
function syncPlanBToSettlement(state) {
  const claimIds = state.planB.claims.map(function (c) {
    return c.id;
  });
  const kept = state.settlementItems.filter(function (entry) {
    return entry.source !== "planB" && claimIds.indexOf(entry.id) === -1;
  });
  state.planB.claims.forEach(function (claim) {
    kept.push({
      id: claim.id,
      source: "planB",
      item: claim.item,
      proofGrade: claim.proofGrade,
      verdict: claim.verdict,
      responsibility: claim.responsibility || "Shared",
      reason: claim.reason || claim.quote || "Reviewed under Plan B 4-check trial.",
      claimedAmount: claim.claimedAmount,
      fairShare: claim.fairShare
    });
  });
  state.settlementItems = kept;
}

// Grade evidence and update 4-check verdict when blind evidence is revealed
function evaluateClaimEvidence(claim) {
  const hasLandlord = Boolean(claim.landlordEvidence && claim.landlordEvidence.trim());
  const hasTenant = Boolean(claim.tenantEvidence && claim.tenantEvidence.trim());
  const lifeMonths = claim.assumedLifeMonths || 36;
  const usedMonths = claim.usedMonths || 12;
  const basePrice = claim.reviewerFairPrice || claim.claimedAmount;

  if (hasLandlord && hasTenant) {
    claim.proofGrade = "Strong";
    if (claim.verdict === "Unproven") {
      claim.verdict = "Partly fair";
      claim.responsibility = "Shared";
      claim.fairShare = calculateFairShare(basePrice, lifeMonths, usedMonths);
    }
  } else if (hasLandlord || hasTenant || claim.photo) {
    claim.proofGrade = "Supporting";
    if (claim.verdict === "Unproven") {
      claim.verdict = "Partly fair";
      claim.responsibility = "Shared";
      claim.fairShare = calculateFairShare(basePrice, lifeMonths, usedMonths);
    }
  } else {
    claim.proofGrade = "Claim only";
    claim.verdict = "Unproven";
    claim.responsibility = "Unproven";
    claim.fairShare = 0;
  }

  claim.checks = {
    existence: hasLandlord || claim.photo ? "Damage photo or landlord note provided." : "No move-out photo or damage proof yet.",
    nature: hasTenant ? "Tenant past note reviewed alongside claim." : "Needs move-in context to separate wear from damage.",
    responsibility: claim.responsibility + " (" + claim.proofGrade + " proof).",
    price: claim.priceDisputed ? "Price disputed — ready for Price Check." : "Claimed " + formatRupees(claim.claimedAmount) + ", fair share " + formatRupees(claim.fairShare) + "."
  };
}

// Build a single check item box for the 4-check grid
function createCheckBox(labelText, valueText) {
  const box = document.createElement("div");
  box.className = "check-item";
  const label = document.createElement("p");
  label.className = "check-label";
  label.textContent = labelText;
  const value = document.createElement("p");
  value.className = "check-value";
  value.textContent = valueText;
  box.appendChild(label);
  box.appendChild(value);
  return box;
}

// Build blind evidence column for landlord or tenant
function createBlindSideCard(sideTitle, savedValue, onSave) {
  const sideCard = document.createElement("div");
  sideCard.className = "blind-side-card";

  const heading = document.createElement("h4");
  heading.className = "sub-heading";
  heading.textContent = sideTitle;
  sideCard.appendChild(heading);

  if (savedValue && savedValue.trim()) {
    const savedMsg = document.createElement("p");
    savedMsg.className = "caption-text";
    savedMsg.textContent = "Saved blindly — hidden until both sides reveal.";
    sideCard.appendChild(savedMsg);
  } else {
    const inputRow = document.createElement("div");
    inputRow.className = "blind-input-row";
    const input = document.createElement("input");
    input.type = "text";
    input.className = "text-input";
    input.placeholder = "Add past photo note or dated message";
    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn-secondary";
    saveBtn.textContent = "Save blindly";
    saveBtn.addEventListener("click", function () {
      const text = input.value.trim();
      if (!text) {
        console.log("Enter evidence text before saving.");
        return;
      }
      onSave(text);
    });
    inputRow.appendChild(input);
    inputRow.appendChild(saveBtn);
    sideCard.appendChild(inputRow);
  }
  return sideCard;
}

// Render all Plan B claim cards from state
function renderPlanB() {
  const state = loadState();
  const claims = state.planB.claims || [];
  claimsCountBadge.textContent = claims.length + (claims.length === 1 ? " claim" : " claims");
  planBClaimsList.innerHTML = "";

  if (claims.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "section-note";
    emptyMsg.textContent = "No claims added yet.";
    planBClaimsList.appendChild(emptyMsg);
    return;
  }

  claims.forEach(function (claim) {
    const card = document.createElement("article");
    card.className = "claim-card";

    // Card header with item title, rupee amounts, grade tag, and verdict stamp
    const topRow = document.createElement("div");
    topRow.className = "claim-card-top";

    const titleGroup = document.createElement("div");
    titleGroup.className = "claim-title-group";
    const titleEl = document.createElement("h4");
    titleEl.className = "claim-item-title";
    titleEl.textContent = claim.item;
    const amountEl = document.createElement("p");
    amountEl.className = "claim-amount-line";
    amountEl.textContent = "Claimed: " + formatRupees(claim.claimedAmount) + " · Fair share: " + formatRupees(claim.fairShare || 0);
    titleGroup.appendChild(titleEl);
    titleGroup.appendChild(amountEl);

    const statusGroup = document.createElement("div");
    statusGroup.className = "claim-status-group";
    const gradeEl = document.createElement("span");
    gradeEl.className = "grade-tag";
    gradeEl.textContent = claim.proofGrade || "Claim only";
    const verdictEl = document.createElement("span");
    verdictEl.className = "verdict-badge verdict-stamp " + getVerdictBadgeClass(claim.verdict);
    verdictEl.textContent = claim.verdict || "Unproven";
    statusGroup.appendChild(gradeEl);
    statusGroup.appendChild(verdictEl);

    topRow.appendChild(titleGroup);
    topRow.appendChild(statusGroup);
    card.appendChild(topRow);

    // Optional uploaded move-out photo
    if (claim.photo) {
      const photoWrap = document.createElement("div");
      photoWrap.className = "photo-frame claim-photo-wrap";
      const img = document.createElement("img");
      img.className = "photo-img";
      img.src = claim.photo;
      img.alt = "Move-out photo for " + claim.item;
      photoWrap.appendChild(img);
      card.appendChild(photoWrap);
    }

    // Blind evidence submission before reveal, or 4-check breakdown after reveal
    if (!claim.evidenceRevealed) {
      const blindBox = document.createElement("div");
      blindBox.className = "blind-evidence-box";

      const blindHead = document.createElement("p");
      blindHead.className = "caption-text";
      blindHead.textContent = "Blind evidence step: both sides submit past proof before reveal.";
      blindBox.appendChild(blindHead);

      const blindGrid = document.createElement("div");
      blindGrid.className = "blind-evidence-grid";
      blindGrid.appendChild(createBlindSideCard("Landlord evidence", claim.landlordEvidence, function (text) {
        const currentState = loadState();
        const target = currentState.planB.claims.find(function (c) { return c.id === claim.id; });
        if (target) {
          target.landlordEvidence = text;
          saveState(currentState);
          renderPlanB();
        }
      }));
      blindGrid.appendChild(createBlindSideCard("Tenant evidence", claim.tenantEvidence, function (text) {
        const currentState = loadState();
        const target = currentState.planB.claims.find(function (c) { return c.id === claim.id; });
        if (target) {
          target.tenantEvidence = text;
          saveState(currentState);
          renderPlanB();
        }
      }));
      blindBox.appendChild(blindGrid);

      const revealBtn = document.createElement("button");
      revealBtn.type = "button";
      revealBtn.className = "btn-secondary";
      revealBtn.textContent = "Reveal both and grade";
      revealBtn.addEventListener("click", function () {
        const currentState = loadState();
        const target = currentState.planB.claims.find(function (c) { return c.id === claim.id; });
        if (target) {
          target.evidenceRevealed = true;
          evaluateClaimEvidence(target);
          syncPlanBToSettlement(currentState);
          saveState(currentState);
          renderPlanB();
        }
      });
      blindBox.appendChild(revealBtn);
      card.appendChild(blindBox);
    } else {
      const revealedGrid = document.createElement("div");
      revealedGrid.className = "revealed-evidence-grid";
      revealedGrid.appendChild(createCheckBox("Landlord submitted", claim.landlordEvidence || "No landlord note added."));
      revealedGrid.appendChild(createCheckBox("Tenant submitted", claim.tenantEvidence || "No tenant note added."));
      card.appendChild(revealedGrid);

      const checksGrid = document.createElement("div");
      checksGrid.className = "checks-grid";
      const checks = claim.checks || {};
      checksGrid.appendChild(createCheckBox("1. Existence", checks.existence || "Pending review"));
      checksGrid.appendChild(createCheckBox("2. Nature", checks.nature || "Pending review"));
      checksGrid.appendChild(createCheckBox("3. Responsibility", checks.responsibility || "Pending review"));
      checksGrid.appendChild(createCheckBox("4. Price", checks.price || "Pending review"));
      card.appendChild(checksGrid);

      const actionsBar = document.createElement("div");
      actionsBar.className = "claim-card-actions";
      const disputeBtn = document.createElement("button");
      disputeBtn.type = "button";
      disputeBtn.className = claim.priceDisputed ? "btn-secondary is-active" : "btn-secondary";
      disputeBtn.textContent = claim.priceDisputed ? "Price disputed (Price Check queued)" : "Dispute price";
      disputeBtn.addEventListener("click", function () {
        const currentState = loadState();
        const target = currentState.planB.claims.find(function (c) { return c.id === claim.id; });
        if (target) {
          target.priceDisputed = !target.priceDisputed;
          currentState.planB.activeClaimId = target.id;
          evaluateClaimEvidence(target);
          syncPlanBToSettlement(currentState);
          saveState(currentState);
          renderPlanB();
        }
      });
      actionsBar.appendChild(disputeBtn);

      const openPriceCheckBtn = document.createElement("button");
      openPriceCheckBtn.type = "button";
      openPriceCheckBtn.className = "btn-secondary";
      openPriceCheckBtn.textContent = "Inspect Price Check";
      openPriceCheckBtn.addEventListener("click", function () {
        const currentState = loadState();
        currentState.planB.activeClaimId = claim.id;
        saveState(currentState);
        renderPriceCheck();
        priceCheckSection.scrollIntoView();
      });
      actionsBar.appendChild(openPriceCheckBtn);
      card.appendChild(actionsBar);
    }

    planBClaimsList.appendChild(card);
  });

  renderPriceCheck();
}

// Read selected move-out photo for new Plan B claim
claimPhotoInput.addEventListener("change", function () {
  const file = claimPhotoInput.files[0];
  if (!file) {
    pendingClaimPhotoData = "";
    return;
  }
  const reader = new FileReader();
  reader.addEventListener("load", function () {
    pendingClaimPhotoData = reader.result;
  });
  reader.readAsDataURL(file);
});

// Add a new Plan B claim card with blind evidence pending
addClaimForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const itemText = claimItemInput.value.trim();
  const amountVal = Number(claimAmountInput.value);
  const quoteText = claimQuoteInput.value.trim();

  if (!itemText || !amountVal || amountVal <= 0 || !quoteText) {
    console.log("Enter valid claim item, amount, and quote.");
    return;
  }

  const state = loadState();
  const newClaim = {
    id: "claim-" + Date.now(),
    item: itemText,
    claimedAmount: amountVal,
    reviewerFairPrice: amountVal,
    assumedLifeMonths: 36,
    usedMonths: 12,
    fairShare: 0,
    quote: quoteText,
    photo: pendingClaimPhotoData,
    proofGrade: "Claim only",
    verdict: "Unproven",
    responsibility: "Unproven",
    reason: quoteText,
    landlordEvidence: "",
    tenantEvidence: "",
    evidenceRevealed: false,
    priceDisputed: false,
    checks: {
      existence: "Waiting for blind evidence reveal.",
      nature: "Waiting for blind evidence reveal.",
      responsibility: "Waiting for blind evidence reveal.",
      price: "Claimed " + formatRupees(amountVal) + "."
    }
  };

  state.planB.claims.unshift(newClaim);
  syncPlanBToSettlement(state);
  saveState(state);

  addClaimForm.reset();
  pendingClaimPhotoData = "";
  renderPlanB();
});

// Select Independent Price Check elements from the DOM
const priceCheckSection = document.getElementById("priceCheckSection");
const priceCheckClaimLabel = document.getElementById("priceCheckClaimLabel");
const priceClaimedDisplay = document.getElementById("priceClaimedDisplay");
const priceFairShareDisplay = document.getElementById("priceFairShareDisplay");
const priceReviewerValue = document.getElementById("priceReviewerValue");
const priceLifeValue = document.getElementById("priceLifeValue");
const priceUsedValue = document.getElementById("priceUsedValue");
const priceRemainingValue = document.getElementById("priceRemainingValue");
const priceFormulaText = document.getElementById("priceFormulaText");
const privateOffersBox = document.getElementById("privateOffersBox");
const privateOffersNote = document.getElementById("privateOffersNote");
const landlordOfferInput = document.getElementById("landlordOfferInput");
const tenantOfferInput = document.getElementById("tenantOfferInput");
const savePrivateOffersBtn = document.getElementById("savePrivateOffersBtn");
const runPriceCheckBtn = document.getElementById("runPriceCheckBtn");
const toSettlementFromPlanBBtn = document.getElementById("toSettlementFromPlanBBtn");

// Store active countdown timer ID so overlapping clicks reset cleanly
let priceCountDownTimer = null;

// Find the active or disputed Plan B claim for Price Check
function getActivePriceCheckClaim(state) {
  const claims = state.planB.claims || [];
  if (claims.length === 0) {
    return null;
  }
  if (state.planB.activeClaimId) {
    const selected = claims.find(function (c) {
      return c.id === state.planB.activeClaimId;
    });
    if (selected) {
      return selected;
    }
  }
  const disputed = claims.find(function (c) {
    return c.priceDisputed === true;
  });
  if (disputed) {
    return disputed;
  }
  return claims[0];
}

// Animate fair tenant share count-down while respecting reduced motion
function animatePriceCountDown(startAmount, endAmount) {
  if (priceCountDownTimer !== null) {
    clearInterval(priceCountDownTimer);
    priceCountDownTimer = null;
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || startAmount === endAmount) {
    priceFairShareDisplay.textContent = formatRupees(endAmount);
    return;
  }
  const totalSteps = 40;
  let currentStep = 0;
  priceFairShareDisplay.textContent = formatRupees(startAmount);
  priceCountDownTimer = setInterval(function () {
    currentStep = currentStep + 1;
    const progress = currentStep / totalSteps;
    const currentValue = Math.round(startAmount + (endAmount - startAmount) * progress);
    priceFairShareDisplay.textContent = formatRupees(currentValue);
    if (currentStep >= totalSteps) {
      clearInterval(priceCountDownTimer);
      priceCountDownTimer = null;
      priceFairShareDisplay.textContent = formatRupees(endAmount);
    }
  }, 30);
}

// Render the Sample Reviewer Report and private offers panel
function renderPriceCheck() {
  const state = loadState();
  const claim = getActivePriceCheckClaim(state);
  if (!claim) {
    priceCheckClaimLabel.textContent = "No claims available";
    return;
  }
  const fairPrice = claim.reviewerFairPrice || claim.claimedAmount;
  const lifeMonths = claim.assumedLifeMonths || 36;
  const usedMonths = typeof claim.usedMonths === "number" ? claim.usedMonths : 0;
  let remainingMonths = lifeMonths - usedMonths;
  if (remainingMonths < 0) {
    remainingMonths = 0;
  }
  const fairShare = calculateFairShare(fairPrice, lifeMonths, usedMonths);

  priceCheckClaimLabel.textContent = "Reviewer Report: " + claim.item;
  priceClaimedDisplay.textContent = formatRupees(claim.claimedAmount);
  priceFairShareDisplay.textContent = formatRupees(fairShare);
  priceReviewerValue.textContent = formatRupees(fairPrice);
  priceLifeValue.textContent = lifeMonths + " months";
  priceUsedValue.textContent = usedMonths + " months";
  priceRemainingValue.textContent = remainingMonths + " months";
  priceFormulaText.textContent = formatRupees(fairPrice) + " × " + remainingMonths + " / " + lifeMonths + " = " + formatRupees(fairShare);

  if (claim.verdict === "Unproven") {
    privateOffersBox.classList.remove("is-hidden");
    landlordOfferInput.value = typeof claim.landlordOffer === "number" ? String(claim.landlordOffer) : "";
    tenantOfferInput.value = typeof claim.tenantOffer === "number" ? String(claim.tenantOffer) : "";
    if (typeof claim.landlordOffer === "number" && typeof claim.tenantOffer === "number") {
      if (claim.tenantOffer >= claim.landlordOffer) {
        const midway = Math.round((claim.landlordOffer + claim.tenantOffer) / 2);
        privateOffersNote.textContent = "Offers crossed. Midway settlement is " + formatRupees(midway) + ".";
      } else {
        privateOffersNote.textContent = "Offers did not cross. A neutral reviewer picks the fairer offer.";
      }
    } else {
      privateOffersNote.textContent = "If offers cross, settlement uses the midway figure. Otherwise a neutral reviewer picks one.";
    }
  } else {
    privateOffersBox.classList.add("is-hidden");
  }
}

// Run Price Check calculation, sync settlement, and animate count-down
runPriceCheckBtn.addEventListener("click", function () {
  const state = loadState();
  const claim = getActivePriceCheckClaim(state);
  if (!claim) {
    console.log("No Plan B claim selected for Price Check.");
    return;
  }
  const fairPrice = claim.reviewerFairPrice || claim.claimedAmount;
  const lifeMonths = claim.assumedLifeMonths || 36;
  const usedMonths = typeof claim.usedMonths === "number" ? claim.usedMonths : 0;
  const computedShare = calculateFairShare(fairPrice, lifeMonths, usedMonths);

  claim.fairShare = computedShare;
  if (claim.checks) {
    claim.checks.price = "Reviewer fair share is " + formatRupees(computedShare) + ".";
  }
  syncPlanBToSettlement(state);
  saveState(state);
  renderPriceCheck();
  animatePriceCountDown(claim.claimedAmount, computedShare);
});

// Save optional private final offers for Unproven items
savePrivateOffersBtn.addEventListener("click", function () {
  const state = loadState();
  const claim = getActivePriceCheckClaim(state);
  if (!claim) {
    return;
  }
  const landlordVal = Number(landlordOfferInput.value);
  const tenantVal = Number(tenantOfferInput.value);
  if (landlordOfferInput.value === "" || tenantOfferInput.value === "" || landlordVal < 0 || tenantVal < 0) {
    console.log("Enter valid non-negative offer amounts.");
    return;
  }
  claim.landlordOffer = landlordVal;
  claim.tenantOffer = tenantVal;
  if (tenantVal >= landlordVal) {
    claim.fairShare = Math.round((landlordVal + tenantVal) / 2);
  }
  syncPlanBToSettlement(state);
  saveState(state);
  renderPriceCheck();
});

// Navigate to Settlement Sheet from Plan B Price Check
toSettlementFromPlanBBtn.addEventListener("click", function () {
  navigateTo("settlement");
});

// Select Settlement Sheet elements from the DOM
const settlementLockBadge = document.getElementById("settlementLockBadge");
const settlementDepositTotal = document.getElementById("settlementDepositTotal");
const settlementClaimedTotal = document.getElementById("settlementClaimedTotal");
const settlementFairTotal = document.getElementById("settlementFairTotal");
const settlementRefundTotal = document.getElementById("settlementRefundTotal");
const settlementItemCount = document.getElementById("settlementItemCount");
const settlementLedgerBody = document.getElementById("settlementLedgerBody");
const settlementSignOffStatus = document.getElementById("settlementSignOffStatus");
const settlementTenantSignCheckbox = document.getElementById("settlementTenantSignCheckbox");
const settlementLandlordSignCheckbox = document.getElementById("settlementLandlordSignCheckbox");
const lockSettlementBtn = document.getElementById("lockSettlementBtn");
const seedNextTenancyBtn = document.getElementById("seedNextTenancyBtn");

// Format rupee amounts with Indian grouping
function formatSettlementRupees(amount) {
  const safeAmount = typeof amount === "number" ? amount : 0;
  return "₹" + safeAmount.toLocaleString("en-IN");
}

// Map verdict text to its semantic CSS badge class
function getVerdictBadgeClass(verdict) {
  if (verdict === "Fair") {
    return "is-fair";
  }
  if (verdict === "Partly fair") {
    return "is-partly";
  }
  if (verdict === "Not fair") {
    return "is-not-fair";
  }
  return "is-unproven";
}

// Render the itemized Settlement Sheet ledger and refund summary
function renderSettlementSheet() {
  const state = loadState();
  const items = Array.isArray(state.settlementItems) ? state.settlementItems : [];
  const deposit = typeof state.depositTotal === "number" ? state.depositTotal : 100000;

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

  settlementDepositTotal.textContent = formatSettlementRupees(deposit);
  settlementClaimedTotal.textContent = formatSettlementRupees(totalClaimed);
  settlementFairTotal.textContent = formatSettlementRupees(totalFairShare);
  settlementRefundTotal.textContent = formatSettlementRupees(depositReturned);
  settlementItemCount.textContent = `${items.length} items`;

  settlementLedgerBody.innerHTML = "";
  if (items.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 6;
    emptyCell.textContent = "No settlement items recorded yet.";
    emptyRow.appendChild(emptyCell);
    settlementLedgerBody.appendChild(emptyRow);
  } else {
    // Build one responsive table row per settlement item
    items.forEach(function (entry) {
      const row = document.createElement("tr");

      const itemCell = document.createElement("td");
      itemCell.setAttribute("data-label", "Item");
      itemCell.textContent = entry.item;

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
      claimedCell.textContent = formatSettlementRupees(entry.claimedAmount);

      const fairCell = document.createElement("td");
      fairCell.setAttribute("data-label", "Fair share ₹");
      fairCell.className = "num-col amount-tabular";
      fairCell.textContent = formatSettlementRupees(entry.fairShare);

      row.appendChild(itemCell);
      row.appendChild(proofCell);
      row.appendChild(verdictCell);
      row.appendChild(reasonCell);
      row.appendChild(claimedCell);
      row.appendChild(fairCell);
      settlementLedgerBody.appendChild(row);
    });
  }

  const isLocked = Boolean(state.settlementSignedByBoth);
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

  // Carry forward settled items as baseline notes for the next tenant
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
  state.planA.rooms = [
    {
      id: "room-living",
      name: "Prior Tenancy Baseline",
      flaws: seededFlaws
    }
  ];
  selectedRoomId = "room-living";
  state.currentView = "planA";
  saveState(state);
  renderView("planA");
});

// Start the app when the script loads
initApp();
