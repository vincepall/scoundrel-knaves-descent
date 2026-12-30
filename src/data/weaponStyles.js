// Weapon Styles Roleplay System: 7 Toggleable Weapon Groups, 24 New Painted Weapons,
// Style Classification, and Weapon-Style-Specific Journal & Combat Prose

export const WEAPON_STYLES = [
  { id: '1h-melee', name: '1H Melee', short: '1H', desc: 'Swords, sabers, axes, maces & rapiers' },
  { id: '2h-melee', name: '2H Melee', short: '2H', desc: 'Greatswords, halberds, spears & warhammers' },
  { id: 'daggers', name: 'Daggers', short: 'Daggers', desc: 'Stilettos, nightfangs, kris & misericordes' },
  { id: 'bows', name: 'Bows', short: 'Bows', desc: 'Warbows, greatbows, eclipse & starbows' },
  { id: 'crossbows', name: 'Crossbows', short: 'Crossbows', desc: 'Hand-crossbows, arbalests & repeaters' },
  { id: 'magic', name: 'Magic', short: 'Magic', desc: 'Wands, focus staves, grimoires & scepters' },
  { id: 'artificer', name: 'Artificer', short: 'Artificer', desc: 'Flintlocks, clockwork saws, mortars & coils' },
];

export const ALL_WEAPON_STYLE_IDS = WEAPON_STYLES.map((s) => s.id);

export function normalizeEnabledWeaponStyles(list) {
  if (!Array.isArray(list) || list.length === 0) return [...ALL_WEAPON_STYLE_IDS];
  const valid = list.filter((id) => ALL_WEAPON_STYLE_IDS.includes(id));
  return valid.length > 0 ? [...new Set(valid)] : [...ALL_WEAPON_STYLE_IDS];
}

export const NEW_STYLE_WEAPONS = [
  // Daggers (+4)
  {
    id: 'wpn-dagger-0.webp',
    name: 'Stiletto of Ash',
    file: 'wpn-dagger-0.webp',
    style: 'daggers',
    minRank: 2,
    maxRank: 6,
    lore: 'A blackened needle-blade forged to slip cleanly between riveted breastplate seams in pitch darkness.',
  },
  {
    id: 'wpn-dagger-1.webp',
    name: 'Twin Nightfangs',
    file: 'wpn-dagger-1.webp',
    style: 'daggers',
    minRank: 4,
    maxRank: 8,
    lore: 'Matched obsidian dirks wrapped in crimson leather; vault assassins favor them for silent two-stroke kills.',
  },
  {
    id: 'wpn-dagger-2.webp',
    name: 'Obsidian Kris',
    file: 'wpn-dagger-2.webp',
    style: 'daggers',
    minRank: 6,
    maxRank: 9,
    lore: 'Wavy volcanic glass etched with bronze wards—every thrust leaves a jagged wound that refuses to close.',
  },
  {
    id: 'wpn-dagger-3.webp',
    name: 'Sovereign Misericorde',
    file: 'wpn-dagger-3.webp',
    style: 'daggers',
    minRank: 7,
    maxRank: 10,
    lore: 'A gilded mercy-dagger once carried by the Court’s high duelists to end fallen kings in a single breath.',
  },

  // Bows (+8)
  {
    id: 'wpn-bow-0.webp',
    name: 'Yew Shortbow',
    file: 'wpn-bow-0.webp',
    style: 'bows',
    minRank: 2,
    maxRank: 4,
    lore: 'A reliable weathered yew hunter’s bow—compact enough to draw swiftly inside narrow crypt doorways.',
  },
  {
    id: 'wpn-bow-1.webp',
    name: 'Crypt Recurve',
    file: 'wpn-bow-1.webp',
    style: 'bows',
    minRank: 3,
    maxRank: 6,
    lore: 'Dark horn-and-bronze recurve limbs built to snap heavy bodkin arrows down torchlit corridors.',
  },
  {
    id: 'wpn-bow-2.webp',
    name: 'Bone Longbow',
    file: 'wpn-bow-2.webp',
    style: 'bows',
    minRank: 4,
    maxRank: 7,
    lore: 'Carved from pale wyrm-rib and strung with glowing sinew; its arrows whistle like cave wind.',
  },
  {
    id: 'wpn-bow-3.webp',
    name: 'Briarwood Hunter',
    file: 'wpn-bow-3.webp',
    style: 'bows',
    minRank: 5,
    maxRank: 8,
    lore: 'Gnarled iron-briar limbs braided with emerald moss and gilded nocks, favored by forest rangers.',
  },
  {
    id: 'wpn-bow-4.webp',
    name: 'Ashwood Warbow',
    file: 'wpn-bow-4.webp',
    style: 'bows',
    minRank: 5,
    maxRank: 8,
    lore: 'Charred ironwood limbs cured in foundry smoke; its heavy draw punches bodkin shafts straight through iron helms.',
  },
  {
    id: 'wpn-bow-5.webp',
    name: 'Moonlit Greatbow',
    file: 'wpn-bow-5.webp',
    style: 'bows',
    minRank: 6,
    maxRank: 9,
    lore: 'Inlaid with pale silver crescent wards that hum softly whenever an arrow is drawn to the cheek.',
  },
  {
    id: 'wpn-bow-6.webp',
    name: 'Eclipse Longbow',
    file: 'wpn-bow-6.webp',
    style: 'bows',
    minRank: 7,
    maxRank: 9,
    lore: 'Carved from blackened eclipse-yew and bound in tarnished gold; its silent shafts arrive before the bowstring sings.',
  },
  {
    id: 'wpn-bow-7.webp',
    name: 'Sovereign Starbow',
    file: 'wpn-bow-7.webp',
    style: 'bows',
    minRank: 8,
    maxRank: 10,
    lore: 'A mythic gilded warbow strung with woven starlight, loosing incandescent arrows that pierce shadow itself.',
  },
  {
    id: 'wpn-bow-8.webp',
    name: 'Viperfang Recurve',
    file: 'wpn-bow-8.webp',
    style: 'bows',
    minRank: 3,
    maxRank: 7,
    lore: 'Curved bone-and-ebony recurve tipped with hollow serpent fangs that coat every arrow in glowing emerald venom.',
  },
  {
    id: 'wpn-bow-9.webp',
    name: 'Sanguine Harp-Bow',
    file: 'wpn-bow-9.webp',
    style: 'bows',
    minRank: 5,
    maxRank: 8,
    lore: 'A decadent Burned Court warbow wrapped in crimson velvet; its gilded harp-strings sing a mournful chord on release.',
  },
  {
    id: 'wpn-bow-10.webp',
    name: 'Tempest Greatbow',
    file: 'wpn-bow-10.webp',
    style: 'bows',
    minRank: 6,
    maxRank: 9,
    lore: 'Storm-forged iron limbs crackling with pale blue lightning that accelerates heavy arrows to thunderclap speed.',
  },
  {
    id: 'wpn-bow-11.webp',
    name: 'Cinderphoenix Warbow',
    file: 'wpn-bow-11.webp',
    style: 'bows',
    minRank: 8,
    maxRank: 10,
    lore: 'Mythic volcanic-iron and antique-gold warbow wreathed in living embers; its arrows burn straight through ash and bone.',
  },

  // Crossbows (+4)
  {
    id: 'wpn-xbow-0.webp',
    name: 'Iron Hand-Crossbow',
    file: 'wpn-xbow-0.webp',
    style: 'crossbows',
    minRank: 2,
    maxRank: 5,
    lore: 'Compact blackened-iron prod built for tight crypt corridors where a longbow has no room to draw.',
  },
  {
    id: 'wpn-xbow-1.webp',
    name: 'Warden Arbalest',
    file: 'wpn-xbow-1.webp',
    style: 'crossbows',
    minRank: 4,
    maxRank: 8,
    lore: 'Heavy steel-prodded dungeon arbalest with a brass stirrup; one cranked quarrel can pin a revenant to stone.',
  },
  {
    id: 'wpn-xbow-2.webp',
    name: 'Repeater Bolt-Thrower',
    file: 'wpn-xbow-2.webp',
    style: 'crossbows',
    minRank: 6,
    maxRank: 9,
    lore: 'Top-fed oak-and-brass magazine crossbow that unleashes rapid steel bolts before monsters can close the gap.',
  },
  {
    id: 'wpn-xbow-3.webp',
    name: 'Gilded Quarrelbow',
    file: 'wpn-xbow-3.webp',
    style: 'crossbows',
    minRank: 8,
    maxRank: 10,
    lore: 'Crimson-velvet and gold-filigree masterwork crossbow forged for the Sovereign’s palace marksmen.',
  },
  {
    id: 'wpn-xbow-4.webp',
    name: 'Siege Windlass',
    file: 'wpn-xbow-4.webp',
    style: 'crossbows',
    minRank: 5,
    maxRank: 8,
    lore: 'Iron-geared heavy crank crossbow whose steel prod punches straight through ironclad breastplates.',
  },
  {
    id: 'wpn-xbow-5.webp',
    name: 'Molten Heavy Arbalest',
    file: 'wpn-xbow-5.webp',
    style: 'crossbows',
    minRank: 6,
    maxRank: 9,
    lore: 'Volcanic iron arbalest glowing with forge-heat along the bolt track, igniting quarrels on release.',
  },
  {
    id: 'wpn-xbow-6.webp',
    name: 'Astral Cranequin',
    file: 'wpn-xbow-6.webp',
    style: 'crossbows',
    minRank: 7,
    maxRank: 10,
    lore: 'Brass astrolabe-geared crossbow infused with indigo starlight that curves bolts around shields.',
  },
  {
    id: 'wpn-xbow-7.webp',
    name: 'Crimson Vault Ballista',
    file: 'wpn-xbow-7.webp',
    style: 'crossbows',
    minRank: 9,
    maxRank: 10,
    lore: 'Royal obsidian-and-gold hand ballista firing blazing ruby bolts forged to fell sovereign bosses.',
  },
  {
    id: 'wpn-xbow-8.webp',
    name: 'Bone-Spring Skewer',
    file: 'wpn-xbow-8.webp',
    style: 'crossbows',
    minRank: 2,
    maxRank: 5,
    lore: 'Jagged ossuary crossbow lashed from pale rib-bones and blackened iron; crude, loud, and brutally effective.',
  },
  {
    id: 'wpn-xbow-9.webp',
    name: 'Twin-Prod Viperbow',
    file: 'wpn-xbow-9.webp',
    style: 'crossbows',
    minRank: 5,
    maxRank: 8,
    lore: 'Double-limbed obsidian assassin crossbow engineered to punch twin venom-tipped bolts through narrow visor slits.',
  },
  {
    id: 'wpn-xbow-10.webp',
    name: 'Sunburst Heavy Arbalest',
    file: 'wpn-xbow-10.webp',
    style: 'crossbows',
    minRank: 7,
    maxRank: 9,
    lore: 'Gilded brass-and-walnut siege arbalest inlaid with a glowing amber sundial that steadies every heavy crank shot.',
  },
  {
    id: 'wpn-xbow-11.webp',
    name: 'Phantom Silver-Bolt',
    file: 'wpn-xbow-11.webp',
    style: 'crossbows',
    minRank: 8,
    maxRank: 10,
    lore: 'Slender moonlit-silver gothic filigree crossbow firing pale spectral quarrels that pass cleanly through iron shields.',
  },

  // Magic (+8)
  {
    id: 'wpn-magic-0.webp',
    name: 'Charred Oak Wand',
    file: 'wpn-magic-0.webp',
    style: 'magic',
    minRank: 2,
    maxRank: 4,
    lore: 'A scorched splinter of hearth-oak that sparks with restless ember-bolts at a flick of the wrist.',
  },
  {
    id: 'wpn-magic-1.webp',
    name: 'Runic Focus Staff',
    file: 'wpn-magic-1.webp',
    style: 'magic',
    minRank: 3,
    maxRank: 6,
    lore: 'Tall dark-iron wizard staff cradling a levitating golden runestone that sharpens raw arcane force.',
  },
  {
    id: 'wpn-magic-2.webp',
    name: 'Grimoire of Embers',
    file: 'wpn-magic-2.webp',
    style: 'magic',
    minRank: 4,
    maxRank: 7,
    lore: 'Brass-clasped vellum pages inscribed in furnace ash; speaking a single stanza unleashes searing fire.',
  },
  {
    id: 'wpn-magic-3.webp',
    name: 'Bloodstone Scepter',
    file: 'wpn-magic-3.webp',
    style: 'magic',
    minRank: 5,
    maxRank: 8,
    lore: 'Gothic gold scepter crowned with a pulsing crimson ruby that drinks ambient malice and returns it tenfold.',
  },
  {
    id: 'wpn-magic-4.webp',
    name: 'Lantern of Souls',
    file: 'wpn-magic-4.webp',
    style: 'magic',
    minRank: 6,
    maxRank: 9,
    lore: 'An antique brass censer-lantern burning with eerie spirit-fire that unravels undead and mortal armor alike.',
  },
  {
    id: 'wpn-magic-5.webp',
    name: 'Astral Astrolabe Rod',
    file: 'wpn-magic-5.webp',
    style: 'magic',
    minRank: 7,
    maxRank: 10,
    lore: 'Spinning celestial brass rings focus indigo nebula beams capable of fracturing obsidian shields.',
  },
  {
    id: 'wpn-magic-6.webp',
    name: 'Eclipse Grimoire',
    file: 'wpn-magic-6.webp',
    style: 'magic',
    minRank: 8,
    maxRank: 10,
    lore: 'An obsidian-bound tome chained in sovereign gold; its violet sigils bend gravity and silence room curses.',
  },
  {
    id: 'wpn-magic-7.webp',
    name: 'Sovereign Archstaff',
    file: 'wpn-magic-7.webp',
    style: 'magic',
    minRank: 9,
    maxRank: 10,
    lore: 'Imperial gilded archmage staff crowned with a blazing sun-and-crescent halo—the pinnacle of Vault sorcery.',
  },
  {
    id: 'wpn-magic-8.webp',
    name: 'Mirror-Glass Rod',
    file: 'wpn-magic-8.webp',
    style: 'magic',
    minRank: 3,
    maxRank: 6,
    lore: 'Blackened silver wand crowned with orbiting mirror-shards that refract candlelight into razor-sharp violet beams.',
  },
  {
    id: 'wpn-magic-9.webp',
    name: 'Censer of Black Incense',
    file: 'wpn-magic-9.webp',
    style: 'magic',
    minRank: 5,
    maxRank: 8,
    lore: 'Swinging gothic cathedral thurible trailing golden-amber arcane smoke that blinds monsters and sears wraiths.',
  },
  {
    id: 'wpn-magic-10.webp',
    name: 'Astral Orrery Staff',
    file: 'wpn-magic-10.webp',
    style: 'magic',
    minRank: 7,
    maxRank: 9,
    lore: 'Tall iron wizard staff crowned with interlocking spinning brass astrolabe rings around a blazing blue starlight core.',
  },
  {
    id: 'wpn-magic-11.webp',
    name: 'Sovereign Velvet Grimoire',
    file: 'wpn-magic-11.webp',
    style: 'magic',
    minRank: 8,
    maxRank: 10,
    lore: 'Crimson-velvet and gilded-brass court spellbook whose floating golden sigils rewrite fate in a single incantation.',
  },

  // Artificer (+4)
  {
    id: 'wpn-artificer-0.webp',
    name: 'Flintlock Vault Pistol',
    file: 'wpn-artificer-0.webp',
    style: 'artificer',
    minRank: 2,
    maxRank: 6,
    lore: 'Engraved dark-iron and antique-brass flintlock whose thunderous black-powder shot echoes through stone halls.',
  },
  {
    id: 'wpn-artificer-1.webp',
    name: 'Clockwork Saw-Blade',
    file: 'wpn-artificer-1.webp',
    style: 'artificer',
    minRank: 4,
    maxRank: 8,
    lore: 'Wound brass gears drive a screaming toothed steel disc mounted straight onto a forged gauntlet.',
  },
  {
    id: 'wpn-artificer-2.webp',
    name: 'Alchemical Hand-Mortar',
    file: 'wpn-artificer-2.webp',
    style: 'artificer',
    minRank: 6,
    maxRank: 9,
    lore: 'Compact bronze breech-loader firing volatile crimson-alchemical flasks that detonate on impact.',
  },
  {
    id: 'wpn-artificer-3.webp',
    name: 'Brass Voltaic Coil',
    file: 'wpn-artificer-3.webp',
    style: 'artificer',
    minRank: 8,
    maxRank: 10,
    lore: 'Copper-and-obsidian arcane arc-emitter that discharges blinding chains of amber lightning across the room.',
  },
  {
    id: 'wpn-artificer-4.webp',
    name: 'Aether Blunderbuss',
    file: 'wpn-artificer-4.webp',
    style: 'artificer',
    minRank: 4,
    maxRank: 7,
    lore: 'Flared brass-and-ebony barrel packed with runic shrapnel that clears tight stone chambers in a single roar.',
  },
  {
    id: 'wpn-artificer-5.webp',
    name: 'Steam-Piston Gauntlet',
    file: 'wpn-artificer-5.webp',
    style: 'artificer',
    minRank: 6,
    maxRank: 9,
    lore: 'Heavy forged-iron piledriver gauntlet venting pressurized foundry steam on every bone-crushing strike.',
  },
  {
    id: 'wpn-artificer-6.webp',
    name: 'Sunforge Rotary Cannon',
    file: 'wpn-artificer-6.webp',
    style: 'artificer',
    minRank: 7,
    maxRank: 10,
    lore: 'Multi-barreled gilded hand-cannon spinning with molten amber heat—the Burned Court’s deadliest siege contraption.',
  },
  {
    id: 'wpn-artificer-7.webp',
    name: 'Grand Chronometer Rifle',
    file: 'wpn-artificer-7.webp',
    style: 'artificer',
    minRank: 9,
    maxRank: 10,
    lore: 'Masterwork obsidian-and-gold rifle fitted with spinning astrolabe sights that calculate a fatal shot before the trigger falls.',
  },
  {
    id: 'wpn-artificer-8.webp',
    name: 'Brass Sawblade Launcher',
    file: 'wpn-artificer-8.webp',
    style: 'artificer',
    minRank: 3,
    maxRank: 6,
    lore: 'Oak-and-clockwork launcher wound to hurl serrated blackened-steel sawblades howling down stone corridors.',
  },
  {
    id: 'wpn-artificer-9.webp',
    name: 'Alchemical Acid Sprayer',
    file: 'wpn-artificer-9.webp',
    style: 'artificer',
    minRank: 5,
    maxRank: 8,
    lore: 'Pressurized copper hand-cannon fitted with a glowing emerald glass alembic that melts rusted iron plate on contact.',
  },
  {
    id: 'wpn-artificer-10.webp',
    name: 'Clockwork Harpoon Gun',
    file: 'wpn-artificer-10.webp',
    style: 'artificer',
    minRank: 6,
    maxRank: 9,
    lore: 'Heavy forged-iron chain-harpoon launcher whose spring-driven barbed spear pins towering monsters to the dungeon floor.',
  },
  {
    id: 'wpn-artificer-11.webp',
    name: 'Eclipse Tesla Coil-Staff',
    file: 'wpn-artificer-11.webp',
    style: 'artificer',
    minRank: 8,
    maxRank: 10,
    lore: 'Dark-bronze twin-coil arc emitter discharging golden-violet lightning arcs that fry automata and revenants alike.',
  },
];

const NEW_WEAPON_BY_FILE = new Map(NEW_STYLE_WEAPONS.map((w) => [w.file, w]));

/**
 * Classifies any weapon (classic or new) into one of the 7 Weapon Styles.
 */
export function classifyWeaponStyle(file = '', name = '') {
  const known = NEW_WEAPON_BY_FILE.get(file);
  if (known) return known.style;
  const hay = `${file} ${name}`.toLowerCase();
  if (
    hay.includes('dagger') ||
    hay.includes('knife') ||
    hay.includes('shiv') ||
    hay.includes('stiletto') ||
    hay.includes('kris') ||
    hay.includes('dirk') ||
    hay.includes('fang') ||
    hay.includes('katar') ||
    hay.includes('sickle') ||
    hay.includes('misericorde')
  ) {
    return 'daggers';
  }
  if (
    hay.includes('crossbow') ||
    hay.includes('arbalest') ||
    hay.includes('quarrel') ||
    hay.includes('ballista') ||
    hay.includes('bolt-thrower') ||
    hay.includes('windlass') ||
    hay.includes('cranequin') ||
    hay.includes('skewer') ||
    hay.includes('viperbow') ||
    hay.includes('silver-bolt')
  ) {
    return 'crossbows';
  }
  if ((hay.includes('bow') && !hay.includes('crossbow')) || hay.includes('recurve') || hay.includes('briarwood hunter')) {
    return 'bows';
  }
  if (
    hay.includes('wand') ||
    (hay.includes('staff') && !hay.includes('coil-staff')) ||
    hay.includes('grimoire') ||
    hay.includes('scepter') ||
    hay.includes('lantern') ||
    hay.includes('rod') ||
    hay.includes('tome') ||
    hay.includes('censer')
  ) {
    return 'magic';
  }
  if (
    hay.includes('pistol') ||
    hay.includes('flintlock') ||
    hay.includes('clockwork') ||
    hay.includes('mortar') ||
    hay.includes('voltaic') ||
    hay.includes('cannon') ||
    hay.includes('rifle') ||
    hay.includes('blunderbuss') ||
    hay.includes('steam-piston') ||
    hay.includes('sawblade') ||
    hay.includes('sprayer') ||
    hay.includes('harpoon') ||
    hay.includes('tesla')
  ) {
    return 'artificer';
  }
  if (
    hay.includes('greatsword') ||
    hay.includes('halberd') ||
    hay.includes('spear') ||
    hay.includes('trident') ||
    hay.includes('hammer') ||
    hay.includes('scythe') ||
    hay.includes('glaive') ||
    hay.includes('claymore') ||
    hay.includes('zweihander') ||
    hay.includes('waraxe') ||
    hay.includes('battleaxe') ||
    hay.includes('poleaxe') ||
    hay.includes('maul')
  ) {
    return '2h-melee';
  }
  return '1h-melee';
}

export function getWeaponStyleById(styleId) {
  return WEAPON_STYLES.find((s) => s.id === styleId) || WEAPON_STYLES[0];
}

export function getWeaponStyleEquipLine({ style = '1h-melee', weaponTag, pickLine }) {
  const byStyle = {
    '1h-melee': [
      `Claimed ${weaponTag} from the stone—balanced, cold, and ready for blood.`,
      `Took up ${weaponTag}, testing its edge in the dim torchlight.`,
      `Swapped steel for ${weaponTag}; a fresh blade for the rooms ahead.`,
    ],
    '2h-melee': [
      `Hefted ${weaponTag} in both hands—heavy iron built to cleave armor.`,
      `Shouldered ${weaponTag}, feeling the weight of a true war-weapon.`,
      `Claimed ${weaponTag}; two hands on the haft, ready to shatter shields.`,
    ],
    daggers: [
      `Palmed ${weaponTag} in a reverse grip—whisper-quiet and lethal.`,
      `Tucked ${weaponTag} into reach, its wicked tip catching the torchlight.`,
      `Balanced ${weaponTag} across my knuckles—fast steel for dark rooms.`,
    ],
    bows: [
      `Strung ${weaponTag} and nocked a fresh iron-tipped arrow.`,
      `Tested the draw of ${weaponTag}; taut sinew and steady aim.`,
      `Slung ${weaponTag} across my shoulder, quiver full for the chambers ahead.`,
    ],
    crossbows: [
      `Cranked ${weaponTag} and seated a heavy steel bolt onto the rail.`,
      `Locked the trigger on ${weaponTag}, tension coiled and ready to snap.`,
      `Claimed ${weaponTag}—cold mechanical precision aimed into the dark.`,
    ],
    magic: [
      `Attuned to ${weaponTag}, feeling warm arcane currents hum through my fingers.`,
      `Claimed ${weaponTag}; ancient runes flared bright in the vault gloom.`,
      `Raised ${weaponTag} as whispers of forbidden ink stirred the air.`,
    ],
    artificer: [
      `Checked the brass gears and powder pan of ${weaponTag}—primed and volatile.`,
      `Wound the mainspring on ${weaponTag}, sparks dancing along the barrel.`,
      `Claimed ${weaponTag}—clever clockwork engineering built for dungeon survival.`,
    ],
  };
  return pickLine(byStyle[style] || byStyle['1h-melee']);
}

export function getWeaponStyleCombatLine({
  style = '1h-melee',
  weaponName,
  monsterLabel,
  damage = 0,
  isBoss = false,
  chainTag = '',
  pickLine,
}) {
  if (isBoss) {
    const bossClean = {
      bows: `Loosed a dead-center shaft from ${weaponName} right between ${monsterLabel}’s eyes—vanquished without a scratch!${chainTag}`,
      crossbows: `Cranked ${weaponName} and drove a heavy bolt straight through ${monsterLabel}’s heart without taking a scratch!${chainTag}`,
      magic: `Unleashed a cataclysmic spell through ${weaponName}, obliterating ${monsterLabel} in blinding arcane fire!${chainTag}`,
      daggers: `Vanished behind ${monsterLabel} and ended the sovereign in one silent flash of ${weaponName}!${chainTag}`,
      artificer: `Fired ${weaponName} at point-blank range, blasting ${monsterLabel} apart in thunder and brass smoke!${chainTag}`,
      '2h-melee': `Brought ${weaponName} down in a thunderous two-handed cleave, felling ${monsterLabel} without a scratch!${chainTag}`,
      '1h-melee': `Vanquished ${monsterLabel} without a scratch using ${weaponName}! The chamber fell silent.${chainTag}`,
    };
    const bossBloody = {
      bows: `Traded blows at range and felled ${monsterLabel} with a final arrow from ${weaponName} (-${damage} HP)!${chainTag}`,
      crossbows: `Weathered the storm and punched a finishing bolt from ${weaponName} into ${monsterLabel} (-${damage} HP)!${chainTag}`,
      magic: `Channeled ${weaponName} through searing pain, burning ${monsterLabel} to ash (-${damage} HP)!${chainTag}`,
      daggers: `Took a glancing blow closing in, then ended ${monsterLabel} with ${weaponName} (-${damage} HP)!${chainTag}`,
      artificer: `Braced against the recoil and shattered ${monsterLabel} with ${weaponName} (-${damage} HP)!${chainTag}`,
      '2h-melee': `Clashed steel-on-steel and crushed ${monsterLabel} with ${weaponName} (-${damage} HP)!${chainTag}`,
      '1h-melee': `Struck down ${monsterLabel} with ${weaponName} through a brutal clash (-${damage} HP)!${chainTag}`,
    };
    return damage === 0 ? bossClean[style] || bossClean['1h-melee'] : bossBloody[style] || bossBloody['1h-melee'];
  }

  if (damage === 0) {
    const cleanByStyle = {
      bows: [
        `Sent an arrow from ${weaponName} straight between ${monsterLabel}’s eyes—dropped before it took a step.${chainTag}`,
        `Drew ${weaponName} smooth and pinned ${monsterLabel} cleanly from across the chamber.${chainTag}`,
        `One whispered release from ${weaponName} felled ${monsterLabel} without a scratch taken.${chainTag}`,
      ],
      crossbows: [
        `Snapped a heavy bolt from ${weaponName} straight through ${monsterLabel}—clean kill.${chainTag}`,
        `Dropped ${monsterLabel} mid-charge with a point-blank quarrel from ${weaponName}.${chainTag}`,
        `Cold click, sharp twang—${weaponName} ended ${monsterLabel} untouched.${chainTag}`,
      ],
      magic: [
        `Cast a searing spell through ${weaponName} and obliterated ${monsterLabel} in arcane fire.${chainTag}`,
        `Channeled ${weaponName} to unravel ${monsterLabel} into drifting ash without a scratch.${chainTag}`,
        `A single incantation from ${weaponName} reduced ${monsterLabel} to cinders.${chainTag}`,
      ],
      daggers: [
        `Slipped inside ${monsterLabel}’s guard and sank ${weaponName} cleanly between the ribs.${chainTag}`,
        `One silent step, one crimson arc—${weaponName} ended ${monsterLabel} untouched.${chainTag}`,
        `Outflanked ${monsterLabel} in the gloom and finished it cleanly with ${weaponName}.${chainTag}`,
      ],
      artificer: [
        `Triggered ${weaponName} at close quarters, blasting ${monsterLabel} apart in acrid smoke.${chainTag}`,
        `Whirring gears and a flash of spark—${weaponName} dismantled ${monsterLabel} untouched.${chainTag}`,
        `Unleashed ${weaponName} with clockwork precision, dropping ${monsterLabel} cleanly.${chainTag}`,
      ],
      '2h-melee': [
        `Swung ${weaponName} in a sweeping two-handed arc, cleaving ${monsterLabel} cleanly.${chainTag}`,
        `Crushed ${monsterLabel} beneath the sheer weight of ${weaponName} without a scratch.${chainTag}`,
        `One thunderous strike of ${weaponName} ended ${monsterLabel} on the spot.${chainTag}`,
      ],
      '1h-melee': [
        `Cleanly slew ${monsterLabel} with ${weaponName}—not a scratch taken.${chainTag}`,
        `Parried ${monsterLabel} and drove ${weaponName} home without a drop of blood spilled.${chainTag}`,
        `One decisive arc of ${weaponName} felled ${monsterLabel} before it could strike.${chainTag}`,
      ],
    };
    return pickLine(cleanByStyle[style] || cleanByStyle['1h-melee']);
  }

  const bloodyByStyle = {
    bows: [
      `Took a hit while drawing, then buried an arrow from ${weaponName} into ${monsterLabel} (-${damage} HP).${chainTag}`,
      `Endured ${monsterLabel}’s lunge and loosed a point-blank shaft from ${weaponName} (-${damage} HP).${chainTag}`,
    ],
    crossbows: [
      `Bled while reloading, then punched a bolt from ${weaponName} through ${monsterLabel} (-${damage} HP).${chainTag}`,
      `Absorbed a blow from ${monsterLabel} before firing ${weaponName} at point-blank range (-${damage} HP).${chainTag}`,
    ],
    magic: [
      `Held concentration through ${monsterLabel}’s strike and blasted it apart with ${weaponName} (-${damage} HP).${chainTag}`,
      `Traded blood for arcane fire, ending ${monsterLabel} with ${weaponName} (-${damage} HP).${chainTag}`,
    ],
    daggers: [
      `Darted inside ${monsterLabel}’s reach, trading flesh to finish it with ${weaponName} (-${damage} HP).${chainTag}`,
      `Took a wicked graze closing the gap before sinking ${weaponName} into ${monsterLabel} (-${damage} HP).${chainTag}`,
    ],
    artificer: [
      `Braced through ${monsterLabel}’s blow and discharged ${weaponName} straight into its chest (-${damage} HP).${chainTag}`,
      `Sparks, blood, and powder smoke—dropped ${monsterLabel} with ${weaponName} (-${damage} HP).${chainTag}`,
    ],
    '2h-melee': [
      `Absorbed a heavy strike from ${monsterLabel} to bring ${weaponName} crashing down (-${damage} HP).${chainTag}`,
      `Traded brutal blows before cleaving ${monsterLabel} with ${weaponName} (-${damage} HP).${chainTag}`,
    ],
    '1h-melee': [
      `Clashed with ${monsterLabel} using ${weaponName}, trading blows to end it (-${damage} HP).${chainTag}`,
      `Endured a bitter strike from ${monsterLabel} before driving ${weaponName} through its guard (-${damage} HP).${chainTag}`,
    ],
  };
  return pickLine(bloodyByStyle[style] || bloodyByStyle['1h-melee']);
}
