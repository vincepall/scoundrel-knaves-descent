// Sovereign Seals I-X (Post-Chapter 3 Endgame Trial of Three) & Equipable Prestige Titles

export const WEAPON_MASTERY_TIERS = [20, 50, 100];

export const SOVEREIGN_SEALS = [
  {
    level: 1,
    roman: 'I',
    name: 'Seal of the Heavy Crown',
    rule: 'Face cards (J, Q, K) +1 Power · Bosses +2 Power · +20% XP & Gold',
    trialDungeons: ['sunscorched-necropolis', 'gate-of-oaths', 'gilded-opera'],
    mods: { faceCardBonus: 1, bossPowerBonus: 2, xpGoldBonusPct: 20 },
  },
  {
    level: 2,
    roman: 'II',
    name: 'Seal of the Bitter Toll',
    rule: 'Fleeing costs 2 HP (non-lethal) · Potions heal -1 HP · +30% XP & Gold',
    trialDungeons: ['sunken-reliquary', 'hollowed-causeway', 'ashen-mint'],
    mods: { faceCardBonus: 1, bossPowerBonus: 2, fleeHpCost: 2, potionHealPenalty: 1, xpGoldBonusPct: 30 },
  },
  {
    level: 3,
    roman: 'III',
    name: 'Seal of Dulled Steel',
    rule: 'Starter weapon -2 ATK (min 1) · Shrines heal -2 HP · +40% XP & Gold',
    trialDungeons: ['ashen-foundry', 'weeping-belfry', 'hall-of-mirrors'],
    mods: {
      faceCardBonus: 1,
      bossPowerBonus: 2,
      fleeHpCost: 2,
      potionHealPenalty: 1,
      starterWeaponPenalty: 2,
      shrineHealPenalty: 2,
      xpGoldBonusPct: 40,
    },
  },
  {
    level: 4,
    roman: 'IV',
    name: 'Seal of the Blood Tithe',
    rule: 'Max HP -2 across the descent · +50% XP & Gold',
    trialDungeons: ['verdant-ossuary', 'forged-vault', 'amber-menagerie'],
    mods: {
      faceCardBonus: 1,
      bossPowerBonus: 2,
      fleeHpCost: 2,
      potionHealPenalty: 1,
      starterWeaponPenalty: 2,
      shrineHealPenalty: 2,
      maxHpPenalty: 2,
      xpGoldBonusPct: 50,
    },
  },
  {
    level: 5,
    roman: 'V',
    name: 'Seal of the Iron Deck',
    rule: 'All monsters +1 Power · +65% XP & Gold',
    trialDungeons: ['astral-observatory', 'citadel-first-deal', 'sanguine-conservatory'],
    mods: {
      faceCardBonus: 1,
      bossPowerBonus: 2,
      fleeHpCost: 2,
      potionHealPenalty: 1,
      starterWeaponPenalty: 2,
      shrineHealPenalty: 2,
      maxHpPenalty: 2,
      allMonsterBonus: 1,
      xpGoldBonusPct: 65,
    },
  },
  {
    level: 6,
    roman: 'VI',
    name: 'Seal of the Scarce Altar',
    rule: '1 fewer Sanctuary Shrine · Bosses +3 total Power · +80% XP & Gold',
    trialDungeons: ['sunscorched-necropolis', 'weeping-belfry', 'cinder-cathedral'],
    mods: {
      faceCardBonus: 1,
      bossPowerBonus: 3,
      fleeHpCost: 2,
      potionHealPenalty: 1,
      starterWeaponPenalty: 2,
      shrineHealPenalty: 2,
      maxHpPenalty: 2,
      allMonsterBonus: 1,
      shrineCountPenalty: 1,
      xpGoldBonusPct: 80,
    },
  },
  {
    level: 7,
    roman: 'VII',
    name: 'Seal of Shattered Knuckles',
    rule: 'Barehanded takes +2 dmg · Fleeing costs 3 HP · +95% XP & Gold',
    trialDungeons: ['ashen-foundry', 'forged-vault', 'gilded-opera'],
    mods: {
      faceCardBonus: 1,
      bossPowerBonus: 3,
      fleeHpCost: 3,
      potionHealPenalty: 1,
      starterWeaponPenalty: 2,
      shrineHealPenalty: 2,
      maxHpPenalty: 2,
      allMonsterBonus: 1,
      shrineCountPenalty: 1,
      barehandedPenalty: 2,
      xpGoldBonusPct: 95,
    },
  },
  {
    level: 8,
    roman: 'VIII',
    name: 'Seal of Sour Vials',
    rule: 'Potions heal -2 HP total · +110% XP & Gold',
    trialDungeons: ['verdant-ossuary', 'hollowed-causeway', 'amber-menagerie'],
    mods: {
      faceCardBonus: 1,
      bossPowerBonus: 3,
      fleeHpCost: 2,
      potionHealPenalty: 2,
      starterWeaponPenalty: 2,
      shrineHealPenalty: 2,
      maxHpPenalty: 2,
      allMonsterBonus: 1,
      shrineCountPenalty: 1,
      barehandedPenalty: 2,
      xpGoldBonusPct: 110,
    },
  },
  {
    level: 9,
    roman: 'IX',
    name: 'Seal of the Open Wound',
    rule: 'Enter at -2 starting HP · Face cards +2 total Power · +125% XP & Gold',
    trialDungeons: ['astral-observatory', 'citadel-first-deal', 'cinder-cathedral'],
    mods: {
      faceCardBonus: 2,
      bossPowerBonus: 3,
      fleeHpCost: 2,
      potionHealPenalty: 2,
      starterWeaponPenalty: 2,
      shrineHealPenalty: 2,
      maxHpPenalty: 2,
      allMonsterBonus: 1,
      shrineCountPenalty: 1,
      barehandedPenalty: 2,
      startHpPenalty: 2,
      xpGoldBonusPct: 125,
    },
  },
  {
    level: 10,
    roman: 'X',
    name: 'The Sovereign’s Trial',
    rule: 'All Seals active · Bosses +3 Power · Max HP -3 · +150% XP & Gold',
    trialDungeons: ['obsidian-throne', 'citadel-first-deal', 'croupier-table'],
    mods: {
      faceCardBonus: 2,
      bossPowerBonus: 3,
      fleeHpCost: 2,
      potionHealPenalty: 2,
      starterWeaponPenalty: 2,
      shrineHealPenalty: 2,
      maxHpPenalty: 3,
      allMonsterBonus: 1,
      shrineCountPenalty: 1,
      barehandedPenalty: 2,
      startHpPenalty: 2,
      xpGoldBonusPct: 150,
    },
  },
];

export const KNAVE_TITLES = [
  { id: 'none', name: 'No Title', contractId: null },
  // 1-Handed Melee (20 / 50 / 100)
  { id: 'title-1h-1', name: 'Iron Duelist', contractId: 'c-style-1h-1', styleId: '1h-melee', tier: 1, target: 20 },
  { id: 'title-1h-2', name: 'Steel Sworn', contractId: 'c-style-1h-2', styleId: '1h-melee', tier: 2, target: 50 },
  { id: 'title-1h-3', name: 'Blade Virtuoso', contractId: 'c-style-1h-3', styleId: '1h-melee', tier: 3, target: 100 },
  // 2-Handed Melee (20 / 50 / 100)
  { id: 'title-2h-1', name: 'Heavy Hand', contractId: 'c-style-2h-1', styleId: '2h-melee', tier: 1, target: 20 },
  { id: 'title-2h-2', name: 'Skullbreaker', contractId: 'c-style-2h-2', styleId: '2h-melee', tier: 2, target: 50 },
  { id: 'title-2h-3', name: 'Titan Cleaver', contractId: 'c-style-2h-3', styleId: '2h-melee', tier: 3, target: 100 },
  // Daggers (20 / 50 / 100)
  { id: 'title-daggers-1', name: 'Cutthroat', contractId: 'c-style-daggers-1', styleId: 'daggers', tier: 1, target: 20 },
  { id: 'title-daggers-2', name: 'Night Fang', contractId: 'c-style-daggers-2', styleId: 'daggers', tier: 2, target: 50 },
  { id: 'title-daggers-3', name: 'Shadowblade', contractId: 'c-style-daggers-3', styleId: 'daggers', tier: 3, target: 100 },
  // Bows (20 / 50 / 100)
  { id: 'title-bows-1', name: 'Fletched Hand', contractId: 'c-style-bows-1', styleId: 'bows', tier: 1, target: 20 },
  { id: 'title-bows-2', name: 'Deadeye Hunter', contractId: 'c-style-bows-2', styleId: 'bows', tier: 2, target: 50 },
  { id: 'title-bows-3', name: 'Master Archer', contractId: 'c-style-bows-3', styleId: 'bows', tier: 3, target: 100 },
  // Crossbows (20 / 50 / 100)
  { id: 'title-crossbows-1', name: 'Bolt Flinger', contractId: 'c-style-crossbows-1', styleId: 'crossbows', tier: 1, target: 20 },
  { id: 'title-crossbows-2', name: 'Quarrel Warden', contractId: 'c-style-crossbows-2', styleId: 'crossbows', tier: 2, target: 50 },
  { id: 'title-crossbows-3', name: 'Dread Arbalest', contractId: 'c-style-crossbows-3', styleId: 'crossbows', tier: 3, target: 100 },
  // Magic (20 / 50 / 100)
  { id: 'title-magic-1', name: 'Spark Seeker', contractId: 'c-style-magic-1', styleId: 'magic', tier: 1, target: 20 },
  { id: 'title-magic-2', name: 'Runecaster', contractId: 'c-style-magic-2', styleId: 'magic', tier: 2, target: 50 },
  { id: 'title-magic-3', name: 'Arcane Sovereign', contractId: 'c-style-magic-3', styleId: 'magic', tier: 3, target: 100 },
  // Artificer (20 / 50 / 100)
  { id: 'title-artificer-1', name: 'Tinkerer', contractId: 'c-style-artificer-1', styleId: 'artificer', tier: 1, target: 20 },
  { id: 'title-artificer-2', name: 'Powderwright', contractId: 'c-style-artificer-2', styleId: 'artificer', tier: 2, target: 50 },
  { id: 'title-artificer-3', name: 'Grand Artificer', contractId: 'c-style-artificer-3', styleId: 'artificer', tier: 3, target: 100 },
  // Sovereign Seal, Patron & Purist Prestige Titles
  { id: 'title-seal-1', name: 'Sealbreaker', contractId: 'c-seal-1' },
  { id: 'title-seal-5', name: 'Sovereign Warden', contractId: 'c-seal-5' },
  { id: 'title-seal-10', name: 'Sovereign Ascendant', contractId: 'c-seal-10' },
  { id: 'title-patron-3', name: 'Gilded Patron', contractId: null, minPatronRank: 3 },
  { id: 'title-patron-5', name: 'Vault Benefactor', contractId: null, minPatronRank: 5 },
  { id: 'title-patron-10', name: 'Sovereign Benefactor', contractId: null, minPatronRank: 10 },
  { id: 'title-purist-ch3', name: 'Pure Sovereign', contractId: null, requiresPuristCh3: true },
];

export function getWeaponStyleTierInfo(styleId, killsRaw) {
  const kills = Math.max(0, Math.floor(Number(killsRaw) || 0));
  const styleTitles = KNAVE_TITLES.filter((t) => t.styleId === styleId).sort((a, b) => (a.tier || 0) - (b.tier || 0));
  let currentTier = 0;
  let unlockedTitle = null;
  let nextTarget = WEAPON_MASTERY_TIERS[0];
  for (let i = 0; i < WEAPON_MASTERY_TIERS.length; i++) {
    if (kills >= WEAPON_MASTERY_TIERS[i]) {
      currentTier = i + 1;
      unlockedTitle = styleTitles[i] || null;
      nextTarget = WEAPON_MASTERY_TIERS[i + 1] || null;
    }
  }
  const prevTarget = currentTier > 0 ? WEAPON_MASTERY_TIERS[currentTier - 1] : 0;
  const masteredAll = nextTarget === null;
  const pct = masteredAll
    ? 100
    : Math.max(0, Math.min(100, Math.round(((kills - prevTarget) / (nextTarget - prevTarget)) * 100)));
  return { kills, currentTier, unlockedTitle, nextTarget, masteredAll, pct };
}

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
  const tithes = Number(profile?.patronTithes) || 0;
  return KNAVE_TITLES.filter((t) => {
    if (t.requiresPuristCh3) return Boolean(profile?.puristCh3Cleared);
    if (t.minPatronRank) return tithes >= t.minPatronRank;
    return !t.contractId || done.has(t.contractId);
  });
}

export function getEquippedTitle(profile) {
  const id = profile?.selectedTitle || 'none';
  if (id === 'none') return null;
  const unlocked = getUnlockedTitles(profile);
  const found = unlocked.find((t) => t.id === id);
  return found && found.id !== 'none' ? found : null;
}
