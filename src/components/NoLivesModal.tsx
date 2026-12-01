import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Heart, Sparkles, X, XCircle } from 'lucide-react';
import { getRecoveryQuestion } from '../data/levels';
import { PlayerProgress } from '../types/game';
import { soundFX } from '../utils/sound';

interface NoLivesModalProps {
  isOpen: boolean;
  progress: PlayerProgress;
  nextLifeSeconds: number;
  onClose: () => void;
  onRecoverLives: (amount: number) => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const NoLivesModal: React.FC<NoLivesModalProps> = ({
  isOpen,
  progress,
  nextLifeSeconds,
  onClose,
  onRecoverLives,
}) => {
  const [seed, setSeed] = useState(() => Math.floor(Date.now() / 1000));
  const [quizActive, setQuizActive] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  const bonusQuestion = useMemo(() => getRecoveryQuestion(seed), [seed]);

  if (!isOpen) return null;

  const isFull = progress.lives >= progress.maxLives;

  const handleStartQuiz = () => {
    soundFX.playClick();
    setSeed((s) => s + 13);
    setPicked(null);
    setQuizActive(true);
  };

  const handleAnswerBonus = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === bonusQuestion.correctIndex) {
      soundFX.playVictory();
      onRecoverLives(2);
    } else {
      soundFX.playWrong();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-slate-800 bg-[#0A1024] p-6 pb-safe space-y-5 shadow-2xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-rose-400 fill-rose-400" />
            <h2 className="font-display text-xl font-bold text-white">
              Gestion des vies ({progress.lives}/{progress.maxLives})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setQuizActive(false);
              setPicked(null);
              onClose();
            }}
            className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-white flex items-center justify-center"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!quizActive ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 py-2">
              {Array.from({ length: progress.maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-7 h-7 ${
                    i < progress.lives
                      ? 'text-rose-400 fill-rose-400'
                      : 'text-slate-700'
                  }`}
                />
              ))}
            </div>

            {isFull ? (
              <p className="text-sm text-slate-300 text-center">
                Vos vies sont au maximum. Vous êtes prêt à relever le prochain
                niveau.
              </p>
            ) : (
              <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm text-slate-300">
                  <Clock className="w-4 h-4 text-sky-400" />
                  <span>Prochaine vie automatique</span>
                </div>
                <span className="font-mono-num text-sm font-bold text-sky-400">
                  {formatSeconds(nextLifeSeconds)}
                </span>
              </div>
            )}

            {!isFull && (
              <button
                type="button"
                onClick={handleStartQuiz}
                className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Défi Récupération : +2 vies (sans chrono)</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-sm font-semibold"
            >
              Fermer
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs font-medium text-sky-400">
              Répondez correctement pour récupérer +2 vies immédiatement
            </p>
            <p className="font-display text-base sm:text-lg font-bold text-white leading-snug">
              {bonusQuestion.prompt}
            </p>
            <div className="space-y-2.5">
              {bonusQuestion.options.map((opt, idx) => {
                const isSelected = picked === idx;
                const isRight = idx === bonusQuestion.correctIndex;
                let style =
                  'bg-slate-900/90 border-slate-800 text-slate-100 hover:border-blue-500/50';
                if (picked !== null) {
                  if (isRight) {
                    style =
                      'bg-emerald-500/15 border-emerald-400 text-white';
                  } else if (isSelected) {
                    style = 'bg-rose-500/15 border-rose-400 text-rose-100';
                  } else {
                    style = 'bg-slate-950 border-slate-800/50 text-slate-500';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => handleAnswerBonus(idx)}
                    className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border text-left text-sm font-medium flex items-center justify-between gap-2 transition-colors ${style}`}
                  >
                    <span>{opt}</span>
                    {picked !== null && isRight && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    {picked !== null && isSelected && !isRight && (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-slate-300">
                  {picked === bonusQuestion.correctIndex
                    ? 'Bravo ! +2 vies ajoutées. '
                    : 'Dommage ! '}
                  {bonusQuestion.explanation}
                </p>
                <div className="flex gap-2">
                  {picked !== bonusQuestion.correctIndex && (
                    <button
                      type="button"
                      onClick={handleStartQuiz}
                      className="flex-1 min-h-[46px] rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-sm font-bold"
                    >
                      Autre question
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setQuizActive(false);
                      setPicked(null);
                      onClose();
                    }}
                    className="flex-1 min-h-[46px] rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-sm font-semibold"
                  >
                    Continuer
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
