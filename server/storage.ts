// Storage interface for Posture Coach
// This app runs 100% locally in the browser, so server-side storage is minimal
// The app uses IndexedDB in the browser for persistence

export interface IStorage {
  // Placeholder for any server-side storage needs
  // Currently, all data is stored client-side for privacy
}

export class MemStorage implements IStorage {
  constructor() {
    // No server-side storage needed for this privacy-focused app
  }
}

export const storage = new MemStorage();
