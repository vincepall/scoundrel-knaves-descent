// Zero-Stat 4-Slot Roleplay Equipment System (Fantasy RPG & Comedy Field Journal Vignettes)
// Max 4 items equipped simultaneously: 1 Footwear, 1 Amulet, 1 Gloves, 1 Attire.
// Each item carries a `tone`: 'fantasy' (serious dark-fantasy RPG) or 'comedy' (whimsical humor).

export const GEAR_SLOTS = [
  { id: 'footwear', name: 'Footwear', icon: 'flee' },
  { id: 'amulet', name: 'Amulet', icon: 'sparkle' },
  { id: 'gloves', name: 'Gloves', icon: 'fist' },
  { id: 'attire', name: 'Attire', icon: 'shield' },
];

export const ROLEPLAY_GEAR = [
  // ==================== FOOTWEAR (7: 4 Fantasy RPG · 3 Comedy) ====================
  {
    id: 'gear-ranger-boots',
    slot: 'footwear',
    tone: 'fantasy',
    name: 'Moss-Tread Ranger Boots',
    icon: 'flee',
    cost: 75,
    lore: 'Supple elk-hide boots stitched with silent sinew. Built for mossy crypts and unseen approaches.',
    combatLines: [
      '{name} glided across the flagstones in Moss-Tread Ranger Boots, striking {monster} before it could turn.',
      'Not a pebble shifted beneath {name}’s Moss-Tread Ranger Boots as {monster} fell.',
    ],
    interludeLines: [
      '{name} knelt to read faint claw-marks in the dust, silent in Moss-Tread Ranger Boots.',
      'Moving like mist over damp stone, {name} slipped into the next chamber without a sound.',
    ],
  },
  {
    id: 'gear-iron-greaves',
    slot: 'footwear',
    tone: 'fantasy',
    name: 'Ashen Knight’s Greaves',
    icon: 'flee',
    cost: 90,
    lore: 'Blackened steel shin-guards scarred by old sieges. Every stride rings with iron resolve.',
    combatLines: [
      'Planted firm in Ashen Knight’s Greaves, {name} weathered the clash and brought {monster} down.',
      'The heavy ring of {name}’s Ashen Knight’s Greaves sealed {monster}’s fate on the stone floor.',
    ],
    interludeLines: [
      'The measured tramp of {name}’s Ashen Knight’s Greaves echoed like a war-bell down the vaulted hall.',
      '{name} tightened a leather greave-strap in the torchlight and marched steadily deeper.',
    ],
  },
  {
    id: 'gear-shadow-wraps',
    slot: 'footwear',
    tone: 'fantasy',
    name: 'Nightstalker Footwraps',
    icon: 'flee',
    cost: 80,
    lore: 'Charcoal linen bindings favored by vault-breakers and rooftop thieves. Leaves no trail in the ash.',
    combatLines: [
      '{name} pivoted on Nightstalker Footwraps, slipping inside {monster}’s guard for the finishing blow.',
      'Swift as a gutter-shadow, {name} circled {monster} and ended the bout in silence.',
    ],
    interludeLines: [
      '{name} hugged the dark colonnade in Nightstalker Footwraps, listening for the scrape of patrols ahead.',
      'Testing each loose flagstone with a deft toe, {name} crossed the threshold unseen.',
    ],
  },
  {
    id: 'gear-pilgrim-boots',
    slot: 'footwear',
    tone: 'fantasy',
    name: 'Wayfarer’s Pilgrim Boots',
    icon: 'flee',
    cost: 65,
    lore: 'Road-worn leather boots stamped with a faded crossroads sigil. They have outlasted three empires.',
    combatLines: [
      '{name} held hard-won ground in Wayfarer’s Pilgrim Boots and laid {monster} to rest.',
      'Steady as a mountain road, {name} stood firm against {monster}’s charge and prevailed.',
    ],
    interludeLines: [
      '{name} shook gray crypt-ash from the Wayfarer’s Pilgrim Boots and pressed onward down the descent.',
      'A hundred leagues behind, a hundred chambers ahead—{name}’s pilgrim boots knew only one direction.',
    ],
  },
  {
    id: 'gear-brass-shoes',
    slot: 'footwear',
    tone: 'comedy',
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
    tone: 'comedy',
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
    tone: 'comedy',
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

  // ==================== AMULETS (7: 4 Fantasy RPG · 3 Comedy) ====================
  {
    id: 'gear-moonstone-locket',
    slot: 'amulet',
    tone: 'fantasy',
    name: 'Silver Moonstone Locket',
    icon: 'sparkle',
    cost: 85,
    lore: 'A hinged silver locket holding a pale lunar shard that turns ice-cold in the presence of the dead.',
    combatLines: [
      'The Silver Moonstone Locket flared cold against {name}’s chest as {monster} crumpled into shadow.',
      'Under the pale glint of the Silver Moonstone Locket, {name} ended {monster}’s restless vigil.',
    ],
    interludeLines: [
      '{name} touched the Silver Moonstone Locket—cold as winter glass, warning of dark company ahead.',
      'In the quiet between vaults, {name} opened the Silver Moonstone Locket for a fleeting breath of calm.',
    ],
  },
  {
    id: 'gear-ember-pendant',
    slot: 'amulet',
    tone: 'fantasy',
    name: 'Hearth-Ember Talisman',
    icon: 'sparkle',
    cost: 95,
    lore: 'A caged coal from an ancient smithy that glows with a stubborn orange pulse against the crypt chill.',
    combatLines: [
      'Sparks danced inside {name}’s Hearth-Ember Talisman as {monster} was beaten back into the dark.',
      'Warmed by the Hearth-Ember Talisman, {name} pressed the attack until {monster} broke.',
    ],
    interludeLines: [
      '{name} cupped the Hearth-Ember Talisman in one palm, driving the damp grave-chill from tired fingers.',
      'A faint orange ember pulsed at {name}’s throat, refusing to die even in the deepest vault.',
    ],
  },
  {
    id: 'gear-raven-signet',
    slot: 'amulet',
    tone: 'fantasy',
    name: 'Raven’s Oath Medallion',
    icon: 'sparkle',
    cost: 90,
    lore: 'An oxidized pewter talisman bearing a three-eyed crow—the quiet token of lone sellswords.',
    combatLines: [
      'True to the Raven’s Oath Medallion, {name} asked no quarter and gave {monster} none.',
      'The iron crow at {name}’s collar caught the torchlight as {monster} hit the flagstones.',
    ],
    interludeLines: [
      '{name} thumbed the worn edge of the Raven’s Oath Medallion, swearing to see the sun again.',
      'Sellswords live by steel and nerve—{name} checked the Raven’s Oath Medallion and stepped forward.',
    ],
  },
  {
    id: 'gear-lantern-charm',
    slot: 'amulet',
    tone: 'fantasy',
    name: 'Scribe’s Lantern Charm',
    icon: 'sparkle',
    cost: 70,
    lore: 'A miniature brass lantern etched with Vesper’s ink-mark. Its tiny pendulum sways toward hidden doors.',
    combatLines: [
      'The Scribe’s Lantern Charm swung sharply on its chain as {name} cut {monster} down.',
      '{name}’s Scribe’s Lantern Charm chimed once—another name struck cleanly from the Ledger.',
    ],
    interludeLines: [
      '{name} watched the Scribe’s Lantern Charm sway gently toward a drafts-ridden archway ahead.',
      'By the tiny brass gleam of the Scribe’s Lantern Charm, {name} noted the chamber’s markings for Vesper.',
    ],
  },
  {
    id: 'gear-amulet-chill',
    slot: 'amulet',
    tone: 'comedy',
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
    tone: 'comedy',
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
    tone: 'comedy',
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

  // ==================== GLOVES (7: 4 Fantasy RPG · 3 Comedy) ====================
  {
    id: 'gear-runed-gauntlets',
    slot: 'gloves',
    tone: 'fantasy',
    name: 'Oathkeeper’s Steel Gauntlets',
    icon: 'fist',
    cost: 95,
    lore: 'Articulated dark-iron gauntlets inlaid with hairline silver wards. Forged to grip steel through any storm.',
    combatLines: [
      'Clad in Oathkeeper’s Steel Gauntlets, {name} drove {monster} back with iron certainty.',
      'Silver wards glinted across {name}’s Oathkeeper’s Steel Gauntlets as {monster} fell.',
    ],
    interludeLines: [
      '{name} flexed the articulated plates of the Oathkeeper’s Steel Gauntlets, testing the grip before the next room.',
      'Steel clicked softly against steel as {name} readied their stance at the chamber door.',
    ],
  },
  {
    id: 'gear-archer-bracer',
    slot: 'gloves',
    tone: 'fantasy',
    name: 'Yew-Wood Archer’s Bracer',
    icon: 'fist',
    cost: 75,
    lore: 'Oiled deer-leather shooting gloves paired with a carved yew wrist-guard. Built for steady hands under fire.',
    combatLines: [
      'With a marksman’s calm in the Yew-Wood Archer’s Bracer, {name} found {monster}’s blind spot cleanly.',
      '{name}’s hand never trembled in the Yew-Wood Archer’s Bracer as {monster} dropped.',
    ],
    interludeLines: [
      '{name} checked the leather laces on the Yew-Wood Archer’s Bracer and measured the sightlines ahead.',
      'Steady breathing, steady wrists—{name} adjusted the yew bracer before pushing deeper into the dark.',
    ],
  },
  {
    id: 'gear-apothecary-gloves',
    slot: 'gloves',
    tone: 'fantasy',
    name: 'Alchemist’s Waxed Gloves',
    icon: 'fist',
    cost: 80,
    lore: 'Stain-darkened calfskin gloves smelling faintly of sage, myrrh, and bitter tonic.',
    combatLines: [
      'With clinical precision in Alchemist’s Waxed Gloves, {name} neutralized {monster} without wasted motion.',
      '{name}’s Alchemist’s Waxed Gloves turned aside {monster}’s venom and finished the encounter.',
    ],
    interludeLines: [
      '{name} sniffed a strange residue on the dungeon wall through Alchemist’s Waxed Gloves and shook their head.',
      'The faint scent of crushed sage lingered on {name}’s waxed gloves, cutting through the stale crypt air.',
    ],
  },
  {
    id: 'gear-silk-spellwraps',
    slot: 'gloves',
    tone: 'fantasy',
    name: 'Star-Woven Spellwraps',
    icon: 'fist',
    cost: 90,
    lore: 'Indigo silk hand-bindings embroidered with constellations that shimmer faintly whenever magic is near.',
    combatLines: [
      'Silver threads along {name}’s Star-Woven Spellwraps flared briefly as {monster} unraveled.',
      'Tracing an arcane arc with Star-Woven Spellwraps, {name} sealed {monster}’s defeat.',
    ],
    interludeLines: [
      'The constellations on {name}’s Star-Woven Spellwraps shimmered faintly in the gloom of the next corridor.',
      '{name} re-wound a loose indigo ribbon around their knuckles, feeling the vault’s old magic hum.',
    ],
  },
  {
    id: 'gear-oven-mitts',
    slot: 'gloves',
    tone: 'comedy',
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
    tone: 'comedy',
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
    tone: 'comedy',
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

  // ==================== ATTIRE (7: 5 Fantasy RPG · 2 Comedy) ====================
  {
    id: 'gear-traveler-cloak',
    slot: 'attire',
    tone: 'fantasy',
    name: 'Weathered Storm-Cloak',
    icon: 'shield',
    cost: 90,
    lore: 'A heavy charcoal wool mantle pinned with an iron brooch, smelling faintly of pine rain and woodsmoke.',
    combatLines: [
      '{name} swept the Weathered Storm-Cloak wide to mask the strike and brought {monster} down.',
      'Beneath the billowing shadow of the Weathered Storm-Cloak, {name} ended {monster}’s lunge.',
    ],
    interludeLines: [
      '{name} pulled the Weathered Storm-Cloak tighter around their shoulders against the vault’s cold draft.',
      'The faint scent of rain and campfire clung to {name}’s storm-cloak—a reminder of the world above.',
    ],
  },
  {
    id: 'gear-inquisitor-coat',
    slot: 'attire',
    tone: 'fantasy',
    name: 'Crypt-Warden’s Greatcoat',
    icon: 'shield',
    cost: 110,
    lore: 'A high-collared dark leather longcoat lined with faded crimson silk and tarnished silver clasps.',
    combatLines: [
      'Silver clasps flashed along {name}’s Crypt-Warden’s Greatcoat as {monster} fell silent.',
      'Standing tall in the Crypt-Warden’s Greatcoat, {name} passed final judgment on {monster}.',
    ],
    interludeLines: [
      '{name} turned up the high collar of the Crypt-Warden’s Greatcoat and stepped into the torchlit gloom.',
      'The long hem of the Crypt-Warden’s Greatcoat whispered across ancient flagstones as {name} advanced.',
    ],
  },
  {
    id: 'gear-nomad-shawl',
    slot: 'attire',
    tone: 'fantasy',
    name: 'Dune-Strider’s Linen Mantle',
    icon: 'shield',
    cost: 85,
    lore: 'Sun-bleached desert wraps woven to keep out blowing ash, tomb dust, and prying eyes.',
    combatLines: [
      'Shrouded in the Dune-Strider’s Linen Mantle, {name} struck like a desert squall and felled {monster}.',
      'Ashen dust swirled off {name}’s Dune-Strider’s Linen Mantle as {monster} collapsed.',
    ],
    interludeLines: [
      '{name} drew the Dune-Strider’s Linen Mantle across their face to filter the stale ash of the vault.',
      'Light and silent in desert linen, {name} drifted into the next chamber like a mirage.',
    ],
  },
  {
    id: 'gear-scholar-vest',
    slot: 'attire',
    tone: 'fantasy',
    name: 'Archivist’s Ink-Stained Vest',
    icon: 'shield',
    cost: 95,
    lore: 'A tailored dark-indigo doublet lined with deep scroll pockets and brass quill loops.',
    combatLines: [
      '{name} read {monster}’s tell like an open page and closed its chapter cleanly.',
      'Not a drop of ink spilled from {name}’s Archivist’s Ink-Stained Vest as {monster} went down.',
    ],
    interludeLines: [
      '{name} tucked a scrap of charcoal-rubbed rune lore into a pocket of the Archivist’s Ink-Stained Vest.',
      'Between chambers, {name} paused to sketch a quick map line in the margins of a pocket folio.',
    ],
  },
  {
    id: 'gear-croupier-coat',
    slot: 'attire',
    tone: 'fantasy',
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
  {
    id: 'gear-silk-bathrobe',
    slot: 'attire',
    tone: 'comedy',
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
    tone: 'comedy',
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
 * Returns up to 4 rotating unowned roleplay gear items for Vesper's Shop based on Knave Level,
 * balanced across Fantasy RPG and Comedy curios when both are available.
 */
export function getVesperRotatingGearStock(level = 1, ownedIds = []) {
  const owned = new Set(Array.isArray(ownedIds) ? ownedIds : []);
  const unowned = ROLEPLAY_GEAR.filter((g) => !owned.has(g.id));
  if (unowned.length <= 4) return unowned;
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  const fantasyPool = unowned.filter((g) => g.tone !== 'comedy');
  const comedyPool = unowned.filter((g) => g.tone === 'comedy');
  const stock = [];
  const pickFrom = (pool, count, seedMult) => {
    if (pool.length === 0) return;
    const offset = (lv * seedMult) % pool.length;
    for (let i = 0; i < Math.min(count, pool.length); i++) {
      const item = pool[(offset + i) % pool.length];
      if (!stock.includes(item)) stock.push(item);
    }
  };
  pickFrom(fantasyPool, 2, 3);
  pickFrom(comedyPool, 2, 5);
  // Top up to 4 if one pool is exhausted
  for (let i = 0; stock.length < 4 && i < unowned.length; i++) {
    const candidate = unowned[(lv * 3 + i) % unowned.length];
    if (!stock.includes(candidate)) stock.push(candidate);
  }
  return stock.slice(0, 4);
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
