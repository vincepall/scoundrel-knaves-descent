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
 * - choices: 2 distinct player dialogue responses ([Defiant/Steel, Witty/Scoundrel])
 * - defeatReplies: 2 matching dying replies answering whichever choice the player picked
 */
export const BOSS_DIALOGUES = {
  'pharaoh-khepri': {
    intro: 'Sand buries every empire, {name}. Did you truly believe a gutter-blade could pry the Seal of the Sun from my ribs?',
    choices: [
      'Your empire is dust, Khepri. Hand over the Seal.',
      'I’ve survived worse droughts than you, Pharaoh. Deal.',
    ],
    defeatReplies: [
      'Dust… perhaps… yet my sun scorched you all the same, {name}…',
      'Hah… a bold wager in dry bones… take the Seal, Knave…',
    ],
  },
  'drowned-warden': {
    intro: 'The tide claims every blade, {name}. No exit opens in my nave until one of us sinks into the black silt.',
    choices: [
      'Lock the doors then. You’re trapped in here with me.',
      'Keep your anchor—I only came for the Seal of the Tide.',
    ],
    defeatReplies: [
      'The waters… finally still… well fought, {name}…',
      'Take it… let this drowned cathedral exhale at last…',
    ],
  },
  'ignis-ironclad': {
    intro: 'Steel bends and bare knuckles blister, {name}. Step into my crucible and let the Forge judge what you’re made of.',
    choices: [
      'I’ll quench your furnace myself, Forgemaster.',
      'Good thing I brought my own fire. Let’s strike.',
    ],
    defeatReplies: [
      'My embers… cooling… you are tempered true, {name}…',
      'Ha! Sparks to the very end… the Seal of the Forge is yours…',
    ],
  },
  'briar-queen': {
    intro: 'Every drop of blood feeds the garden, {name}. My thorns will notch your steel down to splinters.',
    choices: [
      'Then I’ll prune your crown down to the roots.',
      'A sharp tongue and sharper thorns—my favorite kind of hand.',
    ],
    defeatReplies: [
      'The roots… part… even winter bows to you, {name}…',
      'Clever knave… take the Seal of the Briar before the petals fall…',
    ],
  },
  'star-eater': {
    intro: 'Your fate is written in fading light, {name}. Beneath my orbit, every shadow in this spire strikes heavier.',
    choices: [
      'Then I’ll shatter the stars and write my own fate.',
      'Funny—I never read horoscopes. I just count cards.',
    ],
    defeatReplies: [
      'The orbit… breaks… light returns to the spire, {name}…',
      'A gambler outwits the cosmos… take the fifth Seal…',
    ],
  },
  'crimson-scoundrel': {
    intro: 'Counted your potions, {name}? Most of us forget by the twelfth encounter. Show me what your hand is worth.',
    choices: [
      'Your shift on the Obsidian Throne ends tonight.',
      'Nice mask. Mind if I cut the deck one last time?',
    ],
    defeatReplies: [
      'At last… the mask cracks… the northern gate is yours now, {name}…',
      'Cut clean to the bone… ha… I knew you’d beat my hand, {name}…',
    ],
  },
  'oathbreaker-knight': {
    intro: 'No vow survives the Eclipse Road, {name}. Turn back to the warm crypts before my blade claims your name.',
    choices: [
      'I didn’t climb the Throne to turn back at a gate.',
      'Good thing a scoundrel never swears oaths anyway.',
    ],
    defeatReplies: [
      'My watch… broken… walk the Eclipse Road if you dare, {name}…',
      'Heh… no oath to break… perhaps you truly can face the Dealer…',
    ],
  },
  'inquisitor-malakor': {
    intro: 'Every hand dealt is a sentence, {name}. Here on the Hollowed Causeway, steel and nerve are weighed in ash.',
    choices: [
      'Pass your verdict then—I’ll appeal with steel.',
      'Save the sermon, Inquisitor. I’m passing through.',
    ],
    defeatReplies: [
      'The scales… tip in your favor, {name}… the Citadel awaits…',
      'Impertinent to the last… may the Dealer judge you harsher…',
    ],
  },
  'bell-toller-seraph': {
    intro: 'Hear the tolling, {name}—your final turn approaches. The Aegis of the Silent Bell yields only to the unbroken.',
    choices: [
      'Ring it for yourself, Seraph. I claim the Aegis.',
      'I’ve heard louder bells in tavern brawls. Let’s dance.',
    ],
    defeatReplies: [
      'Silence… at last… bear the Aegis with a steady heart, {name}…',
      'Even the heavens smile at a bold knave… the Belfry is yours…',
    ],
  },
  'vaelen-soulsmith': {
    intro: 'Show me steel worthy of the Sovereign, {name}. The First King’s Whetstone does not suffer dull hands.',
    choices: [
      'Watch closely—I’ll test my edge against your anvil.',
      'My blade’s chipped, sure, but my luck is razor-sharp.',
    ],
    defeatReplies: [
      'Magnificent… a true edge at last… take the Whetstone, {name}…',
      'Luck and iron alike… the First King would have toasted you…',
    ],
  },
  'dealer-of-fates': {
    intro: 'You played my forty-four cards well, {name}. Now sit beneath the frozen stars—and wager everything.',
    choices: [
      'No more rigged decks. I’m breaking the house tonight.',
      'All in, Dealer. Let’s see whose luck runs out first.',
    ],
    defeatReplies: [
      'The wheel… cracks… for the first time in an age, the hand is yours, {name}…',
      'All in—and you took the pot… well played, {name}… well played…',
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
      'Show me your best hand—I’m not folding.',
    ],
    defeatReplies: [
      'Stronger than I judged… well fought, {name}…',
      'The cards favored you today, {name}…',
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
