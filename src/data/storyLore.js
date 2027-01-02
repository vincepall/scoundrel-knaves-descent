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
  {
    title: 'The Burned Court & Vesper’s Ledger',
    text: 'Beyond the Eclipse Road lies The Burned Court—the gilded palace where the Grand Croupier first dealt the Sovereign Deck in blood and gold. Guided by Vesper’s Ledger, only a Knave who breaks the Croupier’s final three-phase hand can silence the House—and unlock the ancient Sovereign Seals for those who dare the Trial of Three.',
  },
];

export const INTRO_CINEMATIC_SCENES = [
  {
    img: './assets/art/story-scene-0.webp',
    kicker: 'PROLOGUE · BEFORE THE FALL',
    caption:
      'For a thousand years, the five vaults of the Realm knew peace beneath the Sovereign’s gilded law—until the night the Sovereign Deck was snapped in two, and its loose magic spilled across the stone to forge monsters out of ink and shadow.',
    pan: 'pan-zoom-in',
  },
  {
    img: './assets/art/story-scene-1.webp',
    kicker: 'ACT I · THE SHATTERING',
    caption:
      'Atop the Obsidian Throne, the Crimson Scoundrel cheated Death—turning every dungeon in the kingdom into a shifting hand of 44 cursed cards.',
    pan: 'pan-zoom-out',
  },
  {
    img: './assets/art/story-scene-2.webp',
    kicker: 'ACT II · THE FIVE SEALS',
    caption:
      'The Five Seals scattered to five cursed Guardians—and where the Deck tore apart, an endless Rift opened in the dark.',
    pan: 'pan-left',
  },
  {
    img: './assets/art/story-scene-3.webp',
    kicker: 'ACT III · DEATH’S SEAL',
    caption:
      'You wake on the cold stones of the Crossroads with a crimson wax seal burned into your palm. Death will not let you leave the table until the Deck is paid in full.',
    pan: 'pan-right',
  },
  {
    img: './assets/art/story-scene-4.webp',
    kicker: 'ACT IV · KEEPER OF THE LEDGER',
    caption:
      'By lantern-light, Vesper the Scribe leans over you with quill and Ledger—ready to ink your name before the Deck erases who you were.',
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
  title: 'The Cycle Broken — And the Court Revealed',
  text: 'The Dealer’s obsidian wheel cracks and falls still beneath the clearing sky. Yet through the eastern mountain pass, golden ash drifts upward from an older palace: The Burned Court, where the Grand Croupier still holds the House’s final wager.',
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

export const CHAPTER3_CINEMATIC_SCENES = [
  {
    img: './assets/art/place-opera.webp',
    kicker: 'CHAPTER III · THE BURNED COURT',
    caption:
      'With the Dealer of Fates unseated, the eastern mountain pass opens onto a velvet-scarred palace where golden ash drifts through shattered opera boxes.',
    pan: 'pan-zoom-in',
  },
  {
    img: './assets/art/place-cinder-cathedral.webp',
    kicker: 'ACT IX · THE EIGHT BURNED ROYALS',
    caption:
      'Here lie the vaults built from the eight Red Court cards burned at the first wager—guarded by mirror-wraiths, porcelain jesters, and ember-lit choirs.',
    pan: 'pan-right',
  },
  {
    img: './assets/art/place-croupier.webp',
    kicker: 'ACT X · THE SOVEREIGN’S TABLE',
    caption:
      'At the palace summit waits the Grand Croupier beneath three gilded masks. Break the House’s final hand, and Death’s Seal will burn off your palm forever.',
    pan: 'pan-zoom-out',
  },
];

// Chapter 3 Grand Finale Epilogue: The Burned Court Shatters
export const CHAPTER3_EPILOGUE = [
  {
    img: './assets/art/place-croupier.webp',
    kicker: 'GRAND FINALE · THE FINAL HAND',
    caption:
      'When The Grand Croupier’s third and final mask cracks across the green baize, the Burned Court falls utterly silent. Forty-four ivory cards rise from the table and catch fire in midair.',
    pan: 'pan-zoom-in',
  },
  {
    img: './assets/art/story-scene-4.webp',
    kicker: 'DEATH’S SEAL BROKEN',
    caption:
      'At the Crossroads far below, Vesper’s lantern flares bright as the ink of your old debt burns cleanly off the Ledger’s page. You will never wake bound to the Vault again.',
    pan: 'pan-right',
  },
  {
    img: './assets/art/ch3-epilogue.webp',
    kicker: 'EPILOGUE · BEYOND THE DECK',
    caption:
      'The Sovereign Deck is ash. The Unbound Rift remains for any Knave who craves the thrill of the draw—but at last, you walk out of the dark under an open sky, free.',
    pan: 'pan-zoom-out',
  },
];

// Full Atmospheric Short Story: "The Knave of the Shattered Deck"
export const SHORT_STORY = {
  title: 'The Knave of the Shattered Deck',
  subtitle: 'A Tale of Forty-Four Cards & the Debt Beneath the Stone',
  chapters: [
    {
      num: 'I',
      title: 'The Forty-Four Teeth',
      paragraphs: [
        'They say the old kingdom did not fall to siege engines or plague, but to a single bad cut of the deck. Before the ash settled over the high roads, the Sovereign Deck held fifty-two ivory plates—every suit whole, every court seated in gilded peace. The Red Court governed mercy and steel: the Kings of Hearth and Forge, the Queens of Balm and Edge, the Jacks who kept the watch.',
        'Then came the night the Crimson Scoundrel sat at the Obsidian Table and wagered the realm against a stranger whose sleeves smelled of cold ozone and old ink. Nobody remembers what the stranger won. Everyone remembers what burned. Eight cards—every royal of Hearts and Diamonds—curled into black lace on the velvet and blew out through the lancet windows like cinders.',
        'Forty-four cards remained. Forty-four teeth of iron, venom, and bone, scattered across five vaults and a hundred sunken corridors. Without the Red Court to temper them, the black suits grew hungry. Monsters walked out of the ink. Blades rusted faster the more blood they drank, remembering every throat they had opened and refusing to bite anything stronger than the last.',
        'And you? You woke at the bottom of the Whispering Crypt with a chipped gutter-blade in your fist, a wax seal pressed cold against your palm, and the unmistakable certainty that you were the one who had cut the deck.',
      ],
    },
    {
      num: 'II',
      title: 'The Five Who Kept the Suits',
      paragraphs: [
        'To climb back to the Obsidian Throne, a knave learns quickly that bravery is cheap and arithmetic is survival. Four doors open in every chamber. You may walk through three—never all four—and whatever you leave behind follows you into the next dark room like a stray hound. Turn your back on a room too soon and it sinks to the bottom of the dark, waiting patiently to meet you again when your blade is dull and your flasks are dry.',
        'Each of the five provinces kept a Seal, and each Seal had grown a warden around itself the way an oyster grows pearl around grit. In the Sunscorched Tomb, Pharaoh Khepri wrapped himself in linen older than rain; his very gaze soured healing draughts on the tongue. Beneath the drowned nave of the Reliquary, the Warden dragged his rusted trident across the flagstones, his abyssal undertow locking the exits behind anyone foolish enough to step into the tide.',
        'In the Ashen Foundry, Ignis the Ironclad stood knee-deep in slag, his furnace-ribs glowing white-hot so that bare knuckles blistered at a touch. Through the tangled ribs of the Verdant Ossuary, the Briar Queen wove thorns that notched good steel twice as fast. And above them all, in the glass dome of the Astral Spire, the Star-Eater hung like a bruise in the constellations, bending gravity until every lesser fiend in its shadow struck heavier than it had any right to.',
        'A foolish delver swings his finest sword at the first rat in the doorway and wonders why he dies before the boss. A true scoundrel takes the rat on the knuckles, swallows the bruise, saves the clean edge for the monster wearing a crown—and learns to listen to the quiet click of the deck thinning in the dark.',
      ],
    },
    {
      num: 'III',
      title: 'The Velvet Mask on the Throne',
      paragraphs: [
        'When the fifth Seal finally clicked into the Obsidian Gate, the air went still. No wind stirred the banners. No embers drifted up from the braziers. At the far end of the hall sat a figure in a crimson coat, gloved fingers tapping a slow four-beat rhythm against the armrest of the throne. Behind the half-mask of lacquered velvet, his eyes were bright with an almost tender amusement.',
        '“Counted your potions?” the Crimson Scoundrel asked softly, lifting a blade whose edge looked uncomfortably like your own. “Good. Most of us forget by the twelfth encounter.”',
        'Us. The word lingered longer than the clash of steel. When the final blow landed—whether on a notched diamond edge or a bloodied bare fist—the velvet mask cracked cleanly down the bridge of the nose and fell away in two halves. There was no demon beneath it. Only a face lined with the exact same scars, the exact same soot beneath the fingernails, the exact same tired relief of someone whose shift at the table had finally ended.',
        'As the Scoundrel faded into drifting gold dust, the northern wall behind the throne split from floor to vaulting. Cold mountain air poured in from a road no map had ever dared to ink. And far to the east, where the stone itself had torn open like wet parchment, a violet fissure hummed—the Unbound Rift, where every discarded card from every failed descent swirled in an endless, lawless storm.',
      ],
    },
    {
      num: 'IV',
      title: 'Beyond the Eclipse',
      requiresCh2: true,
      teaser: 'Conquer the Obsidian Throne to unlock the final chapter of the chronicle.',
      paragraphs: [
        'The Eclipse Road did not wind like the roads of the old realm. It ran dead-straight north beneath a sun ringed in black fire, flanked by two dead-end vaults that the mapmakers had scratched out with knives. To the west tolled the Weeping Belfry, where the Bell-Toller Seraph kept the Aegis of the Silent Bell—a ward that steadied a knave’s heartbeat even in the coldest dark. To the east smoked the Vault of the Forged Blade, where Vaelen the Soulsmith still hammered sparks from the Whetstone of the First King.',
        'Those relics carried weight along the stone road, yet step a single pace into the Unbound Rift and they went cold as river pebbles—the Rift’s unstable tide rejected every blessing forged outside its own chaos. Only steel, nerve, and the next four cards mattered there.',
        'At the northern crown of the road rose the Citadel of the First Deal. Inside, there was no throne—only a single baize table beneath an open sky of frozen stars, and the Dealer of Fates shuffling ivory plates that hummed like drawn bowstrings. The Dealer did not rise when you entered. He simply laid four cards face-up between you, smiled with teeth like polished bone, and waited to see whether this knave would finally break the house.',
        'Somewhere far below, in the quiet dust of the Whispering Crypt, another traveler was already waking with a chipped blade in hand. The deck always remembers. All you can do is play the hand you are dealt—and make the house bleed for every card.',
      ],
    },
  ],
};
