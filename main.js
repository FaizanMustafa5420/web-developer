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





const cards = document.querySelectorAll(".card");
const playBtn = document.querySelector(".fa-circle-play");
const prevBtn = document.querySelector(".fa-backward-step");
const nextBtn = document.querySelector(".fa-forward-step");
const seekbar = document.querySelector(".seekbar");
const circle = document.querySelector(".circle");
const durationDisplay = document.querySelector(".time-duration");

const audio = new Audio();
let currentIndex = 0;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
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

function playSong(index) {
  const selectedCard = cards[index];
  if (!selectedCard) return;

  currentIndex = index;
  const songSrc = selectedCard.dataset.src;

  if (!songSrc) {
    console.log(
      "Is card par data-src set nahi hai:",
      selectedCard.querySelector("h2").textContent,
    );
    return;
  }

  audio.src = songSrc;
  circle.style.left = "0%";
  audio.play();

  playBtn.classList.remove("fa-circle-play");
  playBtn.classList.add("fa-circle-pause");
}

cards.forEach((card, index) => {
  card.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      e.preventDefault();
    }
    playSong(index);
  });
});

playBtn.addEventListener("click", () => {
  if (!audio.src) {
    playSong(0);
    return;
  }

  if (audio.paused) {
    audio.play();
    playBtn.classList.remove("fa-circle-play");
    playBtn.classList.add("fa-circle-pause");
  } else {
    audio.pause();
    playBtn.classList.remove("fa-circle-pause");
    playBtn.classList.add("fa-circle-play");
  }
});

prevBtn.addEventListener("click", () => {
  const prevIndex = (currentIndex - 1 + cards.length) % cards.length;
  playSong(prevIndex);
});

nextBtn.addEventListener("click", () => {
  const nextIndex = (currentIndex + 1) % cards.length;
  playSong(nextIndex);
});

// Song play hone par time show karein
audio.addEventListener("play", showDuration);

// Song pause ya end hone par time hide karein
audio.addEventListener("pause", hideDuration);
audio.addEventListener("ended", () => {
  hideDuration();
  nextBtn.click();
});

// Metadata load aur playback ke dauran time aur circle update karein
audio.addEventListener("loadedmetadata", () => {
  if (!audio.paused) {
    updateDurationDisplay();
  }
});

audio.addEventListener("timeupdate", () => {
  if (!audio.paused) {
    updateDurationDisplay();
  }
  if (!audio.duration) return;
  const percent = (audio.currentTime / audio.duration) * 100;
  circle.style.left = percent + "%";
});

seekbar.addEventListener("click", (e) => {
  if (!audio.duration) return;
  const rect = seekbar.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const percent = Math.min(Math.max(clickX / rect.width, 0), 1);
  audio.currentTime = percent * audio.duration;
  circle.style.left = percent * 100 + "%";
  if (!audio.paused) {
    updateDurationDisplay();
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





