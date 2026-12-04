
const scenes = [
  "invitation", "countdown", "sky", "garden", "birds",
  "butterflies", "rain", "sunshine", "hearts", "well",
  "musicbox", "book", "memories", "game1", "riddle",
  "bunny", "treasure", "letter", "dua", "final"
];

const music = document.getElementById("music");
const intro = document.getElementById("intro");
const journey = document.getElementById("journey");
const pageNav = document.getElementById("pageNav");
const topProgress = document.getElementById("topProgress");

let currentIndex = 0;
let currentSong = "";
let countdownStarted = false;
let countdownFinished = false;
let countdownSongFinished = false;
let countdownTimer = null;
let heartCount = 0;
let gameCount = 0;

const $ = (id) => document.getElementById(id);

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function updateProgress() {
  const number = currentIndex + 1;
  $("pageCount").textContent = `${String(number).padStart(2, "0")} / 20`;
  $("navLabel").textContent = `${String(number).padStart(2, "0")} / 20`;
  $("progressFill").style.width = `${(number / 20) * 100}%`;

  $("prevBtn").disabled = currentIndex === 0;

  const nextButton = $("nextNavBtn");
  if (currentIndex === scenes.length - 1) {
    nextButton.textContent = "Start Again ↻";
  } else {
    nextButton.textContent = "Next Surprise →";
  }

  if (scenes[currentIndex] === "countdown") {
    nextButton.disabled = !(countdownFinished && countdownSongFinished);
  } else {
    nextButton.disabled = false;
  }
}

function setMusic(file) {
  if (!file || currentSong === file) return;

  currentSong = file;
  music.pause();
  music.src = file;
  music.currentTime = 0;
  music.volume = 0.55;

  music.play().catch(() => {
    showToast("Agar music start na ho to browser mein sound allow karo.");
  });
}

function stopMusic() {
  music.pause();
  music.currentTime = 0;
  currentSong = "";
}

function showScene(index) {
  if (index < 0 || index >= scenes.length) return;

  if (
    scenes[currentIndex] === "countdown" &&
    !(countdownFinished && countdownSongFinished) &&
    index > currentIndex
  ) {
    showToast("Birthday song complete hone do. 💗");
    return;
  }

  const oldScene = document.getElementById(scenes[currentIndex]);
  const newScene = document.getElementById(scenes[index]);

  if (oldScene && oldScene !== newScene) {
    oldScene.classList.add("leaving");
  }

  window.setTimeout(() => {
    document.querySelectorAll(".scene").forEach(scene => {
      scene.classList.remove("active", "leaving");
    });

    newScene.classList.add("active");
    currentIndex = index;

    const song = newScene.dataset.music;
    setMusic(song);

    updateProgress();
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (scenes[index] === "countdown" && !countdownStarted) {
      startCountdown();
    }
  }, 300);
}

function nextScene() {
  if (currentIndex === scenes.length - 1) {
    replayJourney();
    return;
  }

  showScene(currentIndex + 1);
}

function previousScene() {
  if (currentIndex > 0) {
    showScene(currentIndex - 1);
  }
}

// Start the journey
$("startBtn").addEventListener("click", () => {
  intro.classList.add("hidden");
  journey.classList.remove("hidden");
  pageNav.classList.remove("hidden");
  topProgress.classList.remove("hidden");

  showScene(0);
});

// Navigation buttons
document.querySelectorAll(".next-btn").forEach(button => {
  button.addEventListener("click", nextScene);
});

document.querySelectorAll(".skip-btn").forEach(button => {
  button.addEventListener("click", nextScene);
});

$("nextNavBtn").addEventListener("click", nextScene);
$("prevBtn").addEventListener("click", previousScene);

// COUNTDOWN + BIRTHDAY AUDIO
function startCountdown() {
  countdownStarted = true;
  countdownFinished = false;
  countdownSongFinished = false;

  let seconds = 10;

  $("countNumber").textContent = seconds;
  $("countNumber").classList.remove("hidden");
  $("countMessage").classList.remove("hidden");
  $("birthdayReveal").classList.add("hidden");
  $("countNext").classList.add("hidden");

  $("audioWait").textContent = "Enjoy your birthday song... ♡";

  // This is the only place where countdownbirthday.m4a is used.
  setMusic("countdownbirthday.m4a");

  // If the audio cannot load, don't leave the visitor stuck.
  music.onerror = () => {
    countdownSongFinished = true;
    updateProgress();
    $("audioWait").textContent = "Audio could not load. You can continue.";
    checkBirthdayReady();
  };

  music.onended = () => {
    if (scenes[currentIndex] === "countdown") {
      countdownSongFinished = true;
      checkBirthdayReady();
    }
  };

  countdownTimer = window.setInterval(() => {
    seconds--;

    if (seconds > 0) {
      $("countNumber").textContent = seconds;
    } else {
      window.clearInterval(countdownTimer);
      countdownFinished = true;

      $("countNumber").classList.add("hidden");
      $("countMessage").classList.add("hidden");
      $("birthdayReveal").classList.remove("hidden");

      checkBirthdayReady();
    }
  }, 1000);
}

function checkBirthdayReady() {
  if (countdownFinished && countdownSongFinished) {
    $("audioWait").textContent = "Your birthday song is complete. Let the journey continue! 💗";
    $("countNext").classList.remove("hidden");
    updateProgress();
  }
}

// If the audio is still playing, don't interrupt it.
// The Continue button only appears after the audio ends.

// BIRD LETTER
$("openBirdLetter").addEventListener("click", () => {
  $("birdLetter").classList.remove("hidden");
  $("birdEnvelope").classList.add("opened");
  $("openBirdLetter").textContent = "Letter Opened 💗";
});

// BUTTERFLY MESSAGES
document.querySelectorAll(".secret-butterfly").forEach(button => {
  button.addEventListener("click", () => {
    $("butterflyMessage").textContent = button.dataset.message;
    button.classList.add("opened");
  });
});

// TEN FLOATING HEARTS
document.querySelectorAll(".heart-item").forEach(button => {
  button.addEventListener("click", () => {
    if (button.classList.contains("collected")) return;

    button.classList.add("collected");
    button.textContent = "✓";
    heartCount++;

    $("heartCounter").textContent = `${heartCount} / 10 hearts collected`;
    $("heartMessage").textContent = button.dataset.message;

    if (heartCount === 10) {
      $("heartMessage").textContent =
        "You collected all ten hearts! May your year be full of happiness. 💗";
    }
  });
});

// WISHING WELL
$("wishCoin").addEventListener("click", () => {
  $("wellWish").classList.remove("hidden");
  $("wishCoin").textContent = "Coin Dropped ✨";
});

// MUSIC BOX
$("musicBoxBtn").addEventListener("click", () => {
  $("musicBoxMessage").classList.remove("hidden");
  $("musicBoxBtn").textContent = "Music Box Opened 💗";
});

// HEART CATCHING GAME
$("catchHeart").addEventListener("click", () => {
  if (gameCount >= 10) return;

  gameCount++;
  $("gameCounter").textContent = `${gameCount} / 10`;
  $("gameHeart").textContent = ["💗", "💖", "💕", "💞"][gameCount % 4];

  if (gameCount === 10) {
    $("gameWin").textContent =
      "You caught all ten hearts! Your birthday mission is complete! 🎉";
    $("catchHeart").textContent = "Completed ✓";
    $("catchHeart").disabled = true;
  }
});

// STAR RIDDLE
$("checkRiddle").addEventListener("click", checkRiddle);

$("riddleAnswer").addEventListener("keydown", event => {
  if (event.key === "Enter") checkRiddle();
});

function checkRiddle() {
  const answer = $("riddleAnswer").value.trim().toLowerCase();

  if (answer === "star" || answer === "stars") {
    $("riddleResult").textContent =
      "Correct! ⭐ You solved the mystery. Well done, Talihaa!";
  } else if (answer.length === 0) {
    $("riddleResult").textContent = "Type your answer first. 💗";
  } else {
    $("riddleResult").textContent =
      "Not quite! Think about what twinkles in the night sky. ✨";
  }
}

// BUNNY GIFT
$("bunnyGiftBtn").addEventListener("click", () => {
  $("bunnyGift").classList.remove("hidden");
  $("bunnyGiftBtn").textContent = "Gift Received 🎀";
});

// TREASURE CHEST
$("treasureBtn").addEventListener("click", () => {
  $("treasureReveal").classList.remove("hidden");
  $("treasureBtn").textContent = "Treasure Unlocked 💎";
});

// FOUR DUA BUTTONS
document.querySelectorAll(".dua-btn").forEach(button => {
  button.addEventListener("click", () => {
    $("duaMessage").textContent = button.dataset.dua;
    button.classList.add("opened");
  });
});

// CHAT SCREENSHOTS
document.querySelectorAll(".memory-image").forEach(image => {
  image.addEventListener("click", () => {
    image.classList.toggle("clear");
  });

  image.addEventListener("error", () => {
    image.alt = "Image not found: " + image.getAttribute("src");
    image.style.minHeight = "100px";
    image.style.background = "#f5dce0";
    image.style.filter = "none";
  });
});

// REPLAY
$("replayBtn").addEventListener("click", replayJourney);

function replayJourney() {
  if (countdownTimer) {
    window.clearInterval(countdownTimer);
  }

  stopMusic();

  currentIndex = 0;
  countdownStarted = false;
  countdownFinished = false;
  countdownSongFinished = false;
  heartCount = 0;
  gameCount = 0;

  $("heartCounter").textContent = "0 / 10 hearts collected";
  $("gameCounter").textContent = "0 / 10";
  $("gameWin").textContent = "";
  $("catchHeart").disabled = false;
  $("catchHeart").textContent = "Catch a Heart 💗";

  document.querySelectorAll(".heart-item").forEach(button => {
    button.classList.remove("collected");
    button.textContent = button.dataset.original || "💗";
  });

  document.querySelectorAll(".memory-image").forEach(image => {
    image.classList.remove("clear");
  });

  document.querySelectorAll(".scene").forEach(scene => {
    scene.classList.remove("active", "leaving");
  });

  $("countNext").classList.add("hidden");
  $("birthdayReveal").classList.add("hidden");
  $("countNumber").classList.remove("hidden");
  $("countMessage").classList.remove("hidden");
  $("countNumber").textContent = "10";

  $("birdLetter").classList.add("hidden");
  $("wellWish").classList.add("hidden");
  $("musicBoxMessage").classList.add("hidden");
  $("bunnyGift").classList.add("hidden");
  $("treasureReveal").classList.add("hidden");

  document.querySelectorAll(".secret-message").forEach(element => {
    if (element.id !== "heartMessage" && element.id !== "gameWin") {
      element.textContent = "";
    }
  });

  $("heartMessage").textContent = "Tap a heart to collect its wish.";
  $("butterflyMessage").textContent = "Choose a butterfly to reveal its message.";
  $("duaMessage").textContent = "Choose a flower to reveal its dua.";

  document.querySelectorAll(".secret-butterfly, .dua-btn").forEach(button => {
    button.classList.remove("opened");
  });

  intro.classList.remove("hidden");
  journey.classList.add("hidden");
  pageNav.classList.add("hidden");
  topProgress.classList.add("hidden");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Keep the first scene ready but hidden until Start is pressed.
document.querySelectorAll(".scene").forEach(scene => {
  scene.classList.remove("active");
});

// Keep music paused until the visitor presses Start.
music.pause();
