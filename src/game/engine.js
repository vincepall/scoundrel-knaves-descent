// Pure Scoundrel Game Engine (44-card solo dungeon crawler + optional Boss Ace)
import { getDungeonById, getEndlessDifficulty } from '../data/catalog.js';
import { getBossPassive, getWeaponChainBonus } from '../data/endgame.js';
import { getBoonById, getStarterBoonIds, MAX_ACTIVE_BOONS } from '../data/boons.js';
import { getSovereignSealByLevel } from '../data/sovereignSeals.js';
import { pickGearCombatLine, pickGearInterludeLine } from '../data/roleplayGear.js';
import { isMulticlassSkills } from '../data/skills.js';
import {
  normalizeEnabledWeaponStyles,
  getWeaponStyleEquipLine,
  getWeaponStyleCombatLine,
} from '../data/weaponStyles.js';

export { MAX_ACTIVE_BOONS };

export const MAX_HP = 20;
import {
  TIER_POOL_SIZES,
  getCardFlavorName,
  pickStyledWeaponForRank,
  getWeaponCardStyle,
} from '../ui/cardArt.js';

export const SUITS = ['spades', 'clubs', 'diamonds', 'hearts'];

const SEED_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function normalizeSeed(raw) {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
  return cleaned || generateRandomSeed();
}

export function generateRandomSeed(len = 6) {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += SEED_ALPHABET[Math.floor(Math.random() * SEED_ALPHABET.length)];
  }
  return out;
}

// Deterministic Mulberry32 PRNG from a string seed (FNV-1a hash)
export function createSeededRng(seedStr) {
  let h = 2166136261 >>> 0;
  const s = String(seedStr || 'SCROUNDREL');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let a = h >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const RANK_LABELS = {
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
  14: 'A',
};

export function getCardType(suit) {
  if (suit === 'spades' || suit === 'clubs') return 'monster';
  if (suit === 'diamonds') return 'weapon';
  return 'potion';
}

// Endless Mode Wave Boss Ladder (easiest -> hardest across EVERY biome, incl. Chapter 2!)
const ENDLESS_WAVE_LADDER = [
  { biome: 'desert', boss: { id: 'pharaoh-khepri', name: 'Pharaoh Khepri', title: 'Sovereign of the Dunes', artKey: 'boss-desert', quote: 'Sand buries every empire.' }, bossPower: 14 },
  { biome: 'swamp', boss: { id: 'drowned-warden', name: 'The Drowned Warden', title: 'Abyssal Sentinel', artKey: 'boss-warden', quote: 'The tide claims every blade.' }, bossPower: 15 },
  { biome: 'foundry', boss: { id: 'ignis-ironclad', name: 'Ignis the Ironclad', title: 'Forgemaster of Cinders', artKey: 'boss-ignis', quote: 'Steel bends. Only ash endures.' }, bossPower: 16 },
  { biome: 'verdant', boss: { id: 'briar-queen', name: 'The Briar Queen', title: 'Thornbound Monarch', artKey: 'boss-briar', quote: 'Every drop of blood feeds the garden.' }, bossPower: 16 },
  { biome: 'astral', boss: { id: 'star-eater', name: 'The Star-Eater', title: 'Void Leviathan', artKey: 'boss-astral', quote: 'Your fate is written in fading light.' }, bossPower: 17 },
  { biome: 'crypt', boss: { id: 'crimson-scoundrel', name: 'The Crimson Scoundrel', title: 'Sovereign of the Deck', artKey: 'boss-scoundrel', quote: 'Show me what your hand is worth.' }, bossPower: 18 },
  { biome: 'eclipse', boss: { id: 'oathbreaker-knight', name: 'The Oathbreaker Knight', title: 'Warden of the Northern Gate', artKey: 'boss-oathbreaker', quote: 'No vow survives the Eclipse Road.' }, bossPower: 18 },
  { biome: 'eclipse', boss: { id: 'inquisitor-malakor', name: 'Arch-Inquisitor Malakor', title: 'Judge of the Eclipse', artKey: 'boss-malakor', quote: 'Every hand dealt is a sentence.' }, bossPower: 19 },
  { biome: 'eclipse', boss: { id: 'bell-toller-seraph', name: 'The Bell-Toller Seraph', title: 'Herald of Silent Ash', artKey: 'boss-seraph', quote: 'Hear the tolling—your final turn approaches.' }, bossPower: 19 },
  { biome: 'eclipse', boss: { id: 'vaelen-soulsmith', name: 'Vaelen the Soulsmith', title: 'Anvil of the First King', artKey: 'boss-soulsmith', quote: 'Show me steel worthy of the Sovereign.' }, bossPower: 20 },
  { biome: 'eclipse', boss: { id: 'dealer-of-fates', name: 'The Dealer of Fates', title: 'Architect of the Sovereign Deck', artKey: 'boss-dealer', quote: 'You played my deck well, Knave. Now wager everything.' }, bossPower: 21 },
];

export function getEndlessWaveConfig(waveNumber = 1) {
  const w = Math.max(1, waveNumber);
  const entry = ENDLESS_WAVE_LADDER[(w - 1) % ENDLESS_WAVE_LADDER.length];
  const loopBonus = Math.floor((w - 1) / ENDLESS_WAVE_LADDER.length) * 3;
  // Smoothed Wave 2+ ramp: face cards gain +1 roughly every 1.5 waves (capped at +7)
  const faceCardBonus = w >= 2 ? Math.min(7, Math.floor((w * 2) / 3)) : 0;
  // Regular monsters (2–10) begin scaling gently at Wave 5+ (capped at +3)
  const regularMonsterBonus = w >= 5 ? Math.min(3, Math.floor((w - 3) / 2)) : 0;
  return {
    biome: entry.biome,
    boss: { ...entry.boss },
    bossPower: entry.bossPower + loopBonus,
    faceCardBonus,
    regularMonsterBonus,
  };
}

export function createStandardDeck(
  boss = null,
  rng = Math.random,
  biome = 'crypt',
  bossValue = 14,
  waveNumber = 1,
  idPrefix = '',
  faceCardBonus = 0,
  regularMonsterBonus = 0
) {
  const deck = [];
  // Shuffle exact tier-pool sizes without replacement so NO two cards in a run share artwork!
  const shuffleRange = (count) => {
    const arr = Array.from({ length: count }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const tierPools = {
    monsterLow: shuffleRange(TIER_POOL_SIZES.monsterLow),
    monsterMid: shuffleRange(TIER_POOL_SIZES.monsterMid),
    monsterHigh: shuffleRange(TIER_POOL_SIZES.monsterHigh),
    monsterRare: shuffleRange(TIER_POOL_SIZES.monsterRare),
    monsterMythic: shuffleRange(TIER_POOL_SIZES.monsterMythic),
    weaponLow: shuffleRange(TIER_POOL_SIZES.weaponLow),
    weaponHigh: shuffleRange(TIER_POOL_SIZES.weaponHigh),
    eclipseMonster: shuffleRange(6),
    eclipseWeapon: shuffleRange(4),
    eclipsePotion: shuffleRange(3),
    riftMonster: shuffleRange(24),
    riftWeapon: shuffleRange(12),
    riftPotion: shuffleRange(3),
  };
  const cursors = {
    monsterLow: 0,
    monsterMid: 0,
    monsterHigh: 0,
    monsterRare: 0,
    monsterMythic: 0,
    weaponLow: 0,
    weaponHigh: 0,
    eclipseMonster: 0,
    eclipseWeapon: 0,
    eclipsePotion: 0,
    riftMonster: 0,
    riftWeapon: 0,
    riftPotion: 0,
  };

  const nextArtIndex = (poolKey) => {
    const idx = tierPools[poolKey][cursors[poolKey] % tierPools[poolKey].length];
    cursors[poolKey] += 1;
    return idx;
  };

  // Higher Endless waves slightly boost Rare & Mythic encounter odds!
  const waveBoost = Math.min(0.14, Math.max(0, waveNumber - 1) * 0.035);
  const mythicChance = 0.06 + waveBoost * 0.5;
  const rareChance = 0.14 + waveBoost;

  for (const suit of SUITS) {
    const type = getCardType(suit);
    const maxRank = type === 'monster' ? 14 : 10; // Red J/Q/K/A removed -> 44 cards total
    for (let value = 2; value <= maxRank; value++) {
      const isBoss = Boolean(boss && suit === 'spades' && value === 14);
      const empoweredBoost =
        !isBoss && type === 'monster'
          ? value >= 11
            ? faceCardBonus
            : regularMonsterBonus
          : 0;
      const effectiveValue = isBoss ? bossValue : value + empoweredBoost;
      const hasBiome = biome && biome !== 'crypt' && biome !== 'throne';

      let rarity = isBoss ? 'boss' : 'common';
      let artVariant = 0;
      let useBiomeArt = false;

      if (type === 'monster' && !isBoss) {
        const roll = rng();
        if (value >= 10 && roll < mythicChance && cursors.monsterMythic < tierPools.monsterMythic.length) {
          rarity = 'mythic';
          artVariant = nextArtIndex('monsterMythic');
        } else if (value >= 5 && roll < mythicChance + rareChance && cursors.monsterRare < tierPools.monsterRare.length) {
          rarity = 'rare';
          artVariant = nextArtIndex('monsterRare');
        } else if (
          biome === 'rift' &&
          cursors.riftMonster < tierPools.riftMonster.length &&
          rng() < 0.55
        ) {
          // The Unbound Rift: freely mixes EVERY biome's monsters without repeating!
          useBiomeArt = true;
          artVariant = nextArtIndex('riftMonster');
        } else if (
          biome === 'eclipse' &&
          cursors.eclipseMonster < tierPools.eclipseMonster.length &&
          rng() < 0.45
        ) {
          // Each of Chapter 2's 6 signature monsters appears at most ONCE per run (zero repeats!)
          useBiomeArt = true;
          artVariant = nextArtIndex('eclipseMonster');
        } else {
          useBiomeArt = hasBiome && biome !== 'eclipse' && biome !== 'rift' && rng() < 0.52;
          if (value <= 5) artVariant = nextArtIndex('monsterLow');
          else if (value <= 9) artVariant = nextArtIndex('monsterMid');
          else artVariant = nextArtIndex('monsterHigh');
        }
      } else if (type === 'weapon') {
        if (
          biome === 'rift' &&
          cursors.riftWeapon < tierPools.riftWeapon.length &&
          rng() < 0.45
        ) {
          useBiomeArt = true;
          artVariant = nextArtIndex('riftWeapon');
        } else if (
          biome === 'eclipse' &&
          cursors.eclipseWeapon < tierPools.eclipseWeapon.length &&
          rng() < 0.65
        ) {
          useBiomeArt = true;
          artVariant = nextArtIndex('eclipseWeapon');
        } else {
          useBiomeArt = hasBiome && biome !== 'eclipse' && biome !== 'rift' && rng() < 0.42;
          artVariant = value <= 5 ? nextArtIndex('weaponLow') : nextArtIndex('weaponHigh');
        }
      } else if (type === 'potion' && (biome === 'eclipse' || biome === 'rift')) {
        const poolKey = biome === 'rift' ? 'riftPotion' : 'eclipsePotion';
        if (cursors[poolKey] < tierPools[poolKey].length && rng() < (biome === 'rift' ? 0.35 : 0.55)) {
          useBiomeArt = true;
          artVariant = nextArtIndex(poolKey);
        }
      }

      deck.push({
        id: `${idPrefix}${suit}-${value}`,
        suit,
        value: effectiveValue,
        rank:
          (isBoss && effectiveValue > 14) || empoweredBoost > 0
            ? String(effectiveValue)
            : RANK_LABELS[value],
        type,
        rarity,
        biome: useBiomeArt ? biome : null,
        artVariant,
        isBoss,
        bossId: isBoss ? boss.id : null,
        bossName: isBoss ? boss.name : null,
        bossTitle: isBoss ? boss.title : null,
        bossQuote: isBoss ? (boss.quote || null) : null,
        bossArtKey: isBoss ? boss.artKey : null,
      });
    }
  }
  return deck;
}

export function shuffle(cards, rng = Math.random) {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Deterministic Anti-Clump Deck Pacing (used outside Purist Mode).
 * Keeps seeds 100% deterministic and preserves scary 4-monster ambush rooms,
 * while preventing mathematically dead RNG brick-walls:
 *  1) Opening 8 cards (Encounters 1–2) always contain >= 1 Weapon and >= 1 Potion.
 *  2) Never deals more than 6 consecutive Monsters anywhere in the deck.
 *  3) Never displaces a Boss card from its final-third placement.
 */
export function smoothDeckClumps(cards) {
  const arr = [...cards];
  if (arr.length < 12) return arr;

  const isMonster = (c) => c && c.type === 'monster';

  // 1) Guarantee >= 1 Weapon and >= 1 Potion within the opening 7 cards
  // (so even after a Sanctuary Shrine is spliced at index >= 5, both stay in the opening 8 cards!)
  for (const neededType of ['weapon', 'potion']) {
    const hasInOpening = arr.slice(0, 7).some((c) => c && c.type === neededType);
    if (!hasInOpening) {
      const donorIdx = arr.findIndex((c, idx) => idx >= 7 && c && c.type === neededType);
      if (donorIdx !== -1) {
        let targetIdx = -1;
        for (let k = 6; k >= 0; k--) {
          if (isMonster(arr[k]) && !arr[k].isBoss) {
            targetIdx = k;
            break;
          }
        }
        if (targetIdx !== -1) {
          [arr[targetIdx], arr[donorIdx]] = [arr[donorIdx], arr[targetIdx]];
        }
      }
    }
  }

  // Helper: check if removing non-monster at idx would create a >6 monster streak around idx
  const isSafeDonor = (idx, protectOpening) => {
    const c = arr[idx];
    if (!c || isMonster(c)) return false;
    if (protectOpening && idx < 7) {
      const sameCount = arr.slice(0, 7).filter((x) => x && x.type === c.type).length;
      if (sameCount <= 1) return false;
    }
    let leftM = 0;
    for (let k = idx - 1; k >= 0 && isMonster(arr[k]); k--) leftM++;
    let rightM = 0;
    for (let k = idx + 1; k < arr.length && isMonster(arr[k]); k++) rightM++;
    return leftM + 1 + rightM <= 6;
  };

  // 2) Break any run of > 6 consecutive Monsters (up to 3 passes for cascading swaps)
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    let streak = 0;
    for (let i = 0; i < arr.length; i++) {
      if (isMonster(arr[i])) {
        streak++;
        if (streak > 6) {
          let mIdx = !arr[i].isBoss ? i : i - 1;
          while (mIdx > i - 6 && arr[mIdx]?.isBoss) mIdx--;
          if (mIdx < 0 || arr[mIdx]?.isBoss) continue;

          let donorIdx = -1;
          for (let dist = 1; dist < arr.length; dist++) {
            const fwd = mIdx + dist;
            if (fwd < arr.length && isSafeDonor(fwd, true)) {
              donorIdx = fwd;
              break;
            }
            const bwd = mIdx - dist;
            if (bwd >= 0 && isSafeDonor(bwd, true)) {
              donorIdx = bwd;
              break;
            }
          }
          if (donorIdx === -1) {
            for (let dist = 1; dist < arr.length; dist++) {
              const fwd = mIdx + dist;
              if (fwd < arr.length && !isMonster(arr[fwd]) && fwd >= 8) {
                donorIdx = fwd;
                break;
              }
              const bwd = mIdx - dist;
              if (bwd >= 8 && !isMonster(arr[bwd])) {
                donorIdx = bwd;
                break;
              }
            }
          }
          if (donorIdx !== -1) {
            [arr[mIdx], arr[donorIdx]] = [arr[donorIdx], arr[mIdx]];
            changed = true;
            streak = 0;
          }
        }
      } else {
        streak = 0;
      }
    }
    if (!changed) break;
  }

  return arr;
}

function makeCard(suit, value, artVariant = 0) {
  return {
    id: `${suit}-${value}`,
    suit,
    value,
    rank: RANK_LABELS[value],
    type: getCardType(suit),
    biome: null,
    artVariant,
    isBoss: false,
    bossName: null,
    bossTitle: null,
    bossArtKey: null,
  };
}

/**
 * Creates a short, hand-crafted 3-encounter scripted Tutorial Dungeon (9 cards total)
 * teaching Weapons/ATK, CAP durability, Barehanded preservation, 1-Potion rule, and Fleeing.
 */
export function createTutorialRun() {
  const scriptedDeck = [
    // Encounter 1 (4 cards): Equip 6♦, slay 9♠ (CAP -> ≤8), fight 3♣ BARE to protect CAP, leave 5♥
    makeCard('diamonds', 6, 0), // Templar Broadsword (ATK 6)
    makeCard('spades', 9, 0),   // Dread Minotaur (9)
    makeCard('clubs', 3, 1),    // Mire Slime (3) -> Barehanded lesson!
    makeCard('hearts', 5, 0),   // Ruby Health Flask (5) -> carries over!
    // Encounter 2 (3 newly dealt + 5♥ carry-over): 2 Potions lesson + descending CAP ladder (7♠ -> 6♣)
    makeCard('hearts', 7, 1),   // Sovereign Elixir (7)
    makeCard('spades', 7, 0),   // Nightwraith (7) -> CAP ≤ 8 allows Armed (-1 HP), CAP -> ≤ 6
    makeCard('clubs', 6, 1),    // Stone Gargoyle (6) -> CAP ≤ 6 allows Safe Kill (0 HP)!
    // Encounter 3 (2 final cards + carry-over): Quick finish!
    makeCard('spades', 4, 0),   // Crypt Spider (4)
    makeCard('clubs', 2, 1),    // Vampire Bat (2)
  ];

  const state = {
    version: 3,
    seed: 'TUTORIAL',
    isTutorial: true,
    puristMode: true,
    dungeonId: 'tutorial-grounds',
    dungeonName: 'Proving Grounds',
    scoreMultiplier: 1.0,
    boss: null,
    bossDefeated: false,
    hp: MAX_HP,
    maxHp: MAX_HP,
    deck: scriptedDeck,
    room: [],
    discard: [],
    weapon: null,
    roomNumber: 0,
    resolvedInRoom: 0,
    potionUsedThisRoom: false,
    fledLastRoom: false,
    status: 'playing',
    score: 0,
    lastCardResolved: null,
    monstersSlain: 0,
    monsterValueSlain: 0,
    cardsCleared: 0,
    turnsTaken: 0,
    startedAt: Date.now(),
    updatedAt: Date.now(),
    lastEvent: {
      type: 'start',
      text: 'Welcome to the Proving Grounds! Follow the guide above the cards.',
    },
  };

  return dealRoom(state);
}

/**
 * Returns live, adaptive tutorial coaching text and optional target highlight
 * so the player learns every core rule without ever getting soft-locked.
 */
export function getTutorialCoach(state) {
  if (!state || !state.isTutorial || state.status !== 'playing') return null;
  const active = getActiveRoomCards(state.room);
  const hasCard = (id) => active.some((c) => c.id === id);

  // Encounter 1: Equip weapon -> Hit big monster -> Tap Bare directly on weak monster
  if (state.roomNumber === 1) {
    if (!state.weapon && hasCard('diamonds-6')) {
      return {
        step: 'Lesson 1 · Weapons & Compendium',
        text: 'Tap 6♦ Templar Blade to equip it (blocks 6 dmg). Tip: Press & hold any card anytime to inspect its Compendium entry & lore!',
        highlightCardId: 'diamonds-6',
      };
    }
    if (state.weapon && state.weapon.slain.length === 0 && hasCard('spades-9')) {
      return {
        step: 'Lesson 2 · Strike Big First',
        text: 'A fresh weapon has MAX: ANY. Always hit the biggest foe first—tap the Weapon button (-3 HP) on 9♠!',
        highlightCardId: 'spades-9',
        highlightAction: 'weapon',
      };
    }
    if (state.weapon && hasCard('clubs-3')) {
      return {
        step: 'Lesson 3 · Barehanded & 1-Step Undo',
        text: 'Tap Bare (-3 HP · Keep MAX) on 3♣ to protect your sword. Made a slip? Tap Undo on the right bar (you can toggle Undo off in Settings).',
        highlightCardId: 'clubs-3',
        highlightAction: 'barehanded',
      };
    }
  }

  // Encounter 2: 1-Potion Rule + Descending MAX Ladder
  if (state.roomNumber === 2) {
    if (!state.potionUsedThisRoom && hasCard('hearts-7')) {
      return {
        step: 'Lesson 4 · 1 Potion Per Encounter',
        text: 'Only ONE potion heals per encounter—a second is wasted! Drink 7♥ now and leave 5♥ behind as your carry-over card.',
        highlightCardId: 'hearts-7',
      };
    }
    if (hasCard('spades-7')) {
      return {
        step: 'Lesson 5 · Descending MAX Ladder',
        text: 'Because you protected MAX ≤ 8, tap the Weapon button (-1 HP) on 7♠—lowering MAX to ≤ 6!',
        highlightCardId: 'spades-7',
        highlightAction: 'weapon',
      };
    }
    if (hasCard('clubs-6')) {
      return {
        step: 'Lesson 5 · Safe Kill',
        text: 'With DEF/ATK 6 and MAX ≤ 6, tap the Weapon button on 6♣ for a Safe Kill (0 damage taken)!',
        highlightCardId: 'clubs-6',
        highlightAction: 'weapon',
      };
    }
  }

  // Encounter 3: Flee + Portrait Menu tip + Finish
  return {
    step: 'Final Lesson · Flee & Knave Menu',
    text: 'Slide to Flee before touching a card to skip deadly encounters. Tap your Portrait on the bottom-left bar anytime for Skills, Codex & Settings. Clear the last cards to win!',
    highlightCardId: null,
  };
}

/**
 * Starts a new Scoundrel dungeon run.
 * Accepts either a string `seed` (deterministic for sharing with friends!) or a custom RNG function.
 * When `options.puristMode` is true, enforces strict classic 44-card Scoundrel rules (20 HP, unarmed, no shrines, Boss power 14).
 */
export function createNewRun(dungeonId = 'whispering-crypt', seedOrRng = null, options = {}) {
  if (dungeonId === 'tutorial-grounds') {
    return createTutorialRun();
  }
  const dungeon = getDungeonById(dungeonId);
  const endlessPreset = dungeon.isEndless ? getEndlessDifficulty(options.endlessDifficulty) : null;
  const puristMode = Boolean((options.puristMode || endlessPreset?.id === 'legend') && !options.dailyDeal);
  let seed;
  let rng;
  if (typeof seedOrRng === 'function') {
    seed = 'CUSTOM';
    rng = seedOrRng;
  } else {
    seed = normalizeSeed(seedOrRng);
    rng = createSeededRng(`${dungeon.id}:${seed}:${puristMode ? 'purist' : endlessPreset ? endlessPreset.id : 'adv'}`);
  }

  const relics = !puristMode && !dungeon.isEndless && !options.dailyDeal && options.relics ? options.relics : null;
  const dailyMod = options.dailyDeal?.modifier || null;
  const archetypeId =
    puristMode || dungeon.isTutorial
      ? 'scoundrel'
      : options.dailyDeal
      ? options.dailyDeal.archetypeId || 'scoundrel'
      : options.archetypeId || 'scoundrel';

  const provList =
    !puristMode && !options.dailyDeal && !dungeon.isTutorial && Array.isArray(options.provisions)
      ? options.provisions
      : [];
  const provHpBonus = provList.includes('prov-tonic') ? 2 : 0;
  const provAtkBonus = provList.includes('prov-whetstone') ? 1 : 0;
  const provRerolls = provList.includes('prov-coin') ? 1 : 0;

  const activeSkills =
    !puristMode && !dungeon.isTutorial
      ? options.dailyDeal
        ? options.dailyDeal.featuredSkillId
          ? [options.dailyDeal.featuredSkillId]
          : []
        : Array.isArray(options.activeSkills)
        ? [...new Set(options.activeSkills)].slice(0, 3)
        : []
      : [];
  const hasInitSkill = (id) => activeSkills.includes(id);
  const rawRanks = options.skillRanks && typeof options.skillRanks === 'object' ? options.skillRanks : {};
  const skillRanks = {};
  for (const sid of activeSkills) {
    skillRanks[sid] = Math.max(1, Math.min(3, Math.floor(Number(rawRanks[sid]) || 1)));
  }
  const initRk = (id) => (hasInitSkill(id) ? skillRanks[id] || 1 : 0);

  const bonusHp = (relics?.bonusMaxHp || 0) + provHpBonus;
  const archHpDelta = archetypeId === 'alchemist' ? -2 : archetypeId === 'gambler' ? -4 : 0;
  const initMulti = isMulticlassSkills(activeSkills);
  const rawSkillHpPenalty =
    (initRk('iron-knuckles') === 2 ? -1 : initRk('iron-knuckles') === 3 ? -2 : 0) +
    (initRk('runesmith-reforge') === 1 ? -2 : initRk('runesmith-reforge') >= 2 ? -3 : 0) +
    (initRk('bloodforged-edge') === 2 ? -1 : 0) +
    (initRk('double-draught') === 1 || initRk('double-draught') === 2 ? -2 : initRk('double-draught') === 3 ? -3 : 0) +
    (initRk('bitter-tonic') === 1 ? -2 : initRk('bitter-tonic') >= 2 ? -3 : 0) +
    (initRk('soothing-salve') === 3 ? -1 : 0) +
    (initRk('overflow-elixir') >= 2 ? -1 : 0) +
    (initRk('crimson-alchemist') === 1 || initRk('crimson-alchemist') === 2 ? -3 : initRk('crimson-alchemist') === 3 ? -4 : 0) +
    (initRk('cutpurse') === 1 ? -2 : initRk('cutpurse') >= 2 ? -3 : 0) +
    (initRk('shadow-gambit') === 3 ? -1 : 0);
  // Cap cumulative -Max HP skill penalties at -3 across all ranks so creative 2/3-skill builds stay viable
  const skillHpPenalty = Math.max(-3, rawSkillHpPenalty);
  const wbR = initRk('warlord-bulwark');
  const pvR = initRk('panacea-vessel');
  const skillHpGain =
    (wbR === 3 ? (initMulti ? 3 : 6) : wbR === 2 ? (initMulti ? 2 : 4) : wbR === 1 ? (initMulti ? 2 : 3) : 0) +
    (pvR === 3 ? (initMulti ? 3 : 6) : pvR === 2 ? (initMulti ? 3 : 5) : pvR === 1 ? (initMulti ? 2 : 4) : 0);
  const skillHpDelta = skillHpPenalty + skillHpGain;
  const sovereignSeal =
    !puristMode && !dungeon.isTutorial && !options.dailyDeal
      ? Math.max(0, Math.min(10, Math.floor(Number(options.sovereignSeal) || 0)))
      : 0;
  const sealObj = getSovereignSealByLevel(sovereignSeal);
  const sealMods = sealObj ? sealObj.mods || {} : {};
  const dailyHpDelta = dailyMod?.maxHpDelta || 0;
  const baseMaxHp =
    typeof dailyMod?.overrideMaxHp === 'number'
      ? dailyMod.overrideMaxHp
      : puristMode
      ? MAX_HP
      : endlessPreset
      ? endlessPreset.maxHp
      : dungeon.maxHp || MAX_HP;
  const runMaxHp = Math.max(10, baseMaxHp + bonusHp + archHpDelta + skillHpDelta + dailyHpDelta - (sealMods.maxHpPenalty || 0));
  const hrR = initRk('high-roller');
  const startSkillPen =
    (hrR === 3 ? 6 : hrR === 2 ? 5 : hrR === 1 ? 4 : 0) +
    (pvR === 3 ? 2 : 0) +
    (initRk('cutpurse') === 3 ? 2 : 0);
  const startHp = Math.max(
    6,
    runMaxHp - startSkillPen - (sealMods.startHpPenalty || 0)
  );

  const endlessWave1 = dungeon.isEndless ? getEndlessWaveConfig(1) : null;
  const runBoss = dungeon.isEndless ? endlessWave1.boss : dungeon.boss;
  const runBiome = dungeon.isEndless ? 'rift' : dungeon.biome || 'crypt';
  const baseBossVal = dungeon.isEndless ? endlessWave1.bossPower : puristMode ? 14 : dungeon.bossValue || 14;
  const bossValue =
    typeof dailyMod?.overrideBossPower === 'number'
      ? dailyMod.overrideBossPower
      : baseBossVal + (dailyMod?.bossPowerBonus || 0) + (sealMods.bossPowerBonus || 0);
  const enabledWeaponStyles = normalizeEnabledWeaponStyles(options.enabledWeaponStyles);
  const unlockedWeapons = Array.isArray(options.unlockedWeapons) ? options.unlockedWeapons : null;
  const sealFaceBonus = sealMods.faceCardBonus || 0;
  const sealAllMonsterBonus = sealMods.allMonsterBonus || 0;
  const dailyFaceBonus = (dailyMod?.faceCardBonus || 0) + sealFaceBonus;
  let deck = createStandardDeck(runBoss, rng, runBiome, bossValue, 1, '', dailyFaceBonus);
  deck.forEach((c, idx) => {
    if (c && c.type === 'monster' && !c.isBoss && sealAllMonsterBonus > 0) {
      // Prevent Seal allMonsterBonus (+1) from pushing face cards (J/Q/K) past +2 total Seal bonus
      const isFace = c.rank === 'J' || c.rank === 'Q' || c.rank === 'K';
      const extra = isFace ? Math.max(0, Math.min(2, sealFaceBonus + sealAllMonsterBonus) - sealFaceBonus) : sealAllMonsterBonus;
      c.value += extra;
    }
    if (c && c.type === 'weapon') {
      const pick = pickStyledWeaponForRank(c.value, enabledWeaponStyles, (c.artVariant || 0) + idx, unlockedWeapons);
      if (pick) {
        c.customWeaponFile = pick.file;
        c.customWeaponName = pick.name;
        c.weaponStyle = pick.style;
      }
    }
  });

  if (runBoss) {
    const bossIdx = deck.findIndex((c) => c.isBoss);
    const [bossCard] = deck.splice(bossIdx, 1);
    deck = shuffle(deck, rng);
    if (bossCard.bossId === 'grand-croupier') {
      // Grand Croupier is a 3-phase retreating boss: Phase I arrives early-mid (Enc 4-6) so Phase II & III have rooms in between!
      bossCard.croupierPhase = 1;
      bossCard.bossName = 'Grand Croupier · Phase I';
      const minPos = Math.min(deck.length, 10);
      const maxPos = Math.min(deck.length, 15);
      const insertPos = minPos + Math.floor(rng() * (maxPos - minPos + 1));
      deck.splice(insertPos, 0, bossCard);
    } else {
      // Insert normal boss into the bottom 12 cards (final ~3 encounters)
      const minPos = Math.max(0, deck.length - 12);
      const insertPos = minPos + Math.floor(rng() * (deck.length - minPos + 1));
      deck.splice(insertPos, 0, bossCard);
    }
  } else {
    deck = shuffle(deck, rng);
  }

  // Deterministic Anti-Clump Pacing (disabled in Purist Mode for raw classic shuffles)
  if (!puristMode) {
    deck = smoothDeckClumps(deck);
  }

  // Insert deterministic Sanctuary Shrine cards in Adventure mode (never in Encounter 1)
  const shrinelessChallenge = Boolean(
    options.shrinelessChallenge && !puristMode && !dungeon.isTutorial && !dungeon.isEndless && !options.dailyDeal
  );
  const baseShrines = puristMode || shrinelessChallenge ? 0 : endlessPreset ? endlessPreset.shrineCount : dungeon.shrineCount || 0;
  const shrineCount = shrinelessChallenge
    ? 0
    : typeof dailyMod?.overrideShrines === 'number'
    ? dailyMod.overrideShrines
    : Math.max(0, baseShrines + (dailyMod?.shrineBonus || 0) - (sealMods.shrineCountPenalty || 0));
  for (let s = 0; s < shrineCount; s++) {
    const shrineCard = {
      id: `shrine-${s + 1}`,
      suit: 'shrine',
      value: 0,
      rank: '✦',
      type: 'shrine',
      biome: dungeon.biome || null,
      artVariant: 0,
      isBoss: false,
      bossName: null,
      bossTitle: null,
      bossArtKey: null,
    };
    // Spread shrines evenly across encounters 2 through final encounters
    const segSize = Math.floor((deck.length - 6) / Math.max(1, shrineCount));
    const minIdx = 5 + s * segSize;
    const maxIdx = Math.min(deck.length - 2, minIdx + Math.max(3, segSize - 1));
    const pos = minIdx + Math.floor(rng() * (maxIdx - minIdx + 1));
    deck.splice(pos, 0, shrineCard);
  }

  // Optional starter blade in Adventure mode (+ Whetstone relic; Brawler always starts Unarmed!)
  const baseStarterAtk =
    typeof dailyMod?.overrideStarterAtk === 'number'
      ? dailyMod.overrideStarterAtk
      : puristMode
      ? 0
      : endlessPreset
      ? endlessPreset.starterWeaponAtk
      : dungeon.starterWeaponAtk || 0;
  const bonusStarterAtk = (relics?.bonusStarterAtk || 0) + provAtkBonus;
  const rawStarterTotal =
    puristMode || archetypeId === 'brawler' || hasInitSkill('iron-knuckles')
      ? 0
      : baseStarterAtk > 0
      ? baseStarterAtk + bonusStarterAtk
      : bonusStarterAtk > 0
      ? 2
      : 0;
  const baseStarterTotal =
    rawStarterTotal > 0 ? Math.max(1, rawStarterTotal - (sealMods.starterWeaponPenalty || 0)) : 0;
  const bfR = initRk('bloodforged-edge');
  const tsR = initRk('tempered-steel');
  const initBloodBonus = bfR === 3 ? (initMulti ? 2 : 3) : bfR >= 1 ? (initMulti ? 1 : 2) : 0;
  const initTemperedBonus =
    tsR === 3 ? (initMulti ? 1 : 2) : tsR === 2 ? 1 : tsR === 1 && !initMulti ? 1 : 0;
  const starterAtk = baseStarterTotal > 0 ? baseStarterTotal + initBloodBonus + initTemperedBonus : 0;
  const starterPick = starterAtk > 0 ? pickStyledWeaponForRank(starterAtk, enabledWeaponStyles, 0, unlockedWeapons) : null;
  const starterWeapon =
    starterAtk > 0
      ? {
          card: {
            id: `starter-weapon-${starterAtk}`,
            suit: 'diamonds',
            value: starterAtk,
            baseValue: baseStarterTotal,
            rank: String(baseStarterTotal),
            type: 'weapon',
            biome: dungeon.biome || null,
            artVariant: 0,
            isBoss: false,
            customWeaponFile: starterPick?.file || null,
            customWeaponName: starterPick?.name || null,
            weaponStyle: starterPick?.style || '1h-melee',
          },
          slain: [],
        }
      : null;

  const baseScoreMult = endlessPreset
    ? endlessPreset.scoreMultiplier
    : puristMode
    ? 1.0
    : dungeon.scoreMultiplier || 1.0;
  const archScoreMult = archetypeId === 'gambler' ? 1.15 : 1.0;
  const dailyScoreMult = dailyMod?.scoreBonusMult || 1.0;

  const state = {
    version: 3,
    seed,
    puristMode,
    archetypeId,
    activeSkills,
    skillRanks,
    sovereignSeal,
    sealMods,
    shrinelessChallenge,
    enabledWeaponStyles,
    unlockedWeapons,
    equippedGear: options.equippedGear && typeof options.equippedGear === 'object' ? { ...options.equippedGear } : null,
    playerName: (options.playerName || '').trim() || 'Knave',
    dailyFeaturedSkill: options.dailyDeal?.featuredSkillId || null,
    overhealShield: 0,
    salveNextStrikeBonus: 0,
    barehandedThisRoom: 0,
    weaponStrikesThisRoom: 0,
    monsterHitsThisRoom: 0,
    sleightHealsUsed: 0,
    lastDoubleFleeRoom: -99,
    runXpFromMonsters: 0,
    dungeonDifficulty: typeof dungeon.difficulty === 'number' ? dungeon.difficulty : 0,
    isChapter2: Boolean(dungeon.chapter === 2),
    isChapter3: Boolean(dungeon.chapter === 3),
    reforgeUsed: false,
    reforgeChargesLeft: initRk('runesmith-reforge') >= 2 ? 2 : initRk('runesmith-reforge') === 1 || archetypeId === 'runesmith' ? 1 : 0,
    shadowGambitUsed: false,
    activeBoons: [],
    boonPool: puristMode
      ? []
      : options.dailyDeal
      ? getStarterBoonIds()
      : Array.isArray(options.boonPool) && options.boonPool.length > 0
      ? [...options.boonPool]
      : getStarterBoonIds(),
    boonChoicesCount: !puristMode && !options.dailyDeal && options.boonChoicesCount === 3 ? 3 : 2,
    boonRerollsLeft:
      (!puristMode && !options.dailyDeal && options.boonRerollAvailable ? 1 : 0) + provRerolls,
    boonRerollCount: 0,
    activeProvisions: provList,
    shadowstepUsed: false,
    gritUsed: false,
    isDailyDeal: Boolean(options.dailyDeal),
    dailySundayShowcase: Boolean(options.dailyDeal?.isSundayShowcase),
    dailyDateKey: options.dailyDeal?.dateKey || null,
    dailyModifier: dailyMod ? { ...dailyMod } : null,
    hardcoreRun: Boolean(options.hardcoreRun),
    isEndless: Boolean(dungeon.isEndless),
    endlessDifficulty: endlessPreset ? endlessPreset.id : null,
    shrinePerWave: shrineCount,
    waveNumber: 1,
    endlessScore: 0,
    dungeonId: dungeon.id,
    dungeonName: options.dailyDeal ? `Daily Deal · ${dungeon.name}` : dungeon.name,
    scoreMultiplier: Number((baseScoreMult * archScoreMult * dailyScoreMult).toFixed(3)),
    boss: runBoss ? { ...runBoss } : null,
    bossDefeated: false,
    hp: startHp,
    maxHp: runMaxHp,
    activeRelics: relics
      ? {
          hasSilentBell: Boolean(relics.hasSilentBell),
          hasFirstWhetstone: Boolean(relics.hasFirstWhetstone),
          bonusMaxHp: relics.bonusMaxHp || 0,
          bonusStarterAtk: relics.bonusStarterAtk || 0,
        }
      : null,
    deck, // Top of deck is index 0
    room: [], // Fixed 4-slot encounter array
    discard: [],
    weapon: starterWeapon, // { card, slain: [monsterCard, ...] }
    roomNumber: 0,
    resolvedInRoom: 0,
    potionUsedThisRoom: false,
    potionsUsedThisRoom: 0,
    fledLastRoom: false,
    fleeCount: 0,
    wastedPotions: 0,
    potionsDrankCount: 0,
    potionHpHealed: 0,
    weaponsEquipped: 0,
    shrinesUsed: 0,
    weaponChain: 0,
    comboScoreBonus: 0,
    carryoverCardId: null,
    maxWeaponEquipped: starterAtk || 0,
    bossesSlainInRun: 0,
    barehandedKills: 0,
    cleanWeaponStreak: 0,
    maxCleanWeaponStreak: 0,
    bossKilledBarehanded: false,
    bossKilledWithWeaponAtk: null,
    mythicsSlain: 0,
    status: 'playing', // 'playing' | 'won' | 'lost'
    score: 0,
    lastCardResolved: null,
    monstersSlain: 0,
    monsterValueSlain: 0,
    cardsCleared: 0,
    turnsTaken: 0,
    startedAt: Date.now(),
    updatedAt: Date.now(),
    lastEvent: {
      type: 'start',
      text: starterWeapon
        ? `Entered ${dungeon.name} (Blade ${starterWeapon.card.baseValue ?? starterAtk}).`
        : `Entered ${dungeon.name}. Draw your fate.`,
    },
    journal: [
      {
        enc: 1,
        type: 'start',
        hp: runMaxHp,
        text: starterWeapon
          ? `Stepped into ${dungeon.name} with a Starter Blade (ATK ${starterAtk}) drawn against the dark.`
          : `Stepped into ${dungeon.name} empty-handed, trusting nerve and the first draw of fate.`,
      },
    ],
    roomHands: {},
  };

  return dealRoom(state);
}

const SUIT_SYMBOLS = { spades: '♠', clubs: '♣', diamonds: '♦', hearts: '♥' };

function formatRoomHand(room) {
  return (room || [])
    .filter(Boolean)
    .map((c) => {
      if (c.type === 'shrine') return { text: '✦ Shrine', kind: 'shrine' };
      if (c.isBoss) return { text: `♛ ${c.value}`, kind: 'boss' };
      const sym = SUIT_SYMBOLS[c.suit] || '';
      const kind = c.suit === 'hearts' || c.suit === 'diamonds' ? 'red' : 'black';
      return { text: `${c.rank}${sym}`, kind };
    });
}

function pickAdventureLine(variants, state) {
  const seed = Math.abs(
    (state.turnsTaken || 0) * 5 +
      (state.roomNumber || 1) * 11 +
      (state.cardsCleared || 0) * 3 +
      (state.monstersSlain || 0)
  );
  return variants[seed % variants.length];
}

function appendJournal(state, type, text, encOverride = null, extra = null) {
  if (!text) return;
  if (!Array.isArray(state.journal)) state.journal = [];
  state.journal.push({
    enc: encOverride ?? Math.max(1, state.roomNumber || 1),
    type: type || 'note',
    hp: Math.max(0, state.hp || 0),
    text,
    ...(extra || {}),
  });
  if (state.journal.length > 240) {
    state.journal.splice(0, state.journal.length - 240);
  }
}

export function recordJournalBossDialogue(state, { bossName, intro, playerName, reply }) {
  if (!state) return;
  const enc = Math.max(1, state.roomNumber || 1);
  if (intro) {
    appendJournal(state, 'boss-dialogue', `${bossName}: “${intro}”`, enc, {
      speaker: bossName,
      quote: intro,
      side: 'boss',
    });
  }
  if (reply) {
    const speaker = (playerName || '').trim() || 'Knave';
    appendJournal(state, 'boss-dialogue', `${speaker}: “${reply}”`, enc, {
      speaker,
      quote: reply,
      side: 'player',
    });
  }
}

export function recordJournalBossDefeat(state, { bossName, defeatReply }) {
  if (!state || !defeatReply) return;
  const enc = Math.max(1, state.roomNumber || 1);
  appendJournal(state, 'boss-defeat', `${bossName} (dying words): “${defeatReply}”`, enc, {
    speaker: `${bossName} · Final Words`,
    quote: defeatReply,
    side: 'boss',
  });
}

export function getActiveRoomCards(room) {
  return (room || []).filter(Boolean);
}

export function getActiveRoomBossPassive(state) {
  if (!state || state.puristMode || state.isTutorial) return null;
  const bossCard = (state.room || []).find((c) => c && c.isBoss);
  if (!bossCard) return null;
  const id = bossCard.bossId || state.boss?.id || null;
  const passive = getBossPassive(id, bossCard.croupierPhase || 1);
  return passive ? { ...passive, bossId: id, bossName: bossCard.bossName || state.boss?.name || 'Boss' } : null;
}

export function hasBoon(state, boonId) {
  return Boolean(state && !state.puristMode && Array.isArray(state.activeBoons) && state.activeBoons.includes(boonId));
}

export function isMulticlassState(state) {
  if (!state || state.puristMode || state.isTutorial) return false;
  return isMulticlassSkills(state.activeSkills);
}

export function hasSkill(state, skillId) {
  if (!state || state.puristMode) return false;
  if (state.isDailyDeal) {
    return state.dailyFeaturedSkill === skillId;
  }
  return Boolean(Array.isArray(state.activeSkills) && state.activeSkills.includes(skillId));
}

export function getSkillRank(state, skillId) {
  if (!hasSkill(state, skillId)) return 0;
  const raw = state?.skillRanks?.[skillId];
  return Math.max(1, Math.min(3, Math.floor(Number(raw) || 1)));
}

function skillRoll(state, cardId, salt) {
  const rng = createSeededRng(`${state.seed}:${state.roomNumber}:${cardId || 'x'}:${salt}`);
  return rng();
}

export function getShrineBoonOffers(state, rerollStep = 0) {
  if (!state || state.puristMode) return [];
  const owned = new Set(Array.isArray(state.activeBoons) ? state.activeBoons : []);
  const poolIds = (Array.isArray(state.boonPool) && state.boonPool.length > 0
    ? state.boonPool
    : getStarterBoonIds()
  ).filter((id) => !owned.has(id));
  if (poolIds.length === 0) return [];
  const count = Math.min(poolIds.length, state.boonChoicesCount === 3 ? 3 : 2);
  const rng = createSeededRng(
    `${state.dungeonId}:${state.seed}:boon:${state.shrinesUsed || 0}:${state.roomNumber || 1}:${rerollStep}`
  );
  const shuffled = shuffle(poolIds, rng);
  return shuffled.slice(0, count).map((id) => getBoonById(id)).filter(Boolean);
}

export function getEffectiveMonsterPower(state, monsterCard) {
  if (!monsterCard || monsterCard.type !== 'monster') return 0;
  const base = Number(monsterCard.value) || 0;
  if (monsterCard.isBoss) {
    const bossBane = hasBoon(state, 'boon-boss-bane') ? 2 : 0;
    return Math.max(1, base - bossBane);
  }
  const passive = getActiveRoomBossPassive(state);
  return base + (passive?.otherMonsterBonus || 0);
}

export function getDeckBreakdown(state) {
  const deck = state?.deck || [];
  let monsters = 0;
  let weapons = 0;
  let potions = 0;
  let shrines = 0;
  let bossInDeck = false;
  for (const c of deck) {
    if (!c) continue;
    if (c.type === 'monster') {
      monsters++;
      if (c.isBoss) bossInDeck = true;
    } else if (c.type === 'weapon') weapons++;
    else if (c.type === 'potion') potions++;
    else if (c.type === 'shrine') shrines++;
  }
  return { total: deck.length, monsters, weapons, potions, shrines, bossInDeck };
}

export function dealRoom(state) {
  const next = cloneState(state);
  // Keep fixed 4-slot array so cards never jump positions when others are cleared
  const slots = [null, null, null, null];
  let carryoverId = null;
  for (let i = 0; i < 4; i++) {
    if (next.room[i]) {
      slots[i] = next.room[i];
      carryoverId = next.room[i].id;
    }
  }
  for (let i = 0; i < 4 && next.deck.length > 0; i++) {
    if (!slots[i]) {
      slots[i] = next.deck.shift();
    }
  }
  next.room = slots;
  next.carryoverCardId = carryoverId;
  next.roomNumber += 1;
  next.resolvedInRoom = 0;
  next.barehandedThisRoom = 0;
  next.weaponStrikesThisRoom = 0;
  next.monsterHitsThisRoom = 0;
  next.potionUsedThisRoom = false;
  next.potionsUsedThisRoom = 0;
  if (!next.roomHands || typeof next.roomHands !== 'object') next.roomHands = {};
  next.roomHands[next.roomNumber] = formatRoomHand(next.room);
  const gearInterlude = pickGearInterludeLine(
    next.equippedGear,
    next.playerName,
    next.roomNumber + (next.turnsTaken || 0)
  );
  if (gearInterlude) {
    appendJournal(next, 'info', gearInterlude, next.roomNumber);
  }
  next.updatedAt = Date.now();
  return checkEndCondition(next);
}

export function canFlee(state) {
  if (state.status !== 'playing') return false;
  if (state.archetypeId === 'runesmith') return false;
  if (state.dailyModifier?.noFlee) return false;
  if (getActiveRoomBossPassive(state)?.noFlee) return false;
  const hrRank = getSkillRank(state, 'high-roller');
  const hrCooldown = hrRank === 3 ? 2 : hrRank === 2 ? 3 : 4;
  const canHighRollerFlee =
    hrRank > 0 && state.roomNumber - (state.lastDoubleFleeRoom ?? -99) >= hrCooldown;
  if (
    state.fledLastRoom &&
    !(hasBoon(state, 'boon-shadowstep') && !state.shadowstepUsed) &&
    !canHighRollerFlee
  ) {
    return false;
  }
  if (state.resolvedInRoom > 0) return false;
  // Need a full encounter of 4 active cards and at least 1 card in deck
  return getActiveRoomCards(state.room).length === 4 && state.deck.length > 0;
}

export function fleeRoom(state) {
  if (!canFlee(state)) {
    return { state, ok: false, reason: 'Cannot flee right now.' };
  }
  const next = cloneState(state);
  const usedShadowstep = Boolean(next.fledLastRoom && hasBoon(next, 'boon-shadowstep') && !next.shadowstepUsed);
  if (usedShadowstep) {
    next.shadowstepUsed = true;
  } else if (next.fledLastRoom && hasSkill(next, 'high-roller')) {
    next.lastDoubleFleeRoom = next.roomNumber;
  }
  // Official rule: place all 4 encounter cards on the bottom of the deck
  next.deck.push(...getActiveRoomCards(next.room));
  next.room = [null, null, null, null];
  next.carryoverCardId = null;
  next.weaponChain = 0;
  next.fledLastRoom = true;
  next.fleeCount = (next.fleeCount || 0) + 1;
  next.resolvedInRoom = 0;
  next.barehandedThisRoom = 0;
  next.weaponStrikesThisRoom = 0;
  next.monsterHitsThisRoom = 0;
  next.potionUsedThisRoom = false;
  next.potionsUsedThisRoom = 0;
  next.turnsTaken += 1;

  // Sleight of Hand restores HP on flee (Rank I: +3/+2 3x, Rank II: +4/+3 4x, Rank III: +5/+3 5x)
  const sohRank = getSkillRank(next, 'sleight-of-hand');
  const sohMax = sohRank === 3 ? 5 : sohRank === 2 ? 4 : 3;
  if (sohRank > 0 && (next.sleightHealsUsed || 0) < sohMax) {
    const multi = isMulticlassState(next);
    const fleeHeal = sohRank === 3 ? (multi ? 3 : 5) : sohRank === 2 ? (multi ? 3 : 4) : (multi ? 2 : 3);
    next.hp = Math.min(next.maxHp, next.hp + fleeHeal);
    next.sleightHealsUsed = (next.sleightHealsUsed || 0) + 1;
  }

  // Flee HP costs from Panacea Vessel, Shadow Gambit, Warlord's Bulwark II/III, and Sovereign Seal II+, clamped to 1 HP min
  const pvRank = getSkillRank(next, 'panacea-vessel');
  const sgRank = getSkillRank(next, 'shadow-gambit');
  const wbRank = getSkillRank(next, 'warlord-bulwark');
  const fleeCost =
    (pvRank >= 2 ? 3 : pvRank === 1 ? 2 : 0) +
    (sgRank === 3 ? 2 : sgRank >= 1 ? 1 : 0) +
    (wbRank >= 2 ? 1 : 0) +
    (next.sealMods?.fleeHpCost || 0);
  if (fleeCost > 0 && next.hp > 1) {
    next.hp = Math.max(1, next.hp - fleeCost);
  }

  // Deal a brand new encounter of 4
  for (let i = 0; i < 4 && next.deck.length > 0; i++) {
    next.room[i] = next.deck.shift();
  }
  next.roomNumber += 1;
  if (!next.roomHands || typeof next.roomHands !== 'object') next.roomHands = {};
  next.roomHands[next.roomNumber] = formatRoomHand(next.room);
  next.lastEvent = {
    type: 'flee',
    usedShadowstep,
    text: usedShadowstep
      ? 'Shadowstep Cloak hid your retreat — 4 cards returned to the deck!'
      : 'You fled! The 4 cards retreat to the bottom of the deck.',
  };
  const fleeLine = pickAdventureLine(
    [
      'Slipped back from the threshold; all four threats vanished into the bottom of the deck.',
      'Chose nerve over recklessness—fled the chamber and let the dark swallow the hand.',
      'Retreated into the shadows, leaving all four cards to wait further down the vault.',
    ],
    next
  );
  appendJournal(next, 'flee', fleeLine, Math.max(1, next.roomNumber - 1));
  next.updatedAt = Date.now();
  return { state: next, ok: true };
}

/**
 * Returns the maximum monster value the currently equipped weapon can still strike,
 * or Infinity if the weapon has not yet slain any monster, or null if no weapon is equipped.
 */
export function getWeaponMaxTarget(weapon, archetypeId = 'scoundrel', state = null) {
  if (!weapon) return null;
  if (!weapon.slain || weapon.slain.length === 0) return Infinity;
  const lastSlain = weapon.slain[weapon.slain.length - 1];
  const hhRank = getSkillRank(state, 'heavy-hand');
  const heavyDecay = hhRank === 3 ? 2 : hhRank >= 1 ? 1 : 0;
  const step = (archetypeId === 'brawler' ? 2 : 1) + heavyDecay + (lastSlain.maxPenalty || 0);
  const raw = Math.max(0, lastSlain.value - step);
  const tsRank = getSkillRank(state, 'tempered-steel');
  const multi = isMulticlassState(state);
  const tsFloor =
    tsRank === 3 ? 4 : tsRank === 2 ? (multi ? 3 : 4) : tsRank === 1 ? 3 : 0;
  const floor = Math.max(hasBoon(state, 'boon-honed-floor') ? 4 : 0, tsFloor);
  return Math.max(floor, raw);
}

export function canUseWeaponOnMonster(weapon, monsterCard, archetypeId = 'scoundrel', state = null) {
  if (!weapon || !monsterCard || monsterCard.type !== 'monster') return false;
  const maxTarget = getWeaponMaxTarget(weapon, archetypeId, state);
  const effPower = state ? getEffectiveMonsterPower(state, monsterCard) : monsterCard.value;
  return effPower <= maxTarget;
}

export function previewMonsterDamage(state, monsterCard, useWeapon = true) {
  if (!monsterCard || monsterCard.type !== 'monster') return 0;
  const effPower = getEffectiveMonsterPower(state, monsterCard);
  const multi = isMulticlassState(state);
  const oeR = getSkillRank(state, 'overflow-elixir');
  const btR = getSkillRank(state, 'bitter-tonic');
  const overflowPen = (oeR === 3 && effPower >= 11) || (oeR >= 1 && effPower >= 12) ? 1 : 0;
  const bitterPen = btR === 3 && effPower >= 13 ? 1 : 0;
  const wbR = getSkillRank(state, 'warlord-bulwark');
  const bulwarkBlock =
    wbR > 0 && (state.monsterHitsThisRoom || 0) === 0
      ? wbR >= 2
        ? multi ? 2 : 3
        : multi ? 1 : 2
      : 0;
  if (useWeapon && canUseWeaponOnMonster(state.weapon, monsterCard, state.archetypeId, state)) {
    const isFresh = !state.weapon.slain || state.weapon.slain.length === 0;
    const oilBonus = isFresh && hasBoon(state, 'boon-first-strike') ? 2 : 0;
    const hhR = getSkillRank(state, 'heavy-hand');
    const hhThreshold = hhR >= 2 ? 9 : 10;
    const heavyBonus =
      hhR > 0 && effPower >= hhThreshold
        ? hhR === 3 ? (multi ? 2 : 4) : hhR === 2 ? (multi ? 2 : 3) : (multi ? 1 : 2)
        : 0;
    const bfBossBonus = monsterCard.isBoss && getSkillRank(state, 'bloodforged-edge') === 2 ? 1 : 0;
    const abR = getSkillRank(state, 'ambush-blade');
    const strikes = state.weaponStrikesThisRoom || 0;
    const ambushDelta =
      abR > 0
        ? strikes === 0
          ? abR === 3 ? (multi ? 2 : 4) : abR === 2 ? (multi ? 2 : 3) : (multi ? 1 : 2)
          : abR === 3 ? -1 : 0
        : 0;
    const salvePen = hasSkill(state, 'soothing-salve') ? -1 : 0;
    const salveStrikeBonus = state.salveNextStrikeBonus || 0;
    const weaponAtk = Math.max(
      1,
      state.weapon.card.value + oilBonus + heavyBonus + bfBossBonus + ambushDelta + salvePen + salveStrikeBonus
    );
    const rawDmg = Math.max(0, effPower + overflowPen + bitterPen - weaponAtk);
    return rawDmg > 0 ? Math.max(0, rawDmg - bulwarkBlock) : 0;
  }
  const ikRPrev = getSkillRank(state, 'iron-knuckles');
  const brawlerBlock = ikRPrev >= 3 ? (multi ? 3 : 4) : ikRPrev > 0 ? (multi ? 2 : 3) : state.archetypeId === 'brawler' ? 3 : 0;
  const boonBlock = hasBoon(state, 'boon-iron-knuckles') ? 2 : 0;
  const totalBareBlock = Math.min(multi ? 4 : 5, brawlerBlock + boonBlock + bulwarkBlock);
  const sohR = getSkillRank(state, 'sleight-of-hand');
  const sleightPen = sohR > 0 && (state.barehandedThisRoom || 0) === 0 ? (sohR >= 2 ? 2 : 1) : 0;
  const tsR = getSkillRank(state, 'tempered-steel');
  const temperedPen = tsR === 3 ? 4 : tsR === 2 ? 3 : tsR === 1 ? 2 : 0;
  const hhBarePen = getSkillRank(state, 'heavy-hand') >= 2 ? 1 : 0;
  const dailyPen = (state.dailyModifier?.barehandedPenalty || 0) + (state.sealMods?.barehandedPenalty || 0);
  const bossPassive = monsterCard.isBoss ? getActiveRoomBossPassive(state) : null;
  const bossBarePen = bossPassive?.barehandedBonusDmg || 0;
  return Math.max(0, effPower + overflowPen + bitterPen - totalBareBlock + sleightPen + temperedPen + hhBarePen + dailyPen + bossBarePen);
}

export function useRunesmithReforge(state) {
  if (!state || state.status !== 'playing') return { state, ok: false, reason: 'Run not active.' };
  const rrRank = getSkillRank(state, 'runesmith-reforge');
  if (state.archetypeId !== 'runesmith' && rrRank <= 0) {
    return { state, ok: false, reason: 'Requires Runesmith’s Reforge.' };
  }
  const charges =
    typeof state.reforgeChargesLeft === 'number'
      ? state.reforgeChargesLeft
      : state.reforgeUsed
      ? 0
      : rrRank >= 2
      ? 2
      : 1;
  if (charges <= 0) return { state, ok: false, reason: 'No Reforge charges remaining this run.' };
  if (!state.weapon || (!state.weapon.slain?.length && rrRank < 3)) {
    return { state, ok: false, reason: 'Weapon MAX is already ANY.' };
  }
  const next = cloneState(state);
  next.weapon.slain = [];
  if (rrRank >= 3) {
    next.weapon.card.value = Math.min(12, (next.weapon.card.value || 0) + 1);
  }
  const remaining = Math.max(0, charges - 1);
  next.reforgeChargesLeft = remaining;
  next.reforgeUsed = remaining <= 0;
  const atkNote = rrRank >= 3 ? ' & +1 ATK!' : '!';
  next.lastEvent = {
    type: 'shrine-reforge',
    text: `Runesmith Reforge: Weapon MAX reset to ANY${atkNote}`,
  };
  appendJournal(
    next,
    'shrine-reforge',
    rrRank >= 3
      ? 'Invoked the Master Runesmith’s Anvil — weapon MAX restored to ANY and honed +1 ATK.'
      : 'Invoked the Runesmith’s Anvil — weapon MAX restored to ANY.'
  );
  next.updatedAt = Date.now();
  return { state: next, ok: true };
}

/**
 * Resolves a card in the current room.
 * For monsters, `options.mode` can be 'weapon' or 'barehanded'.
 */
export function resolveCard(state, cardId, options = {}) {
  if (state.status !== 'playing') {
    return { state, ok: false, reason: 'Game is already over.' };
  }

  const idx = state.room.findIndex((c) => c && c.id === cardId);
  if (idx === -1) {
    return { state, ok: false, reason: 'Card not found in encounter.' };
  }

  const next = cloneState(state);
  const activeBossPassive = getActiveRoomBossPassive(state);
  const card = next.room[idx];
  next.room[idx] = null; // Leave slot empty in place so other cards never shift!
  next.carryoverCardId = null;
  next.turnsTaken += 1;
  next.resolvedInRoom += 1;
  next.fledLastRoom = false; // Once you act in a room, you may flee the next room
  next.lastCardResolved = card;

  let deltaHp = 0;

  if (card.type === 'weapon') {
    const multi = isMulticlassState(next);
    const ikRank = getSkillRank(next, 'iron-knuckles');
    if (ikRank > 0) {
      next.discard.push(card);
      const prevHp = next.hp;
      const shatterHeal = ikRank === 3 ? 3 : ikRank === 2 ? 2 : 1;
      next.hp = Math.min(next.maxHp, next.hp + shatterHeal);
      deltaHp = next.hp - prevHp;
      const wepLabel = getCardFlavorName(card);
      next.lastEvent = {
        type: 'potion',
        card,
        deltaHp,
        text: `Iron Knuckles shattered ${wepLabel} (${card.rank}♦) for +${deltaHp} HP!`,
      };
    } else {
      if (next.weapon) {
        next.discard.push(next.weapon.card, ...next.weapon.slain);
      }
      const bfR = getSkillRank(next, 'bloodforged-edge');
      const tsR = getSkillRank(next, 'tempered-steel');
      const bloodBonus = bfR === 3 ? (multi ? 2 : 3) : bfR >= 1 ? (multi ? 1 : 2) : 0;
      const temperedBonus =
        tsR === 3 ? (multi ? 1 : 2) : tsR === 2 ? 1 : tsR === 1 && !multi ? 1 : 0;
      const equipBonus = bloodBonus + temperedBonus;
      const equippedCard =
        equipBonus > 0
          ? { ...card, baseValue: card.value, value: card.value + equipBonus }
          : { ...card, baseValue: card.value };
      next.weapon = { card: equippedCard, slain: [] };
      next.weaponChain = 0;
      next.weaponsEquipped = (next.weaponsEquipped || 0) + 1;
      next.maxWeaponEquipped = Math.max(next.maxWeaponEquipped || 0, equippedCard.value || 0);
      const wepLabel = getCardFlavorName(equippedCard);
      const wepTag = `${wepLabel} (${equippedCard.value}♦)`;
      const wepStyle = getWeaponCardStyle(equippedCard);
      const wepLine = getWeaponStyleEquipLine({
        style: wepStyle,
        weaponTag: wepTag,
        pickLine: (lines) => pickAdventureLine(lines, next),
      });
      next.lastEvent = {
        type: 'weapon',
        card: equippedCard,
        text: wepLine,
      };
    }
  } else if (card.type === 'potion') {
    next.discard.push(card);
    const potLabel = getCardFlavorName(card);
    const ddRank = getSkillRank(next, 'double-draught');
    const maxPotions = ddRank === 3 ? 99 : next.archetypeId === 'alchemist' || ddRank >= 1 ? 2 : 1;
    const usedSoFar = typeof next.potionsUsedThisRoom === 'number'
      ? next.potionsUsedThisRoom
      : next.potionUsedThisRoom
      ? 1
      : 0;
    if (usedSoFar >= maxPotions) {
      next.wastedPotions = (next.wastedPotions || 0) + 1;
      const wasteTag = `${potLabel} (${card.rank}♥)`;
      const multi = isMulticlassState(next);
      const pvRank = getSkillRank(next, 'panacea-vessel');
      const pvSalvage =
        pvRank === 3 ? (multi ? 2 : 4) : pvRank === 2 ? (multi ? 2 : 3) : pvRank === 1 ? (multi ? 1 : 2) : 0;
      const salvageHeal =
        (hasBoon(next, 'boon-alchemist-residue') ? 2 : 0) + pvSalvage;
      if (salvageHeal > 0) {
        const prevHp = next.hp;
        const rawNextHp = next.hp + salvageHeal;
        next.hp = Math.min(next.maxHp, rawNextHp);
        deltaHp = next.hp - prevHp;
        // Balance: Panacea Vessel salvage restores HP only (does not spill into Overflow Elixir Shield)
        let salvageShield = 0;
        const oeRank = getSkillRank(next, 'overflow-elixir');
        if (oeRank > 0 && pvRank === 0 && rawNextHp > next.maxHp) {
          const shieldCap = oeRank === 3 ? (multi ? 6 : 10) : oeRank === 2 ? (multi ? 5 : 8) : (multi ? 4 : 6);
          const prevShield = next.overhealShield || 0;
          next.overhealShield = Math.min(shieldCap, prevShield + (rawNextHp - next.maxHp));
          salvageShield = next.overhealShield - prevShield;
        }
        next.potionHpHealed = (next.potionHpHealed || 0) + Math.max(0, deltaHp);
        const srcName = hasSkill(next, 'panacea-vessel') && !hasBoon(next, 'boon-alchemist-residue')
          ? 'Panacea Vessel'
          : 'Alchemist’s Residue';
        next.lastEvent = {
          type: 'potion',
          card,
          deltaHp,
          text:
            deltaHp > 0 && salvageShield > 0
              ? `${srcName} salvaged ${wasteTag} for +${deltaHp} HP & +${salvageShield} Shield!`
              : deltaHp > 0
              ? `${srcName} salvaged ${wasteTag} for +${deltaHp} HP!`
              : salvageShield > 0
              ? `${srcName} salvaged ${wasteTag} into +${salvageShield} Overheal Shield!`
              : `${srcName} salvaged ${wasteTag}, though vitality was already full.`,
        };
      } else {
        const wasteLine = pickAdventureLine(
          maxPotions > 1
            ? [
                `Poured out ${wasteTag}—even an Alchemist can only stomach two draughts per chamber.`,
                `Uncorked ${wasteTag} too soon; the room’s alchemy refused a third tonic.`,
              ]
            : [
                `Poured out ${wasteTag}—a second draught in one chamber yields no mercy.`,
                `Uncorked ${wasteTag} in vain; only one potion heals per encounter.`,
                `Spilled ${wasteTag} across the flagstones—the room’s alchemy was already spent.`,
              ],
          next
        );
        next.lastEvent = {
          type: 'potion-wasted',
          card,
          deltaHp: 0,
          text: wasteLine,
        };
      }
    } else {
      const multi = isMulticlassState(next);
      const archHealDelta = next.archetypeId === 'alchemist' ? -2 : 0;
      const btR = getSkillRank(next, 'bitter-tonic');
      const bfR = getSkillRank(next, 'bloodforged-edge');
      const abR = getSkillRank(next, 'ambush-blade');
      const rrR = getSkillRank(next, 'runesmith-reforge');
      const caR = getSkillRank(next, 'crimson-alchemist');
      const ddExtra = usedSoFar >= 1 ? (ddRank === 3 ? 3 : ddRank === 2 ? 2 : 0) : 0;
      const skillHealDelta =
        (btR === 3 ? (multi ? 3 : 5) : btR === 2 ? (multi ? 3 : 4) : btR === 1 ? (multi ? 2 : 3) : 0) +
        (bfR === 3 ? -3 : bfR >= 1 ? -2 : 0) +
        (abR >= 2 ? -2 : abR === 1 ? -1 : 0) +
        (rrR === 3 ? -1 : 0) +
        (caR >= 2 ? -1 : 0) +
        ddExtra;
      const dailyHealBonus = next.dailyModifier?.potionBonus || 0;
      const bossPotionDelta = activeBossPassive?.potionDelta || 0;
      const sealPotionPen = getSovereignSealByLevel(next.sovereignSeal)?.mods?.potionHealPenalty || 0;
      const chaliceBonus = hasBoon(next, 'boon-sovereign-chalice') ? 2 : 0;
      let healAmount = activeBossPassive?.suppressPotions
        ? 1 + chaliceBonus
        : Math.max(
            1,
            card.value + archHealDelta + skillHealDelta + dailyHealBonus + bossPotionDelta + chaliceBonus - sealPotionPen
          );
      const ldR = getSkillRank(next, 'loaded-dice');
      const fizzleChance = ldR === 3 ? 0.3 : ldR === 2 ? 0.28 : ldR === 1 ? 0.25 : 0;
      const fizzled = fizzleChance > 0 && skillRoll(next, card.id, 'pot') < fizzleChance;
      if (fizzled) {
        healAmount = Math.max(1, healAmount - (ldR === 3 ? 3 : 2));
      }
      const prevHp = next.hp;
      const rawNextHp = next.hp + healAmount;
      next.hp = Math.min(next.maxHp, rawNextHp);
      deltaHp = next.hp - prevHp;
      const oeR = getSkillRank(next, 'overflow-elixir');
      if (oeR > 0 && rawNextHp > next.maxHp) {
        const overflow = rawNextHp - next.maxHp;
        const shieldCap = oeR === 3 ? (multi ? 6 : 10) : oeR === 2 ? (multi ? 5 : 8) : (multi ? 4 : 6);
        next.overhealShield = Math.min(shieldCap, (next.overhealShield || 0) + overflow);
      }
      const ssR = getSkillRank(next, 'soothing-salve');
      if (ssR > 0) {
        const salveShield = ssR === 3 ? (multi ? 2 : 4) : ssR === 2 ? (multi ? 2 : 3) : (multi ? 1 : 2);
        const shieldCap = ssR === 3 ? (multi ? 6 : 10) : ssR === 2 ? (multi ? 5 : 8) : (multi ? 4 : 6);
        next.overhealShield = Math.min(shieldCap, (next.overhealShield || 0) + salveShield);
        if (ssR >= 2) {
          const strikeBonus = ssR === 3 ? (multi ? 1 : 2) : 1;
          next.salveNextStrikeBonus = Math.max(next.salveNextStrikeBonus || 0, strikeBonus);
        }
      }
      next.potionsUsedThisRoom = usedSoFar + 1;
      next.potionsDrankCount = (next.potionsDrankCount || 0) + 1;
      next.potionHpHealed = (next.potionHpHealed || 0) + Math.max(0, deltaHp);
      next.potionUsedThisRoom = next.potionsUsedThisRoom >= maxPotions;
      const potTag = `${potLabel} (${card.rank}♥)`;
      const healLine =
        deltaHp > 0
          ? pickAdventureLine(
              [
                `Uncorked ${potTag}, warmth rushing back through bruised ribs (+${deltaHp} HP).`,
                `Drank ${potTag} in the quiet dark, steadying my pulse (+${deltaHp} HP).`,
                `Savored ${potTag} before the next shadow stirred (+${deltaHp} HP).`,
                `Downed ${potTag} in one pull, knitting torn flesh (+${deltaHp} HP).`,
              ],
              next
            )
          : `Drained ${potTag} at full strength—a luxury, not a cure.`;
      next.lastEvent = {
        type: 'potion',
        card,
        deltaHp,
        fizzled,
        text: fizzled ? `Loaded Dice fizzled ${potTag} for half healing (+${deltaHp} HP)!` : healLine,
      };
    }
  } else if (card.type === 'shrine') {
    next.discard.push(card);
    next.shrinesUsed = (next.shrinesUsed || 0) + 1;
    if (options.shrineChoice === 'boon' && options.boonId) {
      const boon = getBoonById(options.boonId);
      if (!Array.isArray(next.activeBoons)) next.activeBoons = [];
      let replacedName = '';
      if (boon && !next.activeBoons.includes(boon.id)) {
        if (next.activeBoons.length >= MAX_ACTIVE_BOONS && options.replaceBoonId) {
          const repIdx = next.activeBoons.indexOf(options.replaceBoonId);
          if (repIdx !== -1) {
            replacedName = getBoonById(options.replaceBoonId)?.name || '';
            next.activeBoons.splice(repIdx, 1, boon.id);
          }
        } else if (next.activeBoons.length < MAX_ACTIVE_BOONS) {
          next.activeBoons.push(boon.id);
        }
      }
      next.lastEvent = {
        type: 'shrine-boon',
        card,
        boonId: boon?.id || options.boonId,
        text: boon
          ? replacedName
            ? `Swapped ${replacedName} for ${boon.name}: ${boon.desc}`
            : `Claimed Shrine Boon — ${boon.name}: ${boon.desc}`
          : 'Claimed a mysterious Sanctuary Boon.',
      };
    } else if (options.shrineChoice === 'reforge') {
      if (hasSkill(next, 'iron-knuckles')) {
        const prevHp = next.hp;
        next.hp = Math.min(next.maxHp, next.hp + 4);
        deltaHp = next.hp - prevHp;
        next.overhealShield = Math.min(6, (next.overhealShield || 0) + 2);
        next.lastEvent = {
          type: 'potion',
          card,
          deltaHp,
          text: `Iron Knuckles shattered the Sanctuary Blade for +${deltaHp} HP & +2 Shield!`,
        };
      } else if (next.weapon) {
        const prevVal = next.weapon.card.value;
        const boosted = Math.min(10, prevVal + 2);
        const gain = Math.max(0, boosted - prevVal);
        if (typeof next.weapon.card.baseValue !== 'number') {
          next.weapon.card.baseValue = prevVal;
        }
        next.weapon.card.shrineReforgeBonus = (next.weapon.card.shrineReforgeBonus || 0) + gain;
        next.weapon.card.value = boosted;
        next.weapon.card.rank = String(boosted);
        next.weapon.slain = []; // Reset durability CAP back to ANY!
        next.lastEvent = {
          type: 'shrine-reforge',
          card,
          text: `Shrine reforged your blade to DEF/ATK ${boosted} (MAX restored to ANY)!`,
        };
      } else {
        const forgedPick = pickStyledWeaponForRank(6, next.enabledWeaponStyles, next.shrinesUsed || 1, next.unlockedWeapons);
        next.weapon = {
          card: {
            id: `shrine-blade-${next.turnsTaken}`,
            suit: 'diamonds',
            value: 6,
            rank: '6',
            type: 'weapon',
            biome: card.biome || null,
            artVariant: 0,
            isBoss: false,
            customWeaponFile: forgedPick?.file || null,
            customWeaponName: forgedPick?.name || null,
            weaponStyle: forgedPick?.style || '1h-melee',
          },
          slain: [],
        };
        const forgedLabel = forgedPick?.name || 'Sanctuary Blade';
        next.lastEvent = {
          type: 'shrine-reforge',
          card,
          text: `Shrine forged ${forgedLabel} (DEF/ATK 6, MAX ANY)!`,
        };
      }
    } else {
      const prevHp = next.hp;
      const sealHealPen = getSovereignSealByLevel(next.sovereignSeal)?.mods?.shrineHealPenalty || 0;
      const targetHp = Math.max(prevHp, next.maxHp - sealHealPen);
      next.hp = targetHp;
      deltaHp = next.hp - prevHp;
      next.lastEvent = {
        type: 'shrine-heal',
        card,
        deltaHp,
        text:
          sealHealPen > 0
            ? `Shrine restored +${deltaHp} HP (${next.hp}/${next.maxHp}, Seal of Thin Balm -${sealHealPen})!`
            : `Shrine restored your vitality to Full HP (${next.maxHp}/${next.maxHp})!`,
      };
    }
  } else if (card.type === 'monster') {
    const effPower = getEffectiveMonsterPower(state, card);
    const wantsWeapon = options.mode !== 'barehanded';
    const eligible = canUseWeaponOnMonster(next.weapon, card, next.archetypeId, state);
    const usedWeapon = wantsWeapon && eligible;

    let damage;
    let chainBonus = 0;
    let vampHeal = 0;
    let gritTriggered = false;
    let shadowDodgeTriggered = false;
    let critTriggered = false;
    const multi = isMulticlassState(next);
    const ldR = getSkillRank(next, 'loaded-dice');
    const sgR = getSkillRank(next, 'shadow-gambit');
    const baseCritChance =
      ldR === 3 ? (multi ? 0.22 : 0.32) : ldR === 2 ? (multi ? 0.2 : 0.28) : ldR === 1 ? (multi ? 0.18 : 0.25) : 0;
    const bossCritBonus =
      card.isBoss && sgR > 0
        ? sgR === 3 ? (multi ? 0.12 : 0.22) : sgR === 2 ? (multi ? 0.08 : 0.18) : (multi ? 0 : 0.12)
        : 0;
    const critChance = Math.min(0.4, baseCritChance + bossCritBonus);
    const oeR = getSkillRank(next, 'overflow-elixir');
    const btR = getSkillRank(next, 'bitter-tonic');
    const overflowPen = (oeR === 3 && effPower >= 11) || (oeR >= 1 && effPower >= 12) ? 1 : 0;
    const bitterPen = btR === 3 && effPower >= 13 ? 1 : 0;
    const wbR = getSkillRank(next, 'warlord-bulwark');
    const bulwarkBlock =
      wbR > 0 && (next.monsterHitsThisRoom || 0) === 0
        ? wbR >= 2 ? (multi ? 2 : 3) : (multi ? 1 : 2)
        : 0;
    if (usedWeapon) {
      const isFresh = !next.weapon.slain || next.weapon.slain.length === 0;
      const oilBonus = isFresh && hasBoon(next, 'boon-first-strike') ? 2 : 0;
      const hhR = getSkillRank(next, 'heavy-hand');
      const hhThreshold = hhR >= 2 ? 9 : 10;
      const heavyBonus =
        hhR > 0 && effPower >= hhThreshold
          ? hhR === 3 ? (multi ? 2 : 4) : hhR === 2 ? (multi ? 2 : 3) : (multi ? 1 : 2)
          : 0;
      const bfBossBonus = card.isBoss && getSkillRank(next, 'bloodforged-edge') === 2 ? 1 : 0;
      const abR = getSkillRank(next, 'ambush-blade');
      const strikes = next.weaponStrikesThisRoom || 0;
      const ambushDelta =
        abR > 0
          ? strikes === 0
            ? abR === 3 ? (multi ? 2 : 4) : abR === 2 ? (multi ? 2 : 3) : (multi ? 1 : 2)
            : abR === 3 ? -1 : 0
          : 0;
      const salvePen = hasSkill(next, 'soothing-salve') ? -1 : 0;
      const salveStrikeBonus = next.salveNextStrikeBonus || 0;
      if (salveStrikeBonus > 0) next.salveNextStrikeBonus = 0;
      const weaponAtk = Math.max(
        1,
        next.weapon.card.value + oilBonus + heavyBonus + bfBossBonus + ambushDelta + salvePen + salveStrikeBonus
      );
      const rawDamage = Math.max(0, effPower + overflowPen + bitterPen - weaponAtk);
      damage = rawDamage > 0 ? Math.max(0, rawDamage - bulwarkBlock) : 0;
      if (rawDamage > 0) next.monsterHitsThisRoom = (next.monsterHitsThisRoom || 0) + 1;
      if (damage > 0 && critChance > 0 && skillRoll(next, card.id, 'crit') < critChance) {
        damage = 0;
        critTriggered = true;
      }
      next.weaponStrikesThisRoom = (next.weaponStrikesThisRoom || 0) + 1;
      next.weapon.slain.push({
        ...card,
        value: effPower,
        maxPenalty: activeBossPassive?.extraMaxDecay || 0,
      });
      if (damage === 0) {
        next.cleanWeaponStreak = (next.cleanWeaponStreak || 0) + 1;
        next.maxCleanWeaponStreak = Math.max(next.maxCleanWeaponStreak || 0, next.cleanWeaponStreak);
        if (hasBoon(next, 'boon-vampiric-fang') && next.hp < next.maxHp) {
          next.hp = Math.min(next.maxHp, next.hp + 1);
          vampHeal = 1;
        }
      } else {
        next.cleanWeaponStreak = 0;
      }
      if (next.hp - damage > 0) {
        next.weaponChain = (next.weaponChain || 0) + 1;
        const rawChain = getWeaponChainBonus(next.weaponChain, next.scoreMultiplier);
        chainBonus = hasBoon(next, 'boon-gilded-combo') ? Math.round(rawChain * 1.5) : rawChain;
        if (chainBonus > 0) {
          next.comboScoreBonus = (next.comboScoreBonus || 0) + chainBonus;
          if (next.isEndless) next.endlessScore = (next.endlessScore || 0) + chainBonus;
        }
      }
    } else {
      const ikRHit = getSkillRank(next, 'iron-knuckles');
      const brawlerBlock = ikRHit >= 3 ? (multi ? 3 : 4) : ikRHit > 0 ? (multi ? 2 : 3) : next.archetypeId === 'brawler' ? 3 : 0;
      const boonBlock = hasBoon(next, 'boon-iron-knuckles') ? 2 : 0;
      const totalBareBlock = Math.min(multi ? 4 : 5, brawlerBlock + boonBlock + bulwarkBlock);
      const sohR = getSkillRank(next, 'sleight-of-hand');
      const sleightPen = sohR > 0 && (next.barehandedThisRoom || 0) === 0 ? (sohR >= 2 ? 2 : 1) : 0;
      const tsR = getSkillRank(next, 'tempered-steel');
      const temperedPen = tsR === 3 ? 4 : tsR === 2 ? 3 : tsR === 1 ? 2 : 0;
      const hhBarePen = getSkillRank(next, 'heavy-hand') >= 2 ? 1 : 0;
      const dailyPen = (next.dailyModifier?.barehandedPenalty || 0) + (next.sealMods?.barehandedPenalty || 0);
      const bossBarePen = card.isBoss ? activeBossPassive?.barehandedBonusDmg || 0 : 0;
      const rawDamage = Math.max(0, effPower + overflowPen + bitterPen - totalBareBlock + sleightPen + temperedPen + hhBarePen + dailyPen + bossBarePen);
      damage = rawDamage;
      if (rawDamage > 0 || bulwarkBlock > 0) next.monsterHitsThisRoom = (next.monsterHitsThisRoom || 0) + 1;
      if (damage > 0 && critChance > 0 && skillRoll(next, card.id, 'crit') < critChance) {
        damage = 0;
        critTriggered = true;
      }
      next.barehandedThisRoom = (next.barehandedThisRoom || 0) + 1;
      next.cleanWeaponStreak = 0;
      next.weaponChain = 0;
      next.discard.push(card);
    }

    // Absorb incoming damage with Overflow Elixir / Soothing Salve shield first
    let hpDamage = damage;
    if (hpDamage > 0 && (next.overhealShield || 0) > 0) {
      const absorbed = Math.min(next.overhealShield, hpDamage);
      next.overhealShield -= absorbed;
      hpDamage -= absorbed;
    }

    // Shadow Gambit: once per dungeon, dodge a lethal hit completely (Rank III also restores +3 HP!)
    if (hpDamage >= next.hp && sgR > 0 && !next.shadowGambitUsed) {
      hpDamage = 0;
      damage = 0;
      next.shadowGambitUsed = true;
      shadowDodgeTriggered = true;
      if (sgR === 3 && next.hp < next.maxHp) {
        const prev = next.hp;
        next.hp = Math.min(next.maxHp, next.hp + 3);
        vampHeal += next.hp - prev;
      }
    }

    next.hp -= hpDamage;
    if (next.hp <= 0 && hasBoon(next, 'boon-blood-pact') && !next.gritUsed) {
      next.hp = 1;
      next.gritUsed = true;
      gritTriggered = true;
    }
    if (next.hp > 0) {
      next.monstersSlain += 1;
      next.monsterValueSlain = (next.monsterValueSlain || 0) + effPower;
      next.runXpFromMonsters = (next.runXpFromMonsters || 0) + (card.isBoss ? effPower * 2 : effPower);
      if (!usedWeapon) {
        next.barehandedKills = (next.barehandedKills || 0) + 1;
        const ikR = getSkillRank(next, 'iron-knuckles');
        if (ikR > 0) {
          const ikMult = ikR === 3 ? 2.0 : ikR === 2 ? 1.5 : 1.0;
          const unarmedBonus = Math.round(effPower * ikMult * (next.scoreMultiplier || 1));
          next.comboScoreBonus = (next.comboScoreBonus || 0) + unarmedBonus;
          if (next.isEndless) next.endlessScore = (next.endlessScore || 0) + unarmedBonus;
        }
      }
      if (card.rarity === 'mythic') next.mythicsSlain = (next.mythicsSlain || 0) + 1;
      const caR = getSkillRank(next, 'crimson-alchemist');
      if (caR > 0 && (card.isBoss || effPower >= 11) && next.hp < next.maxHp) {
        const prev = next.hp;
        const crimHeal = caR === 3 ? (multi ? 3 : 5) : caR === 2 ? (multi ? 3 : 4) : (multi ? 2 : 3);
        next.hp = Math.min(next.maxHp, next.hp + crimHeal);
        vampHeal += next.hp - prev;
      }
    }
    deltaHp = vampHeal - hpDamage;

    let croupierPhaseShift = 0;
    let croupierRetreated = false;
    if (card.isBoss && next.hp > 0) {
      const curPhase = card.croupierPhase || next.croupierPhase || 1;
      if (card.bossId === 'grand-croupier' && curPhase < 3) {
        croupierPhaseShift = curPhase + 1;
        next.croupierPhase = croupierPhaseShift;
        const nextVal = croupierPhaseShift === 2 ? 18 : 16;
        const nextTitle =
          croupierPhaseShift === 2 ? 'Phase II · The Burned Raise' : 'Phase III · The Final All-In';
        const nextPhaseCard = {
          ...card,
          id: `${card.id}-p${croupierPhaseShift}`,
          value: nextVal,
          rank: String(nextVal),
          croupierPhase: croupierPhaseShift,
          bossName: `Grand Croupier · Phase ${croupierPhaseShift === 2 ? 'II' : 'III'}`,
          bossTitle: nextTitle,
        };
        if (next.deck.length >= 4) {
          // Flee into the deck at least 4 cards deep so there is ALWAYS at least 1 full room in between!
          const insertAt = Math.min(next.deck.length, Math.max(4, Math.floor(next.deck.length * 0.45)));
          next.deck.splice(insertAt, 0, nextPhaseCard);
          croupierRetreated = true;
        } else if (next.deck.length > 0) {
          next.deck.push(nextPhaseCard);
          croupierRetreated = true;
        } else {
          // Very last room of the dungeon (empty deck): final stand in-place
          next.room[idx] = nextPhaseCard;
        }
      } else {
        next.bossDefeated = true;
        next.bossesSlainInRun = (next.bossesSlainInRun || 0) + 1;
        if (!usedWeapon) next.bossKilledBarehanded = true;
        else if (next.weapon) next.bossKilledWithWeaponAtk = next.weapon.card.value;
      }
    }

    const suitSym = card.suit === 'spades' ? '♠' : '♣';
    const monsterName = card.isBoss ? card.bossName : getCardFlavorName(card);
    const label = card.isBoss
      ? `${monsterName} (Boss ${effPower})`
      : `${monsterName} (${card.rank}${suitSym})`;
    const wepName = usedWeapon && next.weapon?.card ? `${getCardFlavorName(next.weapon.card)} (${next.weapon.card.rank}♦)` : '';
    const wepStyle = usedWeapon && next.weapon?.card ? getWeaponCardStyle(next.weapon.card) : '1h-melee';
    const chainTag = chainBonus ? ` [${next.weaponChain}× Blade Chain +${chainBonus}]` : '';
    let combatLine;
    if (card.isBoss && next.hp > 0) {
      combatLine = usedWeapon
        ? getWeaponStyleCombatLine({
            style: wepStyle,
            weaponName: wepName,
            monsterLabel: label,
            damage,
            isBoss: true,
            chainTag,
            pickLine: (lines) => pickAdventureLine(lines, next),
          })
        : `Brought ${label} crashing down with bare fists and sheer nerve (-${damage} HP)!`;
    } else if (usedWeapon) {
      combatLine = getWeaponStyleCombatLine({
        style: wepStyle,
        weaponName: wepName,
        monsterLabel: label,
        damage,
        isBoss: false,
        chainTag,
        pickLine: (lines) => pickAdventureLine(lines, next),
      });
    } else {
      combatLine = pickAdventureLine(
        [
          `Fought ${label} barehanded, taking the brunt on bruised knuckles (-${damage} HP).`,
          `Kept steel sheathed and brawled ${label} down with bare fists (-${damage} HP).`,
          `Wrestled ${label} into the flagstones unarmed—painful, but my blade stays keen (-${damage} HP).`,
          `Met ${label} with iron nerve and bare hands (-${damage} HP).`,
        ],
        next
      );
    }
    next.lastEvent = {
      type: usedWeapon ? 'combat-weapon' : 'combat-bare',
      card,
      damage,
      deltaHp,
      usedWeapon,
      isBoss: card.isBoss,
      weaponChain: usedWeapon ? next.weaponChain || 0 : 0,
      chainBonus,
      vampHeal,
      gritTriggered,
      shadowDodgeTriggered,
      croupierPhaseShift,
      critTriggered,
      text: croupierPhaseShift === 2
        ? croupierRetreated
          ? `The Grand Croupier vanishes into the smoke — he will return deeper in the deck for PHASE II: THE BURNED RAISE (Power 18)!`
          : `The Grand Croupier laughs through the smoke — PHASE II: THE BURNED RAISE (Power 18)!`
        : croupierPhaseShift === 3
        ? croupierRetreated
          ? `The Grand Croupier’s golden mask cracks as he retreats — PHASE III: THE FINAL ALL-IN (Power 16) awaits below!`
          : `The Grand Croupier’s golden mask cracks — PHASE III: THE FINAL ALL-IN (Power 16)!`
        : shadowDodgeTriggered
        ? `Shadow Gambit! Slipped past a lethal blow from ${label} for 0 damage!`
        : critTriggered
        ? `Loaded Dice Crit! Vanquished ${label} for 0 damage!${chainTag}`
        : gritTriggered
        ? `${combatLine} Scoundrel’s Grit held death at bay (1 HP)!`
        : vampHeal > 0
        ? `${combatLine} (+${vampHeal} HP)`
        : combatLine,
    };
  }

  if (next.hp > 0) {
    next.cardsCleared = (next.cardsCleared || 0) + 1;
    if (card.type === 'monster') {
      const waveMult = next.isEndless ? 1 + ((next.waveNumber || 1) - 1) * 0.2 : 1;
      const diffMult = next.isEndless ? next.scoreMultiplier || 1.0 : 1.0;
      const rarityBonus = card.isBoss ? 300 : card.rarity === 'mythic' ? 150 : card.rarity === 'rare' ? 60 : 0;
      const killPts = Math.round((card.value * (next.isEndless ? 18 : 15) * waveMult + rarityBonus) * diffMult);
      next.endlessScore = (next.endlessScore || 0) + killPts;
      if (next.lastEvent) {
        next.lastEvent.killPoints = killPts;
      }
    }
  }

  // Endless Mode: seamlessly replenish an infinite stack of fresh cards when deck dips below 12!
  if (next.isEndless && next.hp > 0 && next.deck.length < 12) {
    appendEndlessWave(next);
  }

  // Live score update
  next.score = calculateScore(next);

  if (next.lastEvent?.text) {
    appendJournal(next, next.lastEvent.type, next.lastEvent.text);
    if (
      (next.lastEvent.type === 'combat-weapon' || next.lastEvent.type === 'combat-bare') &&
      next.hp > 0 &&
      !next.lastEvent.croupierPhaseShift
    ) {
      const gearQuip = pickGearCombatLine(
        next.equippedGear,
        next.playerName,
        card.isBoss ? card.bossName : getCardFlavorName(card),
        (next.monstersSlain || 0) + (next.roomNumber || 1) * 3
      );
      if (gearQuip) {
        appendJournal(next, 'info', gearQuip);
      }
    }
  }

  // Check defeat immediately
  if (next.hp <= 0) {
    next.status = 'lost';
    next.score = calculateScore(next);
    appendJournal(next, 'defeat', `Fell in the dark on Encounter ${next.roomNumber} (Final Score: ${next.score.toLocaleString()}).`);
    next.updatedAt = Date.now();
    return { state: next, ok: true, deltaHp };
  }

  // Check if encounter transition or win should happen
  // Official rule: When 1 card remains in the encounter AND deck still has cards,
  // carry that 1 card over in its slot and deal 3 new cards into the empty slots.
  const activeCount = getActiveRoomCards(next.room).length;
  if (activeCount === 1 && next.deck.length > 0) {
    const progressed = dealRoom(next);
    progressed.lastEvent = next.lastEvent;
    return { state: progressed, ok: true, deltaHp, roomAdvanced: true };
  }

  // If deck is empty and encounter is empty -> Victory!
  const checked = checkEndCondition(next);
  checked.updatedAt = Date.now();
  return { state: checked, ok: true, deltaHp };
}

export function checkEndCondition(state) {
  if (state.status !== 'playing') return state;

  if (state.hp <= 0) {
    state.status = 'lost';
    state.score = calculateScore(state);
    return state;
  }

  if (!state.isEndless && state.deck.length === 0 && getActiveRoomCards(state.room).length === 0) {
    state.status = 'won';
    if (state.boss) {
      state.bossDefeated = true;
    }
    state.score = calculateScore(state);
    appendJournal(state, 'victory', `Conquered ${state.dungeonName} with ${state.hp}/${state.maxHp} HP remaining (Final Score: ${state.score.toLocaleString()}).`);
    return state;
  }

  return state;
}

export function appendEndlessWave(state) {
  const nextWave = (state.waveNumber || 1) + 1;
  state.waveNumber = nextWave;
  const rng = createSeededRng(`${state.dungeonId}:${state.seed}:wave:${nextWave}`);
  const cfg = getEndlessWaveConfig(nextWave);
  const waveBossPower = state.puristMode ? 14 : cfg.bossPower;
  const faceBoost = state.puristMode ? 0 : cfg.faceCardBonus;
  const regBoost = state.puristMode ? 0 : cfg.regularMonsterBonus || 0;

  let waveDeck = createStandardDeck(
    cfg.boss,
    rng,
    'rift',
    waveBossPower,
    nextWave,
    `w${nextWave}-`,
    faceBoost,
    regBoost
  );
  const waveStyles = normalizeEnabledWeaponStyles(state.enabledWeaponStyles);
  waveDeck.forEach((c, idx) => {
    if (c && c.type === 'weapon') {
      const pick = pickStyledWeaponForRank(c.value, waveStyles, (c.artVariant || 0) + idx + nextWave * 7, state.unlockedWeapons);
      if (pick) {
        c.customWeaponFile = pick.file;
        c.customWeaponName = pick.name;
        c.weaponStyle = pick.style;
      }
    }
  });
  const bossIdx = waveDeck.findIndex((c) => c.isBoss);
  const [bossCard] = waveDeck.splice(bossIdx, 1);
  waveDeck = shuffle(waveDeck, rng);
  // Place wave boss in the final ~12 cards of the wave
  const minPos = Math.max(0, waveDeck.length - 12);
  const insertPos = minPos + Math.floor(rng() * (waveDeck.length - minPos + 1));
  waveDeck.splice(insertPos, 0, bossCard);
  if (!state.puristMode) {
    waveDeck = smoothDeckClumps(waveDeck);
  }
  state.boss = { ...cfg.boss };

  const waveShrines = state.puristMode ? 0 : typeof state.shrinePerWave === 'number' ? state.shrinePerWave : 2;
  for (let s = 0; s < waveShrines; s++) {
    const shrineCard = {
      id: `w${nextWave}-shrine-${s + 1}`,
      suit: 'shrine',
      value: 0,
      rank: '✦',
      type: 'shrine',
      rarity: 'common',
      biome: cfg.biome,
      artVariant: 0,
      isBoss: false,
      bossName: null,
      bossTitle: null,
      bossArtKey: null,
    };
    const segSize = Math.floor((waveDeck.length - 6) / Math.max(1, waveShrines));
    const pos = 5 + s * segSize + Math.floor(rng() * Math.max(3, segSize - 1));
    waveDeck.splice(Math.min(waveDeck.length, pos), 0, shrineCard);
  }

  state.deck.push(...waveDeck);

  // Between-Wave Breather in Regular Unbound Rift: recover up to +4 HP on wave transition
  if (!state.puristMode && state.hp > 0 && state.hp < state.maxHp) {
    const breatherHeal = Math.min(4, state.maxHp - state.hp);
    state.hp += breatherHeal;
    state.lastWaveBreatherHeal = breatherHeal;
    appendJournal(state, 'heal', `Wave ${nextWave} begins — caught your breath between vaults (+${breatherHeal} HP).`);
  } else {
    state.lastWaveBreatherHeal = 0;
    appendJournal(state, 'info', `Wave ${nextWave} begins — the Unbound Rift shifts around you.`);
  }

  return state;
}

export function calculateScore(state) {
  if (state.isEndless) {
    return Math.max(0, Math.round(state.endlessScore || 0));
  }
  // Rewarding, always-positive Roguelike Dungeon Score:
  // - Cards Cleared: +10 each
  // - Monsters Slain: +15 per monster strength point (e.g. Ace 14 = +210)
  // - Boss Defeated Bonus: +300
  // - Dungeon Victory Bonus: +500 + (35 * remaining HP) + (25 * final potion if ending at 20 HP on a potion)
  const cardsPts = (state.cardsCleared || 0) * 10;
  const monsterPts =
    typeof state.monsterValueSlain === 'number'
      ? state.monsterValueSlain * 15
      : (state.monstersSlain || 0) * 80;
  const bossPts = state.bossDefeated ? 300 : 0;

  let victoryPts = 0;
  if (state.status === 'won') {
    victoryPts = 500 + Math.max(0, state.hp) * 35;
    if (
      state.hp === state.maxHp &&
      state.lastCardResolved &&
      state.lastCardResolved.type === 'potion'
    ) {
      victoryPts += state.lastCardResolved.value * 25;
    }
  }

  const mult = state.scoreMultiplier || 1.0;
  return Math.max(0, Math.round((cardsPts + monsterPts + bossPts + victoryPts) * mult) + Math.round(state.comboScoreBonus || 0));
}

export function getCardsRemainingCount(state) {
  return (state.deck?.length || 0) + getActiveRoomCards(state.room).length;
}

function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}
