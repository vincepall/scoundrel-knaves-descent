// Story Chronicle, Five Seals of the Sovereign Deck, and DOS2-Style Motion-Comic Intro Scenes

export const STORY_SEALS = [
  {
    id: 'seal-sun',
    name: 'Seal of the Sun',
    dungeonId: 'sunscorched-necropolis',
    dungeonName: 'Sunscorched Tomb',
    bossId: 'pharaoh-khepri',
    bossName: 'Pharaoh Khepri',
    icon: 'sun',
    color: '#f0be5b',
    chapterTitle: 'I. The Buried Sun',
    epilogue:
      'As Khepri’s golden mask splits in two, the Seal of the Sun cools in your palm. The desert winds quiet—one ward of the Obsidian Throne has fallen.',
  },
  {
    id: 'seal-tide',
    name: 'Seal of the Tide',
    dungeonId: 'sunken-reliquary',
    dungeonName: 'Sunken Reliquary',
    bossId: 'drowned-warden',
    bossName: 'The Drowned Warden',
    icon: 'trident',
    color: '#4ad6c4',
    chapterTitle: 'II. The Sunken Bell',
    epilogue:
      'The Warden’s rusted anchor sinks into the black silt, releasing the Seal of the Tide. The drowned cathedral exhales a century of salt and sorrow.',
  },
  {
    id: 'seal-forge',
    name: 'Seal of the Forge',
    dungeonId: 'ashen-foundry',
    dungeonName: 'Ashen Foundry',
    bossId: 'ignis-ironclad',
    bossName: 'Ignis the Ironclad',
    icon: 'flame',
    color: '#ff7a38',
    chapterTitle: 'III. The Quenched Anvil',
    epilogue:
      'Ignis collapses in a shower of cooling cinders. From the heart of his crucible you lift the Seal of the Forge, still humming with volcanic fire.',
  },
  {
    id: 'seal-briar',
    name: 'Seal of the Briar',
    dungeonId: 'verdant-ossuary',
    dungeonName: 'Verdant Ossuary',
    bossId: 'briar-queen',
    bossName: 'The Briar Queen',
    icon: 'leaf',
    color: '#5fd188',
    chapterTitle: 'IV. The Thorned Crown',
    epilogue:
      'With the Briar Queen laid to rest, the choking roots part to reveal the Seal of the Briar—emerald light blooming across the ancient barrow.',
  },
  {
    id: 'seal-eclipse',
    name: 'Seal of the Eclipse',
    dungeonId: 'astral-observatory',
    dungeonName: 'Astral Spire',
    bossId: 'star-eater',
    bossName: 'The Star-Eater',
    icon: 'moon',
    color: '#b08eff',
    chapterTitle: 'V. The Broken Orbit',
    epilogue:
      'The Star-Eater dissolves into silver dust. As the Seal of the Eclipse locks into place, the distant gates of the Obsidian Throne shatter open.',
  },
];

export const ENDGAME_EPILOGUE = {
  title: 'The Sovereign Deck Restored',
  text: 'The Crimson Scoundrel’s final card flutters to the obsidian floor. With all Five Seals bound once more, the realm’s vaults fall silent—yet at the world’s edge, the Unbound Rift still whispers for any Knave bold enough to test their hand.',
};

export const WORLD_LORE_CHAPTERS = [
  {
    title: 'Why the Realm Is Overrun',
    text: 'For centuries, the Sovereign Deck held the monsters of the deep vaults in check—bound behind Five Gilded Seals. When the Crimson Scoundrel cheated Death and snapped the Deck in two, its magic bled into stone and shadow, turning every dungeon into a shifting hand of monsters, blades, and elixirs.',
  },
  {
    title: 'The Knave’s Quest',
    text: 'Armed with wit, steel, and little else, a lone Knave must descend into each cursed vault, vanquish its Guardian, and reclaim all Five Seals. Only when the Seals are united will the wards of the Obsidian Throne break for the Endgame.',
  },
  {
    title: 'The Unbound Rift (Endless)',
    text: 'At the eastern cliffs where the Sovereign Deck was first torn apart, reality never healed. The Unbound Rift loops endlessly—spawning infinite waves of monsters and the rarest Mythic legends. Its unstable arcane field unravels outside enchantments, suppressing Campaign Relics so every Knave is judged on skill alone.',
  },
];

export const INTRO_CINEMATIC_SCENES = [
  {
    img: './assets/art/story-scene-0.webp',
    kicker: 'PROLOGUE · THE SOVEREIGN DECK',
    caption:
      'For centuries, the Sovereign Deck kept the realm in peace—binding ancient horrors beneath Five Gilded Seals.',
    pan: 'pan-zoom-in',
  },
  {
    img: './assets/art/story-scene-1.webp',
    kicker: 'ACT I · THE SHATTERING',
    caption:
      'Atop the Obsidian Throne, the Crimson Scoundrel cheated Death—and snapped the Sovereign Deck in two.',
    pan: 'pan-zoom-out',
  },
  {
    img: './assets/art/story-scene-2.webp',
    kicker: 'ACT II · THE FIVE SEALS',
    caption:
      'Its Five Gilded Seals streaked across the realm, waking forgotten Guardians and unleashing monsters into every vault.',
    pan: 'pan-left',
  },
  {
    img: './assets/art/story-scene-3.webp',
    kicker: 'ACT III · THE UNBOUND RIFT',
    caption:
      'Where the Deck tore apart, reality never healed—leaving an endless Rift echoing with Mythic beasts and infinite cards.',
    pan: 'pan-right',
  },
  {
    img: './assets/art/story-scene-4.webp',
    kicker: "ACT IV · KNAVE'S DESCENT",
    caption:
      'Reclaim the Five Seals from the Guardians, break the wards of the Obsidian Throne, and deal the Scoundrel his final hand.',
    pan: 'pan-zoom-in',
  },
];

// ==================== CHAPTER 2: THE ECLIPSE ROAD ====================
export const CHAPTER2_RELICS = [
  {
    id: 'relic-silent-bell',
    name: 'Aegis of the Silent Bell',
    dungeonId: 'weeping-belfry',
    dungeonName: 'The Weeping Belfry',
    bossId: 'bell-toller-seraph',
    bossName: 'The Bell-Toller Seraph',
    icon: 'sparkle',
    color: '#8cd3ff',
    bonusText: '+2 Max HP in Campaign dungeons',
    lore: 'A silver chime-shard torn from the Belfry’s crown. Its quiet resonance fortifies the Knave’s heartbeat in Campaign vaults (+2 Max HP; suppressed inside the Unbound Rift’s unstable field).',
  },
  {
    id: 'relic-first-whetstone',
    name: 'Whetstone of the First King',
    dungeonId: 'forged-vault',
    dungeonName: 'Vault of the Forged Blade',
    bossId: 'vaelen-soulsmith',
    bossName: 'Vaelen the Soulsmith',
    icon: 'flame',
    color: '#ff8a4c',
    bonusText: '+1 Starter Blade ATK in Campaign dungeons',
    lore: 'An ember-veined honing stone forged before the Deck existed. Every blade drawn at a Campaign dungeon’s threshold bites deeper (+1 Starter ATK; suppressed inside the Unbound Rift’s unstable field).',
  },
];

export const CHAPTER2_EPILOGUE = {
  title: 'The Cycle of Fate Broken',
  text: 'The Dealer’s obsidian wheel cracks and falls still beneath the clearing sky. For the first time in an age, no hand is rigged and no vault is bound—the realm belongs to the living once more.',
};

export const CHAPTER2_CINEMATIC_SCENES = [
  {
    img: './assets/art/story-ch2-0.webp',
    kicker: 'CHAPTER II · BEYOND THE OBSIDIAN GATE',
    caption:
      'With the Crimson Scoundrel fallen, the Five Seals clicked shut—yet behind his shattered throne, a far older archway split open.',
    pan: 'pan-zoom-in',
  },
  {
    img: './assets/art/story-ch2-1.webp',
    kicker: 'ACT VI · THE DEALER OF FATES',
    caption:
      'The Scoundrel was never the true master. Above the frozen northern peaks waits the Dealer of Fates—architect of the Sovereign Deck itself.',
    pan: 'pan-zoom-out',
  },
  {
    img: './assets/art/story-ch2-2.webp',
    kicker: 'ACT VII · THE ECLIPSE ROAD',
    caption:
      'March north along the Eclipse Road, seek the two forgotten Relic Vaults along its flanks, and break the Dealer’s cycle forever.',
    pan: 'pan-left',
  },
];
