import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Crown, LocateFixed, Lock, Play, Star } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { getChapterTitle, LEVELS, TOTAL_LEVELS } from '../data/levels';
import { CategoryId, LevelDefinition, PlayerProgress } from '../types/game';
import { CategoryIcon } from './CategoryIcon';

interface LevelMapScreenProps {
  progress: PlayerProgress;
  initialCategoryFilter: CategoryId | 'all';
  onChangeCategoryFilter: (filter: CategoryId | 'all') => void;
  onPlayLevel: (level: number) => void;
}

type RangeFilter = 'all' | '1-50' | '51-100' | '101-150' | '151-200';

const RANGES: { id: RangeFilter; label: string; min: number; max: number }[] = [
  { id: 'all', label: 'Tous (200)', min: 1, max: 200 },
  { id: '1-50', label: '1 – 50', min: 1, max: 50 },
  { id: '51-100', label: '51 – 100', min: 51, max: 100 },
  { id: '101-150', label: '101 – 150', min: 101, max: 150 },
  { id: '151-200', label: '151 – 200', min: 151, max: 200 },
];

export const LevelMapScreen: React.FC<LevelMapScreenProps> = ({
  progress,
  initialCategoryFilter,
  onChangeCategoryFilter,
  onPlayLevel,
}) => {
  const [rangeFilter, setRangeFilter] = useState<RangeFilter>('all');

  const currentRange = RANGES.find((r) => r.id === rangeFilter) ?? RANGES[0];

  const filteredLevels = useMemo(() => {
    return LEVELS.filter((lvl) => {
      const inRange =
        lvl.level >= currentRange.min && lvl.level <= currentRange.max;
      const matchesCat =
        initialCategoryFilter === 'all' ||
        lvl.category === initialCategoryFilter;
      return inRange && matchesCat;
    });
  }, [currentRange, initialCategoryFilter]);

  const chapters = useMemo(() => {
    const map = new Map<number, LevelDefinition[]>();
    for (const lvl of filteredLevels) {
      const group = map.get(lvl.chapter) ?? [];
      group.push(lvl);
      map.set(lvl.chapter, group);
    }
    return Array.from(map.entries());
  }, [filteredLevels]);

  const completedCount = Object.keys(progress.levelStars).length;
  const currentTarget = Math.min(progress.unlockedLevel, TOTAL_LEVELS);

  const jumpToCurrentLevel = () => {
    onChangeCategoryFilter('all');
    setRangeFilter('all');
    const el = document.getElementById(`level-node-${currentTarget}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-24 md:pb-14 space-y-6">
      {/* Header + Jump to Current */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-sky-400">
            Progression · {completedCount} / {TOTAL_LEVELS} niveaux validés
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Carte des 200 niveaux
          </h1>
        </div>

        <button
          type="button"
          onClick={jumpToCurrentLevel}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 self-start sm:self-auto active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <LocateFixed className="w-4 h-4" />
          <span>Niveau actuel ({currentTarget})</span>
        </button>
      </div>

      {/* Filter Controls */}
      <div className="space-y-3">
        {/* Range selector */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Filtrer par tranche de niveaux"
        >
          {RANGES.map((r) => {
            const active = rangeFilter === r.id;
            return (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRangeFilter(r.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-900/90 text-slate-400 border border-slate-800 hover:text-slate-100'
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        {/* Category selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onChangeCategoryFilter('all')}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              initialCategoryFilter === 'all'
                ? 'bg-violet-600 text-white'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-100'
            }`}
          >
            Toutes catégories
          </button>
          {CATEGORIES.filter((cat) => cat.id !== 'devinettes').map((cat) => {
            const active = initialCategoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onChangeCategoryFilter(cat.id)}
                className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-100'
                }`}
              >
                <CategoryIcon name={cat.iconName} className="w-3.5 h-3.5" />
                <span>{cat.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapters & Level Nodes */}
      <div className="space-y-6">
        {chapters.map(([chapterNum, chapterLevels]) => {
          const startLvl = (chapterNum - 1) * 10 + 1;
          const endLvl = chapterNum * 10;
          const chapterDone = chapterLevels.filter(
            (l) => (progress.levelStars[l.level] ?? 0) > 0
          ).length;

          return (
            <motion.section
              key={chapterNum}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl border border-slate-800/90 bg-[#080E20] p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                <div>
                  <p className="text-xs font-medium text-sky-400">
                    Palier {chapterNum} · Niveaux {startLvl} à {endLvl}
                  </p>
                  <h2 className="font-display text-lg font-bold text-white">
                    {getChapterTitle(chapterNum)}
                  </h2>
                </div>
                <span className="font-mono-num text-xs font-semibold text-slate-400">
                  {chapterDone}/{chapterLevels.length} complétés
                </span>
              </div>

              {/* Winding / Responsive Grid of Level Nodes */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {chapterLevels.map((lvl) => {
                  const stars = progress.levelStars[lvl.level] ?? 0;
                  const isUnlocked = lvl.level <= progress.unlockedLevel;
                  const isCurrent = lvl.level === currentTarget;
                  const catMeta = CATEGORY_MAP[lvl.category];

                  return (
                    <button
                      key={lvl.level}
                      id={`level-node-${lvl.level}`}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => isUnlocked && onPlayLevel(lvl.level)}
                      className={`group relative min-h-[96px] rounded-2xl p-3 text-left flex flex-col justify-between transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        isCurrent
                          ? 'bg-gradient-to-br from-blue-600/35 via-blue-900/50 to-violet-700/40 border-2 border-sky-400 shadow-[0_0_24px_rgba(56,189,248,0.22)] active:scale-[0.98]'
                          : isUnlocked
                            ? lvl.isMilestone
                              ? 'bg-[#121636] border border-violet-500/40 hover:border-violet-400 active:scale-[0.98]'
                              : 'bg-[#0D152C] border border-slate-700/80 hover:border-blue-500/50 active:scale-[0.98]'
                            : 'bg-[#060A18] border border-slate-800/60 opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`font-mono-num text-base font-extrabold ${
                            isCurrent
                              ? 'text-white'
                              : isUnlocked
                                ? 'text-slate-100'
                                : 'text-slate-500'
                          }`}
                        >
                          {lvl.level}
                        </span>

                        {!isUnlocked ? (
                          <Lock className="w-3.5 h-3.5 text-slate-600" />
                        ) : lvl.isMilestone ? (
                          <Crown className="w-4 h-4 text-amber-400" />
                        ) : isCurrent ? (
                          <Play className="w-3.5 h-3.5 text-sky-300 fill-sky-300" />
                        ) : null}
                      </div>

                      <div className="space-y-1.5 mt-2">
                        <div className="flex items-center gap-1.5">
                          <span className={isUnlocked ? catMeta.textAccent : 'text-slate-600'}>
                            <CategoryIcon
                              name={catMeta.iconName}
                              className="w-3.5 h-3.5"
                            />
                          </span>
                          <span className="text-[11px] font-medium text-slate-300 truncate">
                            {catMeta.shortName}
                          </span>
                        </div>

                        {/* Stars Row */}
                        <div className="flex items-center gap-1" aria-label={`${stars} sur 3 étoiles`}>
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`w-3 h-3 ${
                                s <= stars
                                  ? 'text-amber-400 fill-amber-400'
                                  : isUnlocked
                                    ? 'text-slate-700'
                                    : 'text-slate-800'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.section>
          );
        })}
      </div>
    </div>
  );
};
