// Browser Storage Manager: Last Played Auto-Save, 3 Manual Save Slots, and Global Profile/Unlocks

const STORAGE_KEYS = {
  PROFILE: 'scroundrel_v1_profile',
  LAST_PLAYED: 'scroundrel_v1_last_played',
  QUICK_SAVE: 'scroundrel_v1_quick_save',
  SLOTS: 'scroundrel_v1_save_slots',
};

export const MAX_SAVE_SLOTS = 3;

export function getDefaultProfile() {
  return {
    version: 1,
    dungeonsCleared: 0,
    clearedDungeonIds: [],
    bossesDefeated: [],
    bestScore: null,
    gamesPlayed: 0,
    selectedDeck: 'gilded-arcana',
    selectedBackground: 'torchlit-vault',
    selectedHud: 'gilded-arcana',
    soundEnabled: true,
    musicEnabled: true,
    hapticsEnabled: true,
    numericFaceCards: false,
    puristMode: false,
    allowUndo: true,
    discoveredArt: [],
    defeatedMonsters: {},
    endlessLeaderboard: [],
    tutorialPrompted: false,
    tutorialCompleted: false,
  };
}

function safeReadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
    return true;
  } catch {
    return false;
  }
}

export function isValidRunState(run) {
  if (!run || typeof run !== 'object') return false;
  if (typeof run.hp !== 'number' || typeof run.maxHp !== 'number') return false;
  if (!Array.isArray(run.deck) || !Array.isArray(run.room)) return false;
  if (typeof run.dungeonId !== 'string') return false;
  return true;
}

export function loadProfile() {
  const defaults = getDefaultProfile();
  const stored = safeReadJson(STORAGE_KEYS.PROFILE, null);
  if (!stored) return defaults;
  return {
    ...defaults,
    ...stored,
    clearedDungeonIds: Array.isArray(stored.clearedDungeonIds) ? stored.clearedDungeonIds : [],
    bossesDefeated: Array.isArray(stored.bossesDefeated) ? stored.bossesDefeated : [],
    discoveredArt: Array.isArray(stored.discoveredArt) ? stored.discoveredArt : [],
    defeatedMonsters:
      stored.defeatedMonsters && typeof stored.defeatedMonsters === 'object' && !Array.isArray(stored.defeatedMonsters)
        ? stored.defeatedMonsters
        : {},
    endlessLeaderboard: Array.isArray(stored.endlessLeaderboard) ? stored.endlessLeaderboard : [],
  };
}

export function saveProfile(profile) {
  return safeWriteJson(STORAGE_KEYS.PROFILE, profile);
}

export function recordEndlessRun(profile, runState) {
  const board = Array.isArray(profile.endlessLeaderboard) ? [...profile.endlessLeaderboard] : [];
  const prevBest = board.length > 0 ? board[0].score : -1;
  const entryId = `endless-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const entry = {
    id: entryId,
    score: runState.score || 0,
    wave: runState.waveNumber || 1,
    encounters: runState.roomNumber || 1,
    slain: runState.monstersSlain || 0,
    seed: runState.seed || 'RANDOM',
    date: Date.now(),
  };
  board.push(entry);
  board.sort((a, b) => b.score - a.score || b.slain - a.slain);
  const trimmed = board.slice(0, 10);
  profile.endlessLeaderboard = trimmed;
  return {
    entryId,
    isNewRecord: entry.score > prevBest && entry.score > 0,
    board: trimmed,
  };
}

export function loadLastPlayed() {
  const run = safeReadJson(STORAGE_KEYS.LAST_PLAYED, null);
  return isValidRunState(run) ? run : null;
}

export function saveLastPlayed(runState) {
  if (!isValidRunState(runState)) return false;
  const payload = {
    ...runState,
    savedAt: Date.now(),
  };
  return safeWriteJson(STORAGE_KEYS.LAST_PLAYED, payload);
}

export function clearLastPlayed() {
  return safeWriteJson(STORAGE_KEYS.LAST_PLAYED, null);
}

export function loadQuickSave() {
  const run = safeReadJson(STORAGE_KEYS.QUICK_SAVE, null);
  return isValidRunState(run) ? run : null;
}

export function saveQuickSave(runState) {
  if (!isValidRunState(runState)) return false;
  return safeWriteJson(STORAGE_KEYS.QUICK_SAVE, {
    ...JSON.parse(JSON.stringify(runState)),
    savedAt: Date.now(),
  });
}

export function loadSaveSlots() {
  const stored = safeReadJson(STORAGE_KEYS.SLOTS, null);
  const slots = [null, null, null];
  if (Array.isArray(stored)) {
    for (let i = 0; i < MAX_SAVE_SLOTS; i++) {
      const entry = stored[i];
      if (entry && (isValidRunState(entry.state) || (entry.profile && typeof entry.profile === 'object'))) {
        slots[i] = entry;
      }
    }
  }
  return slots;
}

export function saveToSlot(slotIndex, runState = null, profile = null, customLabel = '') {
  if (slotIndex < 0 || slotIndex >= MAX_SAVE_SLOTS) return false;
  const validRun = isValidRunState(runState) ? JSON.parse(JSON.stringify(runState)) : null;
  const validProfile = profile && typeof profile === 'object' ? JSON.parse(JSON.stringify(profile)) : null;
  if (!validRun && !validProfile) return false;
  const slots = loadSaveSlots();
  slots[slotIndex] = {
    slotIndex,
    label: customLabel.trim() || `Save ${slotIndex + 1}`,
    savedAt: Date.now(),
    state: validRun,
    profile: validProfile,
  };
  return safeWriteJson(STORAGE_KEYS.SLOTS, slots);
}

export function loadFromSlot(slotIndex) {
  if (slotIndex < 0 || slotIndex >= MAX_SAVE_SLOTS) return null;
  const slots = loadSaveSlots();
  const entry = slots[slotIndex];
  if (!entry) return null;
  const state = isValidRunState(entry.state) ? JSON.parse(JSON.stringify(entry.state)) : null;
  const profile =
    entry.profile && typeof entry.profile === 'object'
      ? { ...getDefaultProfile(), ...JSON.parse(JSON.stringify(entry.profile)) }
      : null;
  if (!state && !profile) return null;
  return { state, profile };
}

export function deleteSaveSlot(slotIndex) {
  if (slotIndex < 0 || slotIndex >= MAX_SAVE_SLOTS) return false;
  const slots = loadSaveSlots();
  slots[slotIndex] = null;
  return safeWriteJson(STORAGE_KEYS.SLOTS, slots);
}

export function resetAllProgress() {
  // Starts a fresh campaign while KEEPING all 3 manual Save Slots intact!
  try {
    window.localStorage.removeItem(STORAGE_KEYS.PROFILE);
    window.localStorage.removeItem(STORAGE_KEYS.LAST_PLAYED);
    window.localStorage.removeItem(STORAGE_KEYS.QUICK_SAVE);
    window.localStorage.removeItem('scroundrel_intro_seen_v1');
    window.localStorage.removeItem('scroundrel_ch2_cine_seen_v1');
  } catch {
    // Ignore storage errors in restricted contexts
  }
  const fresh = getDefaultProfile();
  saveProfile(fresh);
  return fresh;
}
