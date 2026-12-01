import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Compass,
  Flame,
  LayoutGrid,
  Lightbulb,
  Map,
  Play,
  Star,
  Target,
  Volume2,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { getLevelByNumber, TOTAL_LEVELS } from '../data/levels';
import { AppScreen, PlayerProgress } from '../types/game';
import { BrandLogo } from './BrandLogo';
import { CategoryIcon } from './CategoryIcon';

interface HomeScreenProps {
  progress: PlayerProgress;
  audioUnlocked: boolean;
  onUnlockAudio: () => void;
  onPlayLevel: (level: number) => void;
  onPlayDevinettes: () => void;
  onNavigate: (screen: AppScreen) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  audioUnlocked,
  onUnlockAudio,
  onPlayLevel,
  onPlayDevinettes,
  onNavigate,
}) => {
  const completedCount = Object.keys(progress.levelStars).length;
  const totalStars = Object.values(progress.levelStars).reduce(
    (sum, s) => sum + s,
    0
  );
  const accuracy =
    progress.answeredTotal > 0
      ? Math.round((progress.correctTotal / progress.answeredTotal) * 100)
      : 0;

  const targetLevel = Math.min(progress.unlockedLevel, TOTAL_LEVELS);
  const nextLevelDef = getLevelByNumber(targetLevel);
  const nextCategoryMeta = CATEGORY_MAP[nextLevelDef.category];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-24 md:pb-12">
      {/* Main Hero Grid: Asymmetric 2-column on desktop, ergonomic vertical flow on Android */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Visual Identity + Primary JOUER CTA */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-[#0A1128] via-[#070B19] to-[#110D2B] p-6 sm:p-10 flex flex-col justify-between"
        >
          {/* Subtle atmospheric glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl"
          />

          <div className="relative z-10 space-y-6">
            <BrandLogo size="lg" />

            <div className="space-y-3 max-w-xl">
              <p className="text-xs sm:text-sm font-medium text-sky-400 tracking-wide">
                200 niveaux · 9 disciplines · Devinettes incluses
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white leading-[1.08] [text-wrap:balance]">
                Aiguisez votre esprit, gravissez les 200 paliers du savoir.
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
                Géographie, histoire, sciences, santé, vie citoyenne, énigmes
                et devinettes chronométrées. Chaque étape met votre rapidité et
                votre culture générale à l’épreuve.
              </p>
            </div>
          </div>

          {/* Primary Action Area in easy thumb reach */}
          <div className="relative z-10 mt-8 pt-6 border-t border-slate-800/80 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onPlayLevel(targetLevel)}
                className="group relative flex-1 min-h-[54px] px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-violet-600 text-white font-display font-bold text-base sm:text-lg tracking-wide shadow-[0_8px_28px_rgba(37,99,235,0.42)] hover:shadow-[0_10px_34px_rgba(124,58,237,0.5)] active:scale-[0.98] transition-all flex items-center justify-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <Play className="w-5 h-5 fill-white" />
                <span className="whitespace-nowrap">
                  {completedCount === 0
                    ? 'JOUER · Niveau 1'
                    : `JOUER · Niveau ${targetLevel}`}
                </span>
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={onPlayDevinettes}
                className="min-h-[54px] px-5 py-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 font-semibold text-sm sm:text-base hover:bg-amber-500/25 hover:border-amber-300/60 active:scale-[0.98] transition-all flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Lightbulb className="w-4 h-4 text-amber-300" />
                <span>Devinettes</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('MAP')}
                className="min-h-[54px] px-5 py-3.5 rounded-2xl bg-slate-900/90 border border-slate-700/80 text-slate-100 font-semibold text-sm sm:text-base hover:bg-slate-800 hover:border-sky-400/40 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Map className="w-4 h-4 text-sky-400" />
                <span>Carte</span>
              </button>
            </div>

            {!audioUnlocked &&
              (progress.musicEnabled || progress.soundEnabled) && (
                <button
                  type="button"
                  onClick={onUnlockAudio}
                  className="w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-xl bg-sky-500/10 border border-sky-400/35 hover:bg-sky-500/20 text-sky-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Démarrer le son et la musique</span>
                </button>
              )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                Prochaine étape :{' '}
                <strong className="text-slate-200 font-semibold">
                  {nextLevelDef.title}
                </strong>
              </span>
              <span className={nextCategoryMeta.textAccent}>
                {nextCategoryMeta.name} · {nextLevelDef.questionCount} questions
              </span>
            </div>
          </div>
        </motion.section>

        {/* Right: Progression Overview & Quick Access */}
        <motion.aside
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 flex flex-col gap-5"
        >
          {/* Progression Card */}
          <div className="rounded-3xl border border-slate-800 bg-[#0A0F23] p-6 space-y-5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Votre parcours
                </p>
                <h2 className="font-display text-xl font-bold text-white mt-0.5">
                  Tableau de progression
                </h2>
              </div>
              <span className="font-mono-num text-sm font-bold text-sky-400">
                {Math.round((completedCount / TOTAL_LEVELS) * 100)} %
              </span>
            </div>

            {/* Global 200-level Progress Bar */}
            <div className="space-y-2">
              <div className="h-2.5 w-full rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-violet-500 transition-all duration-500"
                  style={{
                    width: `${Math.max(
                      completedCount > 0 ? 3 : 0,
                      (completedCount / TOTAL_LEVELS) * 100
                    )}%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono-num">
                  {completedCount} / {TOTAL_LEVELS} niveaux réussis
                </span>
                <span className="font-mono-num">
                  {progress.totalXp.toLocaleString('fr-FR')} XP
                </span>
              </div>
            </div>

            {/* 4 Clean Key Metrics (hairline grid, no card-within-card nesting) */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800/80">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Compass className="w-3.5 h-3.5 text-sky-400" />
                  <span>Niveau débloqué</span>
                </div>
                <p className="font-mono-num text-2xl font-bold text-white">
                  {targetLevel}
                  <span className="text-sm font-normal text-slate-500">
                    /{TOTAL_LEVELS}
                  </span>
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                  <span>Étoiles</span>
                </div>
                <p className="font-mono-num text-2xl font-bold text-white">
                  {totalStars}
                  <span className="text-sm font-normal text-slate-500">
                    /{TOTAL_LEVELS * 3}
                  </span>
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Target className="w-3.5 h-3.5 text-violet-400" />
                  <span>Précision</span>
                </div>
                <p className="font-mono-num text-2xl font-bold text-white">
                  {progress.answeredTotal > 0 ? `${accuracy} %` : '—'}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Flame className="w-3.5 h-3.5 text-blue-400" />
                  <span>Meilleure série</span>
                </div>
                <p className="font-mono-num text-2xl font-bold text-white">
                  {progress.bestStreak}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('CATEGORIES')}
              className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-slate-900 border border-slate-800 hover:border-violet-500/40 text-sm font-semibold text-slate-100 flex items-center justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span className="flex items-center gap-2.5">
                <LayoutGrid className="w-4 h-4 text-violet-400" />
                Explorer les 9 disciplines
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </motion.aside>
      </div>

      {/* Category Preview Strip */}
      <section className="mt-8 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">
            Les 9 disciplines du jeu
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('CATEGORIES')}
            className="text-xs sm:text-sm font-semibold text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap"
          >
            Tout voir
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                cat.id === 'devinettes'
                  ? onPlayDevinettes()
                  : onNavigate('CATEGORIES')
              }
              className="group text-left rounded-2xl border border-slate-800/90 bg-[#090E21] hover:bg-[#0D1530] hover:border-blue-500/35 p-4 transition-all min-h-[88px] flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <div className={`${cat.textAccent}`}>
                <CategoryIcon name={cat.iconName} className="w-5 h-5" />
              </div>
              <p className="font-display font-semibold text-sm text-slate-100 mt-3 group-hover:text-white truncate">
                {cat.name}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
