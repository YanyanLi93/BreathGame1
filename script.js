let selectedEmotion = "Stress";
let selectedVisual = "kite";
let currentCycle = 1;
let currentPhase = 0;
let phaseTime = 4;
let timer;
let score = 0;
let distance = 0;
let bestScore = Number(localStorage.getItem("breatheBreakBestScore") || 0);

const phases = [
  { name: "Breathe in", help: "Slowly breathe in as the dot moves upward." },
  { name: "Hold", help: "Stay here and let your body feel steady." },
  { name: "Breathe out", help: "Slowly breathe out as the dot moves downward." },
  { name: "Rest", help: "Pause gently before the next breath." }
];

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => screen.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function toggleMicHelp() {
  document.getElementById("micHelp").classList.toggle("hidden");
}

function selectEmotion(button) {
  document.querySelectorAll(".emotion-card").forEach(card => card.classList.remove("selected"));
  button.classList.add("selected");
  selectedEmotion = button.dataset.emotion;
}

function selectVisual(button) {
  document.querySelectorAll(".visual-card").forEach(card => card.classList.remove("selected"));
  button.classList.add("selected");
  selectedVisual = button.dataset.visual;
}

function goToReason() {
  document.getElementById("reasonTitle").textContent =
    "What is making you feel " + selectedEmotion.toLowerCase() + "?";
  showScreen("reason");
}

function visualIcon() {
  return selectedVisual === "balloon" ? "🎈" : selectedVisual === "dandelion" ? "🌼" : "🪁";
}

function startBreathing() {
  currentCycle = 1;
  currentPhase = 0;
  phaseTime = 4;
  score = 0;
  distance = 0;

  document.getElementById("emotionLabel").textContent = selectedEmotion;
  document.getElementById("visualResult").textContent = visualIcon();
  document.getElementById("kiteGame").textContent = visualIcon();

  updateScoreDisplay();
  resetKite();
  showScreen("breathing");
  updateBreathingScreen();

  clearInterval(timer);
  timer = setInterval(nextSecond, 1000);
}

function nextSecond() {
  phaseTime--;

  // The score rewards following the slow breathing rhythm.
  // It is not based on blowing force.
  score += 10;

  // The visual object moves during the exhale phase.
  if (currentPhase === 2) {
    distance += 8;
    moveKite();
  }

  updateScoreDisplay();
  document.getElementById("phaseCount").textContent = phaseTime;
  moveDot();

  if (phaseTime <= 0) {
    phaseTime = 4;
    currentPhase++;

    if (currentPhase >= phases.length) {
      currentPhase = 0;
      currentCycle++;

      if (currentCycle > 4) {
        finishBreathing();
        return;
      }
    }

    updateBreathingScreen();
  }
}

function updateBreathingScreen() {
  const phase = phases[currentPhase];

  document.getElementById("phaseLabel").textContent = phase.name;
  document.getElementById("phaseCount").textContent = phaseTime;
  document.getElementById("breathingHelp").textContent = phase.help;
  document.getElementById("cycleLabel").textContent =
    "Cycle " + currentCycle + " / 4";

  moveDot();

  const visual = document.getElementById("visualResult");
  visual.classList.add("active");
  setTimeout(() => visual.classList.remove("active"), 500);
}

function updateScoreDisplay() {
  document.getElementById("scoreLabel").textContent = score;
  document.getElementById("distanceLabel").textContent = distance + " m";
}

function resetKite() {
  const kite = document.getElementById("kiteGame");
  kite.style.bottom = "58px";
  kite.style.left = "50%";
  kite.classList.remove("flying");
}

function moveKite() {
  const kite = document.getElementById("kiteGame");
  const height = Math.min(300, 58 + distance * 2.2);
  const horizontal = 50 + Math.sin(distance / 20) * 12;

  kite.style.bottom = height + "px";
  kite.style.left = horizontal + "%";
  kite.classList.add("flying");
}

function moveDot() {
  const dot = document.getElementById("movingDot");
  const progress = (4 - phaseTime) / 4;

  if (currentPhase === 0) {
    dot.style.left = "-14px";
    dot.style.top = (266 - progress * 280) + "px";
  }

  if (currentPhase === 1) {
    dot.style.top = "-14px";
    dot.style.left = (progress * 230 - 14) + "px";
  }

  if (currentPhase === 2) {
    dot.style.left = "217px";
    dot.style.top = (progress * 280 - 14) + "px";
  }

  if (currentPhase === 3) {
    dot.style.top = "266px";
    dot.style.left = (230 - progress * 230 - 14) + "px";
  }
}

function finishBreathing() {
  clearInterval(timer);

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("breatheBreakBestScore", bestScore);
  }

  document.getElementById("finalScore").textContent = score;
  document.getElementById("highestScore").textContent = bestScore;
  document.getElementById("completeArt").textContent = visualIcon();
  showScreen("complete");
}

function startAnotherRound() {
  showScreen("reason");
}

function stopBreathing() {
  clearInterval(timer);
  showScreen("home");
}

async function requestMicrophone() {
  const status = document.getElementById("micStatus");

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    status.textContent =
      "This browser does not support microphone access. The visual guide still works.";
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    status.textContent =
      "Microphone is ready. You can follow the visual breathing guide.";
    stream.getTracks().forEach(track => track.stop());
  } catch (error) {
    status.textContent =
      "Microphone access was not granted. You can continue with the visual guide.";
  }
}
