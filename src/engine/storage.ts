import { createInitialSeedState } from './seed';
import { SkillSwapState } from './types';

export const STORAGE_KEY = 'skillswap.state.v1';

export function loadState(): SkillSwapState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialSeedState();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialSeedState();
      saveState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as SkillSwapState;
    if (
      !parsed ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.ledger)
    ) {
      const initial = createInitialSeedState();
      saveState(initial);
      return initial;
    }
    return parsed;
  } catch {
    return createInitialSeedState();
  }
}

export function saveState(state: SkillSwapState): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota / privacy-mode errors gracefully
  }
}

export function resetDemoState(): SkillSwapState {
  const fresh = createInitialSeedState();
  saveState(fresh);
  return fresh;
}
