// Sovereign Seals I-X (Post-Chapter 3 Endgame Trial of Three) & Equipable Prestige Titles

export const SOVEREIGN_SEALS = [
  {
    level: 1,
    roman: 'I',
    name: 'Seal of the Heavy Crown',
    rule: 'Bosses gain +1 Power · +15% XP & Gold',
    trialDungeons: ['sunscorched-necropolis', 'gate-of-oaths', 'gilded-opera'],
    mods: { bossPowerBonus: 1, xpGoldBonusPct: 15 },
  },
  {
    level: 2,
    roman: 'II',
    name: 'Seal of the Toll',
    rule: 'Fleeing costs 1 HP (cannot kill) · +20% XP & Gold',
    trialDungeons: ['sunken-reliquary', 'hollowed-causeway', 'ashen-mint'],
    mods: { bossPowerBonus: 1, fleeHpCost: 1, xpGoldBonusPct: 20 },
  },
  {
    level: 3,
    roman: 'III',
    name: 'Seal of Thin Balm',
    rule: 'Sanctuary Shrines heal 1 less HP · +25% XP & Gold',
    trialDungeons: ['ashen-foundry', 'weeping-belfry', 'hall-of-mirrors'],
    mods: { bossPowerBonus: 1, fleeHpCost: 1, shrineHealPenalty: 1, xpGoldBonusPct: 25 },
  },
  {
    level: 4,
    roman: 'IV',
    name: 'Seal of the Court',
    rule: 'Face cards (J, Q, K) gain +1 Power · +35% XP & Gold',
    trialDungeons: ['verdant-ossuary', 'forged-vault', 'amber-menagerie'],
    mods: { bossPowerBonus: 1, fleeHpCost: 1, shrineHealPenalty: 1, faceCardBonus: 1, xpGoldBonusPct: 35 },
  },
  {
    level: 5,
    roman: 'V',
    name: 'Seal of the Tithe',
    rule: 'Max HP -1 across the descent · +45% XP & Gold',
    trialDungeons: ['astral-observatory', 'citadel-first-deal', 'sanguine-conservatory'],
    mods: { bossPowerBonus: 1, fleeHpCost: 1, shrineHealPenalty: 1, faceCardBonus: 1, maxHpPenalty: 1, xpGoldBonusPct: 45 },
  },
  {
    level: 6,
    roman: 'VI',
    name: 'Seal of Iron Will',
    rule: 'Bosses gain +2 total Power · +55% XP & Gold',
    trialDungeons: ['sunscorched-necropolis', 'weeping-belfry', 'cinder-cathedral'],
    mods: { bossPowerBonus: 2, fleeHpCost: 1, shrineHealPenalty: 1, faceCardBonus: 1, maxHpPenalty: 1, xpGoldBonusPct: 55 },
  },
  {
    level: 7,
    roman: 'VII',
    name: 'Seal of the Scarce Altar',
    rule: '1 fewer Sanctuary Shrine per vault · +65% XP & Gold',
    trialDungeons: ['ashen-foundry', 'forged-vault', 'gilded-opera'],
    mods: { bossPowerBonus: 2, fleeHpCost: 1, shrineHealPenalty: 1, faceCardBonus: 1, maxHpPenalty: 1, shrineCountPenalty: 1, xpGoldBonusPct: 65 },
  },
  {
    level: 8,
    roman: 'VIII',
    name: 'Seal of Bruised Knuckles',
    rule: 'Barehanded strikes take +1 extra damage · +75% XP & Gold',
    trialDungeons: ['verdant-ossuary', 'hollowed-causeway', 'amber-menagerie'],
    mods: { bossPowerBonus: 2, fleeHpCost: 1, shrineHealPenalty: 1, faceCardBonus: 1, maxHpPenalty: 1, shrineCountPenalty: 1, barehandedPenalty: 1, xpGoldBonusPct: 75 },
  },
  {
    level: 9,
    roman: 'IX',
    name: 'Seal of the Wounded Start',
    rule: 'Enter each vault at -2 starting HP · +85% XP & Gold',
    trialDungeons: ['astral-observatory', 'citadel-first-deal', 'cinder-cathedral'],
    mods: { bossPowerBonus: 2, fleeHpCost: 1, shrineHealPenalty: 1, faceCardBonus: 1, maxHpPenalty: 1, shrineCountPenalty: 1, barehandedPenalty: 1, startHpPenalty: 2, xpGoldBonusPct: 85 },
  },
  {
    level: 10,
    roman: 'X',
    name: 'The Sovereign’s Trial',
    rule: 'All Seals active · Bosses +3 Power · +100% XP & Gold',
    trialDungeons: ['obsidian-throne', 'citadel-first-deal', 'croupier-table'],
    mods: { bossPowerBonus: 3, fleeHpCost: 1, shrineHealPenalty: 1, faceCardBonus: 1, maxHpPenalty: 1, shrineCountPenalty: 1, barehandedPenalty: 1, startHpPenalty: 2, xpGoldBonusPct: 100 },
  },
];

export const KNAVE_TITLES = [
  { id: 'none', name: 'No Title', contractId: null },
  { id: 'title-1h', name: 'Blade Virtuoso', contractId: 'c-style-1h', styleId: '1h-melee' },
  { id: 'title-2h', name: 'Titan Cleaver', contractId: 'c-style-2h', styleId: '2h-melee' },
  { id: 'title-daggers', name: 'Shadowblade', contractId: 'c-style-daggers', styleId: 'daggers' },
  { id: 'title-bows', name: 'Master Archer', contractId: 'c-style-bows', styleId: 'bows' },
  { id: 'title-crossbows', name: 'Boltbreaker', contractId: 'c-style-crossbows', styleId: 'crossbows' },
  { id: 'title-magic', name: 'Arcane Sovereign', contractId: 'c-style-magic', styleId: 'magic' },
  { id: 'title-artificer', name: 'Grand Artificer', contractId: 'c-style-artificer', styleId: 'artificer' },
  { id: 'title-seal-1', name: 'Sealbreaker', contractId: 'c-seal-1' },
  { id: 'title-seal-5', name: 'Sovereign Warden', contractId: 'c-seal-5' },
  { id: 'title-seal-10', name: 'Sovereign Ascendant', contractId: 'c-seal-10' },
];

export function getSovereignSealByLevel(level) {
  const lv = Math.max(0, Math.min(10, Math.floor(Number(level) || 0)));
  if (lv <= 0) return null;
  return SOVEREIGN_SEALS.find((s) => s.level === lv) || null;
}

export function isSovereignSealsUnlocked(profile) {
  return Array.isArray(profile?.bossesDefeated) && profile.bossesDefeated.includes('grand-croupier');
}

export function getHighestClearedSeal(profile) {
  return Math.max(0, Math.min(10, Math.floor(Number(profile?.highestSovereignSealCleared) || 0)));
}

export function getMaxPlayableSeal(profile) {
  if (!isSovereignSealsUnlocked(profile)) return 0;
  return Math.min(10, getHighestClearedSeal(profile) + 1);
}

export function getActiveTrialSeal(profile) {
  if (!isSovereignSealsUnlocked(profile)) return null;
  const targetLv = Math.min(10, getHighestClearedSeal(profile) + 1);
  return getSovereignSealByLevel(targetLv);
}

export function getSealTrialClearedIds(profile, sealLevel) {
  const map = profile?.sovereignSealClears && typeof profile.sovereignSealClears === 'object'
    ? profile.sovereignSealClears
    : {};
  const arr = map[String(sealLevel)];
  return Array.isArray(arr) ? arr : [];
}

export function recordSealDungeonClear(profile, dungeonId, sealLevel) {
  if (!profile || !dungeonId || !sealLevel || sealLevel < 1 || sealLevel > 10) {
    return { advancedToSeal: 0, trialUpdated: false };
  }
  const seal = getSovereignSealByLevel(sealLevel);
  if (!seal || !seal.trialDungeons.includes(dungeonId)) {
    return { advancedToSeal: 0, trialUpdated: false };
  }
  if (!profile.sovereignSealClears || typeof profile.sovereignSealClears !== 'object') {
    profile.sovereignSealClears = {};
  }
  const key = String(sealLevel);
  const list = Array.isArray(profile.sovereignSealClears[key]) ? [...profile.sovereignSealClears[key]] : [];
  let trialUpdated = false;
  if (!list.includes(dungeonId)) {
    list.push(dungeonId);
    profile.sovereignSealClears[key] = list;
    trialUpdated = true;
  }
  const allThreeDone = seal.trialDungeons.every((id) => list.includes(id));
  let advancedToSeal = 0;
  if (allThreeDone && getHighestClearedSeal(profile) < sealLevel) {
    profile.highestSovereignSealCleared = sealLevel;
    advancedToSeal = sealLevel;
  }
  return { advancedToSeal, trialUpdated };
}

export function getUnlockedTitles(profile) {
  const done = new Set(Array.isArray(profile?.completedContracts) ? profile.completedContracts : []);
  return KNAVE_TITLES.filter((t) => !t.contractId || done.has(t.contractId));
}

export function getEquippedTitle(profile) {
  const id = profile?.selectedTitle || 'none';
  if (id === 'none') return null;
  const unlocked = getUnlockedTitles(profile);
  const found = unlocked.find((t) => t.id === id);
  return found && found.id !== 'none' ? found : null;
}
