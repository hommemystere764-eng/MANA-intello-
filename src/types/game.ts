export type CategoryId =
  | 'geographie'
  | 'histoire'
  | 'sport'
  | 'svt'
  | 'corps_humain'
  | 'hygiene_sante'
  | 'vie_sociale'
  | 'enigmes_logique'
  | 'devinettes';

export type DifficultyTier = 1 | 2 | 3;

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  accentHex: string;
  surfaceTint: string;
  borderTint: string;
  textAccent: string;
  iconName:
    | 'Globe2'
    | 'Landmark'
    | 'Trophy'
    | 'Leaf'
    | 'HeartPulse'
    | 'ShieldCheck'
    | 'Users'
    | 'BrainCircuit'
    | 'Lightbulb';
}

export interface Question {
  id: string;
  category: CategoryId;
  difficulty: DifficultyTier;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface LevelDefinition {
  level: number;
  chapter: number;
  title: string;
  category: CategoryId;
  difficulty: DifficultyTier;
  isMilestone: boolean;
  questionCount: number;
  timePerQuestionSec: number;
  xpReward: number;
}

export interface PlayerProgress {
  unlockedLevel: number;
  levelStars: Record<number, number>;
  levelBestScores: Record<number, number>;
  lives: number;
  maxLives: number;
  lastLifeUpdatedAt: number;
  totalXp: number;
  currentStreak: number;
  bestStreak: number;
  answeredTotal: number;
  correctTotal: number;
  soundEnabled: boolean;
  sfxVolume: number;
  musicEnabled: boolean;
  musicVolume: number;
  autoReadEnabled: boolean;
  voiceVolume: number;
  levelQuestionHistory: Record<number, string[]>;
  levelLastAttemptIds: Record<number, string[]>;
  devinettesHistory: string[];
  devinettesLastAttemptIds: string[];
  devinettesRoundsCompleted: number;
}

export type AppScreen = 'HOME' | 'CATEGORIES' | 'MAP' | 'PLAYING' | 'RESULT';

export interface LevelResultSummary {
  level: number;
  mode?: 'LEVEL' | 'DEVINETTES';
  category: CategoryId;
  score: number;
  correctCount: number;
  totalQuestions: number;
  starsEarned: number;
  xpEarned: number;
  passed: boolean;
  isNewBest: boolean;
  unlockedNextLevel: boolean;
  timeRemainingBonus: number;
}
