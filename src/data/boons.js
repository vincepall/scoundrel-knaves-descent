// Roguelite Shrine Boons & Vesper's Ashen Ink Boon Vault (Tightly Balanced, Variety-First)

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

  // 6 Unlockable Boons in Vesper's Ashen Ink Vault
  {
    id: 'boon-honed-floor',
    name: 'Honed Floor',
    icon: 'shield',
    starter: false,
    cost: 40,
    desc: 'Equipped weapons never degrade below MAX 4.',
  },
  {
    id: 'boon-gilded-combo',
    name: 'Gilded Tempo',
    icon: 'trophy',
    starter: false,
    cost: 45,
    desc: 'Weapon Combo Chains grant +50% bonus points.',
  },
  {
    id: 'boon-sovereign-chalice',
    name: 'Sovereign Chalice',
    icon: 'heart',
    starter: false,
    cost: 50,
    desc: 'Every Health Potion heals +2 extra HP.',
  },
  {
    id: 'boon-boss-bane',
    name: 'Boss-Bane Seal',
    icon: 'crown',
    starter: false,
    cost: 55,
    desc: 'Dungeon & Wave Bosses have −2 Power.',
  },
  {
    id: 'boon-shadowstep',
    name: 'Shadowstep Cloak',
    icon: 'flee',
    starter: false,
    cost: 60,
    desc: 'Once per run, you may Flee twice in a row.',
  },
  {
    id: 'boon-blood-pact',
    name: 'Scoundrel’s Grit',
    icon: 'flame',
    starter: false,
    cost: 70,
    desc: 'Once per run, survive a lethal blow at 1 HP.',
  },
];

// Tactical Vault Conveniences (Variety & Agency — zero flat stat bloat)
export const VAULT_UPGRADES = [
  {
    id: 'vault-3-choices',
    name: 'Scribe’s Choice',
    icon: 'cards',
    cost: 80,
    desc: 'Sanctuary Shrines offer 3 Boon choices instead of 2.',
  },
  {
    id: 'vault-reroll',
    name: 'Scribe’s Reroll',
    icon: 'dice',
    cost: 100,
    desc: 'Reroll a Shrine’s Boon choices once per run.',
  },
];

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

/**
 * Calculates Ashen Ink earned at the end of a run (even on Defeat!).
 */
export function calculateAshenInkReward(runState) {
  if (!runState || runState.isTutorial) return 0;
  const slain = Math.max(0, runState.monstersSlain || 0);
  const bosses = (runState.bossesSlainInRun || 0) + (!runState.isEndless && runState.bossDefeated ? 1 : 0);
  const winBonus = runState.status === 'won' ? 10 : 0;
  return slain * 2 + bosses * 8 + winBonus;
}
