// Zero-Stat 4-Slot Roleplay Equipment System (Pure Flavor, Comedy & Field Journal Vignettes!)
// Max 4 items equipped simultaneously: 1 Footwear, 1 Amulet, 1 Gloves, 1 Attire.

export const GEAR_SLOTS = [
  { id: 'footwear', name: 'Footwear', icon: 'flee' },
  { id: 'amulet', name: 'Amulet', icon: 'sparkle' },
  { id: 'gloves', name: 'Gloves', icon: 'fist' },
  { id: 'attire', name: 'Attire', icon: 'shield' },
];

export const ROLEPLAY_GEAR = [
  // ---- FOOTWEAR (3) ----
  {
    id: 'gear-brass-shoes',
    slot: 'footwear',
    name: 'Brass-Capped Shoes',
    icon: 'flee',
    cost: 70,
    lore: 'Sturdy dungeon boots reinforced with mirror-polished brass toes. Terrible for stealth, legendary for puns.',
    combatLines: [
      '{name} kicked some brass — {monster} groaned as it went down.',
      '{name} delivered a gleaming brass-toed punt that sent {monster} skidding across the flagstones.',
    ],
    interludeLines: [
      '{name} paused to buff a scuff off the Brass-Capped Shoes before stepping into the next dark corridor.',
      'The rhythmic clack of {name}’s Brass-Capped Shoes echoed dramatically down the vault.',
    ],
  },
  {
    id: 'gear-jester-slippers',
    slot: 'footwear',
    name: 'Squeaky Jester Slippers',
    icon: 'flee',
    cost: 65,
    lore: 'Curled crimson velvet slippers with tiny brass bells. Every heroic step is accompanied by a cheerful squeak.',
    combatLines: [
      'Squeak-squeak-CRUNCH! {name} finished {monster} to the tune of jingling slipper bells.',
      '{monster} was visibly offended to be felled by someone wearing Squeaky Jester Slippers.',
    ],
    interludeLines: [
      '{name} tried to tiptoe past a sleeping gargoyle; the Squeaky Jester Slippers betrayed the mood with three cheerful squeaks.',
      'Between chambers, {name} practiced a jaunty little heel-click in the torchlight.',
    ],
  },
  {
    id: 'gear-velvet-loafers',
    slot: 'footwear',
    name: 'Velvet House Loafers',
    icon: 'flee',
    cost: 85,
    lore: 'Absurdly cozy monogrammed burgundy indoor loafers. Why crawl a cursed crypt in uncomfortable boots?',
    combatLines: [
      '{name} dispatched {monster} without even creasing the Velvet House Loafers.',
      '{name} stepped delicately over {monster}’s remains to keep the velvet spotless.',
    ],
    interludeLines: [
      '{name} shuffled comfortably into the next room, grateful for plush arch support in a cursed dungeon.',
      '{name} shook a tiny pebble out of the Velvet House Loafers and sighed in deep contentment.',
    ],
  },

  // ---- AMULETS / NECKLACES (3) ----
  {
    id: 'gear-amulet-chill',
    slot: 'amulet',
    name: 'Amulet of Chill',
    icon: 'sparkle',
    cost: 90,
    lore: 'A pale jade pendant humming with absolute, unbothered serenity. Radiates faint lavender candle energy.',
    combatLines: [
      '{name} dealt with {monster} calmly, pulse never rising above a lazy hum.',
      'Guided by the Amulet of Chill, {name} ended {monster} with a polite, unhurried sigh.',
    ],
    interludeLines: [
      '{name} rolled out a bedroll, lit a scented candle, and took a quick nap before adventuring further.',
      '{name} sat cross-legged by a sputtering torch for five minutes of deep breathing before opening the next door.',
    ],
  },
  {
    id: 'gear-lucky-spoon',
    slot: 'amulet',
    name: 'Lucky Soup Spoon',
    icon: 'sparkle',
    cost: 60,
    lore: 'A tarnished tavern silver soup spoon hung proudly on a leather cord. Brings zero mechanical luck and infinite confidence.',
    combatLines: [
      '{name} tapped the Lucky Soup Spoon for good fortune and bowled {monster} straight over.',
      '{monster} stared in disbelief at {name}’s Lucky Soup Spoon right up until the final blow.',
    ],
    interludeLines: [
      '{name} checked the Lucky Soup Spoon’s reflection to make sure their hair still looked heroic.',
      'Between skirmishes, {name} idly wondered if the vault kitchen had any decent stew left.',
    ],
  },
  {
    id: 'gear-critique-monocle',
    slot: 'amulet',
    name: 'Critique Monocle',
    icon: 'sparkle',
    cost: 95,
    lore: 'An antique brass jeweler’s monocle on a fine gold chain, worn solely to judge dungeon masonry and monster posture.',
    combatLines: [
      '{name} squinted through the Critique Monocle, rated {monster}’s footwork a 3/10, and ended the fight.',
      '“Derivative,” {name} murmured through the Critique Monocle as {monster} toppled.',
    ],
    interludeLines: [
      '{name} raised the Critique Monocle to inspect a vaulted ceiling fresco, muttering about sloppy grouting.',
      '{name} polished the Critique Monocle on a sleeve and judged the ambient dungeon lighting “passably brooding.”',
    ],
  },

  // ---- GLOVES (3) ----
  {
    id: 'gear-oven-mitts',
    slot: 'gloves',
    name: 'Quilted Oven Mitts',
    icon: 'fist',
    cost: 70,
    lore: 'Thick patchwork baker’s mitts lightly dusted with flour. Surprisingly dignified in a darkened crypt.',
    combatLines: [
      '{name} served {monster} a piping-hot defeat straight out of the Quilted Oven Mitts.',
      '{monster} went down to a muffled, flour-dusted wallop from {name}’s Quilted Oven Mitts.',
    ],
    interludeLines: [
      '{name} clapped the Quilted Oven Mitts together, releasing a tiny dramatic cloud of dungeon-baked flour.',
      '{name} adjusted the Quilted Oven Mitts—snug, warm, and completely immune to drafty stone corridors.',
    ],
  },
  {
    id: 'gear-duelling-gloves',
    slot: 'gloves',
    name: 'White Duelling Gloves',
    icon: 'fist',
    cost: 85,
    lore: 'Immaculate white silk gloves reserved for formal challenges, dramatic slaps, and impeccable manners.',
    combatLines: [
      '{name} flicked a White Duelling Glove across {monster}’s pride before finishing the bout.',
      '{name} bowed crisply in White Duelling Gloves as {monster} conceded the floor.',
    ],
    interludeLines: [
      '{name} snapped the cuffs of the White Duelling Gloves crisp and neat before crossing the threshold.',
      '{name} brushed a single speck of crypt dust from the White Duelling Gloves with aristocratic poise.',
    ],
  },
  {
    id: 'gear-tinker-mitts',
    slot: 'gloves',
    name: 'Tinkerer’s Fingerless Mitts',
    icon: 'fist',
    cost: 75,
    lore: 'Grease-stained leather mitts adorned with tiny decorative brass gears that spin whenever you gesture dramatically.',
    combatLines: [
      'Tiny brass gears whirred on {name}’s knuckles as {monster} hit the stones.',
      '{name} wound a knuckle-gear with a satisfying click and dismantled {monster}’s stance.',
    ],
    interludeLines: [
      '{name} oiled a squeaky miniature gear on the Tinkerer’s Fingerless Mitts while listening for footsteps.',
      '{name} absentmindedly fidgeted with the brass knuckle-cogs before drawing the next hand.',
    ],
  },

  // ---- ATTIRE / CLOTHES (3) ----
  {
    id: 'gear-silk-bathrobe',
    slot: 'attire',
    name: 'Silk Dungeon Bathrobe',
    icon: 'shield',
    cost: 105,
    lore: 'Plush royal burgundy velvet lounging robe with golden braided belt. Peak late-night delver couture.',
    combatLines: [
      '{name} swept the Silk Dungeon Bathrobe aside with theatrical flair and dropped {monster}.',
      'Tassels flying, {name} vanquished {monster} in effortless lounging comfort.',
    ],
    interludeLines: [
      '{name} retied the golden sash of the Silk Dungeon Bathrobe—drafty crypts have nothing on burgundy velvet.',
      'Between rooms, {name} tucked both hands into the deep bathrobe pockets and strolled like they owned the castle.',
    ],
  },
  {
    id: 'gear-knave-apron',
    slot: 'attire',
    name: 'Tavern Chef’s Apron',
    icon: 'shield',
    cost: 80,
    lore: 'A stout linen kitchen apron with a wooden tasting ladle tucked into the front pocket.',
    combatLines: [
      '“Order up!” {name} called over the Tavern Chef’s Apron as {monster} hit the flagstones.',
      '{name} wiped their hands on the Tavern Chef’s Apron—{monster} was thoroughly cooked.',
    ],
    interludeLines: [
      '{name} patted the wooden ladle in the Tavern Chef’s Apron pocket and hummed a tavern supper tune.',
      '{name} critiqued the aroma of the dungeon air as “needs garlic and a pinch of salt.”',
    ],
  },
  {
    id: 'gear-croupier-coat',
    slot: 'attire',
    name: 'Velvet Croupier Coat',
    icon: 'shield',
    cost: 110,
    lore: 'A tailored obsidian tailcoat with antique gold lapels and a fresh crimson rose pinned to the chest.',
    combatLines: [
      '{name} straightened the Velvet Croupier Coat’s lapels as {monster} folded its final hand.',
      '“House rules,” {name} remarked in the Velvet Croupier Coat, sweeping {monster} off the table.',
    ],
    interludeLines: [
      '{name} adjusted the crimson lapel rose on the Velvet Croupier Coat and practiced a flawless card flourish.',
      '{name} paused by a cracked mirror to admire the sharp obsidian tailoring before descending deeper.',
    ],
  },
];

export function getRoleplayGearById(id) {
  return ROLEPLAY_GEAR.find((g) => g.id === id) || null;
}

export function normalizeEquippedGear(raw, ownedIds = []) {
  const owned = new Set(Array.isArray(ownedIds) ? ownedIds : []);
  const src = raw && typeof raw === 'object' ? raw : {};
  const out = { footwear: null, amulet: null, gloves: null, attire: null };
  for (const slot of GEAR_SLOTS) {
    const gid = src[slot.id];
    const item = gid ? getRoleplayGearById(gid) : null;
    if (item && item.slot === slot.id && owned.has(item.id)) {
      out[slot.id] = item.id;
    }
  }
  return out;
}

/**
 * Returns 3 rotating unowned roleplay gear items for Vesper's Shop based on Knave Level.
 */
export function getVesperRotatingGearStock(level = 1, ownedIds = []) {
  const owned = new Set(Array.isArray(ownedIds) ? ownedIds : []);
  const unowned = ROLEPLAY_GEAR.filter((g) => !owned.has(g.id));
  if (unowned.length <= 3) return unowned;
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  const offset = (lv * 3) % unowned.length;
  const stock = [];
  for (let i = 0; i < 3; i++) {
    stock.push(unowned[(offset + i) % unowned.length]);
  }
  return stock;
}

/**
 * Deterministic 22% chance on conquering a dungeon to drop an unowned roleplay gear curio!
 */
export function rollDungeonGearDrop(profile, seedStr = '') {
  const owned = new Set(Array.isArray(profile?.ownedGear) ? profile.ownedGear : []);
  const unowned = ROLEPLAY_GEAR.filter((g) => !owned.has(g.id));
  if (unowned.length === 0) return null;
  let hash = 2166136261;
  const key = `${seedStr}:${profile?.dungeonsCleared || 0}:${owned.size}`;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const roll = ((hash >>> 0) % 100) / 100;
  if (roll >= 0.22) return null;
  const idx = ((hash >>> 8) % unowned.length + unowned.length) % unowned.length;
  return unowned[idx];
}

export function pickGearCombatLine(equippedGear, playerName, monsterName, seedNum = 0) {
  if (!equippedGear || typeof equippedGear !== 'object') return null;
  const items = Object.values(equippedGear)
    .map((id) => (id ? getRoleplayGearById(id) : null))
    .filter((g) => g && Array.isArray(g.combatLines) && g.combatLines.length > 0);
  if (items.length === 0) return null;
  const n = Math.abs(Math.floor(Number(seedNum) || 0));
  // Trigger on ~18% of kills so it stays charming and never repetitive
  if (n % 11 !== 2 && n % 11 !== 7) return null;
  const step = Math.floor(n / 5);
  const item = items[step % items.length];
  const tpl = item.combatLines[Math.floor(step / items.length) % item.combatLines.length];
  const who = (playerName || '').trim() || 'Knave';
  return tpl.replace(/\{name\}/g, who).replace(/\{monster\}/g, monsterName || 'the foe');
}

export function pickGearInterludeLine(equippedGear, playerName, seedNum = 0) {
  if (!equippedGear || typeof equippedGear !== 'object') return null;
  const items = Object.values(equippedGear)
    .map((id) => (id ? getRoleplayGearById(id) : null))
    .filter((g) => g && Array.isArray(g.interludeLines) && g.interludeLines.length > 0);
  if (items.length === 0) return null;
  const n = Math.abs(Math.floor(Number(seedNum) || 0));
  // Trigger roughly every 4th encounter, cycling cleanly across all equipped pieces!
  if (n % 4 !== 1) return null;
  const occurrence = Math.floor(n / 4);
  const item = items[occurrence % items.length];
  const tpl = item.interludeLines[Math.floor(occurrence / items.length) % item.interludeLines.length];
  const who = (playerName || '').trim() || 'Knave';
  return tpl.replace(/\{name\}/g, who);
}
