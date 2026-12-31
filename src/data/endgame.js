// Endgame Systems: Balanced Knave Archetypes, Universal Daily Deal, and 60 Mastery Contracts
import { CODEX_ENTRIES, getCodexRarity } from './codexLore.js';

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
  {
    id: 'gilded-vanguard',
    name: 'Gilded Vanguard',
    summary: 'Starter Blade ATK 6 · Boss +3 Power',
    overrideStarterAtk: 6,
    bossPowerBonus: 3,
  },
  {
    id: 'barren-cup',
    name: 'Barren Cup',
    summary: 'Potions heal -1 HP · +3 Max HP · +20% Score',
    potionBonus: -1,
    maxHpDelta: 3,
    scoreBonusMult: 1.2,
  },
  {
    id: 'sacred-pilgrimage',
    name: 'Sacred Pilgrimage',
    summary: '+2 Extra Shrines · Face Cards (J–A) +2 Power',
    shrineBonus: 2,
    faceCardBonus: 2,
  },
  {
    id: 'bare-knuckle-pact',
    name: 'Bare-Knuckle Pact',
    summary: 'Unarmed Start · Barehanded takes -2 dmg',
    overrideStarterAtk: 0,
    barehandedPenalty: -2,
  },
  {
    id: 'titan-vitality',
    name: 'Titan Vitality',
    summary: '+6 Max HP · No Shrines · Boss +2 Power',
    maxHpDelta: 6,
    overrideShrines: 0,
    bossPowerBonus: 2,
  },
  {
    id: 'royal-court',
    name: 'Royal Court',
    summary: 'Face Cards (J–A) +2 Power · Starter Blade ATK 5 · +15% Score',
    faceCardBonus: 2,
    overrideStarterAtk: 5,
    scoreBonusMult: 1.15,
  },
  {
    id: 'cautious-delve',
    name: 'Cautious Delve',
    summary: '+1 Extra Shrine · +2 Max HP · Barehanded takes +2 dmg',
    shrineBonus: 1,
    maxHpDelta: 2,
    barehandedPenalty: 2,
  },
  {
    id: 'scarlet-gauntlet',
    name: 'Scarlet Gauntlet',
    summary: 'Cannot Flee · Potions heal +2 HP · +20% Score',
    noFlee: true,
    potionBonus: 2,
    scoreBonusMult: 1.2,
  },
  {
    id: 'knaves-wager',
    name: "Knave's Wager",
    summary: '-3 Max HP · +1 Extra Shrine · +30% Score',
    maxHpDelta: -3,
    shrineBonus: 1,
    scoreBonusMult: 1.3,
  },
  {
    id: 'rust-and-ruin',
    name: 'Rust & Ruin',
    summary: 'Unarmed Start · Potions heal +3 HP · Boss +1 Power',
    overrideStarterAtk: 0,
    potionBonus: 3,
    bossPowerBonus: 1,
  },
];

const SUNDAY_SHOWCASE_SKILLS = ['double-draught', 'iron-knuckles', 'runesmith-reforge', 'loaded-dice'];
const SKILL_BRANCH_MAP = {
  'heavy-hand': 'iron',
  'iron-knuckles': 'iron',
  'runesmith-reforge': 'iron',
  'bloodforged-edge': 'iron',
  'double-draught': 'vials',
  'bitter-tonic': 'vials',
  'overflow-elixir': 'vials',
  'crimson-alchemist': 'vials',
  cutpurse: 'guile',
  'sleight-of-hand': 'guile',
  'loaded-dice': 'guile',
  'high-roller': 'guile',
};

function runHasBranch(runState, branchId) {
  const skills = Array.isArray(runState?.activeSkills) ? runState.activeSkills : [];
  return skills.some((id) => SKILL_BRANCH_MAP[id] === branchId);
}

function runBranchCount(runState) {
  const skills = Array.isArray(runState?.activeSkills) ? runState.activeSkills : [];
  return new Set(skills.map((id) => SKILL_BRANCH_MAP[id]).filter(Boolean)).size;
}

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
  const parsed = new Date(`${dateKey}T00:00:00Z`);
  const isSundayShowcase = !Number.isNaN(parsed.getTime()) && parsed.getUTCDay() === 0;
  const weekNum = Math.floor(parsed.getTime() / (7 * 86400000));
  const featuredSkillId = isSundayShowcase
    ? SUNDAY_SHOWCASE_SKILLS[((weekNum % SUNDAY_SHOWCASE_SKILLS.length) + SUNDAY_SHOWCASE_SKILLS.length) % SUNDAY_SHOWCASE_SKILLS.length]
    : null;
  const archetypeId = 'scoundrel';

  // Filter out redundant Pacts on Sunday Class Showcases (e.g. noFlee with Runesmith, starter blade with Brawler)
  const eligibleMods = isSundayShowcase
    ? DAILY_MODIFIERS.filter((m) => {
        if (archetypeId === 'runesmith' && m.noFlee) return false;
        if (archetypeId === 'brawler' && (m.overrideStarterAtk > 0 || m.barehandedPenalty < 0)) return false;
        return true;
      })
    : DAILY_MODIFIERS;
  const modifier = eligibleMods[(h >>> 8) % eligibleMods.length];
  const seed = `D${dateKey.replaceAll('-', '')}`;
  return {
    dateKey,
    seed,
    dungeonId,
    modifier,
    isSundayShowcase,
    featuredSkillId,
    archetypeId,
    archetype: getArchetypeById(archetypeId),
  };
}

// ==================== 3. MASTERY CONTRACTS (60 CHALLENGES ACROSS ALL TIERS) ====================
export const MASTERY_CONTRACTS = [
  // Novice & Fundamentals (13)
  { id: 'c-tutorial', tier: 'novice', name: 'First Step', desc: 'Complete the Proving Grounds interactive tutorial.' },
  { id: 'c-first-blood', tier: 'novice', name: 'First Blood', desc: 'Conquer any dungeon.' },
  { id: 'c-shrine-use', tier: 'novice', name: 'Shrine Supplicant', desc: 'Use a Sanctuary Shrine to heal or reforge during a run.' },
  { id: 'c-first-flee', tier: 'novice', name: 'Tactical Retreat', desc: 'Use Flee at least once and go on to win the dungeon.' },
  { id: 'c-well-armed', tier: 'novice', name: 'Well-Armed', desc: 'Equip a weapon of DEF/ATK 9 or higher during a run.' },
  { id: 'c-slay-15', tier: 'novice', name: 'Monster Hunter', desc: 'Slay at least 15 monsters in a single run.' },
  { id: 'c-clean-blade', tier: 'novice', name: 'Untouched Steel', desc: 'Slay 4 monsters in a row with weapons taking 0 damage.', reward: 'Druid Wilds Deck' },
  { id: 'c-no-waste', tier: 'novice', name: 'Alchemical Restraint', desc: 'Win a dungeon without ever wasting a second potion.' },
  { id: 'c-bare-debut', tier: 'novice', name: 'Bare-Knuckle Debut', desc: 'Slay 5 monsters barehanded in a single winning run.', reward: 'Druid Wilds HUD' },
  { id: 'c-crypt-healthy', tier: 'novice', name: 'Crypt Walker', desc: 'Clear Whispering Crypt with at least 18 HP remaining.', reward: 'Moonlit Courtyard Table' },
  { id: 'c-armory-15', tier: 'novice', name: 'Armory Collector', desc: 'Discover 15 different Weapons in the Bestiary & Armory.' },
  { id: 'c-codex-25', tier: 'novice', name: 'Sharp Eye', desc: 'Discover 25 entries in the Bestiary & Armory.' },
  { id: 'c-first-mastery', tier: 'novice', name: 'Gilded Initiate', desc: 'Earn a Gilded Mastery border on any monster in the Bestiary.' },

  // Adventurer (12)
  { id: 'c-sands-tides', tier: 'adventurer', name: 'Sands & Tides', desc: 'Reclaim both the Seal of the Sun and Seal of the Tide.', reward: 'Sunken Coral Deck' },
  { id: 'c-no-flee', tier: 'adventurer', name: 'Stand Your Ground', desc: 'Win any Adventurer (or higher) dungeon without fleeing once.', reward: 'Frostbound Rune Deck' },
  { id: 'c-brink', tier: 'adventurer', name: 'On the Brink', desc: 'Win any dungeon with 3 HP or less remaining.', reward: 'Infernal Abyss HUD' },
  { id: 'c-giant-slayer', tier: 'adventurer', name: 'Giant Slayer', desc: 'Slay a Boss using a weapon of ATK 6 or lower.', reward: 'Sunscorched Relic Deck' },
  { id: 'c-swift-delver', tier: 'adventurer', name: 'Swift Delver', desc: 'Win any Campaign dungeon in 16 encounters or fewer.' },
  { id: 'c-steel-reserve', tier: 'adventurer', name: 'Steel Reserve', desc: 'Win a dungeon while holding a fresh weapon (MAX: ANY).' },
  { id: 'c-win-alchemist', tier: 'adventurer', name: "Healer's Apprentice", desc: 'Win any dungeon with a Healer skill equipped.' },
  { id: 'c-win-brawler', tier: 'adventurer', name: "Fighter's Debut", desc: 'Win any dungeon with a Fighter skill equipped.' },
  { id: 'c-two-masks', tier: 'adventurer', name: 'Multiclass Knave', desc: 'Win a dungeon with skills from 2 different branches equipped.', reward: 'Sunscorched Sandstone Table' },
  { id: 'c-potion-hoarder', tier: 'adventurer', name: 'Potion Hoarder', desc: 'Win an Adventurer (or higher) dungeon healing 15 HP or less from Potions.' },
  { id: 'c-high-roller', tier: 'adventurer', name: 'High Roller', desc: 'Score 2,500+ points in any Campaign dungeon.' },
  { id: 'c-codex-75', tier: 'adventurer', name: 'Bestiary Scholar', desc: 'Discover 75 entries in the Bestiary & Armory.' },

  // Veteran (13)
  { id: 'c-boss-trio', tier: 'veteran', name: 'Boss Slayer', desc: 'Defeat 3 different Dungeon Bosses.' },
  { id: 'c-ash-briar', tier: 'veteran', name: 'Ash & Briar', desc: 'Reclaim both the Seal of the Forge and Seal of the Briar.', reward: 'Emerald Deco Deck' },
  { id: 'c-iron-hardcore', tier: 'veteran', name: 'Iron Discipline', desc: 'Win any Veteran (or higher) dungeon with 1-Step Undo disabled.', reward: 'Ivory Tarot Deck' },
  { id: 'c-bare-boss', tier: 'veteran', name: 'Fist of the Knave', desc: 'Deliver the killing blow to any Dungeon Boss barehanded.', reward: 'Ivory Tarot Slim HUD' },
  { id: 'c-no-shrines', tier: 'veteran', name: 'Self-Reliant', desc: 'Win a Veteran (or higher) dungeon without using any Sanctuary Shrine.' },
  { id: 'c-eclipse-vanguard', tier: 'veteran', name: 'Eclipse Vanguard', desc: 'Clear both Gate of Shattered Oaths and The Hollowed Causeway.', reward: 'Frostbound Silver Slim HUD' },
  { id: 'c-relic-hunter', tier: 'veteran', name: 'Relic Hunter', desc: 'Claim both Chapter 2 Optional Relics (Silent Bell & First Whetstone).', reward: 'Emerald Deco Slim HUD' },
  { id: 'c-runesmith-reforge', tier: 'veteran', name: "Runesmith's Spark", desc: "Win a dungeon after using Runesmith's Reforge." },
  { id: 'c-win-gambler', tier: 'veteran', name: "Rogue's Eye", desc: 'Win any dungeon with a Rogue skill equipped.' },
  { id: 'c-vet-alchemist', tier: 'veteran', name: "Healer's Triumph", desc: 'Win any Veteran (or higher) dungeon with a Healer skill equipped.' },
  { id: 'c-vet-brawler', tier: 'veteran', name: 'Iron Knuckles', desc: 'Win any Veteran (or higher) dungeon with Iron Knuckles equipped.' },
  { id: 'c-vet-runesmith', tier: 'veteran', name: "Anvil's Oath", desc: "Win any Veteran (or higher) dungeon with Runesmith's Reforge equipped." },
  { id: 'c-mastery-5', tier: 'veteran', name: 'Gilded Hunter', desc: 'Earn Gilded Mastery on 5 different monsters in the Bestiary.' },

  // Master & Legend (11)
  { id: 'c-five-seals', tier: 'master', name: 'Full House of Seals', desc: 'Reclaim all Five Seals of the Sovereign Deck.' },
  { id: 'c-starlight', tier: 'master', name: 'Starlight Sovereign', desc: 'Conquer Astral Spire (Master).' },
  { id: 'c-regicide', tier: 'master', name: 'Regicide', desc: 'Defeat The Crimson Scoundrel atop Obsidian Throne (Legend).', reward: 'Bloodmoon Cathedral Table' },
  { id: 'c-fatebreaker', tier: 'master', name: 'Fatebreaker', desc: 'Defeat The Dealer of Fates atop Citadel of the First Deal.' },
  { id: 'c-purist-champ', tier: 'master', name: 'Purist Champion', desc: 'Win any Boss dungeon in Purist Difficulty.' },
  { id: 'c-untouchable', tier: 'master', name: 'Untouchable', desc: 'Win a Veteran, Master, or Legend dungeon at Full HP.' },
  { id: 'c-overkill', tier: 'master', name: 'Overkill', desc: 'Score 4,000+ points in a single Campaign dungeon.' },
  { id: 'c-all-masks', tier: 'master', name: 'Master of Paths', desc: 'Unlock at least 6 skills across the Fighter, Healer, and Rogue branches.' },
  { id: 'c-master-gambler', tier: 'master', name: 'High Stakes', desc: 'Win a Master or Legend dungeon with Loaded Dice or High Roller equipped.' },
  { id: 'c-flawless-finale', tier: 'master', name: 'Unbroken Sovereign', desc: 'Win any Master or Legend dungeon with 12+ HP remaining.' },
  { id: 'c-codex-125', tier: 'master', name: 'Curator of Legends', desc: 'Discover 125 entries in the Bestiary & Armory.' },

  // Rift & Daily (11)
  { id: 'c-daily-1', tier: 'rift', name: 'First Daily', desc: 'Complete your first Universal Daily Deal.' },
  { id: 'c-daily-3', tier: 'rift', name: 'Daily Devotee', desc: 'Complete 3 Universal Daily Deals.', reward: 'Emerald Overgrowth Table' },
  { id: 'c-daily-streak7', tier: 'rift', name: 'Seven Suns', desc: 'Reach a 7-day Universal Daily Deal streak.' },
  { id: 'c-rift-25', tier: 'rift', name: 'Rift Warmup', desc: 'Slay 25 monsters in a single Unbound Rift run.' },
  { id: 'c-rift-2boss', tier: 'rift', name: 'Rift Boss Slayer', desc: 'Slay 2 Wave Bosses in a single Unbound Rift run.' },
  { id: 'c-rift-wave3', tier: 'rift', name: 'Rift Diver', desc: 'Reach Wave 3 in The Unbound Rift.', reward: 'Frozen Glacier Cavern Table' },
  { id: 'c-rift-wave5', tier: 'rift', name: 'Wave Breaker', desc: 'Reach Wave 5 in The Unbound Rift.' },
  { id: 'c-rift-mythics', tier: 'rift', name: 'Mythic Hunter', desc: 'Slay 2 Mythic monsters in a single Unbound Rift run.' },
  { id: 'c-rift-100', tier: 'rift', name: 'Centurion of the Rift', desc: 'Slay 100 monsters in a single Unbound Rift run.' },
  { id: 'c-rift-purist-5k', tier: 'rift', name: 'Rift Purist', desc: 'Score 5,000+ in The Unbound Rift on Purist difficulty.' },
  { id: 'c-rift-10k', tier: 'rift', name: 'Legend of the Rift', desc: 'Score 10,000+ in The Unbound Rift on Veteran or Purist.' },
  // Weapon Style Mastery Contracts (3 Tiers per Style: 20 / 50 / 100 Banked Kills -> Prestige Titles!)
  { id: 'c-style-1h-1', tier: 'novice', name: 'Iron Duelist', desc: 'Bank 20 kills with 1-Handed Melee weapons (dungeon/wave clears).', reward: 'Title: Iron Duelist' },
  { id: 'c-style-1h-2', tier: 'veteran', name: 'Steel Sworn', desc: 'Bank 50 kills with 1-Handed Melee weapons (dungeon/wave clears).', reward: 'Title: Steel Sworn' },
  { id: 'c-style-1h-3', tier: 'master', name: 'Blade Virtuoso', desc: 'Bank 100 kills with 1-Handed Melee weapons (dungeon/wave clears).', reward: 'Title: Blade Virtuoso' },
  { id: 'c-style-2h-1', tier: 'novice', name: 'Heavy Hand', desc: 'Bank 20 kills with 2-Handed Melee weapons (dungeon/wave clears).', reward: 'Title: Heavy Hand' },
  { id: 'c-style-2h-2', tier: 'veteran', name: 'Skullbreaker', desc: 'Bank 50 kills with 2-Handed Melee weapons (dungeon/wave clears).', reward: 'Title: Skullbreaker' },
  { id: 'c-style-2h-3', tier: 'master', name: 'Titan Cleaver', desc: 'Bank 100 kills with 2-Handed Melee weapons (dungeon/wave clears).', reward: 'Title: Titan Cleaver' },
  { id: 'c-style-daggers-1', tier: 'novice', name: 'Cutthroat', desc: 'Bank 20 kills with Daggers (dungeon/wave clears).', reward: 'Title: Cutthroat' },
  { id: 'c-style-daggers-2', tier: 'veteran', name: 'Night Fang', desc: 'Bank 50 kills with Daggers (dungeon/wave clears).', reward: 'Title: Night Fang' },
  { id: 'c-style-daggers-3', tier: 'master', name: 'Shadowblade', desc: 'Bank 100 kills with Daggers (dungeon/wave clears).', reward: 'Title: Shadowblade' },
  { id: 'c-style-bows-1', tier: 'novice', name: 'Fletched Hand', desc: 'Bank 20 kills with Bows (dungeon/wave clears).', reward: 'Title: Fletched Hand' },
  { id: 'c-style-bows-2', tier: 'veteran', name: 'Deadeye Hunter', desc: 'Bank 50 kills with Bows (dungeon/wave clears).', reward: 'Title: Deadeye Hunter' },
  { id: 'c-style-bows-3', tier: 'master', name: 'Master Archer', desc: 'Bank 100 kills with Bows (dungeon/wave clears).', reward: 'Title: Master Archer' },
  { id: 'c-style-crossbows-1', tier: 'novice', name: 'Bolt Flinger', desc: 'Bank 20 kills with Crossbows (dungeon/wave clears).', reward: 'Title: Bolt Flinger' },
  { id: 'c-style-crossbows-2', tier: 'veteran', name: 'Quarrel Warden', desc: 'Bank 50 kills with Crossbows (dungeon/wave clears).', reward: 'Title: Quarrel Warden' },
  { id: 'c-style-crossbows-3', tier: 'master', name: 'Cocked & Loaded', desc: 'Bank 100 kills with Crossbows (dungeon/wave clears).', reward: 'Title: Cocked & Loaded' },
  { id: 'c-style-magic-1', tier: 'novice', name: 'Spark Seeker', desc: 'Bank 20 kills with Magic weapons (dungeon/wave clears).', reward: 'Title: Spark Seeker' },
  { id: 'c-style-magic-2', tier: 'veteran', name: 'Runecaster', desc: 'Bank 50 kills with Magic weapons (dungeon/wave clears).', reward: 'Title: Runecaster' },
  { id: 'c-style-magic-3', tier: 'master', name: 'Arcane Sovereign', desc: 'Bank 100 kills with Magic weapons (dungeon/wave clears).', reward: 'Title: Arcane Sovereign' },
  { id: 'c-style-artificer-1', tier: 'novice', name: 'Tinkerer', desc: 'Bank 20 kills with Artificer contraptions (dungeon/wave clears).', reward: 'Title: Tinkerer' },
  { id: 'c-style-artificer-2', tier: 'veteran', name: 'Powderwright', desc: 'Bank 50 kills with Artificer contraptions (dungeon/wave clears).', reward: 'Title: Powderwright' },
  { id: 'c-style-artificer-3', tier: 'master', name: 'Grand Artificer', desc: 'Bank 100 kills with Artificer contraptions (dungeon/wave clears).', reward: 'Title: Grand Artificer' },
  // Sovereign Seal Endgame Contracts (Post-Chapter 3)
  { id: 'c-seal-1', tier: 'master', name: 'Sealbreaker', desc: 'Complete Sovereign Seal I (Trial of Three).', reward: 'Title: Sealbreaker' },
  { id: 'c-seal-5', tier: 'master', name: 'Sovereign Warden', desc: 'Complete Sovereign Seal V (Trial of Three).', reward: 'Title: Sovereign Warden' },
  { id: 'c-seal-10', tier: 'master', name: 'Sovereign Ascendant', desc: 'Conquer Sovereign Seal X (The Sovereign’s Trial).', reward: 'Title: Sovereign Ascendant' },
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
  const discoveredSet = new Set(profile.discoveredArt || []);
  const discoveredEntries = CODEX_ENTRIES.filter(
    (e) => discoveredSet.has(e.id) || (e.bossId && bosses.has(e.bossId))
  );
  const discoveredCount = discoveredEntries.length;
  const weaponsDiscovered = discoveredEntries.filter((e) => e.category === 'weapons').length;
  const defeatedMap = profile.defeatedMonsters || {};
  const masteredCount = CODEX_ENTRIES.filter((e) => {
    if (e.category !== 'monsters') return false;
    const kills = Math.max(
      defeatedMap[e.id] || 0,
      e.bossId && bosses.has(e.bossId) ? 1 : 0
    );
    if (e.bossId) {
      const heard = Array.isArray(profile?.bossFinalWords?.[e.bossId]) ? profile.bossFinalWords[e.bossId].length : 0;
      return kills >= getMasteryTarget('boss') && heard >= 3;
    }
    return kills >= getMasteryTarget(getCodexRarity(e));
  }).length;

  // Profile-level checks
  if (profile.tutorialCompleted) grant('c-tutorial');
  if ((profile.dungeonsCleared || 0) >= 1) grant('c-first-blood');
  if (weaponsDiscovered >= 15) grant('c-armory-15');
  if (discoveredCount >= 25) grant('c-codex-25');
  if (discoveredCount >= 75) grant('c-codex-75');
  if (discoveredCount >= 125) grant('c-codex-125');
  if (masteredCount >= 1) grant('c-first-mastery');
  if (masteredCount >= 5) grant('c-mastery-5');
  if (bosses.size >= 3) grant('c-boss-trio');
  if (bosses.has('pharaoh-khepri') && bosses.has('drowned-warden')) grant('c-sands-tides');
  if (bosses.has('ignis-ironclad') && bosses.has('briar-queen')) grant('c-ash-briar');
  if (
    ['pharaoh-khepri', 'drowned-warden', 'ignis-ironclad', 'briar-queen', 'star-eater'].every((b) =>
      bosses.has(b)
    )
  ) {
    grant('c-five-seals');
  }
  if (cleared.has('gate-of-oaths') && cleared.has('hollowed-causeway')) grant('c-eclipse-vanguard');
  if (bosses.has('bell-toller-seraph') && bosses.has('vaelen-soulsmith')) grant('c-relic-hunter');
  if (cleared.has('astral-observatory')) grant('c-starlight');
  if (bosses.has('crimson-scoundrel')) grant('c-regicide');
  if (bosses.has('dealer-of-fates')) grant('c-fatebreaker');
  const unlockedSkills = Array.isArray(profile.unlockedSkills) ? profile.unlockedSkills : [];
  if (unlockedSkills.length >= 6) grant('c-all-masks');
  if (archWon.has('alchemist')) grant('c-win-alchemist');
  if (archWon.has('brawler')) grant('c-win-brawler');
  if (archWon.has('gambler')) grant('c-win-gambler');
  if (archWon.size >= 2) grant('c-two-masks');
  if (dailies >= 1) grant('c-daily-1');
  if (dailies >= 3) grant('c-daily-3');
  if ((profile.dailyStreak || 0) >= 7) grant('c-daily-streak7');

  // Weapon Style Mastery Contracts (3 Tiers per Style: 20 / 50 / 100 Banked Kills -> Prestige Titles)
  const wsk = profile.weaponStyleKills && typeof profile.weaponStyleKills === 'object' ? profile.weaponStyleKills : {};
  const stylePairs = [
    ['1h-melee', 'c-style-1h'],
    ['2h-melee', 'c-style-2h'],
    ['daggers', 'c-style-daggers'],
    ['bows', 'c-style-bows'],
    ['crossbows', 'c-style-crossbows'],
    ['magic', 'c-style-magic'],
    ['artificer', 'c-style-artificer'],
  ];
  for (const [styleId, prefix] of stylePairs) {
    const k = Number(wsk[styleId] || 0);
    if (k >= 20) grant(`${prefix}-1`);
    if (k >= 50) grant(`${prefix}-2`);
    if (k >= 100) grant(`${prefix}-3`);
  }

  // Sovereign Seal Contracts
  const highSeal = Number(profile.highestSovereignSealCleared || 0);
  if (highSeal >= 1) grant('c-seal-1');
  if (highSeal >= 5) grant('c-seal-5');
  if (highSeal >= 10) grant('c-seal-10');

  // Run-specific checks
  if (runState) {
    const diffNum = typeof dungeon?.difficulty === 'number' ? dungeon.difficulty : 0;
    if ((runState.shrinesUsed || 0) >= 1) grant('c-shrine-use');
    if ((runState.maxWeaponEquipped || 0) >= 9) grant('c-well-armed');
    if ((runState.monstersSlain || 0) >= 15) grant('c-slay-15');
    if ((runState.maxCleanWeaponStreak || 0) >= 4) grant('c-clean-blade');

    if (runState.status === 'won' && !runState.isTutorial) {
      if ((runState.fleeCount || 0) >= 1) grant('c-first-flee');
      if ((runState.wastedPotions || 0) === 0) grant('c-no-waste');
      if ((runState.barehandedKills || 0) >= 5) grant('c-bare-debut');
      if (runState.dungeonId === 'whispering-crypt' && runState.hp >= 18) grant('c-crypt-healthy');
      if (diffNum >= 2 && (runState.fleeCount || 0) === 0) grant('c-no-flee');
      if (runState.hp <= 3) grant('c-brink');
      if (runState.bossKilledWithWeaponAtk && runState.bossKilledWithWeaponAtk <= 6) grant('c-giant-slayer');
      if (!runState.isEndless && (runState.roomNumber || 99) <= 16) grant('c-swift-delver');
      if (runState.weapon && (!runState.weapon.slain || runState.weapon.slain.length === 0)) grant('c-steel-reserve');
      if (diffNum >= 2 && (runState.potionHpHealed || 0) <= 15) grant('c-potion-hoarder');
      if (!runState.isEndless && (runState.score || 0) >= 2500) grant('c-high-roller');
      if (!runState.isEndless && (runState.score || 0) >= 4000) grant('c-overkill');
      if (diffNum >= 3 && runState.hardcoreRun) grant('c-iron-hardcore');
      if (diffNum >= 3 && (runState.shrinesUsed || 0) === 0) grant('c-no-shrines');
      if (diffNum >= 3 && runState.hp >= runState.maxHp) grant('c-untouchable');
      if (runState.bossKilledBarehanded) grant('c-bare-boss');
      const runSkills = Array.isArray(runState.activeSkills) ? runState.activeSkills : [];
      if (runHasBranch(runState, 'vials')) grant('c-win-alchemist');
      if (runHasBranch(runState, 'iron')) grant('c-win-brawler');
      if (runHasBranch(runState, 'guile')) grant('c-win-gambler');
      if (runBranchCount(runState) >= 2) grant('c-two-masks');
      if (runState.reforgeUsed) grant('c-runesmith-reforge');
      if (diffNum >= 3 && (runHasBranch(runState, 'vials') || runState.archetypeId === 'alchemist')) grant('c-vet-alchemist');
      if (diffNum >= 3 && (runSkills.includes('iron-knuckles') || runState.archetypeId === 'brawler')) grant('c-vet-brawler');
      if (diffNum >= 3 && (runSkills.includes('runesmith-reforge') || runState.archetypeId === 'runesmith')) grant('c-vet-runesmith');
      if (
        diffNum >= 4 &&
        (runSkills.includes('loaded-dice') || runSkills.includes('high-roller') || runState.archetypeId === 'gambler')
      ) {
        grant('c-master-gambler');
      }
      if (diffNum >= 4 && runState.hp >= 12) grant('c-flawless-finale');
      if (runState.puristMode && runState.boss && runState.bossDefeated) grant('c-purist-champ');
    }

    if (runState.isEndless) {
      if ((runState.monstersSlain || 0) >= 25) grant('c-rift-25');
      if ((runState.monstersSlain || 0) >= 100) grant('c-rift-100');
      if ((runState.bossesSlainInRun || 0) >= 2) grant('c-rift-2boss');
      if ((runState.waveNumber || 1) >= 3) grant('c-rift-wave3');
      if ((runState.waveNumber || 1) >= 5) grant('c-rift-wave5');
      if ((runState.mythicsSlain || 0) >= 2) grant('c-rift-mythics');
      if (
        (runState.score || 0) >= 10000 &&
        (runState.endlessDifficulty === 'veteran' || runState.endlessDifficulty === 'legend')
      ) {
        grant('c-rift-10k');
      }
      if ((runState.score || 0) >= 5000 && (runState.endlessDifficulty === 'legend' || runState.puristMode)) {
        grant('c-rift-purist-5k');
      }
    }
  }

  profile.completedContracts = [...already];
  return newlyCompleted.map((id) => MASTERY_CONTRACTS.find((c) => c.id === id)).filter(Boolean);
}

// ==================== 4. GILDED BESTIARY MASTERY THRESHOLDS (BANKED ON VICTORY / WAVE CLEAR) ====================
export function getMasteryTarget(rarity = 'common') {
  if (rarity === 'boss') return 3;
  if (rarity === 'mythic') return 4;
  if (rarity === 'rare') return 6;
  return 10; // common
}

// ==================== 5. ROTATING WEEKLY BOUNTIES (UTC ISO WEEK) ====================
export function getIsoWeekKey(now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export const WEEKLY_BOUNTY_SLOTS = {
  combat: [
    { id: 'wb-slay-35', name: 'Cull the Dark', desc: 'Slay 35 monsters across any runs.', target: 35, unit: 'slain' },
    { id: 'wb-slay-60', name: 'Scourge of the Vaults', desc: 'Slay 60 monsters across any runs.', target: 60, unit: 'slain' },
    { id: 'wb-bosses-2', name: 'Crown Taker', desc: 'Defeat 2 Dungeon Bosses across any runs.', target: 2, unit: 'bosses' },
    { id: 'wb-bare-12', name: 'Iron Knuckles', desc: 'Slay 12 monsters barehanded across any runs.', target: 12, unit: 'slain' },
    { id: 'wb-shrines-4', name: 'Pilgrim’s Path', desc: 'Use 4 Sanctuary Shrines across any runs.', target: 4, unit: 'shrines' },
    { id: 'wb-potions-10', name: 'Apothecary’s Tab', desc: 'Drink 10 Health Potions across any runs.', target: 10, unit: 'potions' },
    { id: 'wb-weapons-8', name: 'Steel Collector', desc: 'Equip 8 Weapons across any runs.', target: 8, unit: 'weapons' },
    { id: 'wb-clears-2', name: 'Dungeon Veteran', desc: 'Conquer 2 dungeons this week.', target: 2, unit: 'clears' },
  ],
  feat: [
    { id: 'wb-no-undo', name: 'No Regrets', desc: 'Win any dungeon without using Undo.', target: 1, unit: 'win' },
    { id: 'wb-healthy-14', name: 'Unscathed', desc: 'Win any dungeon with 14+ HP remaining.', target: 1, unit: 'win' },
    { id: 'wb-no-flee', name: 'Hold the Line', desc: 'Win any dungeon without fleeing once.', target: 1, unit: 'win' },
    { id: 'wb-clean-win', name: 'Pure Alchemy', desc: 'Win any dungeon without wasting a 2nd potion.', target: 1, unit: 'win' },
    { id: 'wb-swift-14', name: 'Speed Delver', desc: 'Win any Campaign dungeon in 16 encounters or fewer.', target: 1, unit: 'win' },
    { id: 'wb-fresh-finish', name: 'Keen Edge', desc: 'Win any dungeon while holding a fresh weapon (MAX: ANY).', target: 1, unit: 'win' },
    { id: 'wb-score-2500', name: 'High Stakes', desc: 'Score 2,500+ points in a single run.', target: 1, unit: 'run' },
    { id: 'wb-brink-win', name: 'Edge of Death', desc: 'Win any dungeon with 5 HP or less remaining.', target: 1, unit: 'win' },
  ],
  mode: [
    { id: 'wb-daily-clear', name: 'Daily Challenger', desc: 'Clear a Universal Daily Deal this week.', target: 1, unit: 'clear' },
    { id: 'wb-rift-wave2', name: 'Rift Explorer', desc: 'Reach Wave 2 or deeper in The Unbound Rift.', target: 1, unit: 'run' },
    { id: 'wb-rift-wave3', name: 'Deep Rift Diver', desc: 'Reach Wave 3 or deeper in The Unbound Rift.', target: 1, unit: 'run' },
    { id: 'wb-purist-win', name: 'Purist’s Trial', desc: 'Win any dungeon in Purist Difficulty.', target: 1, unit: 'win' },
    { id: 'wb-class-alchemist', name: 'Healer Trial', desc: 'Win any dungeon with a Healer skill equipped.', target: 1, unit: 'win' },
    { id: 'wb-class-brawler', name: 'Fighter Trial', desc: 'Win any dungeon with a Fighter skill equipped.', target: 1, unit: 'win' },
    { id: 'wb-class-runesmith', name: 'Reforge Trial', desc: "Win any dungeon with Runesmith's Reforge equipped.", target: 1, unit: 'win' },
    { id: 'wb-class-gambler', name: 'Rogue Trial', desc: 'Win any dungeon with a Rogue skill equipped.', target: 1, unit: 'win' },
  ],
};

export function getWeeklyBounties(weekKey = getIsoWeekKey()) {
  const h = hashDateKey(`scoundrel-weekly:${weekKey}`);
  const a = WEEKLY_BOUNTY_SLOTS.combat[h % WEEKLY_BOUNTY_SLOTS.combat.length];
  const b = WEEKLY_BOUNTY_SLOTS.feat[(h >>> 6) % WEEKLY_BOUNTY_SLOTS.feat.length];
  const c = WEEKLY_BOUNTY_SLOTS.mode[(h >>> 12) % WEEKLY_BOUNTY_SLOTS.mode.length];
  return [a, b, c];
}

export function ensureWeeklyBountiesState(profile, weekKey = getIsoWeekKey()) {
  if (!profile.weeklyBounties || profile.weeklyBounties.weekKey !== weekKey) {
    profile.weeklyBounties = {
      weekKey,
      progress: {},
      completed: [],
      crownClaimed: false,
    };
  }
  return profile.weeklyBounties;
}

export function evaluateWeeklyBounties(profile, runState, dungeon, weekKey = getIsoWeekKey()) {
  const wb = ensureWeeklyBountiesState(profile, weekKey);
  const bounties = getWeeklyBounties(weekKey);
  const completedSet = new Set(wb.completed || []);
  const newlyCompleted = [];
  const progressed = [];
  const isRealRun = runState && !dungeon?.isTutorial;
  const won = isRealRun && runState.status === 'won';

  if (isRealRun) {
    for (const b of bounties) {
      const prev = Number(wb.progress[b.id] || 0);
      let delta = 0;
      if (b.id === 'wb-slay-35' || b.id === 'wb-slay-60') delta = runState.monstersSlain || 0;
      else if (b.id === 'wb-bosses-2') delta = (runState.bossesSlainInRun || 0) + (!runState.isEndless && runState.bossDefeated ? 1 : 0);
      else if (b.id === 'wb-bare-12') delta = runState.barehandedKills || 0;
      else if (b.id === 'wb-shrines-4') delta = runState.shrinesUsed || 0;
      else if (b.id === 'wb-potions-10') delta = runState.potionsDrankCount || 0;
      else if (b.id === 'wb-weapons-8') delta = runState.weaponsEquipped || 0;
      else if (b.id === 'wb-clears-2' && won) delta = 1;
      else if (b.id === 'wb-no-undo' && won && !runState.usedUndo) delta = 1;
      else if (b.id === 'wb-healthy-14' && won && (runState.hp || 0) >= 14) delta = 1;
      else if (b.id === 'wb-no-flee' && won && (runState.fleeCount || 0) === 0) delta = 1;
      else if (b.id === 'wb-clean-win' && won && (runState.wastedPotions || 0) === 0) delta = 1;
      else if (b.id === 'wb-swift-14' && won && !runState.isEndless && (runState.roomNumber || 99) <= 16) delta = 1;
      else if (b.id === 'wb-fresh-finish' && won && runState.weapon && (runState.weapon.slain || []).length === 0) delta = 1;
      else if (b.id === 'wb-score-2500' && (runState.score || 0) >= 2500) delta = 1;
      else if (b.id === 'wb-brink-win' && won && (runState.hp || 99) <= 5) delta = 1;
      else if (b.id === 'wb-daily-clear' && won && runState.isDailyDeal) delta = 1;
      else if (b.id === 'wb-rift-wave2' && runState.isEndless && (runState.waveNumber || 1) >= 2) delta = 1;
      else if (b.id === 'wb-rift-wave3' && runState.isEndless && (runState.waveNumber || 1) >= 3) delta = 1;
      else if (b.id === 'wb-purist-win' && won && runState.puristMode) delta = 1;
      else if (b.id === 'wb-class-alchemist' && won && (runHasBranch(runState, 'vials') || runState.archetypeId === 'alchemist')) delta = 1;
      else if (b.id === 'wb-class-brawler' && won && (runHasBranch(runState, 'iron') || runState.archetypeId === 'brawler')) delta = 1;
      else if (b.id === 'wb-class-runesmith' && won && ((runState.activeSkills || []).includes('runesmith-reforge') || runState.archetypeId === 'runesmith')) delta = 1;
      else if (b.id === 'wb-class-gambler' && won && (runHasBranch(runState, 'guile') || runState.archetypeId === 'gambler')) delta = 1;

      if (delta > 0 && !completedSet.has(b.id)) {
        const nextVal = Math.min(b.target, prev + delta);
        wb.progress[b.id] = nextVal;
        if (nextVal >= b.target) {
          completedSet.add(b.id);
          newlyCompleted.push(b);
        } else if (nextVal > prev) {
          progressed.push({ bounty: b, current: nextVal, target: b.target });
        }
      }
    }
  }

  wb.completed = [...completedSet];
  let earnedCrown = false;
  if (!wb.crownClaimed && bounties.every((b) => completedSet.has(b.id))) {
    wb.crownClaimed = true;
    profile.weeklyCrowns = (profile.weeklyCrowns || 0) + 1;
    earnedCrown = true;
  }

  return { weekKey, bounties, newlyCompleted, progressed, earnedCrown };
}

// ==================== 6. UNIQUE BOSS SIGNATURE ABILITIES (ACTIVE WHILE BOSS IS ON TABLE) ====================
export const BOSS_PASSIVES = {
  'pharaoh-khepri': {
    name: 'Curse of the Sands',
    summary: 'Potions heal −2 HP while Khepri is in the room.',
    potionDelta: -2,
  },
  'drowned-warden': {
    name: 'Abyssal Undertow',
    summary: 'Cannot Flee while The Drowned Warden is in the room.',
    noFlee: true,
  },
  'ignis-ironclad': {
    name: 'Molten Armor',
    summary: 'Barehanded attacks against Ignis take +2 burn damage.',
    barehandedBonusDmg: 2,
  },
  'briar-queen': {
    name: 'Thorns of Decay',
    summary: 'Slaying any monster in her room drops weapon MAX by 1 extra.',
    extraMaxDecay: 1,
  },
  'star-eater': {
    name: 'Gravity Well',
    summary: 'Other monsters in The Star-Eater’s room gain +1 Power.',
    otherMonsterBonus: 1,
  },
  'crimson-scoundrel': {
    name: 'Sovereign’s Tax',
    summary: 'Potions heal −2 HP & Cannot Flee while he stands before you.',
    potionDelta: -2,
    noFlee: true,
  },
  'oathbreaker-knight': {
    name: 'Shattered Vow',
    summary: 'Barehanded attacks against him take +2 damage.',
    barehandedBonusDmg: 2,
  },
  'inquisitor-malakor': {
    name: 'Heretic’s Brand',
    summary: 'Potions are suppressed (heal only 1 HP) while Malakor is in the room.',
    suppressPotions: true,
  },
  'bell-toller-seraph': {
    name: 'Deafening Toll',
    summary: 'Cannot Flee while The Bell-Toller Seraph is in the room.',
    noFlee: true,
  },
  'vaelen-soulsmith': {
    name: 'Sunder Steel',
    summary: 'Slaying any monster in Vaelen’s room drops weapon MAX by 1 extra.',
    extraMaxDecay: 1,
  },
  'dealer-of-fates': {
    name: 'House Edge',
    summary: 'Other monsters in his room gain +1 Power & Cannot Flee.',
    otherMonsterBonus: 1,
    noFlee: true,
  },
  // Chapter 3: The Burned Court Boss Passives
  'masked-diviner': {
    name: 'Curtain Call',
    summary: 'Cannot Flee while The Masked Diviner holds the stage.',
    noFlee: true,
  },
  'lord-bullion': {
    name: 'Molten Tax',
    summary: 'Weapons degrade 1 extra MAX after each kill in his room.',
    extraMaxDecay: 1,
  },
  'glass-sovereign': {
    name: 'Shattered Reflection',
    summary: 'Other monsters in his room gain +1 Power.',
    otherMonsterBonus: 1,
  },
  'primal-warden': {
    name: 'Iron Cage',
    summary: 'Barehanded attacks against The Primal Warden take +2 extra damage.',
    barehandedBonusDmg: 2,
  },
  'lady-briar-rose': {
    name: 'Crimson Thorns',
    summary: 'Potions heal -2 less HP while Lady Briar-Rose is in the room.',
    potionDelta: -2,
  },
  'arch-cantor-ash': {
    name: 'Dirge of Cinders',
    summary: 'Other monsters gain +1 Power & Potions heal -1 less HP.',
    otherMonsterBonus: 1,
    potionDelta: -1,
  },
  'grand-croupier': {
    name: 'Final Wager (Phase I)',
    summary: 'Phase I/III · Cannot Flee & other monsters gain +1 Power. Shifts through 3 phases!',
    noFlee: true,
    otherMonsterBonus: 1,
  },
};

const GRAND_CROUPIER_PHASES = {
  2: {
    name: 'The Burned Raise (Phase II)',
    summary: 'Phase II/III · Cannot Flee & Potions heal -2 less HP.',
    noFlee: true,
    potionDelta: -2,
  },
  3: {
    name: 'The Final All-In (Phase III)',
    summary: 'Phase III/III · Cannot Flee & weapons degrade 1 extra MAX. Shatter him to break the Deck!',
    noFlee: true,
    extraMaxDecay: 1,
  },
};

export function getBossPassive(bossId, phase = 1) {
  if (!bossId) return null;
  if (bossId === 'grand-croupier' && phase >= 2) {
    return GRAND_CROUPIER_PHASES[phase >= 3 ? 3 : 2];
  }
  return BOSS_PASSIVES[bossId] || null;
}

// ==================== 7. WEAPON COMBO CHAIN BONUS ====================
export function getWeaponChainBonus(chainCount, scoreMultiplier = 1) {
  if (chainCount < 2) return 0;
  const base = chainCount === 2 ? 50 : chainCount === 3 ? 100 : chainCount === 4 ? 175 : 250;
  return Math.round(base * (scoreMultiplier || 1));
}
