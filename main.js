const hamburger = document.querySelector(".hamburger");
const navLinks = document.querySelector(".navLinks");

hamburger.addEventListener("click", () => {
  navLinks.classList.toggle("show");
  hamburger.classList.toggle("open");
  hamburger.classList.toggle("fa-bars");
  hamburger.classList.toggle("fa-xmark");
});

// const cards = document.querySelectorAll(".card");
// const playBtn = document.querySelector(".fa-circle-play");
// const prevBtn = document.querySelector(".fa-backward-step");
// const nextBtn = document.querySelector(".fa-forward-step");
// const seekbar = document.querySelector(".seekbar");
// const circle = document.querySelector(".circle");

// const audio = new Audio();
// let currentIndex = 0;

// // Card ka data (audio src) load aur play karne ka function
// function playSong(index) {
//   const selectedCard = cards[index];
//   if (!selectedCard) return;

//   currentIndex = index;
//   const songSrc = selectedCard.dataset.src;

//   if (!songSrc) {
//     console.log(
//       "Is card par data-src set nahi hai:",
//       selectedCard.querySelector("h2").textContent,
//     );
//     return;
//   }

//   audio.src = songSrc;
//   audio.play();

//   // Play icon ko Pause icon mein badlein
//   playBtn.classList.remove("fa-circle-play");
//   playBtn.classList.add("fa-circle-pause");
// }

// // Har card par click karne se song chalayein
// cards.forEach((card, index) => {
//   card.addEventListener("click", (e) => {
//     // Agar artist link (<a>) par click ho to page reload na ho
//     if (e.target.tagName === "A") {
//       e.preventDefault();
//     }
//     playSong(index);
//   });
// });

// // Playbar ka Play / Pause button
// playBtn.addEventListener("click", () => {
//   // Agar abhi tak koi song load nahi hua to pehla song chalayein
//   if (!audio.src) {
//     playSong(0);
//     return;
//   }

//   if (audio.paused) {
//     audio.play();
//     playBtn.classList.remove("fa-circle-play");
//     playBtn.classList.add("fa-circle-pause");
//   } else {
//     audio.pause();
//     playBtn.classList.remove("fa-circle-pause");
//     playBtn.classList.add("fa-circle-play");
//   }
// });

// // Previous song button
// prevBtn.addEventListener("click", () => {
//   const prevIndex = (currentIndex - 1 + cards.length) % cards.length;
//   playSong(prevIndex);
// });

// // Next song button
// nextBtn.addEventListener("click", () => {
//   const nextIndex = (currentIndex + 1) % cards.length;
//   playSong(nextIndex);
// });

// // Song chalte waqt .circle ko aage move karein
// audio.addEventListener("timeupdate", () => {
//   if (!audio.duration) return;
//   const percent = (audio.currentTime / audio.duration) * 100;
//   circle.style.left = percent + "%";
// });

// // Seekbar par click karke song ki position badlein
// seekbar.addEventListener("click", (e) => {
//   if (!audio.duration) return;
//   const rect = seekbar.getBoundingClientRect();
//   const clickX = e.clientX - rect.left;
//   const percent = clickX / rect.width;
//   audio.currentTime = percent * audio.duration;
//   circle.style.left = percent * 100 + "%";
// });

// // Song khatam ho to agla song chalayein
// audio.addEventListener("ended", () => {
//   nextBtn.click();
// });





/* =====================================================================
   1. ELEMENTS SELECT KARNA (HTML se cheezein pakarna)
   ===================================================================== */
const cards = document.querySelectorAll(".card"); // Sab song cards (Ashke waghera)
const playBtn = document.querySelector(".fa-circle-play"); // Play/Pause ka icon button
const prevBtn = document.querySelector(".fa-backward-step"); // Pichla gaana chalane ka button
const nextBtn = document.querySelector(".fa-forward-step"); // Agla gaana chalane ka button
const seekbar = document.querySelector(".seekbar"); // Lambi bar jahan progress chalti hai
const circle = document.querySelector(".circle"); // Seekbar ke upar chalne wala gol dot
const durationDisplay = document.querySelector(".time-duration"); // Right side par time likhne ki jagah

const audio = new Audio(); // Browser ka hidden audio player jo asal mein MP3 chalata hai
let currentIndex = 0; // Abhi konsa gaana chal raha hai (0 = pehla card, 1 = doosra card)

/* =====================================================================
   2. TIME FORMAT AUR SHOW/HIDE KE FUNCTIONS
   ===================================================================== */

// Seconds (masalan 185) ko minute:second (3:05) mein badalta hai
function formatTime(seconds) {
  // Agar time abhi load nahi hua ya galat number hai to 0:00 dikhao
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

  const mins = Math.floor(seconds / 60); // Poore minutes nikalo (185 / 60 = 3)
  const secs = Math.floor(seconds % 60); // Baqi bache seconds nikalo (185 % 60 = 5)

  // Agar seconds 10 se kam hon (masalan 5) to aage "0" lagao -> "05"
  const formattedSecs = secs < 10 ? "0" + secs : secs;

  return `${mins}:${formattedSecs}`; // Final text: "3:05"
}

// Screen par "0:42 / 3:15" likh kar update karta hai
function updateDurationDisplay() {
  if (!durationDisplay) return; // Agar HTML mein .time-duration na ho to ruk jao

  const current = formatTime(audio.currentTime); // Abhi tak kitna gaana chal chuka hai
  const total = formatTime(audio.duration); // Gaane ki kul lambai kitni hai

  durationDisplay.textContent = `${current} / ${total}`; // Dono ko saath likh do
}

// Jab gaana PLAY ho tab time ko screen par dikhao
function showDuration() {
  if (!durationDisplay) return;
  durationDisplay.classList.add("is-visible"); // CSS ki class laga kar show karo
  updateDurationDisplay(); // Foran waqt update karo
}

// Jab gaana PAUSE ya KHATAM ho tab time ko chhupa do
function hideDuration() {
  if (!durationDisplay) return;
  durationDisplay.classList.remove("is-visible"); // CSS ki class hata kar hide karo
}

/* =====================================================================
   3. GAANA CHALANE AUR BUTTONS KE KAAM
   ===================================================================== */

// Kisi bhi card (index ke hisab se) ka gaana load aur play karta hai
function playSong(index) {
  const selectedCard = cards[index];
  if (!selectedCard) return;

  currentIndex = index; // Current gaane ka number save karo
  const songSrc = selectedCard.dataset.src; // HTML ke data-src="songs/Ashke.mp3" se path lo

  // Agar card par data-src nahi likha to console mein bata do
  if (!songSrc) {
    console.log(
      "Is card par data-src set nahi hai:",
      selectedCard.querySelector("h2").textContent,
    );
    return;
  }

  audio.src = songSrc; // Audio player ko nayi file do
  circle.style.left = "0%"; // Gol dot ko wapas shuru (0%) par le aao
  audio.play(); // Gaana chalana shuru karo

  // Play icon hata kar Pause icon lagao kyunki gaana chal raha hai
  playBtn.classList.remove("fa-circle-play");
  playBtn.classList.add("fa-circle-pause");
}

// Har card par click karne ka listener
cards.forEach((card, index) => {
  card.addEventListener("click", (e) => {
    // Agar user ne artist ke naam (<a> tag) par click kiya hai to page reload mat hone do
    if (e.target.tagName === "A") {
      e.preventDefault();
    }
    playSong(index); // Is card ka gaana chala do
  });
});

// Playbar ke Play/Pause button par click karne ka listener
playBtn.addEventListener("click", () => {
  // Agar abhi tak koi gaana select nahi hua to pehla gaana (0) chala do
  if (!audio.src) {
    playSong(0);
    return;
  }

  if (audio.paused) {
    // Agar gaana ruka hua hai to chala do aur icon Pause kar do
    audio.play();
    playBtn.classList.remove("fa-circle-play");
    playBtn.classList.add("fa-circle-pause");
  } else {
    // Agar gaana chal raha hai to rok do aur icon Play kar do
    audio.pause();
    playBtn.classList.remove("fa-circle-pause");
    playBtn.classList.add("fa-circle-play");
  }
});

// Previous button: pichla gaana chalao (agar pehle gaane par hain to aakhri par chale jao)
prevBtn.addEventListener("click", () => {
  const prevIndex = (currentIndex - 1 + cards.length) % cards.length;
  playSong(prevIndex);
});

// Next button: agla gaana chalao (agar aakhri gaane par hain to pehle par aa jao)
nextBtn.addEventListener("click", () => {
  const nextIndex = (currentIndex + 1) % cards.length;
  playSong(nextIndex);
});

/* =====================================================================
   4. AUDIO EVENTS (Play, Pause, Time Update aur Seekbar Click)
   ===================================================================== */

// Jab audio play start ho -> time dikhao
audio.addEventListener("play", showDuration);

// Jab audio pause ho -> time chhupao
audio.addEventListener("pause", hideDuration);

// Jab gaana poora khatam ho jaye -> time chhupao aur agla gaana chala do
audio.addEventListener("ended", () => {
  hideDuration();
  nextBtn.click();
});

// Jab gaane ki file info (kul duration waghera) load ho jaye
audio.addEventListener("loadedmetadata", () => {
  if (!audio.paused) {
    updateDurationDisplay(); // Kul waqt (masalan 3:15) screen par dikhao
  }
});

// Jab gaana chal raha ho to har thori der baad yeh chalta hai
audio.addEventListener("timeupdate", () => {
  if (!audio.paused) {
    updateDurationDisplay(); // Guzra hua waqt update karo
  }
  if (!audio.duration) return;

  // Kitna % gaana chal chuka hai us hisab se gol dot (.circle) ko aage barhao
  const percent = (audio.currentTime / audio.duration) * 100;
  circle.style.left = percent + "%";
});

// Seekbar par kahin bhi click karne par gaane ko wahan jump karana
seekbar.addEventListener("click", (e) => {
  if (!audio.duration) return;

  const rect = seekbar.getBoundingClientRect(); // Seekbar ki jagah aur width maloom karo
  const clickX = e.clientX - rect.left; // Seekbar ke andar kis point par click hua

  // Percentage ko 0 (shuru) aur 1 (aakhir) ke darmiyan mehdood rakho
  const percent = Math.min(Math.max(clickX / rect.width, 0), 1);

  audio.currentTime = percent * audio.duration; // Gaane ka waqt nayi jagah set karo
  circle.style.left = percent * 100 + "%"; // Gol dot ko nayi jagah le jao

  if (!audio.paused) {
    updateDurationDisplay(); // Time text bhi foran update karo
  }
});

 




const loginBtn = document.querySelector("#loginBtn");

if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    window.location.href = "login.html";
  });
}
const signupBtn = document.querySelector("#signupBtn");

if (signupLink) {
    signupLink.addEventListener("click", (event) => {
        event.preventDefault();
        window.location.href = "signup.html";
    });
  }
  
  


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

function normalize(str) {
    return (str || "").toLowerCase().trim().replace(/\s+/g, " ");
}

function renderHints(query, matches) {
    if (!searchHints) return;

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
            (item) => `
            <button type="button" class="search-hint-item" data-title="${item.title}">
                <span>${item.title}</span>
                <span class="search-hint-artist">${item.artist}</span>
            </button>
        `
        )
        .join("");

    searchHints.querySelectorAll(".search-hint-item").forEach((btn) => {
        btn.addEventListener("click", () => {
            searchInput.value = btn.dataset.title || "";
            handleSongSearch(false);
            searchHints.hidden = true;
        });
    });
}

function handleSongSearch(showHintBox = true) {
    if (!searchInput || !cardContainer || !noResultsMsg) return;

    const query = normalize(searchInput.value);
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

    if (showHintBox) {
        renderHints(searchInput.value.trim(), matches);
    }
}

if (searchInput) {
    searchInput.addEventListener("input", () => handleSongSearch(true));
    searchInput.addEventListener("focus", () => {
        if (searchInput.value.trim()) handleSongSearch(true);
    });
    searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            searchInput.value = "";
            handleSongSearch(false);
            if (searchHints) searchHints.hidden = true;
        }
    });
}

document.addEventListener("click", (e) => {
    if (searchHints && !e.target.closest(".search-box")) {
        searchHints.hidden = true;
    }
});

if (clearSearchBtn && searchInput) {
    clearSearchBtn.addEventListener("click", () => {
        searchInput.value = "";
        handleSongSearch(false);
        if (searchHints) searchHints.hidden = true;
        searchInput.focus();
    });
}



