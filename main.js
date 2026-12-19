const hamburger = document.querySelector(".hamburger");
const navLinks = document.querySelector(".navLinks");

const cards = document.querySelectorAll(".card"); // Sab song cards (Ashke waghera)
const playBtn = document.querySelector(".fa-circle-play"); // Play/Pause ka icon button
const prevBtn = document.querySelector(".fa-backward-step"); // Pichla gaana chalane ka button
const nextBtn = document.querySelector(".fa-forward-step"); // Agla gaana chalane ka button
const seekbar = document.querySelector(".seekbar"); // Lambi bar jahan progress chalti hai
const circle = document.querySelector(".circle"); // Seekbar ke upar chalne wala gol dot
const durationDisplay = document.querySelector(".time-duration"); // Right side par time likhne ki jagah
const songTitleDisplay = document.querySelector(".song-title"); // Gaane ka naam
const nowPlayingImg = document.querySelector(".now-playing-img"); // Gaane ki choti image
const volumeSlider = document.querySelector(".volume-slider"); // Volume slider
const volumeIcon = document.querySelector(".volume-icon"); // Volume/Mute icon

const audio = new Audio(); // Browser ka hidden audio player jo asal mein MP3 chalata hai
let currentIndex = 0; // Abhi konsa gaana chal raha hai (0 = pehla card, 1 = doosra card)
let lastVolume = 0.8; // Unmute ke liye purana volume
const SEEK_STEP_SECONDS = 5; // ArrowRight / ArrowLeft se kitne seconds aage-peeche karna hai

audio.volume = volumeSlider ? Number(volumeSlider.value) / 100 : 0.8;

/* =====================================================================
   2. TIME FORMAT, SHOW/HIDE AUR SYNC HELPERS
   ===================================================================== */

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const formattedSecs = secs < 10 ? "0" + secs : secs;

  return `${mins}:${formattedSecs}`;
}

function updateDurationDisplay() {
  if (!durationDisplay) return;

  const current = formatTime(audio.currentTime);
  const total = formatTime(audio.duration);
  durationDisplay.textContent = `${current} / ${total}`;
}

function showDuration() {
  if (!durationDisplay) return;
  durationDisplay.classList.add("is-visible");
  updateDurationDisplay();
}

function hideDuration() {
  if (!durationDisplay) return;
  durationDisplay.classList.remove("is-visible");
}

function setSeekbarPercent(percent) {
  const clamped = Math.min(Math.max(percent, 0), 100);
  if (circle) circle.style.left = `${clamped}%`;
  if (seekbar) seekbar.style.setProperty("--progress", `${clamped}%`);
}

function syncPlayIcon() {
  if (!playBtn) return;

  if (audio.paused) {
    playBtn.classList.remove("fa-circle-pause");
    playBtn.classList.add("fa-circle-play");
  } else {
    playBtn.classList.remove("fa-circle-play");
    playBtn.classList.add("fa-circle-pause");
  }
}

function syncNowPlaying(card, showImage) {
  if (!card) return;
  const title = card.querySelector("h2")?.textContent?.trim() || "Unknown Song";
  const imgSrc = card.querySelector("img")?.getAttribute("src") || "";

  if (songTitleDisplay) songTitleDisplay.textContent = title;
  if (nowPlayingImg && imgSrc) {
    nowPlayingImg.src = imgSrc;
    nowPlayingImg.alt = title;
    nowPlayingImg.classList.toggle("is-visible", Boolean(showImage));
  }
}

function syncVolumeUI() {
  const effectiveVolume = audio.muted ? 0 : audio.volume;
  const percent = Math.round(effectiveVolume * 100);

  if (volumeSlider) {
    volumeSlider.value = percent;
    volumeSlider.style.setProperty("--vol", `${percent}%`);
  }

  if (!volumeIcon) return;
  volumeIcon.classList.remove("fa-volume-xmark", "fa-volume-low", "fa-volume-high");
  if (percent === 0) {
    volumeIcon.classList.add("fa-volume-xmark");
  } else if (percent < 50) {
    volumeIcon.classList.add("fa-volume-low");
  } else {
    volumeIcon.classList.add("fa-volume-high");
  }
}

function seekBy(deltaSeconds) {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

  const nextTime = Math.min(
    Math.max(audio.currentTime + deltaSeconds, 0),
    audio.duration
  );

  audio.currentTime = nextTime;
  setSeekbarPercent((nextTime / audio.duration) * 100);

  if (!audio.paused) {
    updateDurationDisplay();
  }
}

/* =====================================================================
   3. GAANA CHALANE AUR BUTTONS KE KAAM
   ===================================================================== */

function playSong(index) {
  const selectedCard = cards[index];
  if (!selectedCard) return;

  currentIndex = index;
  const songSrc = selectedCard.dataset.src;
  syncNowPlaying(selectedCard, true);

  if (!songSrc) {
    console.log(
      "Is card par data-src set nahi hai:",
      selectedCard.querySelector("h2")?.textContent
    );
    return;
  }

  audio.src = songSrc;
  setSeekbarPercent(0);
  audio.play();
  syncPlayIcon();
}

if (cards.length > 0) {
  syncNowPlaying(cards[0], false);
}

cards.forEach((card, index) => {
  card.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      e.preventDefault();
    }
    playSong(index);
  });
});

playBtn?.addEventListener("click", () => {
  if (!audio.src) {
    playSong(0);
    return;
  }

  if (audio.paused) {
    audio.play();
  } else {
    audio.pause();
  }
  syncPlayIcon();
});

prevBtn?.addEventListener("click", () => {
  const prevIndex = (currentIndex - 1 + cards.length) % cards.length;
  playSong(prevIndex);
});

nextBtn?.addEventListener("click", () => {
  const nextIndex = (currentIndex + 1) % cards.length;
  playSong(nextIndex);
});

volumeSlider?.addEventListener("input", () => {
  const vol = Number(volumeSlider.value) / 100;
  audio.muted = vol === 0;
  audio.volume = vol;
  if (vol > 0) lastVolume = vol;
  syncVolumeUI();
});

volumeIcon?.addEventListener("click", () => {
  if (audio.muted || audio.volume === 0) {
    audio.muted = false;
    audio.volume = lastVolume > 0 ? lastVolume : 0.8;
  } else {
    lastVolume = audio.volume;
    audio.muted = true;
  }
  syncVolumeUI();
});

/* =====================================================================
   4. AUDIO EVENTS, TIME UPDATE, SEEKBAR CLICK AUR KEYBOARD SHORTCUTS
   ===================================================================== */

audio.addEventListener("play", () => {
  showDuration();
  syncPlayIcon();
  syncNowPlaying(cards[currentIndex], true);
});

audio.addEventListener("pause", () => {
  hideDuration();
  syncPlayIcon();
});

audio.addEventListener("ended", () => {
  hideDuration();
  nextBtn?.click();
});

audio.addEventListener("loadedmetadata", () => {
  if (!audio.paused) {
    updateDurationDisplay();
  }
});

audio.addEventListener("timeupdate", () => {
  if (!audio.paused) {
    updateDurationDisplay();
  }
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

  const percent = (audio.currentTime / audio.duration) * 100;
  setSeekbarPercent(percent);
});

seekbar?.addEventListener("click", (e) => {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

  const rect = seekbar.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const percent = Math.min(Math.max(clickX / rect.width, 0), 1);

  audio.currentTime = percent * audio.duration;
  setSeekbarPercent(percent * 100);

  if (!audio.paused) {
    updateDurationDisplay();
  }
});

document.addEventListener("keydown", (e) => {
  const target = e.target;
  const tag = target?.tagName?.toLowerCase();
  const isTyping =
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    target?.isContentEditable;

  if (isTyping) return;

  if (e.code === "Space") {
    e.preventDefault();
    if (playBtn && document.activeElement === playBtn) {
      playBtn.blur();
    }
    playBtn?.click();
  } else if (e.code === "ArrowRight") {
    e.preventDefault();
    seekBy(SEEK_STEP_SECONDS);
  } else if (e.code === "ArrowLeft") {
    e.preventDefault();
    seekBy(-SEEK_STEP_SECONDS);
  }
});

syncVolumeUI();

/* =====================================================================
   5. AUTH LINKS, NAVBAR PROFILE SYNC AUR HAMBURGER
   ===================================================================== */

const SESSION_KEY = "spotify_clone_user";

function syncLoggedInSidebar(isLoggedIn) {
  document.body.classList.toggle("is-logged-in", Boolean(isLoggedIn));
}

const loginBtn = document.querySelector("#loginBtn");
if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    window.location.href = "login.html";
  });
}

const signupLink = document.querySelector("#signupLink") || document.querySelector("#signupBtn");
if (signupLink) {
  signupLink.addEventListener("click", (event) => {
    event.preventDefault();
    window.location.href = "signup.html";
  });
}

function getSavedUserSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.email) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

function getUserInitial(user) {
  const source = (user?.name || user?.email || "").trim();
  return source ? source.charAt(0).toUpperCase() : "U";
}

function resetHamburgerState() {
  const guestNav = document.getElementById("guestNav") || navLinks;
  const authNav = document.getElementById("authNav");

  guestNav?.classList.remove("show");
  authNav?.classList.remove("show");
  hamburger?.classList.remove("open", "fa-xmark");
  hamburger?.classList.add("fa-bars");
}

function syncResponsiveNav() {
  const guestNav = document.getElementById("guestNav") || navLinks;
  const authNav = document.getElementById("authNav");
  const isLoggedIn = Boolean(getSavedUserSession());

  if (window.innerWidth > 1200) {
    resetHamburgerState();
    if (guestNav) {
      guestNav.hidden = isLoggedIn;
      guestNav.style.display = isLoggedIn ? "none" : "flex";
    }
    if (authNav) {
      authNav.hidden = !isLoggedIn;
      authNav.style.display = isLoggedIn ? "flex" : "none";
    }
    return;
  }

  // Responsive (<= 1200px): inline display hatao taake CSS media query & .show kaam kare
  if (guestNav) {
    guestNav.hidden = isLoggedIn;
    guestNav.style.display = "";
    if (isLoggedIn) guestNav.classList.remove("show");
  }
  if (authNav) {
    authNav.hidden = !isLoggedIn;
    authNav.style.display = "";
    if (!isLoggedIn) authNav.classList.remove("show");
  }
}

function renderAuthNavbar() {
  const guestNav = document.getElementById("guestNav") || navLinks;
  const authNav = document.getElementById("authNav");
  const profileAvatar = document.getElementById("profileAvatar");
  const profileName = document.getElementById("profileName");
  const profileEmail = document.getElementById("profileEmail");
  const profileProvider = document.getElementById("profileProvider");
  const dropdown = document.getElementById("profileDropdown");
  const logoutBtn = document.getElementById("logoutBtn");

  if (!guestNav || !authNav) return;

  const user = getSavedUserSession();
  const isLoggedIn = Boolean(user && user.email);
  syncLoggedInSidebar(isLoggedIn);

  if (!isLoggedIn) {
    if (dropdown) dropdown.hidden = true;
    resetHamburgerState();
    syncResponsiveNav();
    return;
  }

  const isSignup = user.authType === "signup";
  const displayName =
    (user.name && user.name.trim()) ||
    user.email.split("@")[0].replace(/[._-]+/g, " ");

  if (profileAvatar) {
    profileAvatar.textContent = getUserInitial({ ...user, name: displayName });
  }
  if (profileName) profileName.textContent = displayName;
  if (profileEmail) profileEmail.textContent = user.email;
  if (profileProvider) {
    profileProvider.textContent = user.method
      ? `${isSignup ? "Signed up" : "Signed in"} via ${user.method}`
      : "";
  }
  if (logoutBtn) {
    logoutBtn.textContent = isSignup ? "Sign out" : "Log out";
  }

  syncResponsiveNav();
}

hamburger?.addEventListener("click", (e) => {
  e.stopPropagation();
  const guestNav = document.getElementById("guestNav") || navLinks;
  const authNav = document.getElementById("authNav");
  const isLoggedIn = Boolean(getSavedUserSession());
  const activeNav = isLoggedIn && authNav ? authNav : guestNav;
  const inactiveNav = isLoggedIn && authNav ? guestNav : authNav;

  if (!activeNav) return;

  inactiveNav?.classList.remove("show");
  activeNav.hidden = false;
  activeNav.style.display = "";
  activeNav.classList.toggle("show");

  const isOpen = activeNav.classList.contains("show");
  hamburger.classList.toggle("open", isOpen);
  hamburger.classList.toggle("fa-bars", !isOpen);
  hamburger.classList.toggle("fa-xmark", isOpen);
});

function initAuthNavbar() {
  renderAuthNavbar();

  const profileBtn = document.getElementById("profileBtn");
  const dropdown = document.getElementById("profileDropdown");
  const logoutBtn = document.getElementById("logoutBtn");

  if (profileBtn && dropdown && !profileBtn.dataset.bound) {
    profileBtn.dataset.bound = "true";

    profileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = !dropdown.hidden;
      dropdown.hidden = isOpen;
      profileBtn.setAttribute("aria-expanded", String(!isOpen));
    });

    document.addEventListener("click", (e) => {
      const guestNav = document.getElementById("guestNav") || navLinks;
      const authNav = document.getElementById("authNav");

      if (!dropdown.hidden && !dropdown.contains(e.target) && e.target !== profileBtn) {
        dropdown.hidden = true;
        profileBtn.setAttribute("aria-expanded", "false");
      }

      if (
        !e.target.closest(".hamburger") &&
        !guestNav?.contains(e.target) &&
        !authNav?.contains(e.target)
      ) {
        resetHamburgerState();
      }
    });
  }

  if (logoutBtn && !logoutBtn.dataset.bound) {
    logoutBtn.dataset.bound = "true";

    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem(SESSION_KEY);
      renderAuthNavbar();
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAuthNavbar);
} else {
  initAuthNavbar();
}

window.addEventListener("pageshow", renderAuthNavbar);
window.addEventListener("resize", syncResponsiveNav);
window.addEventListener("storage", (e) => {
  if (e.key === SESSION_KEY) {
    renderAuthNavbar();
  }
});

/* =====================================================================
   6. SEARCH BAR AUR HINTS
   ===================================================================== */

const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const searchHints = document.getElementById("searchHints");
const cardContainer = document.querySelector(".cardContainer");
const songCards = Array.from(document.querySelectorAll(".cardContainer .card"));
const noResultsMsg = document.getElementById("noResultsMsg");

const songsData = songCards.map((card) => ({
  card,
  title: (card.querySelector("h2")?.textContent || "").trim(),
  artist: (card.querySelector(".cardLinks a")?.textContent || "").trim()
}));

let activeHintIndex = -1;
let currentMatches = [];

function normalize(str) {
  return (str || "").toLowerCase().trim().replace(/\s+/g, " ");
}

function updateActiveHint() {
  if (!searchHints) return;
  const items = Array.from(searchHints.querySelectorAll(".search-hint-item"));

  items.forEach((item, index) => {
    const isActive = index === activeHintIndex;
    item.classList.toggle("active", isActive);
    item.setAttribute("aria-selected", String(isActive));

    if (isActive) {
      item.scrollIntoView({ block: "nearest" });
      if (searchInput) {
        searchInput.value = item.dataset.title || "";
        filterCardsByQuery(searchInput.value);
      }
    }
  });
}

function renderHints(query, matches) {
  if (!searchHints) return;
  currentMatches = matches;
  activeHintIndex = -1;

  if (!query) {
    searchHints.hidden = true;
    searchHints.innerHTML = "";
    return;
  }

  searchHints.hidden = false;

  if (matches.length === 0) {
    searchHints.innerHTML = `<div class="search-hint-empty">No result found for "${query}"</div>`;
    return;
  }

  searchHints.innerHTML = matches
    .map(
      (item, idx) => `
      <button
        type="button"
        class="search-hint-item"
        role="option"
        aria-selected="false"
        data-index="${idx}"
        data-title="${item.title}"
      >
        <span>${item.title}</span>
        <span class="search-hint-artist">${item.artist}</span>
      </button>
    `
    )
    .join("");

  searchHints.querySelectorAll(".search-hint-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      searchInput.value = btn.dataset.title || "";
      filterCardsByQuery(searchInput.value);
      searchHints.hidden = true;
      activeHintIndex = -1;
    });
  });
}

function filterCardsByQuery(rawQuery) {
  if (!cardContainer || !noResultsMsg) return;

  const query = normalize(rawQuery);
  if (clearSearchBtn) clearSearchBtn.hidden = query.length === 0;

  const matches = songsData.filter((item) => {
    if (!query) return true;
    return normalize(item.title).includes(query) || normalize(item.artist).includes(query);
  });

  const matchedCards = new Set(matches.map((m) => m.card));
  songCards.forEach((card) => {
    card.hidden = !matchedCards.has(card);
  });

  const isEmpty = matches.length === 0;
  cardContainer.hidden = isEmpty;
  noResultsMsg.hidden = !isEmpty;

  return matches;
}

function handleSongSearch(showHintBox = true) {
  if (!searchInput) return;
  const rawValue = searchInput.value.trim();
  const matches = filterCardsByQuery(rawValue) || [];

  if (showHintBox) {
    renderHints(rawValue, matches);
  }
}

if (searchInput) {
  searchInput.addEventListener("input", () => handleSongSearch(true));

  searchInput.addEventListener("focus", () => {
    if (searchInput.value.trim()) {
      handleSongSearch(true);
    }
  });

  searchInput.addEventListener("keydown", (e) => {
    const hintButtons = searchHints
      ? Array.from(searchHints.querySelectorAll(".search-hint-item"))
      : [];
    const isOpen = searchHints && !searchHints.hidden && hintButtons.length > 0;

    if (e.key === "ArrowDown" && isOpen) {
      e.preventDefault();
      activeHintIndex = (activeHintIndex + 1) % hintButtons.length;
      updateActiveHint();
    } else if (e.key === "ArrowUp" && isOpen) {
      e.preventDefault();
      activeHintIndex = (activeHintIndex - 1 + hintButtons.length) % hintButtons.length;
      updateActiveHint();
    } else if (e.key === "Enter") {
      if (isOpen && activeHintIndex >= 0) {
        e.preventDefault();
        const chosen = hintButtons[activeHintIndex];
        searchInput.value = chosen.dataset.title || searchInput.value;
        filterCardsByQuery(searchInput.value);
        searchHints.hidden = true;
        activeHintIndex = -1;
      }
    } else if (e.key === "Escape") {
      searchInput.value = "";
      filterCardsByQuery("");
      if (searchHints) {
        searchHints.hidden = true;
        searchHints.innerHTML = "";
      }
      activeHintIndex = -1;
    }
  });
}

document.addEventListener("click", (e) => {
  if (searchHints && !e.target.closest(".search-box")) {
    searchHints.hidden = true;
    activeHintIndex = -1;
  }
});

if (clearSearchBtn && searchInput) {
  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    filterCardsByQuery("");
    if (searchHints) {
      searchHints.hidden = true;
      searchHints.innerHTML = "";
    }
    activeHintIndex = -1;
    searchInput.focus();
  });
}

/* =====================================================================
   7. SIDEBAR RESIZE, COMPACT LOCK & EXPAND
   ===================================================================== */

const sidebar = document.getElementById("sidebar");
const resizer = document.getElementById("resizer");
const toggleBtn = document.getElementById("toggleSidebar");
const expandBtn = document.getElementById("expandSidebar");

const MIN_WIDTH = 280;
const MAX_WIDTH = 560;
const COMPACT_THRESHOLD = 280;

let isResizing = false;

function syncCompactState(width) {
  if (!sidebar) return;
  sidebar.classList.toggle("compact", width <= COMPACT_THRESHOLD);
}

if (sidebar && resizer) {
  resizer.addEventListener("mousedown", (e) => {
    e.preventDefault();
    isResizing = true;
    sidebar.classList.remove("expanded");
    sidebar.classList.add("resizing");
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  });

  window.addEventListener("mousemove", (e) => {
    if (!isResizing) return;
    const rect = sidebar.getBoundingClientRect();
    const nextWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, e.clientX - rect.left));
    sidebar.style.width = `${nextWidth}px`;
    syncCompactState(nextWidth);
  });

  window.addEventListener("mouseup", () => {
    if (!isResizing) return;
    isResizing = false;
    sidebar.classList.remove("resizing");
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  });
}

toggleBtn?.addEventListener("click", () => {
  if (!sidebar) return;
  sidebar.classList.remove("expanded");
  const current = sidebar.getBoundingClientRect().width;
  const nextWidth = current <= COMPACT_THRESHOLD ? 340 : MIN_WIDTH;
  sidebar.style.width = `${nextWidth}px`;
  syncCompactState(nextWidth);
});

expandBtn?.addEventListener("click", () => {
  if (!sidebar) return;
  sidebar.style.width = "";
  sidebar.classList.remove("compact");
  sidebar.classList.toggle("expanded");
});
