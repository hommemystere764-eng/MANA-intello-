import { CategoryId, DifficultyTier, LevelDefinition, Question } from '../types/game';
import { GEOGRAPHIE_QUESTIONS } from './questions/geographie';
import { HISTOIRE_QUESTIONS } from './questions/histoire';
import { SPORT_QUESTIONS } from './questions/sport';
import { SVT_QUESTIONS } from './questions/svt';
import { CORPS_HUMAIN_QUESTIONS } from './questions/corpsHumain';
import { HYGIENE_SANTE_QUESTIONS } from './questions/hygieneSante';
import { VIE_SOCIALE_QUESTIONS } from './questions/vieSociale';
import { ENIGMES_LOGIQUE_QUESTIONS } from './questions/enigmesLogique';
import { DEVINETTES_QUESTIONS } from './questions/devinettes';
import { CATEGORY_MAP } from './categories';

export const TOTAL_LEVELS = 200;

export const QUESTION_BANK: Record<CategoryId, Question[]> = {
  geographie: GEOGRAPHIE_QUESTIONS,
  histoire: HISTOIRE_QUESTIONS,
  sport: SPORT_QUESTIONS,
  svt: SVT_QUESTIONS,
  corps_humain: CORPS_HUMAIN_QUESTIONS,
  hygiene_sante: HYGIENE_SANTE_QUESTIONS,
  vie_sociale: VIE_SOCIALE_QUESTIONS,
  enigmes_logique: ENIGMES_LOGIQUE_QUESTIONS,
  devinettes: DEVINETTES_QUESTIONS,
};

export const ALL_QUESTIONS: Question[] = Object.values(QUESTION_BANK).flat();

const CATEGORY_CYCLE: CategoryId[] = [
  'geographie',
  'histoire',
  'sport',
  'svt',
  'corps_humain',
  'hygiene_sante',
  'vie_sociale',
  'enigmes_logique',
];

const CHAPTER_TITLES: string[] = [
  'Éveil du Savoir',
  'Premiers Horizons',
  'Racines & Mémoire',
  'Souffle & Énergie',
  'Terres & Vivant',
  'Équilibre Intérieur',
  'Esprit Citoyen',
  'Sentiers de Logique',
  'Ascension Mentale',
  'Cap sur la Maîtrise',
  'Cœur des Civilisations',
  'Force & Vitalité',
  'Mystères du Globe',
  'Alchimie du Corps',
  'Harmonie Sociale',
  'Défis d’Ingéniosité',
  'Sommet des Connaissances',
  'Élite Stratégique',
  'Derniers Remparts',
  'Couronne Mana Entelo',
];

function getDifficultyForLevel(level: number): DifficultyTier {
  if (level <= 65) return 1;
  if (level <= 140) return 2;
  return 3;
}

function getTimerForDifficulty(diff: DifficultyTier, isMilestone: boolean): number {
  if (isMilestone) return 22;
  if (diff === 1) return 24;
  if (diff === 2) return 20;
  return 18;
}

/**
 * Construit les 200 niveaux initiaux de MANA ENTELO.
 * Architecture extensible : de nouveaux paliers/niveaux peuvent être ajoutés en prolongeant ce générateur ou via extendLevels().
 */
export const LEVELS: LevelDefinition[] = Array.from(
  { length: TOTAL_LEVELS },
  (_, index) => {
    const levelNumber = index + 1;
    const chapter = Math.ceil(levelNumber / 10);
    const isMilestone = levelNumber % 10 === 0;
    const category = CATEGORY_CYCLE[index % CATEGORY_CYCLE.length];
    const difficulty = getDifficultyForLevel(levelNumber);
    const categoryMeta = CATEGORY_MAP[category];

    return {
      level: levelNumber,
      chapter,
      title: isMilestone
        ? `Palier ${chapter} · ${CHAPTER_TITLES[chapter - 1]}`
        : `${categoryMeta.shortName} · Étape ${Math.floor(index / 8) + 1}`,
      category,
      difficulty,
      isMilestone,
      questionCount: isMilestone ? 5 : 3,
      timePerQuestionSec: getTimerForDifficulty(difficulty, isMilestone),
      xpReward: isMilestone ? 150 + levelNumber : 60 + Math.floor(levelNumber * 0.6),
    };
  }
);

export function getChapterTitle(chapter: number): string {
  return CHAPTER_TITLES[chapter - 1] ?? `Palier ${chapter}`;
}

export function getLevelByNumber(levelNumber: number): LevelDefinition {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, levelNumber - 1))];
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Mélange aléatoirement l'ordre des 4 propositions A, B, C, D tout en conservant
 * l'exactitude de correctIndex.
 */
export function shuffleQuestionOptions(question: Question): Question {
  const indices: (0 | 1 | 2 | 3)[] = shuffleArray([0, 1, 2, 3] as const);
  const shuffledOptions = indices.map((idx) => question.options[idx]) as [
    string,
    string,
    string,
    string,
  ];
  const newCorrectIndex = indices.indexOf(question.correctIndex) as
    | 0
    | 1
    | 2
    | 3;

  return {
    ...question,
    options: shuffledOptions,
    correctIndex: newCorrectIndex,
  };
}

export interface LevelQuestionSelection {
  questions: Question[];
  attemptIds: string[];
  nextHistoryIds: string[];
  cycleReset: boolean;
}

/**
 * Sélectionne aléatoirement les questions d'un niveau dans sa banque thématique
 * et de même difficulté, sans jamais réutiliser les questions de la tentative
 * précédente, et en renouvelant le cycle lorsque toutes les questions ont été vues.
 */
export function selectQuestionsForLevel(
  levelNumber: number,
  usedHistoryIds: string[] = [],
  lastAttemptIds: string[] = []
): LevelQuestionSelection {
  const def = getLevelByNumber(levelNumber);
  const sameDifficultyPool = QUESTION_BANK[def.category].filter(
    (q) => q.difficulty === def.difficulty
  );

  const pool =
    sameDifficultyPool.length >= def.questionCount
      ? sameDifficultyPool
      : QUESTION_BANK[def.category];

  const usedSet = new Set(usedHistoryIds);
  const lastSet = new Set(lastAttemptIds);

  // 1. Questions jamais vues dans le cycle actuel ET absentes de la tentative précédente
  const freshCandidates = shuffleArray(
    pool.filter((q) => !usedSet.has(q.id) && !lastSet.has(q.id))
  );

  const picked: Question[] = [];
  const pickedIds = new Set<string>();

  for (const q of freshCandidates) {
    if (picked.length >= def.questionCount) break;
    picked.push(q);
    pickedIds.add(q.id);
  }

  let cycleReset = false;

  // 2. Si toutes les questions du niveau ont été utilisées, réinitialise le cycle
  // tout en interdisant de rejouer immédiatement celles de la tentative précédente
  if (picked.length < def.questionCount) {
    cycleReset = true;
    const recycledCandidates = shuffleArray(
      pool.filter((q) => !pickedIds.has(q.id) && !lastSet.has(q.id))
    );

    for (const q of recycledCandidates) {
      if (picked.length >= def.questionCount) break;
      picked.push(q);
      pickedIds.add(q.id);
    }

    // Secours ultime uniquement si la banque contenait moins de 2x questionCount éléments
    if (picked.length < def.questionCount) {
      const remaining = shuffleArray(
        pool.filter((q) => !pickedIds.has(q.id))
      );
      for (const q of remaining) {
        if (picked.length >= def.questionCount) break;
        picked.push(q);
        pickedIds.add(q.id);
      }
    }
  }

  const attemptIds = picked.map((q) => q.id);
  const nextHistoryIds = cycleReset
    ? attemptIds
    : [...usedHistoryIds, ...attemptIds];

  return {
    questions: picked.map(shuffleQuestionOptions),
    attemptIds,
    nextHistoryIds,
    cycleReset,
  };
}

/**
 * Sélectionne une série renouvelée de devinettes (sans répétition immédiate,
 * avec mélange de l'ordre des propositions A, B, C, D).
 */
export function selectDevinettesSession(
  usedHistoryIds: string[] = [],
  lastAttemptIds: string[] = [],
  count = 5
): LevelQuestionSelection {
  const pool = DEVINETTES_QUESTIONS;
  const usedSet = new Set(usedHistoryIds);
  const lastSet = new Set(lastAttemptIds);

  const freshCandidates = shuffleArray(
    pool.filter((q) => !usedSet.has(q.id) && !lastSet.has(q.id))
  );

  const picked: Question[] = [];
  const pickedIds = new Set<string>();

  for (const q of freshCandidates) {
    if (picked.length >= count) break;
    picked.push(q);
    pickedIds.add(q.id);
  }

  let cycleReset = false;

  if (picked.length < count) {
    cycleReset = true;
    const recycledCandidates = shuffleArray(
      pool.filter((q) => !pickedIds.has(q.id) && !lastSet.has(q.id))
    );
    for (const q of recycledCandidates) {
      if (picked.length >= count) break;
      picked.push(q);
      pickedIds.add(q.id);
    }

    if (picked.length < count) {
      const remaining = shuffleArray(pool.filter((q) => !pickedIds.has(q.id)));
      for (const q of remaining) {
        if (picked.length >= count) break;
        picked.push(q);
        pickedIds.add(q.id);
      }
    }
  }

  const attemptIds = picked.map((q) => q.id);
  const nextHistoryIds = cycleReset
    ? attemptIds
    : [...usedHistoryIds, ...attemptIds];

  return {
    questions: picked.map(shuffleQuestionOptions),
    attemptIds,
    nextHistoryIds,
    cycleReset,
  };
}

/**
 * Sélectionne une question de récupération (sans chronomètre) pour gagner des vies.
 */
export function getRecoveryQuestion(seed: number): Question {
  const index = Math.abs(seed) % ALL_QUESTIONS.length;
  return shuffleQuestionOptions(ALL_QUESTIONS[index]);
}
