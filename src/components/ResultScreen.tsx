import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  HeartCrack,
  LayoutGrid,
  Map,
  RotateCcw,
  Star,
  Zap,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { TOTAL_LEVELS } from '../data/levels';
import { LevelResultSummary, PlayerProgress } from '../types/game';
import { soundFX } from '../utils/sound';

interface ResultScreenProps {
  summary: LevelResultSummary;
  progress: PlayerProgress;
  onNextLevel: (nextLevel: number) => void;
  onReplay: (level: number) => void;
  onReplayDevinettes: () => void;
  onGoToCategories: () => void;
  onGoToMap: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  summary,
  progress,
  onNextLevel,
  onReplay,
  onReplayDevinettes,
  onGoToCategories,
  onGoToMap,
}) => {
  const isDevinettes = summary.mode === 'DEVINETTES';
  const catMeta = CATEGORY_MAP[summary.category];
  const hasNextLevel =
    !isDevinettes && summary.level < TOTAL_LEVELS && summary.passed;

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-blue-500/25 bg-gradient-to-b from-[#0D1533] to-[#070B19] p-6 sm:p-8 text-center space-y-6 shadow-2xl"
      >
        {/* Outcome Header */}
        <div className="space-y-3">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
            {summary.passed ? (
              <Award className="w-8 h-8 text-sky-400" />
            ) : (
              <HeartCrack className="w-8 h-8 text-rose-400" />
            )}
          </div>

          <p className="text-xs font-medium text-slate-400">
            {isDevinettes ? (
              <>
                Défi Devinettes ·{' '}
                <span className={catMeta.textAccent}>
                  Série de {summary.totalQuestions}
                </span>
              </>
            ) : (
              <>
                Niveau {summary.level} ·{' '}
                <span className={catMeta.textAccent}>{catMeta.name}</span>
              </>
            )}
          </p>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            {isDevinettes
              ? summary.passed
                ? 'Série de devinettes réussie !'
                : 'Série de devinettes terminée'
              : summary.passed
                ? summary.level === TOTAL_LEVELS
                  ? 'Grand Maître Mana Entelo !'
                  : 'Niveau réussi !'
                : 'Niveau non validé'}
          </h1>

          <p className="text-sm text-slate-300">
            {isDevinettes
              ? summary.passed
                ? 'Votre sens de l’observation et votre logique brillent.'
                : 'Vous perdez 1 vie. Tentez une nouvelle série de devinettes !'
              : summary.passed
                ? summary.unlockedNextLevel
                  ? `Vous avez débloqué le niveau ${summary.level + 1}.`
                  : 'Belle maîtrise de ce palier.'
                : 'Vous perdez 1 vie. Réessayez pour valider ce palier.'}
          </p>
        </div>

        {/* Stars Earned */}
        <div className="flex items-center justify-center gap-3 py-2">
          {[1, 2, 3].map((starIdx) => {
            const earned = starIdx <= summary.starsEarned;
            return (
              <motion.div
                key={starIdx}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: starIdx * 0.08, duration: 0.2 }}
              >
                <Star
                  className={`w-10 h-10 ${
                    earned
                      ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                      : 'text-slate-800 fill-slate-900'
                  }`}
                />
              </motion.div>
            );
          })}
        </div>

        {/* Stats Breakdown */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800/80">
          <div className="space-y-1">
            <p className="text-xs text-slate-400">Bonnes réponses</p>
            <p className="font-mono-num text-xl font-bold text-white">
              {summary.correctCount}/{summary.totalQuestions}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-400">Score</p>
            <p className="font-mono-num text-xl font-bold text-sky-400">
              {summary.score}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-400">XP gagné</p>
            <p className="font-mono-num text-xl font-bold text-violet-400 flex items-center justify-center gap-1">
              <Zap className="w-4 h-4" />+{summary.xpEarned}
            </p>
          </div>
        </div>

        {/* Remaining Lives notice if failed */}
        {!summary.passed && (
          <p className="text-xs text-rose-300 font-medium">
            Vies restantes : {progress.lives} / {progress.maxLives}
          </p>
        )}

        {/* Primary & Secondary Actions */}
        <div className="space-y-3 pt-2">
          {isDevinettes ? (
            <>
              <button
                type="button"
                onClick={() => {
                  soundFX.playLevelAdvance();
                  onReplayDevinettes();
                }}
                className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-display font-extrabold text-base shadow-[0_8px_24px_rgba(245,158,11,0.35)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Nouvelle série de devinettes</span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onGoToCategories}
                  className="min-h-[48px] rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <LayoutGrid className="w-4 h-4 text-sky-400" />
                  <span>Catégories</span>
                </button>
                <button
                  type="button"
                  onClick={onGoToMap}
                  className="min-h-[48px] rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Map className="w-4 h-4 text-violet-400" />
                  <span>Carte 200</span>
                </button>
              </div>
            </>
          ) : (
            <>
              {hasNextLevel ? (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playLevelAdvance();
                    onNextLevel(summary.level + 1);
                  }}
                  className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-violet-600 text-white font-display font-bold text-base shadow-[0_8px_24px_rgba(37,99,235,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <span>Niveau suivant ({summary.level + 1})</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onReplay(summary.level)}
                  className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-violet-600 text-white font-display font-bold text-base shadow-[0_8px_24px_rgba(37,99,235,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Rejouer le niveau {summary.level}</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onReplay(summary.level)}
                  className="min-h-[48px] rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <RotateCcw className="w-4 h-4 text-sky-400" />
                  <span>Rejouer</span>
                </button>
                <button
                  type="button"
                  onClick={onGoToMap}
                  className="min-h-[48px] rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Map className="w-4 h-4 text-violet-400" />
                  <span>Carte 200</span>
                </button>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};
