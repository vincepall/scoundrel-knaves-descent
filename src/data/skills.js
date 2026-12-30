// Knave Leveling, Progressive System Unlocks, Knave Portraits, and 3-Branch Pro/Con Skill Tree
import { getSovereignSealByLevel } from './sovereignSeals.js';

export const SKILL_POINT_LEVELS = [
  3, 4, 5, 6, 8, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43, 45, 47, 48, 49,
];

export const KNAVE_PORTRAITS = [
  { id: 'crimson-knave', name: 'Crimson Knave', gender: 'male', src: 'assets/art/portrait-crimson-knave.webp' },
  { id: 'vault-delver', name: 'Vault Delver', gender: 'male', src: 'assets/art/portrait-vault-delver.webp' },
  { id: 'iron-warden', name: 'Iron Warden', gender: 'male', src: 'assets/art/portrait-iron-warden.webp' },
  { id: 'oath-knight', name: 'Oath Knight', gender: 'male', src: 'assets/art/portrait-oath-knight.webp' },
  { id: 'forge-smith', name: 'Soulsmith', gender: 'male', src: 'assets/art/portrait-forge-smith.webp' },
  { id: 'fate-gambler', name: 'Fate Gambler', gender: 'male', src: 'assets/art/portrait-fate-gambler.webp' },
  { id: 'scarlet-rogue', name: 'Scarlet Rogue', gender: 'female', src: 'assets/art/portrait-f-crimson-rogue.webp' },
  { id: 'valkyrie-warden', name: 'Valkyrie Warden', gender: 'female', src: 'assets/art/portrait-f-oath-knight.webp' },
  { id: 'eclipse-walker', name: 'Eclipse Walker', gender: 'female', src: 'assets/art/portrait-eclipse-walker.webp' },
  { id: 'ashen-seraph', name: 'Ashen Seraph', gender: 'female', src: 'assets/art/portrait-ashen-seraph.webp' },
  { id: 'brass-artificer', name: 'Brass Artificer', gender: 'female', src: 'assets/art/portrait-f-artificer.webp' },
  { id: 'velvet-cardsharp', name: 'Velvet Cardsharp', gender: 'female', src: 'assets/art/portrait-f-fate-gambler.webp' },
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
    name: 'Fighter',
    subtitle: 'Weapons & Brawler',
    icon: 'sword',
    accent: '#c97a40',
  },
  {
    id: 'vials',
    name: 'Healer',
    subtitle: 'Potions & Alchemy',
    icon: 'potion',
    accent: '#b84a5e',
  },
  {
    id: 'guile',
    name: 'Rogue',
    subtitle: 'Flee, Gold & Luck',
    icon: 'dice',
    accent: '#c99e48',
  },
];

export const SKILLS = [
  // ---- PATH OF IRON (1 -> 2 -> 1 -> 2) ----
  {
    id: 'heavy-hand',
    branch: 'iron',
    tier: 1,
    slot: 'center',
    cost: 1,
    name: 'Heavy Hand',
    icon: 'sword',
    badge: 'assets/art/skill-heavy-hand.webp',
    pro: 'Weapons deal +2 Power vs. Monsters 10+.',
    multiPro: 'Weapons deal +1 Power vs. Monsters 10+.',
    con: 'Weapons degrade 1 lower after each kill.',
  },
  {
    id: 'iron-knuckles',
    branch: 'iron',
    tier: 2,
    slot: 'left',
    cost: 1,
    req: 'heavy-hand',
    name: 'Iron Knuckles',
    icon: 'shield',
    badge: 'assets/art/skill-iron-knuckles.webp',
    pro: 'Barehanded takes -4 damage & double unarmed score.',
    multiPro: 'Barehanded takes -3 damage & double unarmed score.',
    con: 'Cannot equip weapons (diamonds shatter for +2 HP; +1 HP Multiclass).',
  },
  {
    id: 'tempered-steel',
    branch: 'iron',
    tier: 2,
    slot: 'right',
    cost: 1,
    req: 'heavy-hand',
    name: 'Tempered Steel',
    icon: 'sword',
    badge: 'assets/art/skill-tempered-steel.webp',
    pro: 'New weapons gain +1 Power & never degrade below 3.',
    multiPro: 'Weapons never degrade below 3.',
    con: 'Barehanded attacks take +2 extra damage.',
  },
  {
    id: 'runesmith-reforge',
    branch: 'iron',
    tier: 3,
    slot: 'center',
    cost: 2,
    reqAny: ['iron-knuckles', 'tempered-steel'],
    name: 'Runesmith’s Reforge',
    icon: 'sparkle',
    badge: 'assets/art/skill-runesmith-reforge.webp',
    pro: 'Reset equipped weapon’s durability cap once per dungeon.',
    con: 'Max HP -2.',
  },
  {
    id: 'bloodforged-edge',
    branch: 'iron',
    tier: 4,
    slot: 'left',
    cost: 2,
    req: 'runesmith-reforge',
    name: 'Bloodforged Edge',
    icon: 'flame',
    badge: 'assets/art/skill-bloodforged-edge.webp',
    pro: 'Every equipped weapon gains +2 Power.',
    multiPro: 'Every equipped weapon gains +1 Power.',
    con: 'Potions heal -2 less HP (min 1).',
  },
  {
    id: 'warlord-bulwark',
    branch: 'iron',
    tier: 4,
    slot: 'right',
    cost: 2,
    req: 'runesmith-reforge',
    name: 'Warlord’s Bulwark',
    icon: 'shield',
    badge: 'assets/art/skill-warlord-bulwark.webp',
    pro: '+3 Max HP & first monster hit each room deals -2 damage.',
    multiPro: '+2 Max HP & first monster hit each room deals -1 damage.',
    con: 'Earn -25% Gold from runs.',
  },

  // ---- PATH OF VIALS (1 -> 2 -> 1 -> 2) ----
  {
    id: 'double-draught',
    branch: 'vials',
    tier: 1,
    slot: 'center',
    cost: 1,
    name: 'Double Draught',
    icon: 'potion',
    badge: 'assets/art/skill-double-draught.webp',
    pro: 'Drink up to 2 Potions in the same room.',
    con: 'Max HP -2.',
  },
  {
    id: 'bitter-tonic',
    branch: 'vials',
    tier: 2,
    slot: 'left',
    cost: 1,
    req: 'double-draught',
    name: 'Bitter Tonic',
    icon: 'heart',
    badge: 'assets/art/skill-bitter-tonic.webp',
    pro: 'Every Potion heals +3 extra HP.',
    multiPro: 'Every Potion heals +2 extra HP.',
    con: 'Max HP -2.',
  },
  {
    id: 'soothing-salve',
    branch: 'vials',
    tier: 2,
    slot: 'right',
    cost: 1,
    req: 'double-draught',
    name: 'Soothing Salve',
    icon: 'shield',
    badge: 'assets/art/skill-soothing-salve.webp',
    pro: 'Drinking a Potion also grants +2 Overheal Shield (up to +6).',
    multiPro: 'Drinking a Potion also grants +1 Overheal Shield (up to +4).',
    con: 'Weapons deal -1 Power (min 1).',
  },
  {
    id: 'overflow-elixir',
    branch: 'vials',
    tier: 3,
    slot: 'center',
    cost: 2,
    reqAny: ['bitter-tonic', 'soothing-salve'],
    name: 'Overflow Elixir',
    icon: 'shield',
    badge: 'assets/art/skill-overflow-elixir.webp',
    pro: 'Excess Potion healing becomes Overheal Shield (up to +6).',
    multiPro: 'Excess Potion healing becomes Overheal Shield (up to +4).',
    con: 'Monsters 12+ deal +1 extra damage.',
  },
  {
    id: 'crimson-alchemist',
    branch: 'vials',
    tier: 4,
    slot: 'left',
    cost: 2,
    req: 'overflow-elixir',
    name: 'Crimson Alchemist',
    icon: 'skull',
    badge: 'assets/art/skill-crimson-alchemist.webp',
    pro: 'Slaying a Face Card (J/Q/K/A) or Boss heals +3 HP.',
    multiPro: 'Slaying a Face Card (J/Q/K/A) or Boss heals +2 HP.',
    con: 'Max HP -3.',
  },
  {
    id: 'panacea-vessel',
    branch: 'vials',
    tier: 4,
    slot: 'right',
    cost: 2,
    req: 'overflow-elixir',
    name: 'Panacea Vessel',
    icon: 'heart',
    badge: 'assets/art/skill-panacea-vessel.webp',
    pro: '+4 Max HP & wasted 2nd Potions still heal +2 HP.',
    multiPro: '+2 Max HP & wasted 2nd Potions still heal +1 HP.',
    con: 'Fleeing a room costs 2 HP.',
  },

  // ---- PATH OF GUILE (1 -> 2 -> 1 -> 2) ----
  {
    id: 'cutpurse',
    branch: 'guile',
    tier: 1,
    slot: 'center',
    cost: 1,
    name: 'Cutpurse',
    icon: 'crown',
    badge: 'assets/art/skill-cutpurse.webp',
    pro: 'Earn +35% Gold & +25% XP from every run.',
    multiPro: 'Earn +20% Gold & +15% XP from every run.',
    con: 'Max HP -2.',
  },
  {
    id: 'sleight-of-hand',
    branch: 'guile',
    tier: 2,
    slot: 'left',
    cost: 1,
    req: 'cutpurse',
    name: 'Sleight of Hand',
    icon: 'flee',
    badge: 'assets/art/skill-sleight-of-hand.webp',
    pro: 'Fleeing restores +3 HP (max 3× per dungeon).',
    multiPro: 'Fleeing restores +2 HP (max 3× per dungeon).',
    con: 'First barehanded hit each room deals +1 extra damage.',
  },
  {
    id: 'ambush-blade',
    branch: 'guile',
    tier: 2,
    slot: 'right',
    cost: 1,
    req: 'cutpurse',
    name: 'Ambush Blade',
    icon: 'sword',
    badge: 'assets/art/skill-ambush-blade.webp',
    pro: 'First weapon strike each room gains +2 Power.',
    multiPro: 'First weapon strike each room gains +1 Power.',
    con: 'Potions heal -1 less HP (min 1).',
  },
  {
    id: 'loaded-dice',
    branch: 'guile',
    tier: 3,
    slot: 'center',
    cost: 2,
    reqAny: ['sleight-of-hand', 'ambush-blade'],
    name: 'Loaded Dice',
    icon: 'dice',
    badge: 'assets/art/skill-loaded-dice.webp',
    pro: '20% chance to Critical-Slay any monster for 0 damage.',
    multiPro: '15% chance to Critical-Slay any monster for 0 damage.',
    con: 'Potions have a 25% chance to fizzle for half healing.',
  },
  {
    id: 'high-roller',
    branch: 'guile',
    tier: 4,
    slot: 'left',
    cost: 2,
    req: 'loaded-dice',
    name: 'High Roller',
    icon: 'sparkle',
    badge: 'assets/art/skill-high-roller.webp',
    pro: 'Flee back-to-back once per 4 rooms & +50% Gold on Victory.',
    multiPro: 'Flee back-to-back once per 4 rooms & +25% Gold on Victory.',
    con: 'Start each dungeon at -4 HP (healable).',
  },
  {
    id: 'shadow-gambit',
    branch: 'guile',
    tier: 4,
    slot: 'right',
    cost: 2,
    req: 'loaded-dice',
    name: 'Shadow Gambit',
    icon: 'dice',
    badge: 'assets/art/skill-shadow-gambit.webp',
    pro: 'Once per dungeon dodge a lethal hit (0 dmg) & +20% Boss Crit chance.',
    multiPro: 'Once per dungeon dodge a lethal hit completely (0 damage).',
    con: 'Fleeing a room costs 1 HP.',
  },
];

export function getSkillById(id) {
  return SKILLS.find((s) => s.id === id) || null;
}

export function isMulticlassSkills(activeSkills = []) {
  if (!Array.isArray(activeSkills) || activeSkills.length < 2) return false;
  const branches = new Set(
    activeSkills.map((id) => getSkillById(id)?.branch).filter(Boolean)
  );
  return branches.size >= 2;
}

export function getSkillFocusInfo(activeSkills = []) {
  const list = Array.isArray(activeSkills) ? activeSkills.filter((id) => Boolean(getSkillById(id))) : [];
  if (list.length === 0) {
    return { isMulticlass: false, mode: 'none', label: 'No Skills Equipped', branchId: null };
  }
  const branches = Array.from(new Set(list.map((id) => getSkillById(id)?.branch).filter(Boolean)));
  if (branches.length >= 2) {
    return { isMulticlass: true, mode: 'multiclass', label: 'Multiclass · Split Focus', branchId: null };
  }
  const b = SKILL_BRANCHES.find((x) => x.id === branches[0]);
  return {
    isMulticlass: false,
    mode: 'pure',
    label: `Pure ${b ? b.name : 'Path'} · Full Focus`,
    branchId: branches[0] || null,
  };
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
  if (Array.isArray(sk.reqAny) && sk.reqAny.length > 0) {
    const hasAny = sk.reqAny.some((reqId) => unlocked.has(reqId));
    if (!hasAny) {
      const names = sk.reqAny.map((reqId) => getSkillById(reqId)?.name || reqId).join(' or ');
      return { ok: false, reason: `Requires ${names}` };
    }
  } else if (sk.req && !unlocked.has(sk.req)) {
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
  const waveNum = Math.max(1, Number(run.waveNumber || run.wave || 1));
  const waveBonus = run.isEndless ? Math.max(0, waveNum - 1) * 35 : 0;
  const diffNum = Number(run.dungeonDifficulty || 0);
  const diffMult = run.isEndless
    ? run.endlessDifficulty === 'legend'
      ? 1.4
      : run.endlessDifficulty === 'veteran'
      ? 1.25
      : 1
    : run.isChapter3 || diffNum >= 4
    ? 1.4
    : diffNum >= 3
    ? 1.25
    : 1;
  const chapterMult = run.isChapter2 || (run.isEndless && waveNum >= 2) ? 1.25 : 1;
  const activeSkills = Array.isArray(run.activeSkills) ? run.activeSkills : [];
  const multi = isMulticlassSkills(activeSkills);
  const cutpurseMult =
    !run.puristMode && !run.isDailyDeal && activeSkills.includes('cutpurse')
      ? multi
        ? 1.15
        : 1.25
      : 1;
  const sealBonusPct =
    !run.puristMode && !run.isDailyDeal && run.sovereignSeal > 0
      ? getSovereignSealByLevel(run.sovereignSeal)?.mods?.xpGoldBonusPct || 0
      : 0;
  const sealMult = 1 + sealBonusPct / 100;
  return Math.max(
    0,
    Math.round((baseMonsterXp + clearBonus + waveBonus) * chapterMult * diffMult * cutpurseMult * sealMult)
  );
}
