import type { AlertSettings } from "@shared/schema";

class AlertSystem {
  private audioContext: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private isPlaying: boolean = false;
  private currentVolume: number = 0;
  private escalationInterval: NodeJS.Timeout | null = null;

  initialize(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  async resume(): Promise<void> {
    if (this.audioContext?.state === "suspended") {
      await this.audioContext.resume();
    }
  }

  startAlert(settings: AlertSettings): void {
    if (this.isPlaying) return;

    this.initialize();
    if (!this.audioContext) return;

    this.oscillator = this.audioContext.createOscillator();
    this.gainNode = this.audioContext.createGain();

    this.oscillator.type = "sine";
    this.oscillator.frequency.setValueAtTime(settings.frequency, this.audioContext.currentTime);

    this.currentVolume = settings.baseVolume;
    const normalizedVolume = (settings.baseVolume / 100) * 0.5;
    this.gainNode.gain.setValueAtTime(normalizedVolume, this.audioContext.currentTime);

    this.oscillator.connect(this.gainNode);
    this.gainNode.connect(this.audioContext.destination);
    this.oscillator.start();

    this.isPlaying = true;

    if (settings.escalationRate > 0 && settings.baseVolume < settings.maxVolume) {
      this.startEscalation(settings);
    }
  }

  private startEscalation(settings: AlertSettings): void {
    this.escalationInterval = setInterval(() => {
      if (!this.gainNode || !this.audioContext) return;

      this.currentVolume = Math.min(
        this.currentVolume + settings.escalationRate,
        settings.maxVolume
      );

      const normalizedVolume = (this.currentVolume / 100) * 0.5;
      this.gainNode.gain.setValueAtTime(normalizedVolume, this.audioContext.currentTime);

      if (this.currentVolume >= settings.maxVolume) {
        if (this.escalationInterval) {
          clearInterval(this.escalationInterval);
          this.escalationInterval = null;
        }
      }
    }, 1000);
  }

  stopAlert(): void {
    if (this.oscillator) {
      this.oscillator.stop();
      this.oscillator.disconnect();
      this.oscillator = null;
    }

    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }

    if (this.escalationInterval) {
      clearInterval(this.escalationInterval);
      this.escalationInterval = null;
    }

    this.isPlaying = false;
    this.currentVolume = 0;
  }

  playTestTone(settings: AlertSettings, duration: number = 500): void {
    this.initialize();
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(settings.frequency, this.audioContext.currentTime);

    const normalizedVolume = (settings.baseVolume / 100) * 0.5;
    gainNode.gain.setValueAtTime(normalizedVolume, this.audioContext.currentTime);

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    oscillator.start();

    setTimeout(() => {
      oscillator.stop();
      oscillator.disconnect();
      gainNode.disconnect();
    }, duration);
  }

  playBeep(frequency: number = 880, duration: number = 100, volume: number = 30): void {
    this.initialize();
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

    const normalizedVolume = (volume / 100) * 0.3;
    gainNode.gain.setValueAtTime(normalizedVolume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration / 1000);

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + duration / 1000);
  }

  getCurrentVolume(): number {
    return this.currentVolume;
  }

  isAlerting(): boolean {
    return this.isPlaying;
  }

  setVolume(volume: number): void {
    if (!this.gainNode || !this.audioContext) return;
    
    this.currentVolume = Math.max(0, Math.min(100, volume));
    const normalizedVolume = (this.currentVolume / 100) * 0.5;
    this.gainNode.gain.setValueAtTime(normalizedVolume, this.audioContext.currentTime);
  }

  dispose(): void {
    this.stopAlert();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export const alertSystem = new AlertSystem();
