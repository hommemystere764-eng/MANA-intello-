import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Map, Play, Sparkles, Star } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { LEVELS } from '../data/levels';
import { DEVINETTES_QUESTIONS } from '../data/questions/devinettes';
import { CategoryId, PlayerProgress } from '../types/game';
import { CategoryIcon } from './CategoryIcon';

interface CategoriesScreenProps {
  progress: PlayerProgress;
  onPlayLevel: (level: number) => void;
  onPlayDevinettes: () => void;
  onOpenMapWithFilter: (category: CategoryId) => void;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({
  progress,
  onPlayLevel,
  onPlayDevinettes,
  onOpenMapWithFilter,
}) => {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-24 md:pb-12 space-y-6">
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-sky-400">
          9 domaines · 200 niveaux + Défi Devinettes
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
          Menu des catégories
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Choisissez votre discipline favorite pour lancer le prochain niveau
          disponible, relever le Défi Devinettes ou explorer la carte.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map((cat, idx) => {
          const isDevinettes = cat.id === 'devinettes';

          if (isDevinettes) {
            const seenCount = Math.min(
              DEVINETTES_QUESTIONS.length,
              progress.devinettesHistory.length
            );
            const pct = Math.round(
              (seenCount / DEVINETTES_QUESTIONS.length) * 100
            );

            return (
              <motion.article
                key={cat.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: idx * 0.03,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-[#141328] via-[#090F24] to-[#0B1126] p-5 flex flex-col justify-between gap-5 hover:border-amber-400/55 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl ${cat.surfaceTint} border ${cat.borderTint} flex items-center justify-center ${cat.textAccent}`}
                    >
                      <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1 text-xs font-mono-num text-amber-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{progress.devinettesRoundsCompleted} séries</span>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display text-lg font-bold text-white">
                      {cat.name}
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1 line-clamp-2">
                      {cat.description}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="font-mono-num">
                        {seenCount}/{DEVINETTES_QUESTIONS.length} devinettes
                      </span>
                      <span className="font-mono-num text-slate-300">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-violet-500 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={onPlayDevinettes}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                    <span>Jouer · 5 devinettes</span>
                  </button>
                </div>
              </motion.article>
            );
          }

          const catLevels = LEVELS.filter((l) => l.category === cat.id);
          const completedInCat = catLevels.filter(
            (l) => (progress.levelStars[l.level] ?? 0) > 0
          ).length;
          const starsInCat = catLevels.reduce(
            (sum, l) => sum + (progress.levelStars[l.level] ?? 0),
            0
          );
          const maxStarsInCat = catLevels.length * 3;
          const nextPlayableInCat =
            catLevels.find(
              (l) =>
                l.level <= progress.unlockedLevel &&
                !(progress.levelStars[l.level] > 0)
            ) ??
            catLevels
              .filter((l) => l.level <= progress.unlockedLevel)
              .slice(-1)[0];

          const pct = Math.round((completedInCat / catLevels.length) * 100);

          return (
            <motion.article
              key={cat.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.22,
                delay: idx * 0.03,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="rounded-2xl border border-slate-800/90 bg-[#090F24] p-5 flex flex-col justify-between gap-5 hover:border-blue-500/35 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl ${cat.surfaceTint} border ${cat.borderTint} flex items-center justify-center ${cat.textAccent}`}
                  >
                    <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1 text-xs font-mono-num text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>
                      {starsInCat}/{maxStarsInCat}
                    </span>
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    {cat.name}
                  </h2>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1 line-clamp-2">
                    {cat.description}
                  </p>
                </div>

                {/* Mastery bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono-num">
                      {completedInCat}/{catLevels.length} niveaux
                    </span>
                    <span className="font-mono-num text-slate-300">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-800/80">
                {nextPlayableInCat ? (
                  <button
                    type="button"
                    onClick={() => onPlayLevel(nextPlayableInCat.level)}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Niv. {nextPlayableInCat.level}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenMapWithFilter(cat.id)}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-slate-600 whitespace-nowrap"
                  >
                    <span>Niv. {catLevels[0].level} requis</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenMapWithFilter(cat.id)}
                  className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-sky-400/40 text-slate-300 hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  title={`Voir les niveaux ${cat.name} sur la carte`}
                  aria-label={`Voir les niveaux ${cat.name} sur la carte`}
                >
                  <Map className="w-4 h-4 text-sky-400" />
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
};
