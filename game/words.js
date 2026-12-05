// words.js — the word bank: three difficulty tiers, every word with a one-line clue.
// The thief steals vowels (A E I O U). Y always stays put, so no word relies on Y as a vowel.

const VOWELS = ["A", "E", "I", "O", "U"];

const WORD_TIERS = [
  // Tier 1 — warm-up words for rounds 1–3: short, familiar, two or three vowels.
  [
    { word: "BANANA", clue: "A yellow fruit monkeys peel" },
    { word: "ORANGE", clue: "A citrus fruit and a colour" },
    { word: "PIANO", clue: "An instrument with 88 keys" },
    { word: "OCEAN", clue: "The biggest body of water" },
    { word: "TIGER", clue: "A big striped cat" },
    { word: "LEMON", clue: "A sour yellow fruit" },
    { word: "ROBOT", clue: "A metal helper that follows orders" },
    { word: "EAGLE", clue: "A bird of prey with sharp eyes" },
    { word: "IGLOO", clue: "A house built from ice blocks" },
    { word: "ONION", clue: "It makes cooks cry" },
    { word: "ELBOW", clue: "The joint in the middle of your arm" },
    { word: "APRIL", clue: "The fourth month of the year" },
  ],
  // Tier 2 — rounds 4–6: longer words, double vowels, trickier patterns.
  [
    { word: "GIRAFFE", clue: "The tallest animal on land" },
    { word: "OCTOPUS", clue: "It has eight arms and three hearts" },
    { word: "VOLCANO", clue: "A mountain that can erupt" },
    { word: "DIAMOND", clue: "The hardest gemstone" },
    { word: "UMBRELLA", clue: "It keeps the rain off you" },
    { word: "PENGUIN", clue: "A flightless bird in a tuxedo" },
    { word: "AVOCADO", clue: "A green fruit that tops toast" },
    { word: "BALLOON", clue: "It floats at birthday parties" },
    { word: "CASTLE", clue: "A king's fortified home" },
    { word: "RAINBOW", clue: "An arc of colour after rain" },
    { word: "DOLPHIN", clue: "A playful ocean mammal" },
    { word: "CAMPING", clue: "Sleeping outdoors in a tent" },
  ],
  // Tier 3 — rounds 7–10: long words, and the thief also steals one consonant.
  [
    { word: "ELEPHANT", clue: "Big ears, a trunk, and a great memory" },
    { word: "ASTRONAUT", clue: "A traveller to space" },
    { word: "BUTTERFLY", clue: "A caterpillar's winged second act" },
    { word: "CHOCOLATE", clue: "A sweet treat made from cacao" },
    { word: "LIBRARY", clue: "A house full of books" },
    { word: "MOUNTAIN", clue: "A peak that touches the clouds" },
    { word: "TELESCOPE", clue: "It brings distant stars closer" },
    { word: "ADVENTURE", clue: "An exciting journey" },
    { word: "KANGAROO", clue: "It hops and carries babies in a pouch" },
    { word: "WATERFALL", clue: "A river that takes a leap" },
    { word: "CROCODILE", clue: "A grinning river reptile" },
    { word: "STRAWBERRY", clue: "A red berry with seeds outside" },
  ],
];

function shuffledCopy(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Picks the 10 words of one heist: 3 from tier 1, 3 from tier 2, 4 from tier 3.
function pickWordsForGame() {
  return [
    ...shuffledCopy(WORD_TIERS[0]).slice(0, 3),
    ...shuffledCopy(WORD_TIERS[1]).slice(0, 3),
    ...shuffledCopy(WORD_TIERS[2]).slice(0, 4),
  ];
}

// Builds the puzzle for one word: consonants stay, vowels become slots.
// From round 7 (stealConsonant true) one consonant is stolen too.
function buildPuzzle(word, stealConsonant) {
  const letters = word.split("");
  const slots = letters.map((letter, index) => ({
    index,
    answer: letter,
    kind: VOWELS.includes(letter) ? "vowel" : "fixed",
    filled: null,
  }));
  if (stealConsonant) {
    const consonantPositions = slots.filter((s) => s.kind === "fixed").map((s) => s.index);
    const stolen = consonantPositions[Math.floor(Math.random() * consonantPositions.length)];
    slots[stolen].kind = "consonant";
  }
  return slots;
}

// Five consonant choices for a stolen-consonant slot: the answer plus four decoys.
function consonantChoices(answer) {
  const pool = "BCDFGHJKLMNPQRSTVWXYZ".split("").filter((c) => c !== answer);
  return shuffledCopy([answer, ...shuffledCopy(pool).slice(0, 4)]);
}
