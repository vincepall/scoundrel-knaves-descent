// Flexible Tier-Pool Nano Banana Art Library (Zero-Duplicate Swappable Artwork Per Run!)
import {
  NEW_STYLE_WEAPONS,
  classifyWeaponStyle,
  normalizeEnabledWeaponStyles,
} from '../data/weaponStyles.js';
import { MASTERWORK_WEAPON_ID_SET } from '../data/boons.js';

export function getSuitSvg(suit, className = 'suit-svg') {
  switch (suit) {
    case 'spades':
      return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C9 6.5 4 9.6 4 14a4.5 4.5 0 0 0 7 3.7c-.2 1.7-.9 3.1-2.5 4.3h7c-1.6-1.2-2.3-2.6-2.5-4.3A4.5 4.5 0 0 0 20 14c0-4.4-5-7.5-8-12Z"/></svg>`;
    case 'clubs':
      return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3a4 4 0 0 0-2.6 7A4.2 4.2 0 1 0 11 17.6c-.2 1.6-.9 3-2.4 4.4h6.8c-1.5-1.4-2.2-2.8-2.4-4.4A4.2 4.2 0 1 0 14.6 10 4 4 0 0 0 12 3Z"/></svg>`;
    case 'diamonds':
      return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 20 12 12 22 4 12 12 2Z"/></svg>`;
    case 'hearts':
      return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-8-5.2-8-11.2A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8 3.4C20 15.8 12 21 12 21Z"/></svg>`;
    default:
      return '';
  }
}

// Flexible Common Monster Pools by Strength Tier — Rare & Mythic beasts live in their own chase pools!
const MONSTER_TIER_POOLS = {
  low: [
    { name: 'Plague Rat', file: 'monster-2-0.webp' },
    { name: 'Vampire Bat', file: 'monster-2-1.webp' },
    { name: 'Carrion Crow', file: 'monster-2-2.webp' },
    { name: 'Bone Imp', file: 'monster-3-0.webp' },
    { name: 'Mire Slime', file: 'monster-3-1.webp' },
    { name: 'Skeleton Archer', file: 'monster-3-2.webp' },
    { name: 'Crypt Spider', file: 'monster-4-0.webp' },
    { name: 'Goblin Raider', file: 'monster-4-1.webp' },
    { name: 'Armored Beetle', file: 'monster-4-2.webp' },
    { name: 'Ash Ghoul', file: 'monster-5-0.webp' },
    { name: 'Bog Fiend', file: 'monster-5-1.webp' },
    { name: 'Chain Poltergeist', file: 'monster-5-2.webp' },
    { name: 'Kobold Sapper', file: 'monster-low-x1.webp' },
    { name: 'Fungal Stalker', file: 'monster-low-x2.webp' },
    { name: 'Grave Hound', file: 'monster-low-x3.webp' },
  ],
  mid: [
    { name: 'Oathbreaker', file: 'monster-6-0.webp' },
    { name: 'Stone Gargoyle', file: 'monster-6-1.webp' },
    { name: 'Nightwraith', file: 'monster-7-0.webp' },
    { name: 'Dire Barghest', file: 'monster-7-1.webp' },
    { name: 'Iron Colossus', file: 'monster-8-0.webp' },
    { name: 'Blood Zealot', file: 'monster-8-1.webp' },
    { name: 'Dread Minotaur', file: 'monster-9-0.webp' },
    { name: 'Shadow Revenant', file: 'monster-9-1.webp' },
    { name: 'Crypt Abomination', file: 'monster-mid-x2.webp' },
    { name: 'Bone-Cage Jailer', file: 'm-exp-0.webp' },
    { name: 'Plague-Mask Apothecary', file: 'm-exp-1.webp' },
    { name: 'Sunken Drowned Knight', file: 'ch2-m19.webp' },
    { name: 'Sand-Glass Scorpion', file: 'ch2-m20.webp' },
    { name: 'Bramble Stag Fiend', file: 'ch2-m21.webp' },
  ],
  high: [
    { name: 'Abyssal Wyrm', file: 'monster-10-0.webp' },
    { name: 'Ruin Troll', file: 'monster-10-1.webp' },
    { name: 'Executioner', file: 'monster-11-0.webp' },
    { name: 'Phantom Assassin', file: 'monster-11-1.webp' },
    { name: 'Lich Matriarch', file: 'monster-12-0.webp' },
    { name: 'Banshee Empress', file: 'monster-12-1.webp' },
    { name: 'Bone King', file: 'monster-13-0.webp' },
    { name: 'Dread Warlord', file: 'monster-13-1.webp' },
    { name: 'Candlewax Abomination', file: 'm-exp-2.webp' },
    { name: 'Iron-Maiden Knight', file: 'm-exp-3.webp' },
  ],
};

// Flexible Weapon Pools by Strength Tier
const WEAPON_TIER_POOLS = {
  low: [
    { name: 'Gutter Dagger', file: 'weapon-2-0.webp' },
    { name: 'Bone Shiv', file: 'weapon-2-1.webp' },
    { name: 'Dungeon Cleaver', file: 'weapon-2-2.webp' },
    { name: 'Assassin Dirk', file: 'weapon-3-0.webp' },
    { name: 'Spiked Club', file: 'weapon-3-1.webp' },
    { name: 'Trench Dagger', file: 'weapon-3-2.webp' },
    { name: 'Steel Shortsword', file: 'weapon-4-0.webp' },
    { name: 'Viking Hand-Axe', file: 'weapon-4-1.webp' },
    { name: 'Duelling Rapier', file: 'weapon-4-2.webp' },
    { name: 'Silver Longsword', file: 'weapon-5-0.webp' },
    { name: 'Iron War Mace', file: 'weapon-5-1.webp' },
    { name: 'Morningstar', file: 'weapon-5-2.webp' },
    { name: 'Hunter Crossbow', file: 'weapon-low-x0.webp' },
    { name: 'Iron Katar', file: 'weapon-low-x1.webp' },
    { name: 'Crescent Sickle', file: 'weapon-low-x2.webp' },
    { name: 'Flanged Mace', file: 'weapon-low-x3.webp' },
  ],
  high: [
    { name: 'Templar Blade', file: 'weapon-6-0.webp' },
    { name: 'Damascus Sabre', file: 'weapon-6-1.webp' },
    { name: 'Runic War Hammer', file: 'weapon-7-0.webp' },
    { name: 'Winged Spear', file: 'weapon-7-1.webp' },
    { name: 'Obsidian Claymore', file: 'weapon-8-0.webp' },
    { name: 'Gothic Battleaxe', file: 'weapon-8-1.webp' },
    { name: 'Hellforged Blade', file: 'weapon-9-0.webp' },
    { name: 'Moonlight Glaive', file: 'weapon-9-1.webp' },
    { name: 'Sunforged Halberd', file: 'weapon-10-0.webp' },
    { name: 'Dragonbone Blade', file: 'weapon-10-1.webp' },
    { name: 'Dwarven Axe', file: 'weapon-high-x0.webp' },
    { name: 'Gothic Estoc', file: 'weapon-high-x1.webp' },
    { name: 'Bloodmoon Katana', file: 'weapon-high-x2.webp' },
    { name: 'Frost Greatsword', file: 'weapon-high-x3.webp' },
  ],
};

// Special Chase Monster Pools by Rarity (grinding for a 100% Bestiary!)
export const RARE_MONSTER_POOL = [
  { name: 'Lantern Mimic', file: 'monster-low-x0.webp' },
  { name: 'Plague Alchemist', file: 'monster-mid-x0.webp' },
  { name: 'Vampire Noble', file: 'monster-mid-x1.webp' },
  { name: 'Hellknight', file: 'monster-mid-x3.webp' },
  { name: 'Porcelain Jester', file: 'monster-high-x1.webp' },
  { name: 'Arachne Queen', file: 'monster-high-x2.webp' },
  { name: 'Storm Griffin', file: 'monster-high-x2-1.webp' },
  { name: 'Void Behemoth', file: 'monster-14-1.webp' },
  { name: 'Gilded Mimic King', file: 'monster-rare-n0.webp' },
  { name: 'Moonlight Stag', file: 'monster-rare-n1.webp' },
  { name: 'Homunculus', file: 'monster-rare-n2.webp' },
  { name: 'Obsidian Gargoyle', file: 'monster-rare-n3.webp' },
  { name: 'Clockwork Golem', file: 'monster-rare-n4.webp' },
  { name: 'Cinder Wisp', file: 'monster-rare-n5.webp' },
  { name: 'Bone Collector', file: 'monster-rare-n6.webp' },
  { name: 'Swamp Kelpie', file: 'monster-rare-n7.webp' },
  { name: 'Hollow Paladin', file: 'ch2-m4.webp' },
];

export const MYTHIC_MONSTER_POOL = [
  { name: 'Frostbone Wyvern', file: 'monster-high-x0.webp' },
  { name: 'Sun-Emperor', file: 'monster-high-x3.webp' },
  { name: 'Abyssal Kraken', file: 'monster-high-x2-0.webp' },
  { name: 'Crimson Valkyrie', file: 'monster-high-x2-2.webp' },
  { name: 'Skeletal Hydra', file: 'monster-high-x2-3.webp' },
  { name: 'Elder Dragon', file: 'monster-14-0.webp' },
  { name: 'Aurelian Phoenix', file: 'monster-mythic-n0.webp' },
  { name: 'Chrono-Lich', file: 'monster-mythic-n1.webp' },
  { name: 'Leviathan Prime', file: 'monster-mythic-n2.webp' },
  { name: 'Crownless Seraph', file: 'monster-mythic-n3.webp' },
  { name: 'Eclipse Harbinger', file: 'ch2-m5.webp' },
  { name: 'Void-Eyed Leviathan', file: 'rift-m0.webp' },
  { name: 'Chrono-Shifter Lich', file: 'rift-m1.webp' },
  { name: 'Astral Chimera', file: 'rift-m2.webp' },
  { name: 'Rift-Forged Juggernaut', file: 'rift-m3.webp' },
  { name: 'Sovereign Card-Wraith', file: 'rift-m4.webp' },
  { name: 'Star-Devourer Wyrm', file: 'rift-m5.webp' },
  { name: 'Abyssal Mirror-King', file: 'rift-m6.webp' },
  { name: 'Cinder-Crown Behemoth', file: 'rift-m7.webp' },
];

// Exact pool sizes exported for zero-duplicate deck shuffling in engine.js
export const TIER_POOL_SIZES = {
  monsterLow: MONSTER_TIER_POOLS.low.length,
  monsterMid: MONSTER_TIER_POOLS.mid.length,
  monsterHigh: MONSTER_TIER_POOLS.high.length,
  weaponLow: WEAPON_TIER_POOLS.low.length,
  weaponHigh: WEAPON_TIER_POOLS.high.length,
  monsterRare: RARE_MONSTER_POOL.length,
  monsterMythic: MYTHIC_MONSTER_POOL.length,
};

// Every single Heart card (2♥..10♥) has its own unique painted potion!
const POTION_ROSTER = {
  2: { name: 'Bloodberry Vial', file: 'potion-2.webp' },
  3: { name: 'Herbal Draught', file: 'potion-3.webp' },
  4: { name: 'Alchemist Tonic', file: 'potion-4.webp' },
  5: { name: 'Ruby Flask', file: 'potion-0.webp' },
  6: { name: 'Silver Phial', file: 'potion-5.webp' },
  7: { name: 'Rose Elixir', file: 'potion-6.webp' },
  8: { name: 'Phoenix Elixir', file: 'potion-7.webp' },
  9: { name: 'Alchemist Vessel', file: 'potion-8.webp' },
  10: { name: 'Cathedral Grail', file: 'potion-9.webp' },
};

// Signature biome monsters (4 tiers: low 2-4, mid 5-7, high 8-10, elite 11-14) & signature weapons
const BIOME_ROSTER = {
  desert: {
    monsters: ['Sand Scorpion', 'Cursed Mummy', 'Sandstorm Djinn', 'Anubis Guardian'],
    monsterFiles: ['m0', 'm1', 'm3', 'm2'],
    weapons: ['Golden Khopesh', 'Solar Spear'],
    weaponFiles: ['w0', 'w1'],
  },
  swamp: {
    monsters: ['Mire Lurker', 'Swamp Lantern Hag', 'Drowned Mariner', 'Bog Serpent'],
    monsterFiles: ['m0', 'm3', 'm1', 'm2'],
    weapons: ['Abyssal Trident', 'Coral Cleaver'],
    weaponFiles: ['w0', 'w1'],
  },
  foundry: {
    monsters: ['Cinder Hound', 'Ash Elemental', 'Obsidian Drake', 'Molten Slag Golem'],
    monsterFiles: ['m2', 'm0', 'm3', 'm1'],
    weapons: ['Magma War Hammer'],
    weaponFiles: ['w0'],
  },
  verdant: {
    monsters: ['Spore Stalker', 'Briar Treant', 'Thorn-Crown Stag', 'Forest Leshen'],
    monsterFiles: ['m1', 'm0', 'm3', 'm2'],
    weapons: ['Druid Antler Spear'],
    weaponFiles: ['w0'],
  },
  astral: {
    monsters: ['Starlight Wraith', 'Astrolabe Sentinel', 'Astral Eclipse Knight', 'Star-Eye Leviathan'],
    monsterFiles: ['m0', 'm1', 'm3', 'm2'],
    weapons: ['Starforged Blade', 'Astral Crescent Scythe'],
    weaponFiles: ['w0', 'w1'],
  },
  eclipse: {
    // Chapter 2 dedicated new set of monsters, weapons, and potions!
    directFiles: true,
    monsters: [
      { name: 'Oathbound Revenant', file: 'ch2-m0.webp' },
      { name: 'Gilded Executioner', file: 'ch2-m1.webp' },
      { name: 'Cinder Seraph', file: 'ch2-m2.webp' },
      { name: 'Reliquary Golem', file: 'ch2-m3.webp' },
      { name: 'Hollow Paladin', file: 'ch2-m4.webp' },
      { name: 'Eclipse Harbinger', file: 'ch2-m5.webp' },
      { name: 'Frostbound Sentinel', file: 'ch2-m6.webp' },
      { name: 'Chime Wraith', file: 'ch2-m7.webp' },
      { name: 'Debt Collector', file: 'ch2-m8.webp' },
      { name: 'Forge Husk', file: 'ch2-m9.webp' },
      { name: 'Causeway Gargoyle', file: 'ch2-m10.webp' },
      { name: 'Eclipse Hound', file: 'ch2-m11.webp' },
      { name: 'Belfry Choir-Shade', file: 'ch2-m12.webp' },
      { name: 'Obsidian Lancer', file: 'ch2-m13.webp' },
      { name: 'Eclipse Gargoyle', file: 'ch2-m14.webp' },
      { name: 'Frost-Oath Knight', file: 'ch2-m15.webp' },
      { name: 'Ash-Bell Wraith', file: 'ch2-m16.webp' },
      { name: 'Cinder-Forge Colossus', file: 'ch2-m17.webp' },
      { name: 'Frost-Mire Stalker', file: 'ch2-m18.webp' },
      { name: 'Sunken Drowned Knight', file: 'ch2-m19.webp' },
      { name: 'Sand-Glass Scorpion', file: 'ch2-m20.webp' },
      { name: 'Bramble Stag Fiend', file: 'ch2-m21.webp' },
    ],
    weapons: [
      { name: 'Eclipse Greatsword', file: 'ch2-w0.webp' },
      { name: 'Seraphic Halberd', file: 'ch2-w1.webp' },
      { name: 'Soulsmith Waraxe', file: 'ch2-w2.webp' },
      { name: 'Sovereign Rapier', file: 'ch2-w3.webp' },
      { name: 'Belfry Silver Flail', file: 'ch2-w4.webp' },
      { name: 'Oathbreaker Bastard Sword', file: 'ch2-w5.webp' },
      { name: 'Eclipse Poleaxe', file: 'ch2-w6.webp' },
    ],
    potions: [
      { name: 'Eclipse Dew', file: 'ch2-p0.webp' },
      { name: 'Belfry Tears', file: 'ch2-p1.webp' },
      { name: 'Sovereign Ambrosia', file: 'ch2-p2.webp' },
    ],
  },
  'burned-court': {
    // Chapter 3 dedicated Burned Court monsters & potions!
    directFiles: true,
    monsters: [
      { name: 'Porcelain Phantom', file: 'ch3-m1.webp' },
      { name: 'Gilded Usher', file: 'ch3-m2.webp' },
      { name: 'Bullion Golem', file: 'ch3-m3.webp' },
      { name: 'Coin-Eater', file: 'ch3-m4.webp' },
      { name: 'Mirror Stalker', file: 'ch3-m5.webp' },
      { name: 'Shard Duelist', file: 'ch3-m6.webp' },
      { name: 'Clockwork Hound', file: 'ch3-m7.webp' },
      { name: 'Amber Chimera', file: 'ch3-m8.webp' },
      { name: 'Thorn-Rose Stalker', file: 'ch3-m9.webp' },
      { name: 'Nectar Wraith', file: 'ch3-m10.webp' },
      { name: 'Ash Cantor', file: 'ch3-m11.webp' },
      { name: 'Cinder Thurifer', file: 'ch3-m12.webp' },
      { name: 'Velvet Executioner', file: 'ch3-m13.webp' },
      { name: 'Croupier’s Jack', file: 'ch3-m14.webp' },
      { name: 'Ivory Masquerader', file: 'ch3-m15.webp' },
      { name: 'Gilded Automaton', file: 'ch3-m16.webp' },
      { name: 'Phantom Primadonna', file: 'ch3-m17.webp' },
      { name: 'Molten Bullion Golem', file: 'ch3-m18.webp' },
      { name: 'Crimson Headsman', file: 'ch3-m19.webp' },
      { name: 'Coin-Tongue Usher', file: 'ch3-m20.webp' },
      { name: 'Shattered Doppelganger', file: 'ch3-m21.webp' },
      { name: 'Brass Manticore', file: 'ch3-m22.webp' },
      { name: 'Prism Stalker', file: 'ch3-m23.webp' },
      { name: 'Clockwork Peacock Sentinel', file: 'ch3-m24.webp' },
      { name: 'Blood-Orchid Dryad', file: 'ch3-m25.webp' },
      { name: 'Ash-Wing Seraph', file: 'ch3-m26.webp' },
      { name: 'Thornglass Mantis', file: 'ch3-m27.webp' },
      { name: 'Gilded Inquisitor', file: 'ch3-m28.webp' },
    ],
    weapons: [
      { name: 'Eclipse Greatsword', file: 'ch2-w0.webp' },
      { name: 'Seraphic Halberd', file: 'ch2-w1.webp' },
      { name: 'Soulsmith Waraxe', file: 'ch2-w2.webp' },
      { name: 'Sovereign Rapier', file: 'ch2-w3.webp' },
    ],
    potions: [
      { name: 'Opera Vintage', file: 'ch3-p1.webp' },
      { name: 'Molten Sovereign Tonic', file: 'ch3-p2.webp' },
      { name: 'Quicksilver Mirror Draught', file: 'ch3-p3.webp' },
      { name: 'Ash-Rose Nectar', file: 'ch3-p4.webp' },
    ],
  },
};

// Universal Mixed Pool for The Unbound Rift (every biome's monsters, weapons & potions!)
const RIFT_ALL_BIOME_MONSTERS = [
  ...['desert', 'swamp', 'foundry', 'verdant', 'astral'].flatMap((bKey) =>
    BIOME_ROSTER[bKey].monsters.map((name, i) => ({
      name,
      file: `biome-${bKey}-${BIOME_ROSTER[bKey].monsterFiles[i]}.webp`,
    }))
  ),
  ...BIOME_ROSTER.eclipse.monsters.slice(0, 4), // Common Ch.2 monsters (Rare/Mythic Ch.2 live in Rare/Mythic pools)
  ...BIOME_ROSTER['burned-court'].monsters,
];

const RIFT_ALL_BIOME_WEAPONS = [
  ...['desert', 'swamp', 'foundry', 'verdant', 'astral'].flatMap((bKey) =>
    BIOME_ROSTER[bKey].weapons.map((name, i) => ({
      name,
      file: `biome-${bKey}-${BIOME_ROSTER[bKey].weaponFiles[i]}.webp`,
    }))
  ),
  ...BIOME_ROSTER.eclipse.weapons,
];

BIOME_ROSTER.rift = {
  directFiles: true,
  monsters: RIFT_ALL_BIOME_MONSTERS,
  weapons: RIFT_ALL_BIOME_WEAPONS,
  potions: [...BIOME_ROSTER.eclipse.potions, ...BIOME_ROSTER['burned-court'].potions],
};

function getBiomeMonsterSlot(value) {
  if (value <= 4) return 0;
  if (value <= 7) return 1;
  if (value <= 10) return 2;
  return 3;
}

function pickFromPool(pool, artVariant, fallbackSeed = 0) {
  const idx = typeof artVariant === 'number' ? Math.abs(artVariant) : fallbackSeed;
  return pool[idx % pool.length];
}

function getAllWeaponCatalog() {
  const seen = new Set();
  const list = [];
  const pushItem = (name, file, tierHint = 'any') => {
    if (!file || seen.has(file)) return;
    seen.add(file);
    list.push({ name, file, style: classifyWeaponStyle(file, name), tierHint });
  };
  for (const w of WEAPON_TIER_POOLS.low) pushItem(w.name, w.file, 'low');
  for (const w of WEAPON_TIER_POOLS.high) pushItem(w.name, w.file, 'high');
  for (const w of RIFT_ALL_BIOME_WEAPONS) pushItem(w.name, w.file, 'any');
  for (const w of NEW_STYLE_WEAPONS) {
    if (!seen.has(w.file)) {
      seen.add(w.file);
      list.push({
        name: w.name,
        file: w.file,
        style: w.style,
        minRank: w.minRank,
        maxRank: w.maxRank,
        tierHint: w.maxRank <= 6 ? 'low' : w.minRank >= 6 ? 'high' : 'any',
      });
    }
  }
  return list;
}

const ALL_WEAPONS_CATALOG = getAllWeaponCatalog();

export function pickStyledWeaponForRank(rankValue = 5, enabledStyles = null, variantIdx = 0, unlockedWeapons = null) {
  const allowed = new Set(normalizeEnabledWeaponStyles(enabledStyles));
  const unlockedSet = Array.isArray(unlockedWeapons) ? new Set(unlockedWeapons) : null;
  const matching = ALL_WEAPONS_CATALOG.filter(
    (w) => allowed.has(w.style) && (!unlockedSet || !MASTERWORK_WEAPON_ID_SET.has(w.file) || unlockedSet.has(w.file))
  );
  const pool = matching.length > 0 ? matching : ALL_WEAPONS_CATALOG.filter((w) => allowed.has(w.style));
  const safePool = pool.length > 0 ? pool : ALL_WEAPONS_CATALOG;
  const tierMatched = safePool.filter((w) => {
    if (typeof w.minRank === 'number' && typeof w.maxRank === 'number') {
      return rankValue >= w.minRank && rankValue <= w.maxRank;
    }
    if (rankValue <= 5) return w.tierHint !== 'high';
    return w.tierHint !== 'low';
  });
  const finalPool = tierMatched.length > 0 ? tierMatched : safePool;
  const idx = Math.abs(Math.floor(Number(variantIdx) || 0)) % finalPool.length;
  return finalPool[idx];
}

export function getWeaponCardStyle(card) {
  if (!card || card.type !== 'weapon') return '1h-melee';
  if (card.weaponStyle) return card.weaponStyle;
  const entry = resolveCardEntry(card);
  return classifyWeaponStyle(entry.file, entry.name);
}

function resolveCardEntry(card) {
  if (card.type === 'shrine') {
    return { name: 'Sanctuary Shrine', file: 'shrine-0.webp' };
  }
  if (card.type === 'weapon' && card.customWeaponFile && card.customWeaponName) {
    return { name: card.customWeaponName, file: card.customWeaponFile };
  }
  if (card.isBoss) {
    let file = 'boss-scoundrel.webp';
    if (card.bossArtKey === 'boss-desert') file = 'boss-desert.webp';
    else if (card.bossArtKey === 'boss-warden') file = 'boss-warden.webp';
    else if (card.bossArtKey === 'boss-briar') file = 'boss-briar.webp';
    else if (card.bossArtKey === 'boss-ignis') file = 'boss-ignis.webp';
    else if (card.bossArtKey === 'boss-astral') file = 'boss-astral.webp';
    else if (card.bossArtKey === 'boss-oathbreaker') file = 'boss-oathbreaker.webp';
    else if (card.bossArtKey === 'boss-malakor') file = 'boss-malakor.webp';
    else if (card.bossArtKey === 'boss-seraph') file = 'boss-seraph.webp';
    else if (card.bossArtKey === 'boss-soulsmith') file = 'boss-soulsmith.webp';
    else if (card.bossArtKey === 'boss-dealer') file = 'boss-dealer.webp';
    else if (card.bossArtKey === 'boss-masked-diviner') file = 'boss-masked-diviner.webp';
    else if (card.bossArtKey === 'boss-lord-bullion') file = 'boss-lord-bullion.webp';
    else if (card.bossArtKey === 'boss-glass-sovereign') file = 'boss-glass-sovereign.webp';
    else if (card.bossArtKey === 'boss-primal-warden') file = 'boss-primal-warden.webp';
    else if (card.bossArtKey === 'boss-lady-briar-rose') file = 'boss-lady-briar-rose.webp';
    else if (card.bossArtKey === 'boss-arch-cantor-ash') file = 'boss-arch-cantor-ash.webp';
    else if (card.bossArtKey === 'boss-grand-croupier') file = 'boss-grand-croupier.webp';
    return { name: card.bossName || 'Dungeon Boss', file };
  }

  if (card.biome && BIOME_ROSTER[card.biome]) {
    const b = BIOME_ROSTER[card.biome];
    if (b.directFiles) {
      const idx = typeof card.artVariant === 'number' ? Math.abs(card.artVariant) : card.value || 0;
      if (card.type === 'monster') return b.monsters[idx % b.monsters.length];
      if (card.type === 'weapon') return b.weapons[idx % b.weapons.length];
      if (card.type === 'potion' && b.potions) return b.potions[idx % b.potions.length];
    }
    if (card.type === 'monster') {
      const slot = getBiomeMonsterSlot(card.value);
      return {
        name: b.monsters[slot],
        file: `biome-${card.biome}-${b.monsterFiles[slot]}.webp`,
      };
    }
    if (card.type === 'weapon') {
      const idx = (typeof card.artVariant === 'number' ? Math.abs(card.artVariant) : 0) % b.weapons.length;
      return {
        name: b.weapons[idx],
        file: `biome-${card.biome}-${b.weaponFiles[idx]}.webp`,
      };
    }
  }

  if (card.type === 'potion') {
    return POTION_ROSTER[card.value] || { name: 'Ruby Health Flask', file: 'potion-0.webp' };
  }

  if (card.type === 'weapon') {
    const pool = card.value <= 5 ? WEAPON_TIER_POOLS.low : WEAPON_TIER_POOLS.high;
    return pickFromPool(pool, card.artVariant, card.value);
  }

  if (card.rarity === 'mythic') {
    return pickFromPool(MYTHIC_MONSTER_POOL, card.artVariant, card.value);
  }
  if (card.rarity === 'rare') {
    return pickFromPool(RARE_MONSTER_POOL, card.artVariant, card.value);
  }

  const pool =
    card.value <= 5
      ? MONSTER_TIER_POOLS.low
      : card.value <= 9
      ? MONSTER_TIER_POOLS.mid
      : MONSTER_TIER_POOLS.high;
  return pickFromPool(pool, card.artVariant, card.value + (card.suit === 'clubs' ? 1 : 0));
}

export function getCardFlavorName(card) {
  return resolveCardEntry(card).name;
}

export function getCardArtPath(card) {
  return `./assets/art/${resolveCardEntry(card).file}`;
}

export function getCardArtSvg(card) {
  const src = getCardArtPath(card);
  const alt = getCardFlavorName(card).replaceAll('"', '');
  return `<div class="card-art-img" role="img" aria-label="${alt}" style="background-image:url('${src}');"></div>`;
}
