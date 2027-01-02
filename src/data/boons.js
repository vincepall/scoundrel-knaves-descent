// Roguelite Shrine Boons, Gold Economy, Single-Run Provisions & Patron Treasury
import { isMulticlassSkills } from './skills.js';
import { getSovereignSealByLevel } from './sovereignSeals.js';

export const MAX_ACTIVE_BOONS = 3;
export const MAX_PROVISION_STACK = 3;

export const SHRINE_BOONS = [
  // 4 Starter Boons (available in Shrine pool from Run 1)
  {
    id: 'boon-vampiric-fang',
    name: 'Vampiric Fang',
    icon: 'heart',
    starter: true,
    cost: 0,
    desc: 'Clean weapon kills (0 dmg taken) restore +1 HP.',
  },
  {
    id: 'boon-first-strike',
    name: 'First-Strike Oil',
    icon: 'sword',
    starter: true,
    cost: 0,
    desc: 'Fresh weapons (MAX: ANY) gain +2 ATK on their first kill.',
  },
  {
    id: 'boon-alchemist-residue',
    name: 'Alchemist’s Residue',
    icon: 'sparkle',
    starter: true,
    cost: 0,
    desc: 'Wasted 2nd potions in a room still heal +2 HP instead of 0.',
  },
  {
    id: 'boon-iron-knuckles',
    name: 'Iron Guard',
    icon: 'fist',
    starter: true,
    cost: 0,
    desc: 'Barehanded strikes take −2 less damage.',
  },

  // 6 Unlockable Boons — tiered by power (Utility -> Survival -> Game-Changers)
  {
    id: 'boon-gilded-combo',
    name: 'Gilded Tempo',
    icon: 'trophy',
    starter: false,
    cost: 80,
    desc: 'Weapon Combo Chains grant +50% bonus points.',
  },
  {
    id: 'boon-honed-floor',
    name: 'Honed Floor',
    icon: 'shield',
    starter: false,
    cost: 120,
    desc: 'Equipped weapons never degrade below MAX 4.',
  },
  {
    id: 'boon-sovereign-chalice',
    name: 'Sovereign Chalice',
    icon: 'heart',
    starter: false,
    cost: 180,
    desc: 'Every Health Potion heals +2 extra HP.',
  },
  {
    id: 'boon-boss-bane',
    name: 'Boss-Bane Seal',
    icon: 'crown',
    starter: false,
    cost: 220,
    desc: 'Dungeon & Wave Bosses have −2 Power.',
  },
  {
    id: 'boon-shadowstep',
    name: 'Shadowstep Cloak',
    icon: 'flee',
    starter: false,
    cost: 280,
    desc: 'Once per run, you may Flee twice in a row.',
  },
  {
    id: 'boon-blood-pact',
    name: 'Scoundrel’s Grit',
    icon: 'flame',
    starter: false,
    cost: 350,
    desc: 'Once per run, survive a lethal blow at 1 HP.',
  },
];

// Permanent Tactical Ledger Conveniences (Variety & Agency — zero stat bloat)
export const VAULT_UPGRADES = [
  {
    id: 'vault-3-choices',
    name: 'Scribe’s Choice',
    icon: 'cards',
    cost: 250,
    desc: 'Sanctuary Shrines offer 3 Boon choices instead of 2.',
  },
  {
    id: 'vault-reroll',
    name: 'Scribe’s Reroll',
    icon: 'dice',
    cost: 320,
    desc: 'Reroll a Shrine’s Boon choices once per run.',
  },
];

// Repeatable Single-Run Provisions (consumed on next Campaign / Endless run; disabled in Purist & Daily)
export const RUN_PROVISIONS = [
  {
    id: 'prov-whetstone',
    name: 'Whetstone Draught',
    icon: 'sword',
    cost: 60,
    desc: 'Next run: +1 Starter Blade ATK (forges an ATK 2 blade if unarmed).',
  },
  {
    id: 'prov-tonic',
    name: 'Traveler’s Tonic',
    icon: 'heart',
    cost: 75,
    desc: 'Next run: +2 Max HP for that descent.',
  },
  {
    id: 'prov-coin',
    name: 'Fortune’s Coin',
    icon: 'dice',
    cost: 90,
    desc: 'Next run: +1 extra Shrine Boon Reroll.',
  },
];

export const PATRON_TITHE_COST = 150;

// 14 Masterwork Weapons (2 per style) purchasable in Vesper's Shop (hybrid unlockable armory)
export const VESPER_MASTERWORK_WEAPONS = [
  { id: 'weapon-9-0.webp', name: 'Hellforged Blade', style: '1h-melee', cost: 140, rankLabel: 'ATK 9' },
  { id: 'weapon-10-1.webp', name: 'Dragonbone Blade', style: '1h-melee', cost: 180, rankLabel: 'ATK 10' },
  { id: 'weapon-9-1.webp', name: 'Moonlight Glaive', style: '2h-melee', cost: 140, rankLabel: 'ATK 9' },
  { id: 'weapon-10-0.webp', name: 'Sunforged Halberd', style: '2h-melee', cost: 180, rankLabel: 'ATK 10' },
  { id: 'wpn-dagger-2.webp', name: 'Obsidian Kris', style: 'daggers', cost: 130, rankLabel: 'ATK 6–9' },
  { id: 'wpn-dagger-3.webp', name: 'Sovereign Misericorde', style: 'daggers', cost: 170, rankLabel: 'ATK 7–10' },
  { id: 'wpn-bow-10.webp', name: 'Tempest Greatbow', style: 'bows', cost: 140, rankLabel: 'ATK 6–9' },
  { id: 'wpn-bow-11.webp', name: 'Cinderphoenix Warbow', style: 'bows', cost: 180, rankLabel: 'ATK 8–10' },
  { id: 'wpn-xbow-10.webp', name: 'Sunburst Heavy Arbalest', style: 'crossbows', cost: 140, rankLabel: 'ATK 7–10' },
  { id: 'wpn-xbow-11.webp', name: 'Phantom Silver-Bolt', style: 'crossbows', cost: 180, rankLabel: 'ATK 8–10' },
  { id: 'wpn-magic-10.webp', name: 'Astral Orrery Staff', style: 'magic', cost: 140, rankLabel: 'ATK 7–10' },
  { id: 'wpn-magic-11.webp', name: 'Sovereign Velvet Grimoire', style: 'magic', cost: 180, rankLabel: 'ATK 8–10' },
  { id: 'wpn-artificer-10.webp', name: 'Clockwork Harpoon Gun', style: 'artificer', cost: 140, rankLabel: 'ATK 7–10' },
  { id: 'wpn-artificer-11.webp', name: 'Eclipse Tesla Coil-Staff', style: 'artificer', cost: 180, rankLabel: 'ATK 8–10' },
];

export const MASTERWORK_WEAPON_ID_SET = new Set(VESPER_MASTERWORK_WEAPONS.map((w) => w.id));

export function getPatronRank(titheCount = 0) {
  const n = Math.max(0, Number(titheCount || 0));
  if (n >= 20) return { title: 'Sovereign Arch-Patron', level: n };
  if (n >= 10) return { title: 'Gilded Benefactor', level: n };
  if (n >= 5) return { title: 'Keeper’s Patron', level: n };
  if (n >= 1) return { title: 'Coin-Bearer', level: n };
  return { title: 'Wanderer', level: 0 };
}

export function getProvisionCost(prov, level = 1) {
  if (!prov) return 0;
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  const scaled = prov.cost * (1 + Math.max(0, lv - 2) * 0.22);
  return Math.max(prov.cost, Math.round(scaled / 5) * 5);
}

export function getBoonById(id) {
  return SHRINE_BOONS.find((b) => b.id === id) || null;
}

export function getUnlockedBoonIds(profile) {
  const unlockedSet = new Set(Array.isArray(profile?.unlockedBoons) ? profile.unlockedBoons : []);
  return SHRINE_BOONS.filter((b) => b.starter || unlockedSet.has(b.id)).map((b) => b.id);
}

export function getStarterBoonIds() {
  return SHRINE_BOONS.filter((b) => b.starter).map((b) => b.id);
}

export function getDifficultyRewardBonus(runOrDungeon, endlessDifficulty = null) {
  if (!runOrDungeon || runOrDungeon.isTutorial) return { mult: 1.0, label: '' };
  if (runOrDungeon.isEndless) {
    const diff = runOrDungeon.endlessDifficulty || endlessDifficulty || 'adventurer';
    if (diff === 'legend') return { mult: 1.4, label: '+40% XP & Gold' };
    if (diff === 'veteran') return { mult: 1.25, label: '+25% XP & Gold' };
    return { mult: 1.0, label: '' };
  }
  const diffNum = Number(runOrDungeon.dungeonDifficulty ?? runOrDungeon.difficulty ?? 0);
  if (runOrDungeon.isChapter3 || runOrDungeon.chapter === 3 || diffNum >= 4) {
    return { mult: 1.4, label: '+40% XP & Gold' };
  }
  if (diffNum >= 3) {
    return { mult: 1.25, label: '+25% XP & Gold' };
  }
  return { mult: 1.0, label: '' };
}

/**
 * Calculates Gold earned at the end of a run (even on Defeat!).
 */
export function calculateGoldReward(runState) {
  if (!runState || runState.isTutorial) return 0;
  const slain = Math.max(0, runState.monstersSlain || 0);
  const bosses = (runState.bossesSlainInRun || 0) + (!runState.isEndless && runState.bossDefeated ? 1 : 0);
  const winBonus = runState.status === 'won' ? 25 : 0;
  let base = slain * 2 + bosses * 12 + winBonus;
  const skills =
    !runState.puristMode && !runState.isDailyDeal && Array.isArray(runState.activeSkills)
      ? runState.activeSkills
      : [];
  let mult = 1;
  const multi = isMulticlassSkills(skills);
  const rk = (id) => (skills.includes(id) ? Math.max(1, Math.min(3, Number(runState.skillRanks?.[id] || 1))) : 0);
  const cpR = rk('cutpurse');
  if (cpR === 1) mult += multi ? 0.2 : 0.35;
  else if (cpR === 2) mult += multi ? 0.3 : 0.55;
  else if (cpR === 3) mult += multi ? 0.45 : 0.8;
  const hrR = rk('high-roller');
  if (hrR > 0 && runState.status === 'won') {
    if (hrR === 1) mult += multi ? 0.25 : 0.5;
    else if (hrR === 2) mult += multi ? 0.4 : 0.75;
    else if (hrR === 3) mult += multi ? 0.55 : 1.0;
  }
  const wbR = rk('warlord-bulwark');
  if (wbR === 1) mult -= 0.25;
  else if (wbR === 2) mult -= 0.35;
  else if (wbR === 3) mult -= 0.5;
  const diffMult = getDifficultyRewardBonus(runState).mult;
  const sealBonusPct =
    !runState.puristMode && !runState.isDailyDeal && runState.sovereignSeal > 0
      ? getSovereignSealByLevel(runState.sovereignSeal)?.mods?.xpGoldBonusPct || 0
      : 0;
  const sealMult = 1 + sealBonusPct / 100;
  return Math.round(base * Math.max(0.25, mult) * diffMult * sealMult);
}
