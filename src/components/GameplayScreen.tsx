import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Heart,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { getLevelByNumber } from '../data/levels';
import { LevelResultSummary, PlayerProgress, Question } from '../types/game';
import { soundFX } from '../utils/sound';
import { speechEngine } from '../utils/speech';
import { CategoryIcon } from './CategoryIcon';

interface GameplayScreenProps {
  mode?: 'LEVEL' | 'DEVINETTES';
  levelNumber: number;
  questions: Question[];
  progress: PlayerProgress;
  isVoiceSettingsOpen: boolean;
  onOpenVoiceSettings: () => void;
  onExit: () => void;
  onCompleteLevel: (summary: LevelResultSummary) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function buildQuestionSpeechText(question: Question): string {
  const parts = question.options.map(
    (opt, idx) => `Proposition ${OPTION_LETTERS[idx]} : ${opt}`
  );
  return `${question.prompt}. ${parts.join('. ')}.`;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  mode = 'LEVEL',
  levelNumber,
  questions,
  progress,
  isVoiceSettingsOpen,
  onOpenVoiceSettings,
  onExit,
  onCompleteLevel,
}) => {
  const isDevinettesMode = mode === 'DEVINETTES';
  const levelDef = useMemo(() => getLevelByNumber(levelNumber), [levelNumber]);
  const questionTimeSec = isDevinettesMode ? 22 : levelDef.timePerQuestionSec;

  const speechSupported = speechEngine.isSupported();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [timeLeft, setTimeLeft] = useState(questionTimeSec);
  const [correctCount, setCorrectCount] = useState(0);
  const [score, setScore] = useState(0);
  const [timeRemainingBonus, setTimeRemainingBonus] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);
  const [shakeWrong, setShakeWrong] = useState(false);
  const [speechPhase, setSpeechPhase] = useState<'READING' | 'READY'>(() =>
    progress.autoReadEnabled && speechSupported ? 'READING' : 'READY'
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  const autoReadRef = useRef(progress.autoReadEnabled);
  const voiceVolumeRef = useRef(progress.voiceVolume);
  useEffect(() => {
    autoReadRef.current = progress.autoReadEnabled;
  }, [progress.autoReadEnabled]);
  useEffect(() => {
    voiceVolumeRef.current = progress.voiceVolume;
  }, [progress.voiceVolume]);

  const currentQuestion = questions[currentIndex];
  const fullSpeechText = useMemo(
    () => buildQuestionSpeechText(currentQuestion),
    [currentQuestion]
  );
  const isAnswered = selectedOption !== null || timedOut;
  const catMeta = CATEGORY_MAP[currentQuestion.category];

  // Reset question state & start synchronized automatic voice reading (Question + propositions A, B, C, D)
  useEffect(() => {
    let cancelled = false;

    setTimeLeft(questionTimeSec);
    setSelectedOption(null);
    setTimedOut(false);
    setShakeWrong(false);
    speechEngine.stop();

    if (autoReadRef.current && speechEngine.isSupported()) {
      setSpeechPhase('READING');
      setIsSpeaking(true);

      const cancelSpeak = speechEngine.speak(fullSpeechText, {
        volume: voiceVolumeRef.current,
        onStart: () => {
          if (!cancelled) {
            setIsSpeaking(true);
          }
        },
        onEnd: () => {
          if (!cancelled) {
            setIsSpeaking(false);
            setSpeechPhase('READY');
          }
        },
      });

      return () => {
        cancelled = true;
        cancelSpeak();
      };
    } else {
      setIsSpeaking(false);
      setSpeechPhase('READY');
      return () => {
        cancelled = true;
        speechEngine.stop();
      };
    }
  }, [currentIndex, fullSpeechText, questionTimeSec]);

  // Stop speech cleanly on component unmount
  useEffect(() => {
    return () => {
      speechEngine.stop();
    };
  }, []);

  // If user opens settings or exit modal during initial reading, stop speech & release timer lock
  useEffect(() => {
    if (confirmExit || isVoiceSettingsOpen) {
      speechEngine.stop();
      setIsSpeaking(false);
      setSpeechPhase('READY');
    }
  }, [confirmExit, isVoiceSettingsOpen]);

  // Countdown tick — STRICTLY waits until speechPhase === 'READY'
  useEffect(() => {
    if (
      speechPhase !== 'READY' ||
      isAnswered ||
      confirmExit ||
      isVoiceSettingsOpen
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          speechEngine.stop();
          setIsSpeaking(false);
          setTimedOut(true);
          setShakeWrong(true);
          soundFX.playWrong();
          return 0;
        }
        if (prev <= 6) {
          soundFX.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [speechPhase, isAnswered, confirmExit, isVoiceSettingsOpen]);

  const handleReplayQuestion = useCallback(() => {
    if (!speechSupported) return;

    if (isSpeaking) {
      speechEngine.stop();
      setIsSpeaking(false);
      if (speechPhase === 'READING') {
        setSpeechPhase('READY');
      }
      return;
    }

    setIsSpeaking(true);
    speechEngine.speak(fullSpeechText, {
      volume: progress.voiceVolume,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  }, [
    speechSupported,
    isSpeaking,
    speechPhase,
    fullSpeechText,
    progress.voiceVolume,
  ]);

  const handleSelectOption = useCallback(
    (optIndex: number) => {
      if (isAnswered) return;
      speechEngine.stop();
      setIsSpeaking(false);
      setSpeechPhase('READY');
      setSelectedOption(optIndex);

      const isCorrect = optIndex === currentQuestion.correctIndex;
      if (isCorrect) {
        soundFX.playCorrect();
        if (progress.soundEnabled && progress.sfxVolume > 0) {
          speechEngine.speak('Oui ! Tu as réussi !', {
            volume: progress.sfxVolume,
            rate: 1.05,
            pitch: 1.08,
            initialDelayMs: 240,
            onEnd: () => {},
          });
        }
        const speedBonus = Math.round(timeLeft * 5);
        setCorrectCount((c) => c + 1);
        setScore((s) => s + 100 + speedBonus);
        setTimeRemainingBonus((b) => b + speedBonus);
      } else {
        soundFX.playWrong();
        setShakeWrong(true);
      }
    },
    [
      isAnswered,
      currentQuestion.correctIndex,
      timeLeft,
      progress.soundEnabled,
      progress.sfxVolume,
    ]
  );

  const handleNext = useCallback(() => {
    speechEngine.stop();
    setIsSpeaking(false);
    soundFX.playClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      return;
    }

    // Evaluate final level outcome
    const total = questions.length;
    const minPass = Math.ceil(total * 0.6); // 2/3 on standard, 3/5 on milestone
    const passed = correctCount >= minPass;

    let starsEarned = 0;
    if (passed) {
      if (correctCount === total) starsEarned = 3;
      else if (correctCount >= total - 1) starsEarned = 2;
      else starsEarned = 1;
    }

    const previousBest = isDevinettesMode
      ? 0
      : (progress.levelBestScores[levelNumber] ?? 0);
    const isNewBest = !isDevinettesMode && score > previousBest;
    const unlockedNextLevel =
      !isDevinettesMode &&
      passed &&
      levelNumber === progress.unlockedLevel &&
      levelNumber < 200;

    const xpEarned = isDevinettesMode
      ? passed
        ? 110 + starsEarned * 15
        : Math.max(15, correctCount * 10)
      : passed
        ? levelDef.xpReward + starsEarned * 15
        : Math.max(10, correctCount * 10);

    if (passed) {
      soundFX.playVictory();
    } else {
      soundFX.playDefeat();
    }

    onCompleteLevel({
      mode,
      level: levelNumber,
      category: isDevinettesMode ? 'devinettes' : levelDef.category,
      score,
      correctCount,
      totalQuestions: total,
      starsEarned,
      xpEarned,
      passed,
      isNewBest,
      unlockedNextLevel,
      timeRemainingBonus,
    });
  }, [
    currentIndex,
    questions.length,
    correctCount,
    isDevinettesMode,
    mode,
    progress.levelBestScores,
    progress.unlockedLevel,
    levelNumber,
    score,
    levelDef.xpReward,
    levelDef.category,
    timeRemainingBonus,
    onCompleteLevel,
  ]);

  // Keyboard shortcuts (1-4 or A-D to answer, Enter to continue)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (confirmExit) return;
      if (!isAnswered) {
        const key = e.key.toUpperCase();
        if (key === '1' || key === 'A') handleSelectOption(0);
        if (key === '2' || key === 'B') handleSelectOption(1);
        if (key === '3' || key === 'C') handleSelectOption(2);
        if (key === '4' || key === 'D') handleSelectOption(3);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmExit, isAnswered, handleSelectOption, handleNext]);

  const timerRatio = timeLeft / questionTimeSec;
  const isCriticalTime = timeLeft <= 5 && !isAnswered;
  const progressRatio = ((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#050814]">
      {/* Compact Game Top HUD */}
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#050814]/95 backdrop-blur-md pt-safe">
        <div className="mx-auto max-w-3xl px-4 py-2.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setConfirmExit(true)}
            className="min-h-[44px] min-w-[44px] -ml-2 px-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            aria-label={isDevinettesMode ? 'Quitter la série de devinettes' : 'Quitter le niveau'}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 truncate">
              {!isDevinettesMode && levelDef.isMilestone && (
                <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              )}
              <span>
                {isDevinettesMode ? 'Défi Devinettes' : `Niveau ${levelNumber}`}
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className={`${catMeta.textAccent} truncate`}>
                {isDevinettesMode ? 'Série' : catMeta.shortName}
              </span>
            </div>
            <span className="font-mono-num text-[11px] text-slate-400">
              {isDevinettesMode ? 'Devinette' : 'Question'} {currentIndex + 1} /{' '}
              {questions.length}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                speechEngine.stop();
                setIsSpeaking(false);
                setSpeechPhase('READY');
                onOpenVoiceSettings();
              }}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 border border-slate-800 hover:border-sky-400/40 text-slate-300 hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              aria-label="Réglages audio et voix"
              title="Réglages audio et voix"
            >
              <SlidersHorizontal className="w-4 h-4 text-sky-400" />
            </button>

            <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
              <Heart
                className={`w-4 h-4 ${
                  progress.lives > 0
                    ? 'text-rose-400 fill-rose-400'
                    : 'text-slate-600'
                }`}
              />
              <span className="font-mono-num text-xs font-bold text-white">
                {progress.lives}
              </span>
            </div>
          </div>
        </div>

        {/* Question Progress Bar */}
        <div className="h-1.5 w-full bg-slate-900">
          <div
            className="h-full bg-gradient-to-r from-sky-400 via-blue-500 to-violet-500 transition-all duration-300"
            style={{ width: `${progressRatio}%` }}
          />
        </div>
      </header>

      {/* Main Play Canvas */}
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-5 sm:py-8 flex flex-col justify-between gap-5">
        {/* Timer + Score Row */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className={catMeta.textAccent}>
                <CategoryIcon name={catMeta.iconName} className="w-4 h-4" />
              </span>
              <span className="text-xs font-medium text-slate-300">
                {catMeta.name}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono-num text-xs font-semibold text-slate-400">
                Score : <strong className="text-white">{score}</strong>
              </span>

              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border font-mono-num text-sm font-bold transition-colors ${
                  speechPhase === 'READING' && !isAnswered
                    ? 'bg-violet-500/15 border-violet-400/40 text-violet-300'
                    : isCriticalTime
                      ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                      : timeLeft <= 10 && !isAnswered
                        ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                        : 'bg-slate-900 border-slate-800 text-sky-400'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{timeLeft}s</span>
                {speechPhase === 'READING' && !isAnswered && (
                  <span className="text-[10px] font-sans font-semibold ml-0.5">
                    En attente
                  </span>
                )}
                {speechPhase === 'READY' && isCriticalTime && (
                  <span className="text-[10px] font-sans font-semibold ml-0.5">
                    Vite
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Smooth Countdown Bar */}
          <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden border border-slate-800/80">
            <div
              className={`h-full transition-all duration-1000 linear ${
                speechPhase === 'READING' && !isAnswered
                  ? 'bg-violet-500/75'
                  : isCriticalTime
                    ? 'bg-rose-500'
                    : timeLeft <= 10
                      ? 'bg-amber-400'
                      : 'bg-gradient-to-r from-sky-400 to-blue-500'
              }`}
              style={{ width: `${Math.max(0, timerRatio * 100)}%` }}
            />
          </div>
        </div>

        {/* Question + Options */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id + '-' + currentIndex}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`space-y-5 flex-1 flex flex-col justify-center ${
              shakeWrong ? 'animate-shake' : ''
            }`}
          >
            {/* Question Card with Speaker Replay Button */}
            <div className="rounded-3xl border border-blue-500/20 bg-gradient-to-b from-[#0C142D] to-[#080D1E] p-5 sm:p-8 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug [text-wrap:balance] flex-1">
                  {currentQuestion.prompt}
                </h2>

                <button
                  type="button"
                  disabled={!speechSupported}
                  onClick={handleReplayQuestion}
                  className={`min-h-[44px] min-w-[44px] px-3 rounded-2xl border flex items-center justify-center gap-1.5 shrink-0 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    !speechSupported
                      ? 'bg-slate-900/60 border-slate-800 text-slate-600 cursor-not-allowed'
                      : isSpeaking
                        ? 'bg-violet-600/25 border-violet-400/60 text-violet-200'
                        : 'bg-slate-900 border-slate-700/80 text-sky-400 hover:border-sky-400/60 hover:text-sky-300'
                  }`}
                  aria-label={
                    !speechSupported
                      ? 'Lecture vocale indisponible'
                      : isSpeaking
                        ? 'Arrêter la lecture vocale'
                        : 'Réécouter la question'
                  }
                  title={
                    !speechSupported
                      ? 'Lecture vocale indisponible sur cet appareil'
                      : isSpeaking
                        ? 'Arrêter la lecture'
                        : 'Réécouter la question'
                  }
                >
                  {speechSupported ? (
                    <>
                      <Volume2 className="w-5 h-5" />
                      <span className="hidden sm:inline text-xs font-semibold">
                        {isSpeaking ? 'Lecture...' : 'Réécouter'}
                      </span>
                    </>
                  ) : (
                    <VolumeX className="w-5 h-5" />
                  )}
                </button>
              </div>

              {speechPhase === 'READING' && !isAnswered && (
                <p className="text-xs font-medium text-violet-300">
                  Lecture vocale de la question et des propositions A, B, C, D
                  en cours · Le chronomètre démarrera ensuite
                </p>
              )}
            </div>

            {/* 4 Tactile Choice Buttons */}
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((optText, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;

                let btnStyle =
                  'bg-[#0A1024] border-slate-800 text-slate-100 hover:border-blue-500/50 hover:bg-[#0F1836]';
                let badgeStyle = 'bg-slate-900 text-sky-400 border-slate-700';

                if (isAnswered) {
                  if (isCorrectOpt) {
                    btnStyle =
                      'bg-emerald-500/15 border-emerald-400/70 text-white';
                    badgeStyle =
                      'bg-emerald-500 text-slate-950 border-emerald-400';
                  } else if (isSelected && !isCorrectOpt) {
                    btnStyle = 'bg-rose-500/15 border-rose-400/70 text-rose-100';
                    badgeStyle = 'bg-rose-500 text-white border-rose-400';
                  } else {
                    btnStyle =
                      'bg-[#070B19] border-slate-800/60 text-slate-500 opacity-65';
                    badgeStyle = 'bg-slate-900 text-slate-600 border-slate-800';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`min-h-[58px] w-full rounded-2xl border px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${btnStyle}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl border font-mono-num text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${badgeStyle}`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="text-sm sm:text-base font-medium leading-snug">
                        {optText}
                      </span>
                    </div>

                    {isAnswered && isCorrectOpt && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                    {isAnswered && isSelected && !isCorrectOpt && (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Educational Explanation Banner after Answering */}
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className={`rounded-2xl border p-4 space-y-1.5 ${
                  selectedOption === currentQuestion.correctIndex
                    ? 'bg-emerald-950/35 border-emerald-500/35'
                    : 'bg-rose-950/30 border-rose-500/35'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  {selectedOption === currentQuestion.correctIndex ? (
                    <>
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-300">Bonne réponse !</span>
                    </>
                  ) : timedOut ? (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      <span className="text-amber-300">Temps écoulé</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-400" />
                      <span className="text-rose-300">Réponse incorrecte</span>
                    </>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Thumb CTA once answered */}
        <div className="pt-2 pb-safe min-h-[56px]">
          {isAnswered ? (
            <button
              type="button"
              onClick={handleNext}
              className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-violet-600 text-white font-display font-bold text-base shadow-[0_8px_24px_rgba(37,99,235,0.35)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <span>
                {currentIndex + 1 < questions.length
                  ? 'Question suivante'
                  : 'Voir le résultat'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <p className="text-center text-xs text-slate-500">
              Sélectionnez une réponse avant la fin du chronomètre
            </p>
          )}
        </div>
      </main>

      {/* Exit Confirmation Modal */}
      {confirmExit && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#0A1024] p-6 space-y-5">
            <div className="space-y-2">
              <h3 className="font-display text-xl font-bold text-white">
                {isDevinettesMode
                  ? 'Quitter le défi Devinettes ?'
                  : 'Quitter ce niveau ?'}
              </h3>
              <p className="text-sm text-slate-400">
                Votre progression sur la question en cours ne sera pas
                enregistrée, mais vous ne perdrez aucune vie.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="flex-1 min-h-[48px] rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-bold text-sm"
              >
                Reprendre la partie
              </button>
              <button
                type="button"
                onClick={() => {
                  speechEngine.stop();
                  onExit();
                }}
                className="flex-1 min-h-[48px] rounded-xl bg-slate-900 border border-slate-700 text-slate-200 font-semibold text-sm hover:bg-slate-800"
              >
                Quitter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
