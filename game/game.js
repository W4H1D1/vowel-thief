// game.js — the heist itself: rounds, the vault timer, scoring, streaks and win/lose.

const ROUND_COUNT = 10;
const START_SECONDS = 75;
const ROUND_TIME_BONUS = 4;
const WRONG_LETTER_PENALTY = 1;
const CLUE_COST = 3;
const CONSONANT_STEAL_FROM_ROUND = 7;

const Game = {
  state: null,
  timerId: null,

  freshState() {
    return {
      words: pickWordsForGame(),
      roundIndex: 0,
      slots: [],
      activeSlotIndex: -1,
      consonantOptions: [],
      score: 0,
      streak: 0,
      streakMultiplier: 1,
      bestStreak: 1,
      placements: 0,
      correctPlacements: 0,
      roundsCracked: 0,
      cracked: [],
      roundMistakes: 0,
      clueShown: false,
      timeTotal: START_SECONDS,
      timeLeft: START_SECONDS,
      playing: false,
      paused: false,
      lastTickSecond: START_SECONDS,
    };
  },

  start() {
    this.state = this.freshState();
    this.state.playing = true;
    Render.showScreen("game");
    this.beginRound();
    this.startTimer();
  },

  beginRound() {
    const s = this.state;
    const entry = s.words[s.roundIndex];
    const stealConsonant = s.roundIndex + 1 >= CONSONANT_STEAL_FROM_ROUND;
    s.slots = buildPuzzle(entry.word, stealConsonant);
    s.roundMistakes = 0;
    s.clueShown = false;
    const stolen = s.slots.find((slot) => slot.kind === "consonant");
    s.consonantOptions = stolen ? consonantChoices(stolen.answer) : [];
    this.focusFirstOpenSlot();
    Render.showClue("");
    Render.setFeedback("");
    Render.setBanner(
      stealConsonant
        ? "Round " + (s.roundIndex + 1) + " — the thief stole a consonant too!"
        : "Round " + (s.roundIndex + 1) + " — restore the vowels"
    );
    this.refresh();
  },

  focusFirstOpenSlot() {
    const s = this.state;
    const open = s.slots.find((slot) => slot.kind !== "fixed" && slot.filled !== slot.answer);
    s.activeSlotIndex = open ? open.index : -1;
  },

  refresh() {
    Render.updateHud(this.state);
    Render.renderWord(this.state, (index) => this.onSlotClick(index));
    Render.renderBank(this.state, (letter) => this.placeLetter(letter));
  },

  // Clicking a slot selects it; clicking a filled slot clears it first.
  onSlotClick(index) {
    const s = this.state;
    if (!s.playing || s.paused) return;
    const slot = s.slots[index];
    if (slot.filled) {
      slot.filled = null;
      SoundKit.slotCleared();
    }
    s.activeSlotIndex = index;
    this.refresh();
  },

  placeLetter(letter) {
    const s = this.state;
    if (!s.playing || s.paused || s.activeSlotIndex < 0) return;
    const slot = s.slots[s.activeSlotIndex];
    if (slot.kind === "vowel" && !VOWELS.includes(letter)) return;
    if (slot.kind === "consonant" && VOWELS.includes(letter)) return;

    slot.filled = letter;
    s.placements += 1;
    if (letter === slot.answer) {
      s.correctPlacements += 1;
      SoundKit.slotCorrect();
      Render.setFeedback("The slot glows <span class=\"plus\">green</span> — that letter belongs there.");
    } else {
      s.roundMistakes += 1;
      s.timeLeft -= WRONG_LETTER_PENALTY;
      SoundKit.slotWrong();
      Render.setFeedback("Amber — wrong letter. <span class=\"minus\">−" + WRONG_LETTER_PENALTY + "s</span> The thief giggles.");
    }

    if (this.roundSolved()) {
      this.onRoundCleared();
      return;
    }
    this.focusFirstOpenSlot();
    this.refresh();
  },

  clearActiveSlot() {
    const s = this.state;
    if (!s.playing || s.paused) return;
    const filled = [...s.slots].reverse().find((slot) => slot.kind !== "fixed" && slot.filled);
    if (filled) {
      filled.filled = null;
      s.activeSlotIndex = filled.index;
      SoundKit.slotCleared();
      this.refresh();
    }
  },

  roundSolved() {
    return this.state.slots.every((slot) => slot.kind === "fixed" || slot.filled === slot.answer);
  },

  onRoundCleared() {
    const s = this.state;
    const entry = s.words[s.roundIndex];
    const clean = s.roundMistakes === 0;
    s.streak = clean ? s.streak + 1 : 0;
    s.streakMultiplier = Math.min(3, 1 + s.streak);
    s.bestStreak = Math.max(s.bestStreak, s.streakMultiplier);
    const points = Math.round((100 + entry.word.length * 10) * s.streakMultiplier);
    s.score += points;
    s.roundsCracked += 1;
    s.cracked[s.roundIndex] = true;
    s.timeLeft += ROUND_TIME_BONUS;
    s.timeTotal = Math.max(s.timeTotal, s.timeLeft);
    SoundKit.roundCleared();
    SoundKit.timeBonus();
    Render.setFeedback(
      "<span class=\"plus\">" + entry.word + "</span> recovered! +" + points + " points · +" + ROUND_TIME_BONUS + "s" +
      (clean ? " · clean round, streak ×" + s.streakMultiplier : "")
    );
    this.refresh();
    s.roundIndex += 1;
    if (s.roundIndex >= s.words.length) {
      setTimeout(() => this.end(true), 900);
    } else {
      setTimeout(() => { if (s.playing) this.beginRound(); }, 900);
    }
  },

  useClue() {
    const s = this.state;
    if (!s.playing || s.paused || s.clueShown) return;
    s.clueShown = true;
    s.timeLeft -= CLUE_COST;
    Render.showClue(s.words[s.roundIndex].clue);
    Render.setFeedback("The clue costs <span class=\"minus\">−" + CLUE_COST + "s</span> — worth it if it cracks the round.");
    this.refresh();
  },

  startTimer() {
    this.stopTimer();
    let last = performance.now();
    this.timerId = setInterval(() => {
      const s = this.state;
      const now = performance.now();
      const elapsed = (now - last) / 1000;
      last = now;
      if (!s || !s.playing || s.paused) return;
      s.timeLeft -= elapsed;
      const whole = Math.ceil(s.timeLeft);
      if (whole !== s.lastTickSecond) {
        s.lastTickSecond = whole;
        if (whole <= 10 && whole > 0) SoundKit.tick();
      }
      if (s.timeLeft <= 0) {
        s.timeLeft = 0;
        this.end(false);
        return;
      }
      Render.updateHud(s);
    }, 100);
  },

  stopTimer() {
    if (this.timerId) clearInterval(this.timerId);
    this.timerId = null;
  },

  pause() {
    const s = this.state;
    if (!s || !s.playing) return;
    s.paused = true;
    Render.showScreen("pause");
  },

  resume() {
    const s = this.state;
    if (!s) return;
    s.paused = false;
    Render.showScreen("game");
    this.refresh();
  },

  end(crackedAll) {
    const s = this.state;
    s.playing = false;
    this.stopTimer();
    if (crackedAll) SoundKit.caseClosed(); else SoundKit.gameOver();
    Render.renderEnd(s);
    Render.showScreen("end");
  },

  abandon() {
    this.stopTimer();
    this.state = null;
    Render.showScreen("start");
  },
};
