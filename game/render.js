// render.js — everything the player sees: screens, word tiles, letter bank, HUD, end screen.

const Render = {
  el(id) { return document.getElementById(id); },

  showScreen(name) {
    ["start", "game", "pause", "end"].forEach((key) => {
      this.el("screen-" + key).classList.toggle("hidden", key !== name);
    });
  },

  updateHud(state) {
    const timer = this.el("hud-timer");
    timer.textContent = Math.max(0, Math.ceil(state.timeLeft));
    timer.classList.toggle("danger", state.timeLeft <= 10);
    const fill = this.el("timer-fill");
    fill.style.width = Math.max(0, Math.min(100, (state.timeLeft / state.timeTotal) * 100)) + "%";
    fill.classList.toggle("danger", state.timeLeft <= 10);
    this.el("hud-round").textContent = Math.min(state.roundIndex + 1, state.words.length) + " / " + state.words.length;
    this.el("hud-score").textContent = state.score;
    this.el("hud-streak").textContent = "×" + state.streakMultiplier;
  },

  setBanner(text) { this.el("round-banner").textContent = text; },

  setFeedback(html) { this.el("feedback-line").innerHTML = html; },

  showClue(text) {
    const line = this.el("clue-line");
    line.textContent = text ? "Clue: " + text : "";
    line.classList.toggle("hidden", !text);
  },

  // Draws the current word: fixed consonants as parchment tiles, stolen letters as slots.
  renderWord(state, onSlotClick) {
    const board = this.el("word-board");
    board.innerHTML = "";
    const activeIndex = state.activeSlotIndex;
    state.slots.forEach((slot) => {
      const tile = document.createElement("div");
      if (slot.kind === "fixed") {
        tile.className = "tile consonant";
        tile.textContent = slot.answer;
      } else {
        tile.className = "tile slot" + (slot.kind === "consonant" ? " stolen-consonant" : "");
        if (slot.index === activeIndex) tile.classList.add("active");
        if (slot.filled) {
          tile.textContent = slot.filled;
          tile.classList.add(slot.filled === slot.answer ? "filled-correct" : "filled-wrong");
        } else {
          tile.textContent = slot.kind === "consonant" ? "?" : "·";
        }
        tile.addEventListener("click", () => onSlotClick(slot.index));
      }
      board.appendChild(tile);
    });
  },

  // Draws the clickable letters for the active slot: the five vowels,
  // or five consonant choices when the active slot is a stolen consonant.
  renderBank(state, onLetter) {
    const bank = this.el("letter-bank");
    bank.innerHTML = "";
    const active = state.slots[state.activeSlotIndex];
    const hint = this.el("bank-hint");
    if (hint) {
      hint.innerHTML = active && active.kind === "consonant"
        ? "The thief stole this consonant — click a red letter or type it · <kbd>Backspace</kbd> undo"
        : "Press <kbd>A</kbd> <kbd>E</kbd> <kbd>I</kbd> <kbd>O</kbd> <kbd>U</kbd> or click a vowel · <kbd>Backspace</kbd> undo · click a filled slot to clear it";
    }
    if (!active) return;
    const letters = active.kind === "consonant" ? state.consonantOptions : VOWELS;
    letters.forEach((letter) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bank-letter" + (active.kind === "consonant" ? " consonant-choice" : "");
      button.textContent = letter;
      button.addEventListener("click", () => onLetter(letter));
      bank.appendChild(button);
    });
  },

  renderEnd(state) {
    const crackedAll = state.roundsCracked === state.words.length;
    this.el("end-kicker").textContent = crackedAll ? "Case closed" : "The vault sealed shut";
    this.el("end-title").textContent = crackedAll ? "The vowels are safe" : "The thief slipped away";
    const grade = gradeFor(state);
    this.el("end-grade").textContent = grade.letter;
    this.el("end-verdict").textContent = grade.verdict;
    this.el("stat-score").textContent = state.score;
    this.el("stat-rounds").textContent = state.roundsCracked + " / " + state.words.length;
    const accuracy = state.placements ? Math.round((state.correctPlacements / state.placements) * 100) : 0;
    this.el("stat-accuracy").textContent = accuracy + "%";
    this.el("stat-streak").textContent = "×" + state.bestStreak;
    this.el("stat-time").textContent = Math.max(0, Math.ceil(state.timeLeft)) + "s";
    const words = this.el("end-words");
    words.innerHTML = "";
    state.words.forEach((entry, i) => {
      const chip = document.createElement("span");
      chip.className = "word-chip" + (state.cracked[i] ? "" : " missed");
      chip.textContent = entry.word;
      words.appendChild(chip);
    });
  },
};

// The detective rank shown on the end screen, from rounds cracked and accuracy.
function gradeFor(state) {
  const accuracy = state.placements ? state.correctPlacements / state.placements : 0;
  if (state.roundsCracked === state.words.length && accuracy >= 0.9)
    return { letter: "S", verdict: "Master Thief-Catcher. The vowel thief never stood a chance." };
  if (state.roundsCracked === state.words.length)
    return { letter: "A", verdict: "Detective. Every vowel recovered, case closed." };
  if (state.roundsCracked >= 7)
    return { letter: "B", verdict: "Vault Guard. So close — the thief kept a few letters." };
  if (state.roundsCracked >= 4)
    return { letter: "C", verdict: "Bystander. The thief thanks you for the vowels." };
  return { letter: "D", verdict: "The vault is empty. The thief sends a postcard." };
}
