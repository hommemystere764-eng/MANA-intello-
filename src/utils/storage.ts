import { PlayerProgress } from '../types/game';

const STORAGE_KEY = 'mana_entelo_progress_v1';
export const MAX_LIVES = 5;
export const LIFE_REGEN_MS = 3 * 60 * 1000; // 1 life every 3 minutes

export const DEFAULT_PROGRESS: PlayerProgress = {
  unlockedLevel: 1,
  levelStars: {},
  levelBestScores: {},
  lives: MAX_LIVES,
  maxLives: MAX_LIVES,
  lastLifeUpdatedAt: Date.now(),
  totalXp: 0,
  currentStreak: 0,
  bestStreak: 0,
  answeredTotal: 0,
  correctTotal: 0,
  soundEnabled: true,
  sfxVolume: 0.85,
  musicEnabled: true,
  musicVolume: 0.65,
  autoReadEnabled: true,
  voiceVolume: 0.9,
  levelQuestionHistory: {},
  levelLastAttemptIds: {},
  devinettesHistory: [],
  devinettesLastAttemptIds: [],
  devinettesRoundsCompleted: 0,
};

export function applyLifeRegeneration(progress: PlayerProgress): PlayerProgress {
  if (progress.lives >= progress.maxLives) {
    return {
      ...progress,
      lives: progress.maxLives,
      lastLifeUpdatedAt: Date.now(),
    };
  }

  const now = Date.now();
  const elapsed = Math.max(0, now - progress.lastLifeUpdatedAt);
  const livesRecovered = Math.floor(elapsed / LIFE_REGEN_MS);

  if (livesRecovered <= 0) {
    return progress;
  }

  const nextLives = Math.min(progress.maxLives, progress.lives + livesRecovered);
  const remainderMs = elapsed % LIFE_REGEN_MS;

  return {
    ...progress,
    lives: nextLives,
    lastLifeUpdatedAt:
      nextLives >= progress.maxLives ? now : now - remainderMs,
  };
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const merged: PlayerProgress = {
      ...DEFAULT_PROGRESS,
      ...parsed,
      levelStars: parsed.levelStars ?? {},
      levelBestScores: parsed.levelBestScores ?? {},
      autoReadEnabled:
        typeof parsed.autoReadEnabled === 'boolean'
          ? parsed.autoReadEnabled
          : DEFAULT_PROGRESS.autoReadEnabled,
      voiceVolume:
        typeof parsed.voiceVolume === 'number' &&
        !Number.isNaN(parsed.voiceVolume)
          ? Math.max(0, Math.min(1, parsed.voiceVolume))
          : DEFAULT_PROGRESS.voiceVolume,
      musicEnabled:
        typeof parsed.musicEnabled === 'boolean'
          ? parsed.musicEnabled
          : DEFAULT_PROGRESS.musicEnabled,
      musicVolume:
        typeof parsed.musicVolume === 'number' &&
        !Number.isNaN(parsed.musicVolume)
          ? Math.max(0, Math.min(1, parsed.musicVolume))
          : DEFAULT_PROGRESS.musicVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && !Number.isNaN(parsed.sfxVolume)
          ? Math.max(0, Math.min(1, parsed.sfxVolume))
          : DEFAULT_PROGRESS.sfxVolume,
      levelQuestionHistory: parsed.levelQuestionHistory ?? {},
      levelLastAttemptIds: parsed.levelLastAttemptIds ?? {},
      devinettesHistory: Array.isArray(parsed.devinettesHistory)
        ? parsed.devinettesHistory
        : [],
      devinettesLastAttemptIds: Array.isArray(parsed.devinettesLastAttemptIds)
        ? parsed.devinettesLastAttemptIds
        : [],
      devinettesRoundsCompleted:
        typeof parsed.devinettesRoundsCompleted === 'number' &&
        !Number.isNaN(parsed.devinettesRoundsCompleted)
          ? parsed.devinettesRoundsCompleted
          : 0,
    };
    return applyLifeRegeneration(merged);
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getNextLifeRemainingSeconds(progress: PlayerProgress): number {
  if (progress.lives >= progress.maxLives) return 0;
  const elapsed = Math.max(0, Date.now() - progress.lastLifeUpdatedAt);
  const remainingMs = Math.max(0, LIFE_REGEN_MS - (elapsed % LIFE_REGEN_MS));
  return Math.ceil(remainingMs / 1000);
}
