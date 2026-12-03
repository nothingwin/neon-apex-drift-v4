// NEON APEX DRIFT v4 — content/difficulty.js
// Difficulty select. Three rungs, each a real trade-off, not a label:
// ROOKIE softens the AI and forgives mistakes but pays less, PRO is the
// classic balance, APEX makes every rival faster and sharper and pays a
// score bonus. The race module reads the table once at grid build; the
// rivals and scoring modules read the resolved numbers off the race.

export const DIFFICULTY = {
  rookie: {
    id: 'rookie', name: 'ROOKIE',
    desc: 'AI −6% top speed · more mistakes · score x0.8',
    aiTop: 0.94, aiMistake: 1.6, score: 0.8,
  },
  pro: {
    id: 'pro', name: 'PRO',
    desc: 'The classic balance · AI as written · score x1.0',
    aiTop: 1.0, aiMistake: 1.0, score: 1.0,
  },
  apex: {
    id: 'apex', name: 'APEX',
    desc: 'AI +6% top speed · half the mistakes · score x1.25',
    aiTop: 1.06, aiMistake: 0.5, score: 1.25,
  },
};

export const DIFFICULTY_ORDER = ['rookie', 'pro', 'apex'];

export function difficultyById(id) {
  return DIFFICULTY[id] || DIFFICULTY.pro;
}
