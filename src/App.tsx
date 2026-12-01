import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CategoriesScreen } from './components/CategoriesScreen';
import { GameplayScreen } from './components/GameplayScreen';
import { HomeScreen } from './components/HomeScreen';
import { LevelMapScreen } from './components/LevelMapScreen';
import { NoLivesModal } from './components/NoLivesModal';
import { ResultScreen } from './components/ResultScreen';
import { TopHudBar } from './components/TopHudBar';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';
import {
  selectDevinettesSession,
  selectQuestionsForLevel,
  TOTAL_LEVELS,
} from './data/levels';
import {
  AppScreen,
  CategoryId,
  LevelResultSummary,
  PlayerProgress,
  Question,
} from './types/game';
import { musicEngine, MusicZone } from './utils/musicEngine';
import { soundFX } from './utils/sound';
import { speechEngine } from './utils/speech';
import {
  applyLifeRegeneration,
  getNextLifeRemainingSeconds,
  loadProgress,
  saveProgress,
} from './utils/storage';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const progressRef = useRef(progress);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  const [screen, setScreen] = useState<AppScreen>('HOME');
  const [activeMode, setActiveMode] = useState<'LEVEL' | 'DEVINETTES'>('LEVEL');
  const [activeLevel, setActiveLevel] = useState<number>(1);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [playSessionId, setPlaySessionId] = useState<number>(0);
  const [mapCategoryFilter, setMapCategoryFilter] = useState<
    CategoryId | 'all'
  >('all');
  const [lastResult, setLastResult] = useState<LevelResultSummary | null>(null);
  const [livesModalOpen, setLivesModalOpen] = useState(false);
  const [voiceSettingsOpen, setVoiceSettingsOpen] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(() =>
    soundFX.isUnlocked()
  );
  const [nextLifeSeconds, setNextLifeSeconds] = useState<number>(() =>
    getNextLifeRemainingSeconds(loadProgress())
  );

  // Précharge les buffers audio et synchronise les réglages audio sauvegardés
  useEffect(() => {
    musicEngine.preload();
    const unsub = soundFX.onUnlockChange((unlocked) => {
      setAudioUnlocked(unlocked);
      if (unlocked) {
        musicEngine.onAudioUnlocked();
      }
    });

    const handleFirstGesture = () => {
      if (soundFX.isUnlocked()) {
        window.removeEventListener('pointerdown', handleFirstGesture);
        window.removeEventListener('keydown', handleFirstGesture);
        return;
      }
      soundFX.unlock().then((ok) => {
        if (ok) {
          setAudioUnlocked(true);
          musicEngine.onAudioUnlocked();
          window.removeEventListener('pointerdown', handleFirstGesture);
          window.removeEventListener('keydown', handleFirstGesture);
        }
      });
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    // Tente un déblocage initial si le navigateur l'autorise déjà
    soundFX.unlock().then((ok) => {
      if (ok) {
        setAudioUnlocked(true);
        musicEngine.onAudioUnlocked();
      }
    });

    return () => {
      unsub();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  // Synchronise les préférences audio (musique, SFX, voix) et sauvegarde
  useEffect(() => {
    soundFX.setEnabled(progress.soundEnabled);
    soundFX.setVolume(progress.sfxVolume);
    musicEngine.setEnabled(progress.musicEnabled);
    musicEngine.setVolume(progress.musicVolume);
    saveProgress(progress);
  }, [progress]);

  // Synchronise la zone musicale sans relancer la musique lors d'un changement entre Catégories et Carte
  useEffect(() => {
    let targetZone: MusicZone = 'NONE';
    if (screen === 'HOME') {
      targetZone = 'HOME';
    } else if (screen === 'CATEGORIES' || screen === 'MAP') {
      targetZone = 'CATEGORIES';
    } else if (screen === 'PLAYING') {
      targetZone = 'PLAYING';
    } else if (screen === 'RESULT') {
      targetZone = lastResult?.passed ? 'CELEBRATION' : 'NONE';
    }
    musicEngine.setZone(targetZone);
  }, [screen, lastResult]);

  // Background life regeneration ticker
  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        const updated = applyLifeRegeneration(prev);
        setNextLifeSeconds(getNextLifeRemainingSeconds(updated));
        return updated.lives !== prev.lives ? updated : prev;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const handleUnlockAudio = useCallback(() => {
    soundFX.unlock().then((ok) => {
      setAudioUnlocked(ok);
      if (ok) {
        soundFX.playClick();
        musicEngine.onAudioUnlocked();
      }
    });
  }, []);

  const handleNavigate = useCallback((target: AppScreen) => {
    speechEngine.stop();
    soundFX.unlock();
    soundFX.playClick();
    setScreen(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePlayLevel = useCallback((levelNumber: number) => {
    soundFX.unlock();
    const latest = progressRef.current;
    const refreshed = applyLifeRegeneration(latest);

    if (refreshed.lives <= 0) {
      if (refreshed.lives !== latest.lives) {
        setProgress(refreshed);
      }
      soundFX.playWrong();
      setLivesModalOpen(true);
      return;
    }

    const usedHistory = refreshed.levelQuestionHistory[levelNumber] ?? [];
    const lastAttempt = refreshed.levelLastAttemptIds[levelNumber] ?? [];
    const selection = selectQuestionsForLevel(
      levelNumber,
      usedHistory,
      lastAttempt
    );

    setProgress({
      ...refreshed,
      levelQuestionHistory: {
        ...refreshed.levelQuestionHistory,
        [levelNumber]: selection.nextHistoryIds,
      },
      levelLastAttemptIds: {
        ...refreshed.levelLastAttemptIds,
        [levelNumber]: selection.attemptIds,
      },
    });

    speechEngine.stop();
    soundFX.playClick();
    setActiveMode('LEVEL');
    setActiveLevel(levelNumber);
    setActiveQuestions(selection.questions);
    setPlaySessionId((id) => id + 1);
    setScreen('PLAYING');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handlePlayDevinettes = useCallback(() => {
    soundFX.unlock();
    const latest = progressRef.current;
    const refreshed = applyLifeRegeneration(latest);

    if (refreshed.lives <= 0) {
      if (refreshed.lives !== latest.lives) {
        setProgress(refreshed);
      }
      soundFX.playWrong();
      setLivesModalOpen(true);
      return;
    }

    const selection = selectDevinettesSession(
      refreshed.devinettesHistory,
      refreshed.devinettesLastAttemptIds,
      5
    );

    setProgress({
      ...refreshed,
      devinettesHistory: selection.nextHistoryIds,
      devinettesLastAttemptIds: selection.attemptIds,
    });

    speechEngine.stop();
    soundFX.playClick();
    setActiveMode('DEVINETTES');
    setActiveLevel(1);
    setActiveQuestions(selection.questions);
    setPlaySessionId((id) => id + 1);
    setScreen('PLAYING');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenMapWithFilter = useCallback((category: CategoryId) => {
    speechEngine.stop();
    soundFX.unlock();
    soundFX.playClick();
    setMapCategoryFilter(category);
    setScreen('MAP');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleMusic = useCallback(() => {
    soundFX.unlock();
    setProgress((prev) => {
      const nextMusic = !prev.musicEnabled;
      soundFX.playClick();
      return { ...prev, musicEnabled: nextMusic };
    });
  }, []);

  const handleChangeMusicVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    setProgress((prev) => ({ ...prev, musicVolume: clamped }));
  }, []);

  const handleToggleSound = useCallback(() => {
    soundFX.unlock();
    setProgress((prev) => {
      const nextSound = !prev.soundEnabled;
      soundFX.setEnabled(nextSound);
      if (nextSound) soundFX.playClick();
      return { ...prev, soundEnabled: nextSound };
    });
  }, []);

  const handleChangeSfxVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    setProgress((prev) => ({ ...prev, sfxVolume: clamped }));
  }, []);

  const handleToggleAutoRead = useCallback(() => {
    setProgress((prev) => {
      const nextAuto = !prev.autoReadEnabled;
      if (!nextAuto) speechEngine.stop();
      soundFX.playClick();
      return { ...prev, autoReadEnabled: nextAuto };
    });
  }, []);

  const handleChangeVoiceVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    setProgress((prev) => ({ ...prev, voiceVolume: clamped }));
  }, []);

  const handleCompleteLevel = useCallback((summary: LevelResultSummary) => {
    speechEngine.stop();
    setProgress((prev) => {
      const nextStreak = summary.passed ? prev.currentStreak + 1 : 0;
      const nextBestStreak = Math.max(prev.bestStreak, nextStreak);

      let nextLives = prev.lives;
      let nextLifeTimestamp = prev.lastLifeUpdatedAt;
      if (!summary.passed) {
        nextLives = Math.max(0, prev.lives - 1);
        if (prev.lives === prev.maxLives) {
          nextLifeTimestamp = Date.now();
        }
      }

      if (summary.mode === 'DEVINETTES') {
        return {
          ...prev,
          lives: nextLives,
          lastLifeUpdatedAt: nextLifeTimestamp,
          totalXp: prev.totalXp + summary.xpEarned,
          currentStreak: nextStreak,
          bestStreak: nextBestStreak,
          answeredTotal: prev.answeredTotal + summary.totalQuestions,
          correctTotal: prev.correctTotal + summary.correctCount,
          devinettesRoundsCompleted:
            prev.devinettesRoundsCompleted + (summary.passed ? 1 : 0),
        };
      }

      const prevStars = prev.levelStars[summary.level] ?? 0;
      const prevBest = prev.levelBestScores[summary.level] ?? 0;
      const nextStars = Math.max(prevStars, summary.starsEarned);
      const nextBest = Math.max(prevBest, summary.score);

      const nextUnlocked = summary.passed
        ? Math.min(
            TOTAL_LEVELS,
            Math.max(prev.unlockedLevel, summary.level + 1)
          )
        : prev.unlockedLevel;

      return {
        ...prev,
        unlockedLevel: nextUnlocked,
        levelStars:
          nextStars > 0
            ? { ...prev.levelStars, [summary.level]: nextStars }
            : prev.levelStars,
        levelBestScores:
          nextBest > 0
            ? { ...prev.levelBestScores, [summary.level]: nextBest }
            : prev.levelBestScores,
        lives: nextLives,
        lastLifeUpdatedAt: nextLifeTimestamp,
        totalXp: prev.totalXp + summary.xpEarned,
        currentStreak: nextStreak,
        bestStreak: nextBestStreak,
        answeredTotal: prev.answeredTotal + summary.totalQuestions,
        correctTotal: prev.correctTotal + summary.correctCount,
      };
    });

    setLastResult(summary);
    setScreen('RESULT');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRecoverLives = useCallback((amount: number) => {
    setProgress((prev) => {
      const nextLives = Math.min(prev.maxLives, prev.lives + amount);
      return {
        ...prev,
        lives: nextLives,
        lastLifeUpdatedAt: Date.now(),
      };
    });
  }, []);

  return (
    <div className="min-h-[100dvh] bg-[#050814] text-slate-100 flex flex-col">
      <TopHudBar
        screen={screen}
        progress={progress}
        nextLifeSeconds={nextLifeSeconds}
        onNavigate={handleNavigate}
        onOpenVoiceSettings={() => {
          soundFX.unlock();
          soundFX.playClick();
          setVoiceSettingsOpen(true);
        }}
        onOpenLivesModal={() => {
          soundFX.unlock();
          soundFX.playClick();
          setLivesModalOpen(true);
        }}
      />

      <main className="flex-1">
        {screen === 'HOME' && (
          <HomeScreen
            progress={progress}
            audioUnlocked={audioUnlocked}
            onUnlockAudio={handleUnlockAudio}
            onPlayLevel={handlePlayLevel}
            onPlayDevinettes={handlePlayDevinettes}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'CATEGORIES' && (
          <CategoriesScreen
            progress={progress}
            onPlayLevel={handlePlayLevel}
            onPlayDevinettes={handlePlayDevinettes}
            onOpenMapWithFilter={handleOpenMapWithFilter}
          />
        )}

        {screen === 'MAP' && (
          <LevelMapScreen
            progress={progress}
            initialCategoryFilter={mapCategoryFilter}
            onChangeCategoryFilter={setMapCategoryFilter}
            onPlayLevel={handlePlayLevel}
          />
        )}

        {screen === 'PLAYING' && activeQuestions.length > 0 && (
          <GameplayScreen
            key={`${activeMode}-${activeLevel}-${playSessionId}`}
            mode={activeMode}
            levelNumber={activeLevel}
            questions={activeQuestions}
            progress={progress}
            isVoiceSettingsOpen={voiceSettingsOpen}
            onOpenVoiceSettings={() => {
              soundFX.unlock();
              soundFX.playClick();
              setVoiceSettingsOpen(true);
            }}
            onExit={() =>
              handleNavigate(
                activeMode === 'DEVINETTES' ? 'CATEGORIES' : 'MAP'
              )
            }
            onCompleteLevel={handleCompleteLevel}
          />
        )}

        {screen === 'RESULT' && lastResult && (
          <ResultScreen
            summary={lastResult}
            progress={progress}
            onNextLevel={handlePlayLevel}
            onReplay={handlePlayLevel}
            onReplayDevinettes={handlePlayDevinettes}
            onGoToCategories={() => handleNavigate('CATEGORIES')}
            onGoToMap={() => handleNavigate('MAP')}
          />
        )}
      </main>

      <BottomNav screen={screen} onNavigate={handleNavigate} />

      <NoLivesModal
        isOpen={livesModalOpen}
        progress={progress}
        nextLifeSeconds={nextLifeSeconds}
        onClose={() => setLivesModalOpen(false)}
        onRecoverLives={handleRecoverLives}
      />

      <VoiceSettingsModal
        isOpen={voiceSettingsOpen}
        progress={progress}
        onClose={() => setVoiceSettingsOpen(false)}
        onToggleMusic={handleToggleMusic}
        onChangeMusicVolume={handleChangeMusicVolume}
        onToggleSound={handleToggleSound}
        onChangeSfxVolume={handleChangeSfxVolume}
        onToggleAutoRead={handleToggleAutoRead}
        onChangeVoiceVolume={handleChangeVoiceVolume}
      />
    </div>
  );
}
