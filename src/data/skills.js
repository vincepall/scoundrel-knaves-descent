// Knave Leveling, Progressive System Unlocks, Knave Portraits, and 3-Branch Pro/Con Skill Tree

export const SKILL_POINT_LEVELS = [3, 4, 5, 6, 8, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 34];

export const KNAVE_PORTRAITS = [
  { id: 'crimson-knave', name: 'The Crimson Knave', src: 'assets/art/story-0.webp' },
  { id: 'hooded-delver', name: 'Vault Delver', src: 'assets/art/story-1.webp' },
  { id: 'eclipse-walker', name: 'Eclipse Walker', src: 'assets/art/story-ch2-0.webp' },
  { id: 'citadel-knight', name: 'Hollow Paladin', src: 'assets/art/m-ch2-2.webp' },
  { id: 'shadow-duelist', name: 'Shadow Duelist', src: 'assets/art/m-crypt-2.webp' },
  { id: 'ashen-warden', name: 'Ashen Warden', src: 'assets/art/m-foundry-2.webp' },
  { id: 'astral-seer', name: 'Astral Seer', src: 'assets/art/m-spire-2.webp' },
  { id: 'briar-stalker', name: 'Briar Stalker', src: 'assets/art/m-ossuary-2.webp' },
];

export function getKnavePortrait(portraitId) {
  return KNAVE_PORTRAITS.find((p) => p.id === portraitId) || KNAVE_PORTRAITS[0];
}

// Softened XP ramp after Level 11 so late-game Unbound Rift progression stays brisk & rewarding
export function getXpToNextLevel(level) {
  const lv = Math.max(1, Math.floor(level || 1));
  if (lv <= 11) {
    return 200 + (lv - 1) * 110;
  }
  const lv11Step = 200 + 10 * 110; // 1300
  return lv11Step + (lv - 11) * 55;
}

export function getMaxActiveSkillSlots(level) {
  if (level >= 11) return 3;
  if (level >= 6) return 2;
  if (level >= 3) return 1;
  return 0;
}

export function getLevelProgress(totalXp = 0) {
  let xp = Math.max(0, Math.floor(Number(totalXp) || 0));
  let level = 1;
  let need = getXpToNextLevel(level);
  while (xp >= need && level < 50) {
    xp -= need;
    level += 1;
    need = getXpToNextLevel(level);
  }
  const totalSkillPoints = SKILL_POINT_LEVELS.filter((reqLv) => reqLv <= level).length;
  const maxActiveSlots = getMaxActiveSkillSlots(level);
  const pct = need > 0 ? Math.min(100, Math.round((xp / need) * 100)) : 100;
  return {
    level,
    totalXp: Math.max(0, Math.floor(Number(totalXp) || 0)),
    currentLevelXp: xp,
    nextLevelXp: need,
    pct,
    totalSkillPoints,
    maxActiveSlots,
  };
}

export const SKILL_BRANCHES = [
  {
    id: 'iron',
    name: 'Path of Iron',
    subtitle: 'Weapons, Brawler & Runesmith',
    icon: 'sword',
    accent: '#e08b4c',
  },
  {
    id: 'vials',
    name: 'Path of Vials',
    subtitle: 'Potions & Blood Alchemy',
    icon: 'potion',
    accent: '#e05872',
  },
  {
    id: 'guile',
    name: 'Path of Guile',
    subtitle: 'Flee, Fortune & Gambler',
    icon: 'dice',
    accent: '#eab95c',
  },
];

export const SKILLS = [
  // ---- PATH OF IRON ----
  {
    id: 'heavy-hand',
    branch: 'iron',
    tier: 1,
    cost: 1,
    name: 'Heavy Hand',
    icon: 'sword',
    pro: 'Weapons deal +2 Power vs. Monsters 10+.',
    con: 'Weapons degrade 1 lower after each kill.',
  },
  {
    id: 'iron-knuckles',
    branch: 'iron',
    tier: 2,
    cost: 1,
    req: 'heavy-hand',
    name: 'Iron Knuckles',
    icon: 'shield',
    pro: 'Barehanded takes -3 damage & double unarmed score.',
    con: 'Cannot equip weapons (diamonds discard for +1 HP).',
  },
  {
    id: 'runesmith-reforge',
    branch: 'iron',
    tier: 3,
    cost: 2,
    req: 'iron-knuckles',
    name: 'Runesmith’s Reforge',
    icon: 'sparkle',
    pro: 'Reset equipped weapon’s durability cap once per dungeon.',
    con: 'Max HP -2.',
  },
  {
    id: 'bloodforged-edge',
    branch: 'iron',
    tier: 4,
    cost: 2,
    req: 'runesmith-reforge',
    name: 'Bloodforged Edge',
    icon: 'flame',
    pro: 'Every equipped weapon gains +2 Power.',
    con: 'Potions heal -2 less HP (min 1).',
  },

  // ---- PATH OF VIALS ----
  {
    id: 'double-draught',
    branch: 'vials',
    tier: 1,
    cost: 1,
    name: 'Double Draught',
    icon: 'potion',
    pro: 'Drink up to 2 Potions in the same room.',
    con: 'Weapons deal -1 Power.',
  },
  {
    id: 'bitter-tonic',
    branch: 'vials',
    tier: 2,
    cost: 1,
    req: 'double-draught',
    name: 'Bitter Tonic',
    icon: 'heart',
    pro: 'Every Potion heals +3 extra HP.',
    con: 'Fleeing a room costs 2 HP.',
  },
  {
    id: 'overflow-elixir',
    branch: 'vials',
    tier: 3,
    cost: 2,
    req: 'bitter-tonic',
    name: 'Overflow Elixir',
    icon: 'shield',
    pro: 'Excess Potion healing becomes Overheal Shield (up to +4).',
    con: 'Monsters 11+ deal +1 extra damage.',
  },
  {
    id: 'crimson-alchemist',
    branch: 'vials',
    tier: 4,
    cost: 2,
    req: 'overflow-elixir',
    name: 'Crimson Alchemist',
    icon: 'skull',
    pro: 'Slaying a Face Card (J/Q/K/A) or Boss heals +3 HP.',
    con: 'Max HP -3.',
  },

  // ---- PATH OF GUILE ----
  {
    id: 'cutpurse',
    branch: 'guile',
    tier: 1,
    cost: 1,
    name: 'Cutpurse',
    icon: 'crown',
    pro: 'Earn +35% Gold & +25% XP from every run.',
    con: 'Max HP -2.',
  },
  {
    id: 'sleight-of-hand',
    branch: 'guile',
    tier: 2,
    cost: 1,
    req: 'cutpurse',
    name: 'Sleight of Hand',
    icon: 'flee',
    pro: 'Fleeing restores +2 HP.',
    con: 'First barehanded hit each room deals +2 extra damage.',
  },
  {
    id: 'loaded-dice',
    branch: 'guile',
    tier: 3,
    cost: 2,
    req: 'sleight-of-hand',
    name: 'Loaded Dice',
    icon: 'dice',
    pro: '20% chance to Critical-Slay any monster for 0 damage.',
    con: 'Potions have a 25% chance to fizzle for half healing.',
  },
  {
    id: 'high-roller',
    branch: 'guile',
    tier: 4,
    cost: 2,
    req: 'loaded-dice',
    name: 'High Roller',
    icon: 'sparkle',
    pro: 'Flee back-to-back once per 4 rooms & +50% Gold on Victory.',
    con: 'Start each dungeon at -4 HP (healable).',
  },
];

export function getSkillById(id) {
  return SKILLS.find((s) => s.id === id) || null;
}

export function getSpentSkillPoints(profile) {
  const unlocked = Array.isArray(profile?.unlockedSkills) ? profile.unlockedSkills : [];
  let spent = 0;
  for (const id of unlocked) {
    const sk = getSkillById(id);
    if (sk) spent += sk.cost;
  }
  return spent;
}

export function getUnspentSkillPoints(profile) {
  const prog = getLevelProgress(profile?.xp || 0);
  return Math.max(0, prog.totalSkillPoints - getSpentSkillPoints(profile));
}

export function canUnlockSkill(skillId, profile) {
  const sk = getSkillById(skillId);
  if (!sk) return { ok: false, reason: 'Unknown skill' };
  const unlocked = new Set(Array.isArray(profile?.unlockedSkills) ? profile.unlockedSkills : []);
  if (unlocked.has(skillId)) return { ok: false, reason: 'Already unlocked' };
  if (sk.req && !unlocked.has(sk.req)) {
    const reqSkill = getSkillById(sk.req);
    return { ok: false, reason: `Requires ${reqSkill?.name || 'prior tier'}` };
  }
  const available = getUnspentSkillPoints(profile);
  if (available < sk.cost) {
    return { ok: false, reason: `Needs ${sk.cost} Skill Pt${sk.cost > 1 ? 's' : ''}` };
  }
  return { ok: true, reason: '' };
}

// Progressive Disclosure Unlocks (keeps Run 1 clean & pure)
export function isShopUnlocked(profile) {
  const prog = getLevelProgress(profile?.xp || 0);
  return prog.level >= 2 || (profile?.dungeonsCleared || 0) >= 1 || (profile?.gold || 0) > 0;
}

export function isSkillsUnlocked(profile) {
  const prog = getLevelProgress(profile?.xp || 0);
  return prog.level >= 3 || (Array.isArray(profile?.unlockedSkills) && profile.unlockedSkills.length > 0);
}

export function isDailyUnlocked(profile) {
  const prog = getLevelProgress(profile?.xp || 0);
  return (
    prog.level >= 4 ||
    (Array.isArray(profile?.dailyDealsCompleted) && profile.dailyDealsCompleted.length > 0) ||
    (profile?.dungeonsCleared || 0) >= 2
  );
}

export function calculateRunXp(run) {
  if (!run || run.isTutorial) return 0;
  const monsterXp = Math.max(0, Number(run.runXpFromMonsters || 0));
  const fallbackMonsterXp = (run.monstersSlain || 0) * 8;
  const baseMonsterXp = monsterXp > 0 ? monsterXp : fallbackMonsterXp;
  const clearBonus = run.status === 'won' ? 25 : 0;
  const waveBonus = run.isEndless ? Math.max(0, (run.wave || 1) - 1) * 35 : 0;
  const chapterMult = run.isChapter2 || (run.isEndless && (run.wave || 1) >= 2) ? 1.25 : 1;
  const activeSkills = Array.isArray(run.activeSkills) ? run.activeSkills : [];
  const cutpurseMult = !run.puristMode && !run.isDailyDeal && activeSkills.includes('cutpurse') ? 1.25 : 1;
  return Math.max(0, Math.round((baseMonsterXp + clearBonus + waveBonus) * chapterMult * cutpurseMult));
}
