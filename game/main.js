// main.js — wiring: buttons, keyboard controls, and the first screen.

function onKeyDown(event) {
  const key = event.key.toUpperCase();
  if (key === "ESCAPE") {
    if (Game.state && Game.state.playing && !Game.state.paused) Game.pause();
    else if (Game.state && Game.state.paused) Game.resume();
    return;
  }
  if (key === "M") { toggleSound(); return; }
  if (!Game.state || !Game.state.playing || Game.state.paused) return;
  if (key === "BACKSPACE") {
    event.preventDefault();
    Game.clearActiveSlot();
    return;
  }
  if (/^[A-Z]$/.test(key)) Game.placeLetter(key);
}

function toggleSound() {
  const muted = SoundKit.toggleMute();
  document.getElementById("btn-mute").textContent = muted ? "Sound: off" : "Sound: on";
}

function wireButtons() {
  document.getElementById("btn-start").addEventListener("click", () => Game.start());
  document.getElementById("btn-again").addEventListener("click", () => Game.start());
  document.getElementById("btn-clue").addEventListener("click", () => Game.useClue());
  document.getElementById("btn-pause").addEventListener("click", () => Game.pause());
  document.getElementById("btn-resume").addEventListener("click", () => Game.resume());
  document.getElementById("btn-quit").addEventListener("click", () => Game.abandon());
  document.getElementById("btn-mute").addEventListener("click", toggleSound);
  document.addEventListener("keydown", onKeyDown);
}

// A small handle for automated play-testing: lets a test script read the
// current puzzle and play the game the way a person would, key by key.
window.__vowelThief = { Game, SoundKit };

wireButtons();
Render.showScreen("start");
