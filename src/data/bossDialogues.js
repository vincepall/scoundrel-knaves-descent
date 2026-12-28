// Lore-Authentic Boss Pre-Fight Banter, Defeat Callbacks, and Vesper the Chronicler (Quest-Giver NPC)

export const RANDOM_KNAVE_NAMES = [
  'Corvus',
  'Veyra',
  'Kael',
  'Rowan',
  'Maren',
  'Dorian',
  'Sylas',
  'Lyra',
  'Asher',
  'Isolde',
  'Garrick',
  'Nyx',
];

export function resolveDialogue(text, playerName = 'Knave') {
  const safeName = (playerName || '').trim() || 'Knave';
  return String(text || '').replaceAll('{name}', safeName);
}

/**
 * Every Boss has:
 * - intro: Opening taunt when dealt into the room
 * - choices: 3 distinct player dialogue responses:
 *     [0] Lore / Defiant
 *     [1] Lore / Sovereign Duty
 *     [2] Funny / Dry Scoundrel Banter
 * - defeatReplies: 3 matching dying replies answering whichever choice the player picked
 */
export const BOSS_DIALOGUES = {
  'pharaoh-khepri': {
    intro: 'Sand buries every empire, {name}. Did you truly believe a gutter-blade could pry the Seal of the Sun from my ribs?',
    choices: [
      'Your empire is already dust, Khepri. Hand over the Seal.',
      'The Sovereign Deck must be made whole—even if I must break your tomb.',
      'Honestly, I’m just here because the sand got in my boots and I’m furious.',
    ],
    defeatReplies: [
      'Dust… perhaps… yet my sun scorched you all the same, {name}…',
      'Then bear the Seal of the Sun well… the Throne demands heavier steel…',
      'Four thousand years of majesty… felled by a knave with sandy boots…',
    ],
  },
  'drowned-warden': {
    intro: 'The tide claims every blade, {name}. No exit opens in my nave until one of us sinks into the black silt.',
    choices: [
      'Lock the doors then. You’re trapped in here with me.',
      'Your century of sorrow ends today. Release the Seal of the Tide.',
      'Great ambiance—very damp. Do you validate parking for sunken ships?',
    ],
    defeatReplies: [
      'The waters… finally still… well fought, {name}…',
      'Take it… let this drowned cathedral exhale at last…',
      'Even the abyss… has no patience for your jokes, {name}…',
    ],
  },
  'ignis-ironclad': {
    intro: 'Steel bends and bare knuckles blister, {name}. Step into my crucible and let the Forge judge what you’re made of.',
    choices: [
      'I’ll quench your furnace myself, Forgemaster.',
      'The Seal of the Forge belongs to the Ledger, not a pile of slag.',
      'Could you turn the heat down a notch? My eyebrows are negotiating a truce.',
    ],
    defeatReplies: [
      'My embers… cooling… you are tempered true, {name}…',
      'Then carry my fire to the Obsidian Throne, {name}…',
      'Heh… at least your eyebrows survived the crucible, Knave…',
    ],
  },
  'briar-queen': {
    intro: 'Every drop of blood feeds the garden, {name}. My thorns will notch your steel down to splinters.',
    choices: [
      'Then I’ll prune your crown down to the roots.',
      'The Ossuary has choked the realm long enough. Yield the Seal of the Briar.',
      'Lovely hedges. Ever consider daisies? Much less stabbing.',
    ],
    defeatReplies: [
      'The roots… part… even winter bows to you, {name}…',
      'Take the Seal… may the barrow finally sleep in peace…',
      'Daisies… how pedestrian… take the Seal and get off my lawn, {name}…',
    ],
  },
  'star-eater': {
    intro: 'Your fate is written in fading light, {name}. Beneath my orbit, every shadow in this spire strikes heavier.',
    choices: [
      'Then I’ll shatter the stars and write my own fate.',
      'The fifth Seal breaks the Obsidian Gate. Your orbit ends here.',
      'Big talk for a cosmic void that’s about to lose to a guy with a rusty sword.',
    ],
    defeatReplies: [
      'The orbit… breaks… light returns to the spire, {name}…',
      'The Obsidian Gate awaits… let us see if your hand holds…',
      'Impossible… devoured constellations… undone by sheer audacity…',
    ],
  },
  'crimson-scoundrel': {
    intro: 'Counted your potions, {name}? Most of us forget by the twelfth encounter. Show me what your hand is worth.',
    choices: [
      'Your shift on the Obsidian Throne ends tonight.',
      'Five Seals are united. It’s time to answer for shattering the Sovereign Deck.',
      'Wait—are we wearing the same coat? One of us has to change.',
    ],
    defeatReplies: [
      'At last… the mask cracks… the northern gate is yours now, {name}…',
      'The Deck was never mine to break… look north, {name}… see who really dealt…',
      'Hah… keep the coat, {name}… you wear it better than I ever did…',
    ],
  },
  'oathbreaker-knight': {
    intro: 'No vow survives the Eclipse Road, {name}. Turn back to the warm crypts before my blade claims your name.',
    choices: [
      'I didn’t climb the Throne to turn back at a frozen gate.',
      'Vesper inked my name in the Ledger. I’m walking the Eclipse Road.',
      'Relax, tin man—I didn’t swear any oaths, so technically I’m immune.',
    ],
    defeatReplies: [
      'My watch… broken… walk the Eclipse Road if you dare, {name}…',
      'The Ledger still lives…? Then march north, {name}…',
      'A loophole… beaten by a scoundrel’s technicality…',
    ],
  },
  'inquisitor-malakor': {
    intro: 'Every hand dealt is a sentence, {name}. Here on the Hollowed Causeway, steel and nerve are weighed in ash.',
    choices: [
      'Pass your verdict then—I’ll appeal with steel.',
      'The Dealer’s court has no authority over the living. Step aside.',
      'Objection, Your Honor! The deck is clearly stacked and I want a mistrial.',
    ],
    defeatReplies: [
      'The scales… tip in your favor, {name}… the Citadel awaits…',
      'Then carry your defiance to the Citadel… see if the Dealer listens…',
      'Overruled… yet somehow… you still won the appeal, {name}…',
    ],
  },
  'bell-toller-seraph': {
    intro: 'Hear the tolling, {name}—your final turn approaches. The Aegis of the Silent Bell yields only to the unbroken.',
    choices: [
      'Ring it for yourself, Seraph. I claim the Aegis.',
      'I’ll carry the Silent Bell’s ward to break the Dealer’s cycle.',
      'Do you ring that thing every hour? The neighbors in the crypt must hate you.',
    ],
    defeatReplies: [
      'Silence… at last… bear the Aegis with a steady heart, {name}…',
      'May its chime steady your hand atop the Citadel, {name}…',
      'Even the heavens… cannot silence a smart-mouthed knave…',
    ],
  },
  'vaelen-soulsmith': {
    intro: 'Show me steel worthy of the Sovereign, {name}. The First King’s Whetstone does not suffer dull hands.',
    choices: [
      'Watch closely—I’ll test my edge against your anvil.',
      'I seek the First King’s Whetstone to shatter the Citadel’s reign.',
      'Great, because my sword is basically a butter knife with high ambitions.',
    ],
    defeatReplies: [
      'Magnificent… a true edge at last… take the Whetstone, {name}…',
      'Hone your blades well… the Dealer’s table forgives no dullness…',
      'Heh… a butter knife with ambition… the First King would’ve bought you a drink…',
    ],
  },
  'dealer-of-fates': {
    intro: 'You played my forty-four cards well, {name}. Now sit beneath the frozen stars—and wager everything.',
    choices: [
      'No more rigged decks. I’m breaking the house tonight.',
      'The Sovereign Deck belongs to the realm, not your obsidian wheel.',
      'Before we start—is there a complimentary buffet at this table, or just doom?',
    ],
    defeatReplies: [
      'The wheel… cracks… for the first time in an age, the hand is yours, {name}…',
      'Take the realm then… yet eight burned cards still smolder beyond the horizon…',
      'Only doom, {name}… and somehow you still left a tip… well played…',
    ],
  },
};

export function getBossDialogue(bossId, bossName = 'Dungeon Boss', fallbackQuote = 'Your fate is sealed.') {
  const entry = bossId ? BOSS_DIALOGUES[bossId] : null;
  if (entry) return entry;
  return {
    intro: fallbackQuote || 'Your fate is sealed, {name}.',
    choices: [
      `Step aside, ${bossName}. I’m taking this vault.`,
      'The Sovereign Deck must be restored—draw your steel.',
      'Quick question: if I win, do I get to keep your dramatic lighting?',
    ],
    defeatReplies: [
      'Stronger than I judged… well fought, {name}…',
      'Then carry the Ledger forward, {name}…',
      'Take the lighting… you’ve earned the spotlight, {name}…',
    ],
  };
}

/**
 * Vesper, Keeper of the Ledger — Lore-Authentic Crossroads Quest-Giver NPC.
 * Former Court Scribe from the night the Sovereign Deck shattered; bound to the Crossroads brazier
 * outside the Whispering Crypt to ink each Knave's name into the Ledger before the Deck erases it.
 */
export function getVesperQuestStage(profile) {
  const defeated = new Set(profile?.bossesDefeated || []);
  const seals = ['pharaoh-khepri', 'drowned-warden', 'ignis-ironclad', 'briar-queen', 'star-eater'];
  const sealsClaimed = seals.filter((id) => defeated.has(id)).length;
  const ch1Cleared = defeated.has('crimson-scoundrel');
  const ch2Cleared = defeated.has('dealer-of-fates');
  const name = (profile?.playerName || '').trim() || 'Knave';

  if (ch2Cleared) {
    return {
      kicker: 'CHAPTER II COMPLETE · THE LEDGER IN GOLD',
      goalTitle: 'Master the Unbound Rift & Await the Burned Court',
      speech: `The Dealer’s wheel lies broken beneath the northern stars, ${name}. Yet the eight burned Red Court cards still smolder beyond the horizon—and the Unbound Rift calls for legends. Keep your steel keen; your name is already inked in gold.`,
      objective: 'Test your skill in The Unbound Rift, Daily Deals, Weekly Bounties, and Mastery Contracts.',
    };
  }
  if (ch1Cleared) {
    return {
      kicker: 'CHAPTER II · THE ECLIPSE ROAD',
      goalTitle: 'Break the Dealer of Fates',
      speech: `The Crimson Scoundrel’s velvet mask finally fell, ${name}—and behind his throne, the Eclipse Road split open. Walk north, seek the two forgotten Relic Vaults along its flanks if you dare, and break the Dealer of Fates atop the Citadel.`,
      objective: 'Use the northern travel arrow on the Map to enter Chapter 2 and defeat The Dealer of Fates.',
    };
  }
  if (sealsClaimed >= 5) {
    return {
      kicker: 'CHAPTER I FINALE · FIVE SEALS UNITED',
      goalTitle: 'Ascend the Obsidian Throne',
      speech: `All Five Gilded Seals burn warm in your satchel, ${name}. The wards of the Obsidian Throne have shattered! Climb the citadel peak and deal the Crimson Scoundrel his final hand.`,
      objective: 'Enter the Obsidian Throne at the top of the Chapter 1 Map and defeat The Crimson Scoundrel.',
    };
  }
  return {
    kicker: `CHAPTER I · ${sealsClaimed} / 5 SEALS RECLAIMED`,
    goalTitle: 'Reclaim the Five Gilded Seals',
    speech: `You woke in the Whispering Crypt with a chipped blade and a wax seal in your palm, ${name}. When the Crimson Scoundrel snapped the Sovereign Deck in two, its Five Gilded Seals scattered to five cursed vaults. Vanquish their Guardians to unlock the Obsidian Throne.`,
    objective: `Defeat the 5 Realm Guardians (${sealsClaimed}/5 Seals reclaimed) to break the wards of the Obsidian Throne.`,
  };
}
