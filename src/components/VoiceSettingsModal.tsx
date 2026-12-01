import React from 'react';
import { Music, Play, Volume2, VolumeX, X } from 'lucide-react';
import { PlayerProgress } from '../types/game';
import { soundFX } from '../utils/sound';
import { speechEngine } from '../utils/speech';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  progress: PlayerProgress;
  onClose: () => void;
  onToggleMusic: () => void;
  onChangeMusicVolume: (volume: number) => void;
  onToggleSound: () => void;
  onChangeSfxVolume: (volume: number) => void;
  onToggleAutoRead: () => void;
  onChangeVoiceVolume: (volume: number) => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  progress,
  onClose,
  onToggleMusic,
  onChangeMusicVolume,
  onToggleSound,
  onChangeSfxVolume,
  onToggleAutoRead,
  onChangeVoiceVolume,
}) => {
  if (!isOpen) return null;

  const speechAvailable = speechEngine.isSupported();
  const musicPercent = Math.round(progress.musicVolume * 100);
  const sfxPercent = Math.round(progress.sfxVolume * 100);
  const voicePercent = Math.round(progress.voiceVolume * 100);

  const handleTestVoice = () => {
    soundFX.unlock();
    speechEngine.speak(
      'Bienvenue dans Mana Entelo. La lecture vocale est prête.',
      {
        volume: progress.voiceVolume,
        onEnd: () => {},
      }
    );
  };

  const handleTestSfx = () => {
    soundFX.unlock();
    soundFX.playCorrect();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-slate-800 bg-[#0A1024] p-6 pb-safe space-y-5 shadow-2xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Volume2 className="w-5 h-5 text-sky-400" />
            <h2 className="font-display text-xl font-bold text-white">
              Paramètres audio et voix
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              speechEngine.stop();
              onClose();
            }}
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-white flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            aria-label="Fermer les réglages"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* 1. Musique d'ambiance */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Music className="w-4 h-4 text-sky-400 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Musique d’ambiance
                  </p>
                  <p className="text-xs text-slate-400">
                    Playlists originales et baisse auto pendant la voix.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={progress.musicEnabled}
                onClick={onToggleMusic}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  progress.musicEnabled
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600'
                    : 'bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    progress.musicEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="music-volume-slider" className="text-slate-300">
                  Volume de la musique
                </label>
                <span className="font-mono-num font-bold text-sky-400">
                  {musicPercent} %
                </span>
              </div>
              <input
                id="music-volume-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!progress.musicEnabled}
                value={musicPercent}
                onChange={(e) =>
                  onChangeMusicVolume(Number(e.target.value) / 100)
                }
                className="w-full accent-sky-400 cursor-pointer h-2 rounded-lg bg-slate-800 disabled:opacity-45"
              />
            </div>
          </div>

          {/* 2. Effets sonores */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                {progress.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-violet-400 shrink-0" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500 shrink-0" />
                )}
                <div>
                  <p className="text-sm font-semibold text-white">
                    Effets sonores
                  </p>
                  <p className="text-xs text-slate-400">
                    Victoires, erreurs, transitions et encouragements.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={progress.soundEnabled}
                onClick={onToggleSound}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  progress.soundEnabled
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600'
                    : 'bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    progress.soundEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="sfx-volume-slider" className="text-slate-300">
                  Volume des effets sonores
                </label>
                <span className="font-mono-num font-bold text-violet-400">
                  {sfxPercent} %
                </span>
              </div>
              <input
                id="sfx-volume-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!progress.soundEnabled}
                value={sfxPercent}
                onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                className="w-full accent-violet-400 cursor-pointer h-2 rounded-lg bg-slate-800 disabled:opacity-45"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!progress.soundEnabled}
                  onClick={handleTestSfx}
                  className="min-h-[36px] px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold text-violet-300 flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Tester un effet</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3. Assistant vocal */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">
                  Lecture vocale automatique
                </p>
                <p className="text-xs text-slate-400">
                  {speechAvailable
                    ? 'Lit chaque question avant le démarrage du chronomètre.'
                    : 'Synthèse vocale non prise en charge sur cet appareil.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={progress.autoReadEnabled}
                disabled={!speechAvailable}
                onClick={onToggleAutoRead}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  !speechAvailable
                    ? 'bg-slate-800 opacity-50 cursor-not-allowed'
                    : progress.autoReadEnabled
                      ? 'bg-gradient-to-r from-blue-600 to-violet-600'
                      : 'bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    progress.autoReadEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="voice-volume-slider" className="text-slate-300">
                  Volume de la voix
                </label>
                <span className="font-mono-num font-bold text-sky-400">
                  {voicePercent} %
                </span>
              </div>
              <input
                id="voice-volume-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!speechAvailable}
                value={voicePercent}
                onChange={(e) =>
                  onChangeVoiceVolume(Number(e.target.value) / 100)
                }
                className="w-full accent-sky-400 cursor-pointer h-2 rounded-lg bg-slate-800 disabled:opacity-45"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!speechAvailable}
                  onClick={handleTestVoice}
                  className="min-h-[36px] px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold text-sky-300 flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Tester la voix</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            speechEngine.stop();
            onClose();
          }}
          className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-display font-bold text-sm"
        >
          Enregistrer et fermer
        </button>
      </div>
    </div>
  );
};
