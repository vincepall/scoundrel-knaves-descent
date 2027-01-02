// Google Play Games Services (GPGS) Drop-In Cloud Save & Leaderboard Bridge
// Runs cleanly offline today; register a native Capacitor/TWA GPGS provider when packaging for Android.
import { loadProfile, saveProfile, mergeProfiles } from './storage.js';

export const GPGS_LEADERBOARD_KEYS = {
  rift_novice: 'rift_novice',
  rift_adventurer: 'rift_adventurer',
  rift_veteran: 'rift_veteran',
  rift_purist: 'rift_purist',
  daily_deal: 'daily_deal',
};

let activeProvider = null;

/**
 * Register a native Google Play Games Services provider:
 * {
 *   loadSnapshot: async () => profileObject | null,
 *   saveSnapshot: async (profileObject) => boolean,
 *   submitScore: async (boardKey, score, metadata) => boolean,
 *   showLeaderboard: async (boardKey) => void,
 * }
 */
export function registerCloudProvider(provider) {
  activeProvider = provider && typeof provider === 'object' ? provider : null;
}

export function isCloudSyncAvailable() {
  return Boolean(activeProvider);
}

/**
 * Two-way deterministic conflict-free sync between local profile and Google Play Saved Games.
 * Always merges via mergeProfiles(local, cloud) so phone + tablet saves never overwrite each other.
 */
export async function syncCloudProfile(localProfile = null) {
  const local = localProfile || loadProfile();
  if (!activeProvider || typeof activeProvider.loadSnapshot !== 'function') {
    return { synced: false, profile: local };
  }
  try {
    const remote = await activeProvider.loadSnapshot();
    const merged = remote ? mergeProfiles(local, remote) : local;
    saveProfile(merged);
    if (typeof activeProvider.saveSnapshot === 'function') {
      await activeProvider.saveSnapshot(merged);
    }
    return { synced: true, profile: merged };
  } catch {
    return { synced: false, profile: local };
  }
}

export async function pushCloudProfile(profile = null) {
  const data = profile || loadProfile();
  if (!activeProvider || typeof activeProvider.saveSnapshot !== 'function') {
    return false;
  }
  try {
    return Boolean(await activeProvider.saveSnapshot(data));
  } catch {
    return false;
  }
}

/**
 * Submits a verified ranked score (Daily Deal or Unbound Rift) to Google Play Leaderboards.
 * Ranked runs automatically disable 1-Step Undo for fair competition.
 */
export async function submitRankedScore(runState) {
  if (!runState || runState.isTutorial) return false;
  let boardKey = null;
  if (runState.isDailyDeal && runState.status === 'won') {
    boardKey = GPGS_LEADERBOARD_KEYS.daily_deal;
  } else if (runState.isEndless) {
    const diff = runState.puristMode || runState.endlessDifficulty === 'legend'
      ? 'purist'
      : runState.endlessDifficulty || 'adventurer';
    boardKey = GPGS_LEADERBOARD_KEYS[`rift_${diff}`] || GPGS_LEADERBOARD_KEYS.rift_adventurer;
  }
  if (!boardKey || !activeProvider || typeof activeProvider.submitScore !== 'function') {
    return false;
  }
  try {
    return Boolean(
      await activeProvider.submitScore(boardKey, Math.max(0, Math.round(Number(runState.score) || 0)), {
        seed: runState.seed || '',
        wave: runState.waveNumber || 1,
        slain: runState.monstersSlain || 0,
        hardcore: Boolean(runState.hardcoreRun),
      })
    );
  } catch {
    return false;
  }
}
