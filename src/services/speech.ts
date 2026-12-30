// Text-to-Speech audio reader utility for visually challenged readers and auditory learning

export class SpeechService {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isCurrentlySpeaking = false;
  private isCurrentlyPaused = false;
  private listeners: Set<() => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public isSupported(): boolean {
    return this.synth !== null;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public getState() {
    return {
      isSpeaking: this.isCurrentlySpeaking,
      isPaused: this.isCurrentlyPaused,
      isSupported: this.isSupported(),
    };
  }

  public isSpeaking(): boolean {
    return this.isCurrentlySpeaking;
  }

  public isPaused(): boolean {
    return this.isCurrentlyPaused;
  }

  public speak(
    text: string,
    options?: {
      rate?: number;
      pitch?: number;
      onEnd?: () => void;
      onError?: () => void;
    }
  ): boolean {
    if (!this.synth) return false;

    // Cancel any current utterance
    this.stop();

    if (!text.trim()) return false;

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = options?.rate || 1.0;
      utterance.pitch = options?.pitch || 1.0;
      utterance.lang = 'en-IN'; // Prefer Indian English if available, or browser default

      // Pick an English voice if available
      const voices = this.synth.getVoices();
      const preferredVoice = voices.find(
        (v) => v.lang.includes('en-IN') || v.lang.includes('en-GB') || v.lang.includes('en-US')
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        this.isCurrentlySpeaking = true;
        this.isCurrentlyPaused = false;
        this.notify();
      };

      utterance.onpause = () => {
        this.isCurrentlyPaused = true;
        this.notify();
      };

      utterance.onresume = () => {
        this.isCurrentlyPaused = false;
        this.notify();
      };

      utterance.onend = () => {
        this.isCurrentlySpeaking = false;
        this.isCurrentlyPaused = false;
        this.currentUtterance = null;
        this.notify();
        options?.onEnd?.();
      };

      utterance.onerror = () => {
        this.isCurrentlySpeaking = false;
        this.isCurrentlyPaused = false;
        this.currentUtterance = null;
        this.notify();
        options?.onError?.();
      };

      this.currentUtterance = utterance;
      this.synth.speak(utterance);
      return true;
    } catch (e) {
      console.warn('Speech synthesis error:', e);
      this.isCurrentlySpeaking = false;
      this.isCurrentlyPaused = false;
      this.notify();
      return false;
    }
  }

  public pause() {
    if (this.synth && this.isCurrentlySpeaking && !this.isCurrentlyPaused) {
      this.synth.pause();
      this.isCurrentlyPaused = true;
      this.notify();
    }
  }

  public resume() {
    if (this.synth && this.isCurrentlySpeaking && this.isCurrentlyPaused) {
      this.synth.resume();
      this.isCurrentlyPaused = false;
      this.notify();
    }
  }

  public stop() {
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (e) {
        // ignore
      }
    }
    this.isCurrentlySpeaking = false;
    this.isCurrentlyPaused = false;
    this.currentUtterance = null;
    this.notify();
  }
}

export const speechService = new SpeechService();
