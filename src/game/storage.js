import { ALL_WEAPON_STYLE_IDS, normalizeEnabledWeaponStyles } from '../data/weaponStyles.js';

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
    updatedAt: 0,
    playerName: '',
    vesperGreeted: false,
    vesperSeenStage: '',
    lastMapChapter: 1,
    lastMapDungeonId: '',
    pinnedJournals: [],
    bossFinalWords: {},
    gold: 0,
    xp: 0,
    unlockedSkills: [],
    equippedSkills: [],
    skillRanks: {},
    equippedSkillRanks: {},
    enabledWeaponStyles: [...ALL_WEAPON_STYLE_IDS],
    unlockedWeapons: [],
    ownedGear: [],
    equippedGear: { footwear: null, amulet: null, gloves: null, attire: null },
    gildedDungeonIds: [],
    mapMusicTrack: 'default',
    selectedPortrait: 'crimson-knave',
    unlockedBoons: [],
    vaultUpgrades: [],
    queuedProvisions: [],
    provisionBag: {},
    patronTithes: 0,
    dungeonsCleared: 0,
    clearedDungeonIds: [],
    bossesDefeated: [],
    bestScore: null,
    gamesPlayed: 0,
    lifetimeMonstersSlain: 0,
    archetypeRuns: {},
    selectedDeck: 'borderless-colorcoded',
    selectedBackground: 'torchlit-vault',
    selectedHud: 'gilded-arcana',
    soundEnabled: true,
    musicEnabled: true,
    hapticsEnabled: true,
    numericFaceCards: false,
    puristMode: false,
    allowUndo: true,
    deckTrackerEnabled: true,
    showCardSkillCues: true,
    bossCinematicsEnabled: true,
    visualMode: 'performance',
    ambientEmbers: false,
    batterySaver: false,
    discoveredArt: [],
    defeatedMonsters: {},
    endlessLeaderboard: [],
    selectedArchetype: 'scoundrel',
    archetypesWon: [],
    dungeonArchetypeClears: {},
    completedContracts: [],
    dailyDealsCompleted: [],
    dailyBestScores: {},
    dailyStreak: 0,
    dailyStreakShields: 0,
    lastDailyDate: null,
    weeklyBounties: null,
    weeklyCrowns: 0,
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
  // Retroactive XP migration for existing veterans so they start at a fair level
  const hasStoredXp = typeof stored.xp === 'number' && Number.isFinite(stored.xp);
  const migratedXp = hasStoredXp
    ? Math.max(0, Math.floor(stored.xp))
    : Math.max(0, (stored.lifetimeMonstersSlain || 0) * 8 + (stored.dungeonsCleared || 0) * 40);
  return {
    ...defaults,
    ...stored,
    xp: migratedXp,
    unlockedSkills: Array.isArray(stored.unlockedSkills) ? stored.unlockedSkills : [],
    equippedSkills: Array.isArray(stored.equippedSkills) ? stored.equippedSkills : [],
    enabledWeaponStyles: normalizeEnabledWeaponStyles(stored.enabledWeaponStyles),
    selectedPortrait: typeof stored.selectedPortrait === 'string' ? stored.selectedPortrait : 'crimson-knave',
    clearedDungeonIds: Array.isArray(stored.clearedDungeonIds) ? stored.clearedDungeonIds : [],
    bossesDefeated: Array.isArray(stored.bossesDefeated) ? stored.bossesDefeated : [],
    discoveredArt: Array.isArray(stored.discoveredArt) ? stored.discoveredArt : [],
    defeatedMonsters:
      stored.defeatedMonsters && typeof stored.defeatedMonsters === 'object' && !Array.isArray(stored.defeatedMonsters)
        ? stored.defeatedMonsters
        : {},
    endlessLeaderboard: Array.isArray(stored.endlessLeaderboard) ? stored.endlessLeaderboard : [],
    selectedArchetype: typeof stored.selectedArchetype === 'string' ? stored.selectedArchetype : 'scoundrel',
    archetypesWon: Array.isArray(stored.archetypesWon) ? stored.archetypesWon : [],
    dungeonArchetypeClears:
      stored.dungeonArchetypeClears &&
      typeof stored.dungeonArchetypeClears === 'object' &&
      !Array.isArray(stored.dungeonArchetypeClears)
        ? stored.dungeonArchetypeClears
        : {},
    completedContracts: Array.isArray(stored.completedContracts) ? stored.completedContracts : [],
    dailyDealsCompleted: Array.isArray(stored.dailyDealsCompleted) ? stored.dailyDealsCompleted : [],
    dailyBestScores:
      stored.dailyBestScores && typeof stored.dailyBestScores === 'object' ? stored.dailyBestScores : {},
    dailyStreak: Number(stored.dailyStreak || 0),
    lastDailyDate: typeof stored.lastDailyDate === 'string' ? stored.lastDailyDate : null,
    lifetimeMonstersSlain: Number(stored.lifetimeMonstersSlain || 0),
    archetypeRuns:
      stored.archetypeRuns && typeof stored.archetypeRuns === 'object' ? stored.archetypeRuns : {},
    pinnedJournals: Array.isArray(stored.pinnedJournals) ? stored.pinnedJournals : [],
    bossFinalWords:
      stored.bossFinalWords && typeof stored.bossFinalWords === 'object' && !Array.isArray(stored.bossFinalWords)
        ? stored.bossFinalWords
        : {},
    vesperSeenStage: typeof stored.vesperSeenStage === 'string' ? stored.vesperSeenStage : '',
    lastMapChapter: Math.max(1, Math.floor(Number(stored.lastMapChapter || 1))),
    lastMapDungeonId: typeof stored.lastMapDungeonId === 'string' ? stored.lastMapDungeonId : '',
    gold: Math.max(0, Number(stored.gold ?? stored.ashenInk ?? 0)),
    unlockedBoons: Array.isArray(stored.unlockedBoons) ? stored.unlockedBoons : [],
    vaultUpgrades: Array.isArray(stored.vaultUpgrades) ? stored.vaultUpgrades : [],
    queuedProvisions: Array.isArray(stored.queuedProvisions) ? stored.queuedProvisions : [],
    provisionBag: (() => {
      const bag =
        stored.provisionBag && typeof stored.provisionBag === 'object' && !Array.isArray(stored.provisionBag)
          ? { ...stored.provisionBag }
          : {};
      // Seamless one-time migration from legacy queuedProvisions into Satchel bag
      if (Array.isArray(stored.queuedProvisions) && stored.queuedProvisions.length > 0 && !stored.provisionBag) {
        for (const id of stored.queuedProvisions) {
          bag[id] = Math.min(3, (Number(bag[id]) || 0) + 1);
        }
      }
      return bag;
    })(),
    patronTithes: Math.max(0, Number(stored.patronTithes || 0)),
  };
}

export function saveProfile(profile) {
  if (profile && typeof profile === 'object') {
    profile.updatedAt = Date.now();
  }
  return safeWriteJson(STORAGE_KEYS.PROFILE, profile);
}

/**
 * Deterministic, zero-data-loss merge for Google Play Saved Games (Snapshots)
 * and cross-device phone <-> tablet backup merges.
 * - Progress counters & mastery counts take Math.max
 * - Unlock/clear collections take set union
 * - Preferences & active loadouts take the newer updatedAt snapshot
 */
export function mergeProfiles(localRaw, remoteRaw) {
  const defaults = getDefaultProfile();
  const a = { ...defaults, ...(localRaw && typeof localRaw === 'object' ? localRaw : {}) };
  const b = { ...defaults, ...(remoteRaw && typeof remoteRaw === 'object' ? remoteRaw : {}) };
  const aTs = Number(a.updatedAt || 0);
  const bTs = Number(b.updatedAt || 0);
  const newer = bTs > aTs ? b : a;

  const unionArr = (x, y) =>
    Array.from(new Set([...(Array.isArray(x) ? x : []), ...(Array.isArray(y) ? y : [])]));

  const maxMap = (x, y) => {
    const out = {};
    const m1 = x && typeof x === 'object' ? x : {};
    const m2 = y && typeof y === 'object' ? y : {};
    for (const k of new Set([...Object.keys(m1), ...Object.keys(m2)])) {
      out[k] = Math.max(Number(m1[k] || 0), Number(m2[k] || 0));
    }
    return out;
  };

  const unionMapArrays = (x, y) => {
    const out = {};
    const m1 = x && typeof x === 'object' ? x : {};
    const m2 = y && typeof y === 'object' ? y : {};
    for (const k of new Set([...Object.keys(m1), ...Object.keys(m2)])) {
      out[k] = unionArr(m1[k], m2[k]);
    }
    return out;
  };

  const mergedSkillRanks = maxMap(a.skillRanks, b.skillRanks);
  const mergedEquippedRanks = {
    ...(a.equippedSkillRanks && typeof a.equippedSkillRanks === 'object' ? a.equippedSkillRanks : {}),
    ...(b.equippedSkillRanks && typeof b.equippedSkillRanks === 'object' ? b.equippedSkillRanks : {}),
    ...(newer.equippedSkillRanks && typeof newer.equippedSkillRanks === 'object' ? newer.equippedSkillRanks : {}),
  };

  // Merge Endless Leaderboard (dedupe by id/seed+score, keep top 40)
  const lbSeen = new Set();
  const mergedLb = [...(Array.isArray(a.endlessLeaderboard) ? a.endlessLeaderboard : []), ...(Array.isArray(b.endlessLeaderboard) ? b.endlessLeaderboard : [])]
    .filter((row) => {
      if (!row || typeof row !== 'object') return false;
      const key = row.id || `${row.difficulty || 'adventurer'}:${row.seed || ''}:${row.score || 0}`;
      if (lbSeen.has(key)) return false;
      lbSeen.add(key);
      return true;
    })
    .sort((x, y) => (y.score || 0) - (x.score || 0))
    .slice(0, 40);

  return {
    ...defaults,
    ...newer,
    version: Math.max(Number(a.version || 1), Number(b.version || 1)),
    updatedAt: Math.max(aTs, bTs, Date.now()),
    playerName: (newer.playerName || a.playerName || b.playerName || '').trim(),
    vesperGreeted: Boolean(a.vesperGreeted || b.vesperGreeted),
    tutorialPrompted: Boolean(a.tutorialPrompted || b.tutorialPrompted),
    tutorialCompleted: Boolean(a.tutorialCompleted || b.tutorialCompleted),
    ch3IntroSeen: Boolean(a.ch3IntroSeen || b.ch3IntroSeen),
    ch3FinaleSeen: Boolean(a.ch3FinaleSeen || b.ch3FinaleSeen),
    xp: Math.max(Number(a.xp || 0), Number(b.xp || 0)),
    gold: Math.max(Number(a.gold || 0), Number(b.gold || 0)),
    patronTithes: Math.max(Number(a.patronTithes || 0), Number(b.patronTithes || 0)),
    dungeonsCleared: Math.max(Number(a.dungeonsCleared || 0), Number(b.dungeonsCleared || 0)),
    gamesPlayed: Math.max(Number(a.gamesPlayed || 0), Number(b.gamesPlayed || 0)),
    lifetimeMonstersSlain: Math.max(Number(a.lifetimeMonstersSlain || 0), Number(b.lifetimeMonstersSlain || 0)),
    bestScore:
      a.bestScore === null && b.bestScore === null
        ? null
        : Math.max(a.bestScore ?? -Infinity, b.bestScore ?? -Infinity),
    highestSovereignSealCleared: Math.max(
      Number(a.highestSovereignSealCleared || 0),
      Number(b.highestSovereignSealCleared || 0)
    ),
    sovereignSealClears: unionMapArrays(a.sovereignSealClears, b.sovereignSealClears),
    clearedDungeonIds: unionArr(a.clearedDungeonIds, b.clearedDungeonIds),
    gildedDungeonIds: unionArr(a.gildedDungeonIds, b.gildedDungeonIds),
    bossesDefeated: unionArr(a.bossesDefeated, b.bossesDefeated),
    bossFinalWords: unionMapArrays(a.bossFinalWords, b.bossFinalWords),
    unlockedSkills: unionArr(a.unlockedSkills, b.unlockedSkills),
    skillRanks: mergedSkillRanks,
    equippedSkillRanks: mergedEquippedRanks,
    unlockedBoons: unionArr(a.unlockedBoons, b.unlockedBoons),
    vaultUpgrades: unionArr(a.vaultUpgrades, b.vaultUpgrades),
    unlockedWeapons: unionArr(a.unlockedWeapons, b.unlockedWeapons),
    ownedGear: unionArr(a.ownedGear, b.ownedGear),
    discoveredArt: unionArr(a.discoveredArt, b.discoveredArt),
    completedContracts: unionArr(a.completedContracts, b.completedContracts),
    defeatedMonsters: maxMap(a.defeatedMonsters, b.defeatedMonsters),
    weaponStyleKills: maxMap(a.weaponStyleKills, b.weaponStyleKills),
    dailyDealsCompleted: unionArr(a.dailyDealsCompleted, b.dailyDealsCompleted),
    dailyBestScores: maxMap(a.dailyBestScores, b.dailyBestScores),
    dailyStreak: Math.max(Number(a.dailyStreak || 0), Number(b.dailyStreak || 0)),
    dailyStreakShields: Math.max(Number(a.dailyStreakShields || 0), Number(b.dailyStreakShields || 0)),
    weeklyCrowns: Math.max(Number(a.weeklyCrowns || 0), Number(b.weeklyCrowns || 0)),
    endlessLeaderboard: mergedLb,
  };
}

export function getEndlessBoardForDifficulty(profile, difficultyId = 'adventurer') {
  const all = Array.isArray(profile?.endlessLeaderboard) ? profile.endlessLeaderboard : [];
  const norm = (d) => (d === 'legend' ? 'purist' : d || 'adventurer');
  const target = norm(difficultyId);
  return all
    .filter((row) => norm(row.difficulty) === target)
    .sort((a, b) => (b.score || 0) - (a.score || 0) || (b.slain || 0) - (a.slain || 0))
    .slice(0, 10);
}

export function recordEndlessRun(profile, runState) {
  const rawDiff = runState.puristMode ? 'purist' : runState.endlessDifficulty || 'adventurer';
  const diffId = rawDiff === 'legend' ? 'purist' : rawDiff;
  const norm = (d) => (d === 'legend' ? 'purist' : d || 'adventurer');
  const all = Array.isArray(profile.endlessLeaderboard) ? [...profile.endlessLeaderboard] : [];
  const sameDiff = all
    .filter((row) => norm(row.difficulty) === diffId)
    .sort((a, b) => (b.score || 0) - (a.score || 0) || (b.slain || 0) - (a.slain || 0));
  const others = all.filter((row) => norm(row.difficulty) !== diffId);
  const prevBest = sameDiff.length > 0 ? sameDiff[0].score : -1;
  const entryId = `endless-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const entry = {
    id: entryId,
    difficulty: diffId,
    score: runState.score || 0,
    wave: runState.waveNumber || 1,
    encounters: runState.roomNumber || 1,
    slain: runState.monstersSlain || 0,
    seed: runState.seed || 'RANDOM',
    date: Date.now(),
  };
  sameDiff.push(entry);
  sameDiff.sort((a, b) => b.score - a.score || b.slain - a.slain);
  const trimmedDiff = sameDiff.slice(0, 10);
  profile.endlessLeaderboard = [...others, ...trimmedDiff];
  return {
    entryId,
    difficulty: diffId,
    isNewRecord: entry.score > prevBest && entry.score > 0,
    board: trimmedDiff,
  };
}

export function recordDailyDealWin(profile, dateKey, score = 0) {
  if (!dateKey) return { shieldUsed: false, earnedShield: false };
  if (!Array.isArray(profile.dailyDealsCompleted)) profile.dailyDealsCompleted = [];
  if (!profile.dailyBestScores || typeof profile.dailyBestScores !== 'object') profile.dailyBestScores = {};

  const prevScore = profile.dailyBestScores[dateKey] || 0;
  if (score > prevScore) profile.dailyBestScores[dateKey] = score;

  let shieldUsed = false;
  let earnedShield = false;

  if (!profile.dailyDealsCompleted.includes(dateKey)) {
    profile.dailyDealsCompleted.push(dateKey);
    // Compute consecutive UTC day streak (with 1-day Streak Shield protection)
    const prev = profile.lastDailyDate;
    if (prev) {
      const prevMs = Date.parse(`${prev}T00:00:00Z`);
      const curMs = Date.parse(`${dateKey}T00:00:00Z`);
      const diffDays = Math.round((curMs - prevMs) / 86400000);
      if (diffDays === 1) {
        profile.dailyStreak = (profile.dailyStreak || 0) + 1;
      } else if (diffDays === 2 && (profile.dailyStreakShields || 0) > 0) {
        profile.dailyStreakShields = Math.max(0, (profile.dailyStreakShields || 0) - 1);
        profile.dailyStreak = (profile.dailyStreak || 0) + 1;
        shieldUsed = true;
      } else {
        profile.dailyStreak = 1;
      }
    } else {
      profile.dailyStreak = 1;
    }
    profile.lastDailyDate = dateKey;

    // Award 1 Streak Shield every 7 Daily Deal clears (max 2 stored)
    if (profile.dailyDealsCompleted.length % 7 === 0 && (profile.dailyStreakShields || 0) < 2) {
      profile.dailyStreakShields = (profile.dailyStreakShields || 0) + 1;
      earnedShield = true;
    }
  }
  return { shieldUsed, earnedShield };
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

function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  const norm = str.replaceAll('-', '+').replaceAll('_', '/');
  const pad = norm.length % 4 ? '='.repeat(4 - (norm.length % 4)) : '';
  const bin = atob(norm + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function applyParsedBackup(parsed) {
  if (!parsed || parsed.app !== 'scoundrel-knaves-descent' || !parsed.profile || typeof parsed.profile !== 'object') {
    return { ok: false, reason: 'Unrecognized backup format.' };
  }
  const mergedProfile = { ...getDefaultProfile(), ...parsed.profile };
  saveProfile(mergedProfile);
  if (Array.isArray(parsed.slots)) {
    const cleanSlots = [null, null, null];
    for (let i = 0; i < MAX_SAVE_SLOTS; i++) {
      const entry = parsed.slots[i];
      if (entry && (isValidRunState(entry.state) || (entry.profile && typeof entry.profile === 'object'))) {
        cleanSlots[i] = entry;
      }
    }
    safeWriteJson(STORAGE_KEYS.SLOTS, cleanSlots);
  }
  return { ok: true, profile: loadProfile() };
}

// Compact profile-only payload for clipboard transfer (omits duplicated Save Slots & long journal prose)
function buildCompactProfilePayload() {
  const full = loadProfile();
  const compactProfile = { ...full };
  delete compactProfile.pinnedJournals;
  // Strip defaults to keep code extra short
  const defaults = getDefaultProfile();
  for (const key of Object.keys(compactProfile)) {
    if (
      key !== 'playerName' &&
      JSON.stringify(compactProfile[key]) === JSON.stringify(defaults[key])
    ) {
      delete compactProfile[key];
    }
  }
  return {
    app: 'scoundrel-knaves-descent',
    v: 2,
    exportedAt: Date.now(),
    profile: compactProfile,
  };
}

// Full offline backup JSON (includes all 3 Save Slots & Pinned Journals) for .json file export
export function exportBackupFileJson() {
  const payload = {
    app: 'scoundrel-knaves-descent',
    v: 1,
    exportedAt: Date.now(),
    profile: loadProfile(),
    slots: loadSaveSlots(),
  };
  return JSON.stringify(payload);
}

// Legacy sync export (compact profile-only so it never overflows clipboards)
export function exportBackupCode() {
  const json = JSON.stringify(buildCompactProfilePayload());
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return `SKD1:${btoa(bin)}`;
}

// Compressed SKD2 transfer code using native CompressionStream('deflate-raw') (~85-95% smaller!)
export async function exportCompactBackupCode() {
  const json = JSON.stringify(buildCompactProfilePayload());
  const bytes = new TextEncoder().encode(json);
  if (typeof CompressionStream === 'function') {
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      return `SKD2:${bytesToBase64Url(compressed)}`;
    } catch {
      // Fall through to uncompressed SKD1
    }
  }
  return exportBackupCode();
}

export function importBackupCode(rawCode) {
  const trimmed = String(rawCode || '').trim();
  if (!trimmed || trimmed.length > 262144) {
    return { ok: false, reason: 'Invalid or oversized backup code.' };
  }
  if (trimmed.startsWith('{')) {
    try {
      return applyParsedBackup(JSON.parse(trimmed));
    } catch {
      return { ok: false, reason: 'Backup file could not be parsed.' };
    }
  }
  const b64 = trimmed.startsWith('SKD1:') ? trimmed.slice(5) : trimmed;
  try {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    return applyParsedBackup(JSON.parse(json));
  } catch {
    return { ok: false, reason: 'Backup code could not be decoded. Check that you copied the full text.' };
  }
}

export async function importBackupCodeAsync(rawCode) {
  const trimmed = String(rawCode || '').trim();
  if (!trimmed || trimmed.length > 262144) {
    return { ok: false, reason: 'Invalid or oversized backup code.' };
  }
  if (trimmed.startsWith('SKD2:')) {
    if (typeof DecompressionStream !== 'function') {
      return { ok: false, reason: 'This browser cannot decode compressed SKD2 codes. Use a .json backup file instead.' };
    }
    try {
      const compressed = base64UrlToBytes(trimmed.slice(5));
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(compressed);
      writer.close();
      const rawBuf = await new Response(ds.readable).arrayBuffer();
      if (rawBuf.byteLength > 524288) {
        return { ok: false, reason: 'Backup payload exceeds safety size limit.' };
      }
      const json = new TextDecoder().decode(new Uint8Array(rawBuf));
      return applyParsedBackup(JSON.parse(json));
    } catch {
      return { ok: false, reason: 'Compressed backup code could not be decoded. Check that you copied the full text.' };
    }
  }
  return importBackupCode(trimmed);
}
