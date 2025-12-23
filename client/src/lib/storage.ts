import type { AppSettings, CalibrationData, SessionStats } from "@shared/schema";
import { defaultAppSettings, defaultCalibrationData } from "@shared/schema";

const STORAGE_KEYS = {
  SETTINGS: "posture-coach-settings",
  CALIBRATION: "posture-coach-calibration",
  SESSIONS: "posture-coach-sessions",
} as const;

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error("Failed to save settings:", error);
  }
}

export function loadSettings(): AppSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (stored) {
      return { ...defaultAppSettings, ...JSON.parse(stored) };
    }
  } catch (error) {
    console.error("Failed to load settings:", error);
  }
  return defaultAppSettings;
}

export function saveCalibration(calibration: CalibrationData): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CALIBRATION, JSON.stringify(calibration));
  } catch (error) {
    console.error("Failed to save calibration:", error);
  }
}

export function loadCalibration(): CalibrationData {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.CALIBRATION);
    if (stored) {
      return { ...defaultCalibrationData, ...JSON.parse(stored) };
    }
  } catch (error) {
    console.error("Failed to load calibration:", error);
  }
  return defaultCalibrationData;
}

export function saveSession(session: SessionStats): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    const sessions: SessionStats[] = stored ? JSON.parse(stored) : [];
    
    sessions.unshift(session);
    
    const limitedSessions = sessions.slice(0, 30);
    
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(limitedSessions));
  } catch (error) {
    console.error("Failed to save session:", error);
  }
}

export function loadSessions(): SessionStats[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Failed to load sessions:", error);
  }
  return [];
}

export function clearAllData(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.CALIBRATION);
    localStorage.removeItem(STORAGE_KEYS.SESSIONS);
  } catch (error) {
    console.error("Failed to clear data:", error);
  }
}
