import { GameState } from "./game-state.js";

const canvas = document.querySelector("#gameCanvas");
const context = canvas.getContext("2d");
const menuOverlay = document.querySelector("#menuOverlay");
const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");
const restartButton = document.querySelector("#restartButton");

const hud = {
  level: document.querySelector("#levelValue"),
  score: document.querySelector("#scoreValue"),
  time: document.querySelector("#timeValue"),
  charge: document.querySelector("#chargeValue"),
  chargeFill: document.querySelector("#chargeFill"),
  entities: document.querySelector("#entityValue"),
  switches: document.querySelector("#switchValue"),
};

const FIXED_STEP = 1 / 60;
const MAX_FRAME_TIME = 0.25;

let state = GameState.MENU;
let accumulator = 0;
let previousTime = performance.now();
let elapsedPlayingTime = 0;

const session = {
  level: 1,
  score: 0,
  timer: 90,
  charge: 100,
  entitiesDetected: 0,
  entitiesRemaining: 2,
  switchesActivated: 0,
  switchesTotal: 0,
};

function setState(nextState) {
  state = nextState;

  if (state === GameState.MENU) {
    menuOverlay.classList.remove("hidden");
  } else {
    menuOverlay.classList.add("hidden");
  }

  pauseButton.textContent =
    state === GameState.PAUSED ? "P · Resume" : "P · Pause";
}

function startGame() {
  elapsedPlayingTime = 0;
  accumulator = 0;
  session.timer = 90;
  session.charge = 100;
  session.score = 0;
  session.entitiesDetected = 0;
  session.entitiesRemaining = 2;
  setState(GameState.PLAYING);
  updateHud();
}

function togglePause() {
  if (state === GameState.PLAYING) {
    setState(GameState.PAUSED);
  } else if (state === GameState.PAUSED) {
    setState(GameState.PLAYING);
  }
}

function restartGame() {
  startGame();
}

function updateHud() {
  hud.level.textContent = String(session.level).padStart(2, "0");
  hud.score.textContent = String(session.score).padStart(6, "0");
  hud.time.textContent = String(Math.max(0, Math.ceil(session.timer))).padStart(2, "0");
  hud.charge.textContent = String(Math.round(session.charge));
  hud.chargeFill.style.width = `${Math.max(0, Math.min(100, session.charge))}%`;
  hud.entities.textContent =
    `${session.entitiesDetected} / ${session.entitiesRemaining}`;
  hud.switches.textContent =
    `${session.switchesActivated} / ${session.switchesTotal}`;
}

function update(dt) {
  if (state !== GameState.PLAYING) {
    return;
  }

  elapsedPlayingTime += dt;
  session.timer = Math.max(0, 90 - elapsedPlayingTime);

  if (session.timer <= 0) {
    setState(GameState.GAME_OVER);
  }
}

function drawBackdrop() {
  context.fillStyle = "#09090c";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = "rgba(91, 87, 98, 0.12)";
  context.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, canvas.height);
    context.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y);
    context.stroke();
  }

  const vignette = context.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    130,
    canvas.width / 2,
    canvas.height / 2,
    520,
  );
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(0, 0, 0, 0.82)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "rgba(255, 255, 255, 0.018)";
  for (let y = 0; y < canvas.height; y += 4) {
    context.fillRect(0, y, canvas.width, 1);
  }
}

function drawStateMessage() {
  if (state === GameState.MENU) {
    return;
  }

  if (state === GameState.PLAYING) {
    context.fillStyle = "rgba(180, 174, 166, 0.55)";
    context.font = "12px Courier New";
    context.textAlign = "center";
    context.fillText("AWAITING PLAYER SYSTEMS", canvas.width / 2, 42);
  }

  if (state === GameState.PAUSED) {
    context.fillStyle = "rgba(6, 6, 9, 0.72)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#ddd6c8";
    context.font = "36px Georgia";
    context.textAlign = "center";
    context.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
  }

  if (state === GameState.GAME_OVER) {
    context.fillStyle = "rgba(20, 4, 7, 0.82)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#c58a91";
    context.font = "36px Georgia";
    context.textAlign = "center";
    context.fillText("THE HALL CLAIMS YOU", canvas.width / 2, canvas.height / 2);
  }
}

function render() {
  drawBackdrop();
  drawStateMessage();
}

function frame(currentTime) {
  const frameTime = Math.min(
    MAX_FRAME_TIME,
    Math.max(0, (currentTime - previousTime) / 1000),
  );
  previousTime = currentTime;
  accumulator += frameTime;

  while (accumulator >= FIXED_STEP) {
    update(FIXED_STEP);
    accumulator -= FIXED_STEP;
  }

  updateHud();
  render();
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  if (event.repeat) {
    return;
  }

  if (event.key === "Enter" && state === GameState.MENU) {
    startGame();
  } else if (event.key.toLowerCase() === "p") {
    togglePause();
  } else if (event.key.toLowerCase() === "r") {
    restartGame();
  }
});

startButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", togglePause);
restartButton.addEventListener("click", restartGame);

setState(GameState.MENU);
updateHud();
requestAnimationFrame(frame);
