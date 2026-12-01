import React from 'react';
import { Heart, Star, Volume2, VolumeX } from 'lucide-react';
import { AppScreen, PlayerProgress } from '../types/game';
import { BrandLogo } from './BrandLogo';

interface TopHudBarProps {
  screen: AppScreen;
  progress: PlayerProgress;
  nextLifeSeconds: number;
  onNavigate: (screen: AppScreen) => void;
  onOpenVoiceSettings: () => void;
  onOpenLivesModal: () => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const TopHudBar: React.FC<TopHudBarProps> = ({
  screen,
  progress,
  nextLifeSeconds,
  onNavigate,
  onOpenVoiceSettings,
  onOpenLivesModal,
}) => {
  const totalStars = Object.values(progress.levelStars).reduce(
    (sum, s) => sum + s,
    0
  );

  // Hide main header navigation during active gameplay so the game HUD has full focus
  if (screen === 'PLAYING') {
    return null;
  }

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-800/80 bg-[#050814]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('HOME')}
          className="flex items-center min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg"
          aria-label="Accueil MANA ENTELO"
        >
          <BrandLogo size="sm" />
        </button>

        {/* Zone 2: Desktop single-line nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onNavigate('HOME')}
            className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
              screen === 'HOME'
                ? 'border-sky-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-100'
            }`}
          >
            Accueil
          </button>
          <button
            type="button"
            onClick={() => onNavigate('CATEGORIES')}
            className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
              screen === 'CATEGORIES'
                ? 'border-sky-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-100'
            }`}
          >
            Catégories
          </button>
          <button
            type="button"
            onClick={() => onNavigate('MAP')}
            className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
              screen === 'MAP'
                ? 'border-sky-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-100'
            }`}
          >
            Carte des 200 niveaux
          </button>
        </nav>

        {/* Zone 3: Player HUD controls (Lives, Stars, Audio & Voice Settings) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenLivesModal}
            className="flex items-center gap-1.5 min-h-[44px] px-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-violet-500/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            title={
              progress.lives < progress.maxLives
                ? `Prochaine vie dans ${formatSeconds(nextLifeSeconds)}`
                : 'Vies au maximum'
            }
          >
            <Heart
              className={`w-4 h-4 ${
                progress.lives > 0
                  ? 'text-rose-400 fill-rose-400'
                  : 'text-slate-500'
              }`}
            />
            <span className="font-mono-num text-xs sm:text-sm font-bold text-slate-100">
              {progress.lives}/{progress.maxLives}
            </span>
            {progress.lives < progress.maxLives && nextLifeSeconds > 0 && (
              <span className="hidden sm:inline font-mono-num text-[11px] text-sky-400 ml-1">
                {formatSeconds(nextLifeSeconds)}
              </span>
            )}
          </button>

          <div
            className="flex items-center gap-1.5 min-h-[44px] px-2.5 rounded-xl bg-slate-900/90 border border-slate-800"
            aria-label={`Étoiles obtenues : ${totalStars}`}
          >
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="font-mono-num text-xs sm:text-sm font-bold text-slate-100">
              {totalStars}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenVoiceSettings}
            className="flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-white hover:border-sky-400/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            aria-label="Réglages audio et lecture vocale"
            title="Réglages audio et lecture vocale"
          >
            {progress.soundEnabled ||
            progress.musicEnabled ||
            progress.autoReadEnabled ? (
              <Volume2 className="w-4 h-4 text-sky-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
