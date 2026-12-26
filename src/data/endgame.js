// Endgame Systems: Balanced Knave Archetypes, Universal Daily Deal, and 24 Mastery Contracts

// ==================== 1. BALANCED KNAVE ARCHETYPES ====================
export const ARCHETYPES = [
  {
    id: 'scoundrel',
    name: 'The Scoundrel',
    title: 'Classic Delver',
    icon: 'swords',
    upside: 'Pure, balanced Scoundrel rules with no penalties.',
    downside: 'No special class ability.',
    unlock: { type: 'starter' },
  },
  {
    id: 'alchemist',
    name: 'The Alchemist',
    title: 'Tonic Brewer',
    icon: 'heart',
    upside: 'May drink 2 Potions per encounter instead of 1.',
    downside: 'Every Potion heals -2 HP (min 1) and starts with -2 Max HP.',
    unlock: { type: 'dungeonsCleared', count: 1, label: 'Clear 1 Dungeon' },
  },
  {
    id: 'brawler',
    name: 'The Brawler',
    title: 'Iron Knuckles',
    icon: 'fist',
    upside: 'Barehanded combat blocks 3 damage from every monster.',
    downside: 'Starts Unarmed and weapon MAX degrades 2x faster (-2 per kill).',
    unlock: { type: 'dungeonsCleared', count: 3, label: 'Clear 3 Dungeons' },
  },
  {
    id: 'runesmith',
    name: 'The Runesmith',
    title: 'Anvil-Bound',
    icon: 'flame',
    upside: 'Once per run, Reforge your equipped weapon to reset MAX to ANY.',
    downside: 'Iron Oath: Cannot Flee encounters.',
    unlock: { type: 'anyBossCount', count: 1, label: 'Defeat any Dungeon Boss' },
  },
  {
    id: 'gambler',
    name: 'The Gambler',
    title: 'Fate Reader',
    icon: 'dice',
    upside: 'Deck Sight reveals the next 2 cards in the deck (+15% Score).',
    downside: 'Glass Cannon: Starts with -4 Max HP.',
    unlock: { type: 'dungeonsCleared', count: 5, label: 'Clear 5 Dungeons' },
  },
];

export function getArchetypeById(id) {
  return ARCHETYPES.find((a) => a.id === id) || ARCHETYPES[0];
}

export function isArchetypeUnlocked(arch, profile) {
  if (!arch || !arch.unlock || arch.unlock.type === 'starter') return true;
  if (arch.unlock.type === 'dungeonsCleared') {
    return (profile?.dungeonsCleared || 0) >= arch.unlock.count;
  }
  if (arch.unlock.type === 'anyBossCount') {
    return (profile?.bossesDefeated?.length || 0) >= arch.unlock.count;
  }
  return true;
}

// ==================== 2. UNIVERSAL DAILY DEAL (UTC DATE-SEEDED) ====================
export const DAILY_MODIFIERS = [
  {
    id: 'blood-tithe',
    name: 'Blood Tithe',
    summary: 'Potions heal +2 HP · Boss +2 Power',
    potionBonus: 2,
    bossPowerBonus: 2,
  },
  {
    id: 'iron-vow',
    name: 'Iron Vow',
    summary: 'Cannot Flee · +4 Max HP',
    noFlee: true,
    maxHpDelta: 4,
  },
  {
    id: 'glass-edge',
    name: 'Glass Edge',
    summary: 'Starter Blade ATK 5 · -4 Max HP',
    overrideStarterAtk: 5,
    maxHpDelta: -4,
  },
  {
    id: 'misers-vault',
    name: "Miser's Vault",
    summary: 'No Shrines · Potions heal +2 HP',
    overrideShrines: 0,
    potionBonus: 2,
  },
  {
    id: 'heavy-crown',
    name: 'Heavy Crown',
    summary: 'Boss +3 Power · +1 Extra Shrine',
    bossPowerBonus: 3,
    shrineBonus: 1,
  },
  {
    id: 'bountiful-brew',
    name: 'Bountiful Brew',
    summary: 'Potions heal +1 HP · Face Cards (J–A) +1 Power',
    potionBonus: 1,
    faceCardBonus: 1,
  },
  {
    id: 'sharp-steel',
    name: 'Sharpened Steel',
    summary: 'Barehanded takes +2 dmg · +25% Score',
    barehandedPenalty: 2,
    scoreBonusMult: 1.25,
  },
  {
    id: 'pure-trial',
    name: 'Pure Trial',
    summary: 'Classic 20 HP · Unarmed · No Shrines · Boss 15',
    overrideMaxHp: 20,
    overrideStarterAtk: 0,
    overrideShrines: 0,
    overrideBossPower: 15,
  },
];

const DAILY_DUNGEON_POOL = [
  'sunscorched-necropolis',
  'sunken-reliquary',
  'ashen-foundry',
  'verdant-ossuary',
  'astral-observatory',
  'obsidian-throne',
  'gate-of-oaths',
  'hollowed-causeway',
  'weeping-belfry',
  'forged-vault',
];

function hashDateKey(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getTodayUtcKey(now = new Date()) {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyDealConfig(dateKey = getTodayUtcKey()) {
  const h = hashDateKey(`scoundrel-daily:${dateKey}`);
  const dungeonId = DAILY_DUNGEON_POOL[h % DAILY_DUNGEON_POOL.length];
  const modifier = DAILY_MODIFIERS[(h >>> 8) % DAILY_MODIFIERS.length];
  const seed = `D${dateKey.replaceAll('-', '')}`;
  return {
    dateKey,
    seed,
    dungeonId,
    modifier,
  };
}

// ==================== 3. MASTERY CONTRACTS (24 CHALLENGES ACROSS ALL TIERS) ====================
export const MASTERY_CONTRACTS = [
  // Novice & Fundamentals (5)
  { id: 'c-first-blood', tier: 'novice', name: 'First Blood', desc: 'Conquer any dungeon.' },
  { id: 'c-clean-blade', tier: 'novice', name: 'Untouched Steel', desc: 'Slay 4 monsters in a row with weapons taking 0 damage.' },
  { id: 'c-no-waste', tier: 'novice', name: 'Alchemical Restraint', desc: 'Win a dungeon without ever wasting a second potion.' },
  { id: 'c-bare-debut', tier: 'novice', name: 'Bare-Knuckle Debut', desc: 'Slay 5 monsters barehanded in a single winning run.' },
  { id: 'c-crypt-healthy', tier: 'novice', name: 'Crypt Walker', desc: 'Clear Whispering Crypt with at least 18 HP remaining.' },

  // Adventurer (5)
  { id: 'c-sands-tides', tier: 'adventurer', name: 'Sands & Tides', desc: 'Reclaim both the Seal of the Sun and Seal of the Tide.' },
  { id: 'c-no-flee', tier: 'adventurer', name: 'Stand Your Ground', desc: 'Win any Adventurer (or higher) dungeon without fleeing once.' },
  { id: 'c-brink', tier: 'adventurer', name: 'On the Brink', desc: 'Win any dungeon with 3 HP or less remaining.' },
  { id: 'c-giant-slayer', tier: 'adventurer', name: 'Giant Slayer', desc: 'Slay a Boss using a weapon of ATK 6 or lower.' },
  { id: 'c-two-masks', tier: 'adventurer', name: 'Face of Two Masks', desc: 'Win dungeons using 2 different Knave Archetypes.' },

  // Veteran (5)
  { id: 'c-ash-briar', tier: 'veteran', name: 'Ash & Briar', desc: 'Reclaim both the Seal of the Forge and Seal of the Briar.' },
  { id: 'c-iron-hardcore', tier: 'veteran', name: 'Iron Discipline', desc: 'Win any Veteran (or higher) dungeon with 1-Step Undo disabled.' },
  { id: 'c-bare-boss', tier: 'veteran', name: 'Fist of the Knave', desc: 'Deliver the killing blow to any Dungeon Boss barehanded.' },
  { id: 'c-eclipse-vanguard', tier: 'veteran', name: 'Eclipse Vanguard', desc: 'Clear both Gate of Shattered Oaths and The Hollowed Causeway.' },
  { id: 'c-relic-hunter', tier: 'veteran', name: 'Relic Hunter', desc: 'Claim both Chapter 2 Optional Relics (Silent Bell & First Whetstone).' },

  // Master & Legend (5)
  { id: 'c-starlight', tier: 'master', name: 'Starlight Sovereign', desc: 'Conquer Astral Spire (Master).' },
  { id: 'c-regicide', tier: 'master', name: 'Regicide', desc: 'Defeat The Crimson Scoundrel atop Obsidian Throne (Legend).' },
  { id: 'c-fatebreaker', tier: 'master', name: 'Fatebreaker', desc: 'Defeat The Dealer of Fates atop Citadel of the First Deal.' },
  { id: 'c-purist-champ', tier: 'master', name: 'Purist Champion', desc: 'Win any Boss dungeon in Purist Mode.' },
  { id: 'c-all-masks', tier: 'master', name: 'Master of Masks', desc: 'Win dungeons with all 5 Knave Archetypes.' },

  // Rift & Daily (4)
  { id: 'c-rift-wave3', tier: 'rift', name: 'Rift Diver', desc: 'Reach Wave 3 in The Unbound Rift.' },
  { id: 'c-rift-mythics', tier: 'rift', name: 'Mythic Hunter', desc: 'Slay 2 Mythic monsters in a single Unbound Rift run.' },
  { id: 'c-rift-10k', tier: 'rift', name: 'Legend of the Rift', desc: 'Score 10,000+ in The Unbound Rift on Veteran or Legend.' },
  { id: 'c-daily-3', tier: 'rift', name: 'Daily Devotee', desc: 'Complete 3 Universal Daily Deals.' },
];

export function evaluateContracts(profile, runState, dungeon) {
  const already = new Set(profile.completedContracts || []);
  const newlyCompleted = [];
  const grant = (id) => {
    if (!already.has(id)) {
      already.add(id);
      newlyCompleted.push(id);
    }
  };

  const bosses = new Set(profile.bossesDefeated || []);
  const cleared = new Set(profile.clearedDungeonIds || []);
  const archWon = new Set(profile.archetypesWon || []);
  const dailies = (profile.dailyDealsCompleted || []).length;

  // Profile-level checks
  if ((profile.dungeonsCleared || 0) >= 1) grant('c-first-blood');
  if (bosses.has('pharaoh-khepri') && bosses.has('drowned-warden')) grant('c-sands-tides');
  if (bosses.has('ignis-ironclad') && bosses.has('briar-queen')) grant('c-ash-briar');
  if (cleared.has('gate-of-oaths') && cleared.has('hollowed-causeway')) grant('c-eclipse-vanguard');
  if (bosses.has('bell-toller-seraph') && bosses.has('vaelen-soulsmith')) grant('c-relic-hunter');
  if (cleared.has('astral-observatory')) grant('c-starlight');
  if (bosses.has('crimson-scoundrel')) grant('c-regicide');
  if (bosses.has('dealer-of-fates')) grant('c-fatebreaker');
  if (archWon.size >= 2) grant('c-two-masks');
  if (archWon.size >= 5) grant('c-all-masks');
  if (dailies >= 3) grant('c-daily-3');

  // Run-specific checks
  if (runState) {
    const diffNum = typeof dungeon?.difficulty === 'number' ? dungeon.difficulty : 0;
    if ((runState.maxCleanWeaponStreak || 0) >= 4) grant('c-clean-blade');

    if (runState.status === 'won' && !runState.isTutorial) {
      if ((runState.wastedPotions || 0) === 0) grant('c-no-waste');
      if ((runState.barehandedKills || 0) >= 5) grant('c-bare-debut');
      if (runState.dungeonId === 'whispering-crypt' && runState.hp >= 18) grant('c-crypt-healthy');
      if (diffNum >= 2 && (runState.fleeCount || 0) === 0) grant('c-no-flee');
      if (runState.hp <= 3) grant('c-brink');
      if (runState.bossKilledWithWeaponAtk && runState.bossKilledWithWeaponAtk <= 6) grant('c-giant-slayer');
      if (diffNum >= 3 && runState.hardcoreRun) grant('c-iron-hardcore');
      if (runState.bossKilledBarehanded) grant('c-bare-boss');
      if (runState.puristMode && runState.boss && runState.bossDefeated) grant('c-purist-champ');
    }

    if (runState.isEndless) {
      if ((runState.waveNumber || 1) >= 3) grant('c-rift-wave3');
      if ((runState.mythicsSlain || 0) >= 2) grant('c-rift-mythics');
      if (
        (runState.score || 0) >= 10000 &&
        (runState.endlessDifficulty === 'veteran' || runState.endlessDifficulty === 'legend')
      ) {
        grant('c-rift-10k');
      }
    }
  }

  profile.completedContracts = [...already];
  return newlyCompleted.map((id) => MASTERY_CONTRACTS.find((c) => c.id === id)).filter(Boolean);
}

// ==================== 4. GILDED BESTIARY MASTERY THRESHOLDS (x4) ====================
export function getMasteryTarget(rarity = 'common') {
  if (rarity === 'boss' || rarity === 'mythic') return 8;
  if (rarity === 'rare') return 12;
  return 20; // common
}
