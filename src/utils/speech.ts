// Service de synthèse vocale française robuste pour MANA ENTELO
// Gère la sélection de voix fr-FR, le nettoyage de file Android/Chrome,
// le maintien anti-pause et une sécurité anti-blocage du chronomètre.

import { musicEngine } from './musicEngine';

export interface SpeakOptions {
  volume: number;
  rate?: number;
  pitch?: number;
  initialDelayMs?: number;
  onStart?: () => void;
  onEnd: () => void;
}

class FrenchSpeechEngine {
  private activeSessionId = 0;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private startDelayTimer: number | null = null;
  private startupCheckTimer: number | null = null;
  private watchdogTimer: number | null = null;
  private keepAliveTimer: number | null = null;
  private cachedVoice: SpeechSynthesisVoice | null = null;
  private listenersBound = false;

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    );
  }

  private bindVoicesListener() {
    if (this.listenersBound || !this.isSupported()) return;
    this.listenersBound = true;
    try {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        this.cachedVoice = this.pickBestFrenchVoice();
      });
    } catch {
      // Certain browsers may not support addEventListener on speechSynthesis
    }
  }

  private pickBestFrenchVoice(): SpeechSynthesisVoice | null {
    if (!this.isSupported()) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const frenchVoices = voices.filter((v) =>
      v.lang.toLowerCase().startsWith('fr')
    );
    if (frenchVoices.length === 0) return null;

    const scored = frenchVoices.map((voice) => {
      let score = 0;
      const lang = voice.lang.toLowerCase();
      const name = voice.name.toLowerCase();

      if (lang === 'fr-fr' || lang === 'fr_fr') score += 25;
      if (
        name.includes('natural') ||
        name.includes('neural') ||
        name.includes('google') ||
        name.includes('online')
      ) {
        score += 30;
      }
      if (
        name.includes('denise') ||
        name.includes('henri') ||
        name.includes('thomas') ||
        name.includes('amélie') ||
        name.includes('amelie') ||
        name.includes('audrey') ||
        name.includes('aurelie') ||
        name.includes('aurélie')
      ) {
        score += 18;
      }
      if (voice.default) score += 5;

      return { voice, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored[0]?.voice ?? null;
  }

  private sanitizeForFrenchSpeech(text: string): string {
    return text
      .replace(/CO₂/g, 'C O 2')
      .replace(/O₂/g, 'dioxygène')
      .replace(/°C/g, ' degrés Celsius')
      .replace(/av\.\s*J\.-C\./gi, 'avant Jésus-Christ')
      .replace(/km²/g, 'kilomètres carrés')
      .replace(/m²/g, 'mètres carrés')
      .replace(/\.\.\./g, ', ')
      .trim();
  }

  private clearTimers() {
    if (this.startDelayTimer !== null) {
      window.clearTimeout(this.startDelayTimer);
      this.startDelayTimer = null;
    }
    if (this.startupCheckTimer !== null) {
      window.clearTimeout(this.startupCheckTimer);
      this.startupCheckTimer = null;
    }
    if (this.watchdogTimer !== null) {
      window.clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
    if (this.keepAliveTimer !== null) {
      window.clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  /**
   * Arrête immédiatement toute lecture en cours ou planifiée et invalide les callbacks précédents.
   */
  public stop() {
    this.activeSessionId += 1;
    this.clearTimers();
    this.currentUtterance = null;
    musicEngine.setDucking(false);

    if (this.isSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel errors
      }
    }
  }

  /**
   * Lit un texte en français et garantit l'appel exact d'onEnd à la fin réelle
   * (ou via secours si l'API vocale est absente/bloquée).
   */
  public speak(rawText: string, options: SpeakOptions): () => void {
    this.stop();
    const sessionId = this.activeSessionId;

    if (!this.isSupported()) {
      const fallbackTimer = window.setTimeout(() => {
        if (sessionId === this.activeSessionId) {
          options.onEnd();
        }
      }, 0);
      return () => {
        if (sessionId === this.activeSessionId) {
          window.clearTimeout(fallbackTimer);
          this.stop();
        }
      };
    }

    this.bindVoicesListener();
    const cleanText = this.sanitizeForFrenchSpeech(rawText);
    const clampedVolume = Math.max(0, Math.min(1, options.volume));

    let finished = false;
    const finishOnce = () => {
      if (finished || sessionId !== this.activeSessionId) return;
      finished = true;
      this.clearTimers();
      this.currentUtterance = null;
      musicEngine.setDucking(false);
      options.onEnd();
    };

    const startSpeech = () => {
      if (sessionId !== this.activeSessionId) return;

      try {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        // Conserve une référence forte pour éviter le garbage collection prématuré sous Chrome/Safari
        this.currentUtterance = utterance;

        const bestVoice = this.cachedVoice ?? this.pickBestFrenchVoice();
        if (bestVoice) {
          this.cachedVoice = bestVoice;
          utterance.voice = bestVoice;
          utterance.lang = bestVoice.lang;
        } else {
          utterance.lang = 'fr-FR';
        }

        utterance.volume = clampedVolume;
        utterance.rate = options.rate ?? 0.98;
        utterance.pitch = options.pitch ?? 1.0;

        let hasStarted = false;

        utterance.onstart = () => {
          if (sessionId !== this.activeSessionId) return;
          hasStarted = true;
          musicEngine.setDucking(true);
          options.onStart?.();
        };

        utterance.onend = () => {
          finishOnce();
        };

        utterance.onerror = () => {
          finishOnce();
        };

        // Déclenche la lecture
        window.speechSynthesis.speak(utterance);

        // Vérifie après 1.2s si la synthèse vocale a réellement démarré (secours WebView / navigateur silencieux)
        this.startupCheckTimer = window.setTimeout(() => {
          if (sessionId !== this.activeSessionId || finished) return;
          if (
            !hasStarted &&
            !window.speechSynthesis.speaking &&
            !window.speechSynthesis.pending
          ) {
            finishOnce();
          }
        }, 1200);

        // Contournement du bug Chrome/Android qui met en pause après ~14s
        this.keepAliveTimer = window.setInterval(() => {
          if (sessionId !== this.activeSessionId) {
            this.clearTimers();
            return;
          }
          try {
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }
          } catch {
            // Ignore
          }
        }, 3000);

        // Sécurité anti-blocage si le navigateur n'émet jamais onend
        const maxEstimatedMs = Math.max(8000, cleanText.length * 115 + 4500);
        this.watchdogTimer = window.setTimeout(() => {
          if (sessionId === this.activeSessionId && !finished) {
            try {
              window.speechSynthesis.cancel();
            } catch {
              // Ignore
            }
            finishOnce();
          }
        }, maxEstimatedMs);
      } catch {
        finishOnce();
      }
    };

    // Petit délai (>= 50ms) après cancel() pour éviter que Chrome/Android n'ignore la nouvelle phrase
    const delay = Math.max(50, options.initialDelayMs ?? 50);
    this.startDelayTimer = window.setTimeout(startSpeech, delay);

    return () => {
      if (sessionId === this.activeSessionId) {
        this.stop();
      }
    };
  }
}

export const speechEngine = new FrenchSpeechEngine();
