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
  const winBonus = runState.status === 'won' ? 15 : 0;
  let base = slain * 2 + bosses * 12 + winBonus;
  const skills =
    !runState.puristMode && !runState.isDailyDeal && Array.isArray(runState.activeSkills)
      ? runState.activeSkills
      : [];
  let mult = 1;
  const multi = isMulticlassSkills(skills);
  if (skills.includes('cutpurse')) mult += multi ? 0.2 : 0.35;
  if (skills.includes('high-roller') && runState.status === 'won') mult += multi ? 0.25 : 0.5;
  if (skills.includes('warlord-bulwark')) mult -= 0.25;
  const diffMult = getDifficultyRewardBonus(runState).mult;
  const sealBonusPct =
    !runState.puristMode && !runState.isDailyDeal && runState.sovereignSeal > 0
      ? getSovereignSealByLevel(runState.sovereignSeal)?.mods?.xpGoldBonusPct || 0
      : 0;
  const sealMult = 1 + sealBonusPct / 100;
  return Math.round(base * Math.max(0.25, mult) * diffMult * sealMult);
}
