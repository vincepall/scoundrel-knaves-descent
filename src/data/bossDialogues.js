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
 *     [0] Serious / Lore (Sovereign Deck, Seals, Ledger)
 *     [1] Roguish / Cheeky Card-Shark Wit
 *     [2] Dry / Absurd Scoundrel Humor
 * - defeatReplies: 3 matching dying replies answering whichever choice the player picked
 */
export const BOSS_DIALOGUES = {
  'pharaoh-khepri': {
    intro: 'Sand buries every empire, {name}. Did you truly believe a gutter-blade could pry the Seal of the Sun from my ribs?',
    choices: [
      'The Sovereign Deck must be made whole, Khepri. Yield the Seal of the Sun.',
      'Nice gold mask—mind if I pawn it after I take your Seal?',
      'Honestly, I’m just here because the sand got in my boots and I’m furious.',
    ],
    defeatReplies: [
      'Then bear the Seal of the Sun well… the Obsidian Throne demands heavier steel, {name}…',
      'Pawn… my royal visage…? Curse your sticky fingers, {name}…',
      'Four thousand years of majesty… felled by a knave with sandy boots…',
    ],
  },
  'drowned-warden': {
    intro: 'The tide claims every blade, {name}. No exit opens in my nave until one of us sinks into the black silt.',
    choices: [
      'Your century of sorrow ends today. Release the Seal of the Tide.',
      'Lock the doors all you want—I’m still not tipping the doorman.',
      'Great ambiance—very damp. Do you validate parking for sunken ships?',
    ],
    defeatReplies: [
      'Take it… let this drowned cathedral exhale at last, {name}…',
      'Not even a coin… for the ferryman… typical scoundrel…',
      'Even the abyss… has no patience for your jokes, {name}…',
    ],
  },
  'ignis-ironclad': {
    intro: 'Steel bends and bare knuckles blister, {name}. Step into my crucible and let the Forge judge what you’re made of.',
    choices: [
      'The Seal of the Forge belongs to the Ledger, not a furnace of ash.',
      'All that roaring and glowing—compensating for a bad shuffle, Forgemaster?',
      'Could you turn the heat down a notch? My eyebrows are negotiating a truce.',
    ],
    defeatReplies: [
      'Then carry my fire to the Obsidian Throne… you are tempered true, {name}…',
      'My shuffle was… impeccable… your luck is simply infuriating, {name}…',
      'Heh… at least your eyebrows survived the crucible, Knave…',
    ],
  },
  'briar-queen': {
    intro: 'Every drop of blood feeds the garden, {name}. My thorns will notch your steel down to splinters.',
    choices: [
      'The Ossuary has choked the realm long enough. Yield the Seal of the Briar.',
      'Let’s make this quick—I’ve got two potions left and zero patience for gardening.',
      'Lovely hedges. Ever consider daisies? Much less stabbing.',
    ],
    defeatReplies: [
      'Take the Seal… may the ancient barrow finally sleep in peace, {name}…',
      'Rude… and impatient… yet your blade cut cleanly all the same…',
      'Daisies… how pedestrian… take the Seal and get off my lawn, {name}…',
    ],
  },
  'star-eater': {
    intro: 'Your fate is written in fading light, {name}. Beneath my orbit, every shadow in this spire strikes heavier.',
    choices: [
      'The fifth Seal breaks the Obsidian Gate. Your orbit ends here.',
      'Funny—I never read horoscopes. I just count cards and hit things.',
      'Big talk for a cosmic void that’s about to lose to a knave with a rusty sword.',
    ],
    defeatReplies: [
      'The Obsidian Gate awaits… let us see if your hand holds, {name}…',
      'A gambler outwits the constellations… take the fifth Seal, {name}…',
      'Impossible… devoured galaxies… undone by sheer audacity…',
    ],
  },
  'crimson-scoundrel': {
    intro: 'Counted your potions, {name}? Most of us forget by the twelfth encounter. Show me what your hand is worth.',
    choices: [
      'Five Seals are united. Your shift on the Obsidian Throne ends tonight.',
      'Nice throne, terrible hospitality. Mind if I cut the deck one last time?',
      'Wait—are we wearing the same coat? One of us has to change.',
    ],
    defeatReplies: [
      'At last… the mask cracks… look north, {name}—see who really dealt the Deck…',
      'Cut clean to the bone… ha… I knew you’d beat my hand, {name}…',
      'Hah… keep the coat, {name}… you wear it better than I ever did…',
    ],
  },
  'oathbreaker-knight': {
    intro: 'No vow survives the Eclipse Road, {name}. Turn back to the warm crypts before my blade claims your name.',
    choices: [
      'Vesper inked my name in the Ledger. I’m walking the Eclipse Road.',
      'You’ve been standing in the snow guarding a door for centuries. Take a sick day.',
      'Relax, tin man—I didn’t swear any oaths, so technically I’m immune.',
    ],
    defeatReplies: [
      'The Ledger still lives…? Then march north to the Citadel, {name}…',
      'A sick day… after three hundred winters… perhaps you have a point, {name}…',
      'A loophole… beaten by a scoundrel’s technicality…',
    ],
  },
  'inquisitor-malakor': {
    intro: 'Every hand dealt is a sentence, {name}. Here on the Hollowed Causeway, steel and nerve are weighed in ash.',
    choices: [
      'The Dealer’s court has no authority over the living. Step aside.',
      'Save the sermon, Inquisitor—I only came to cross the bridge and ruin your week.',
      'Objection, Your Honor! The deck is clearly stacked and I want a mistrial.',
    ],
    defeatReplies: [
      'The scales… tip in your favor, {name}… see if the Dealer listens…',
      'Consider my week… thoroughly ruined… pass to the Citadel, {name}…',
      'Overruled… yet somehow… you still won the appeal, {name}…',
    ],
  },
  'bell-toller-seraph': {
    intro: 'Hear the tolling, {name}—your final turn approaches. The Aegis of the Silent Bell yields only to the unbroken.',
    choices: [
      'I’ll carry the Silent Bell’s ward to break the Dealer’s cycle.',
      'Less dramatic ringing, more dropping the shiny Relic, please.',
      'Do you ring that thing every hour? The neighbors in the crypt must hate you.',
    ],
    defeatReplies: [
      'Silence… at last… may its chime steady your hand atop the Citadel, {name}…',
      'So crass… yet undeniably unbroken… take the Aegis, {name}…',
      'Even the heavens… cannot silence a smart-mouthed knave…',
    ],
  },
  'vaelen-soulsmith': {
    intro: 'Show me steel worthy of the Sovereign, {name}. The First King’s Whetstone does not suffer dull hands.',
    choices: [
      'I seek the First King’s Whetstone to shatter the Citadel’s reign.',
      'Hey, don’t knock my blade—I found it in a dungeon five minutes ago.',
      'Great, because my sword is basically a butter knife with high ambitions.',
    ],
    defeatReplies: [
      'Hone your blades well… the Dealer’s table forgives no dullness, {name}…',
      'Five minutes old… and it still broke my anvil… take the Whetstone, {name}…',
      'Heh… a butter knife with ambition… the First King would’ve bought you a drink…',
    ],
  },
  'dealer-of-fates': {
    intro: 'You played my forty-four cards well, {name}. Now sit beneath the frozen stars—and wager everything.',
    choices: [
      'The Sovereign Deck belongs to the realm, not your obsidian wheel.',
      'All in, Dealer. Hope you kept the receipt on this rigged table.',
      'Before we start—is there a complimentary buffet at this table, or just doom?',
    ],
    defeatReplies: [
      'The wheel… cracks… take the realm, {name}—yet eight burned cards still smolder…',
      'No refunds… and you still cleaned out the house… well played, {name}…',
      'Only doom, {name}… and somehow you still left a tip… well played…',
    ],
  },
  // ==================== CHAPTER 3: THE BURNED COURT BOSSES ====================
  'masked-diviner': {
    intro: 'Curtain up, {name}. Every seat in this scorched opera house is already paid for—in blood.',
    choices: [
      'Then bring down the curtain. I’m here for the Grand Croupier, not his opening act.',
      'Front-row seats and a rigged deck? Classic Burned Court hospitality.',
      'Hope this play has an intermission—my potions are running warm.',
    ],
    defeatReplies: [
      'Bravo, {name}… the Court’s second act awaits behind the velvet ash…',
      'And you still walked off with the standing ovation… well played, {name}…',
      'No intermission… just a curtain call you actually survived, {name}…',
    ],
  },
  'lord-bullion': {
    intro: 'Gold buys steel, {name}—and my molten presses stamp every sovereign in this realm. Let us weigh your worth.',
    choices: [
      'Your cursed coin chained this kingdom to the table. Time to melt the Mint.',
      'Funny—I’ve been funding Vesper’s entire shop off your guards’ pockets.',
      'Do you take store credit, or strictly blunt trauma?',
    ],
    defeatReplies: [
      'The furnaces… grow cold… even molten gold bends to true iron, {name}…',
      'Vesper always did have an eye for stolen coin… take the Mint, {name}…',
      'Blunt trauma accepted… keep the change, {name}…',
    ],
  },
  'glass-sovereign': {
    intro: 'Look closely into the obsidian glass, {name}. A hundred versions of you fell here before tonight.',
    choices: [
      'Then watch the one version who finally shatters the mirror.',
      'Good—that means I already know all your tells.',
      'Honestly? My portrait looks pretty sharp in obsidian.',
    ],
    defeatReplies: [
      'Seven years of ash… and the glass breaks cleanly in your hand, {name}…',
      'You read every reflection… the Croupier won’t be so forgiving, {name}…',
      'Vanity and steel… an unbeatable hand, {name}…',
    ],
  },
  'primal-warden': {
    intro: 'The Burned Court collects monsters from every suit, {name}. Tonight, my amber cages open for you.',
    choices: [
      'I’ve walked out of five vaults and an Eclipse Road. Your cages won’t hold me.',
      'Keep the chains—I prefer my fights loud and my exits unlocked.',
      'Do any of these beasts do tricks, or just bite?',
    ],
    defeatReplies: [
      'The amber links… snap… the Cathedral stands open to you, {name}…',
      'Loud and unchained… the Menagerie bows to its new alpha, {name}…',
      'Mostly bite, {name}… and somehow you bit back harder…',
    ],
  },
  'lady-briar-rose': {
    intro: 'Welcome to my glasshouse, {name}. Drink deep—every crimson petal here sours mortal medicine.',
    choices: [
      'I didn’t climb the Burned Court to sip poison. Clear the path to the Cathedral.',
      'Sour potions just mean I’ll have to finish you before I need one.',
      'Lovely garden—terrible Yelp review on the tonic service, though.',
    ],
    defeatReplies: [
      'My glass domes… frost over… walk through the thorns, {name}…',
      'Not a single drop wasted… your nerve is sharper than my briars, {name}…',
      'Harsh critic, {name}… leave a rose on the Croupier’s felt for me…',
    ],
  },
  'arch-cantor-ash': {
    intro: 'Hear the iron organ thunder, {name}. This cathedral sings the last dirge before The Sovereign’s Table.',
    choices: [
      'Silence the choir. I’m taking Death’s Seal back from the Grand Croupier.',
      'Great acoustics—shame I’m about to ruin the finale.',
      'Can you play something a little more upbeat? Preferably in 6/8?',
    ],
    defeatReplies: [
      'The pipes fall silent… the golden doors swing wide, {name}…',
      'A ruinous encore… the Croupier heard every note, {name}…',
      'Heh… 6/8 it is… march to the Table, {name}…',
    ],
  },
  'grand-croupier': {
    intro: 'All wagers end at my baize felt, {name}. Eight Red Court cards burned to build this seat—now show me your final hand.',
    phaseIntros: {
      1: 'All wagers end at my baize felt, {name}. Eight Red Court cards burned to build this seat—now show me your final hand.',
      2: 'You drew blood through the smoke, {name}—impressive. Now I raise the stakes in ash and ember: call my second mask if you dare.',
      3: 'My golden mask fractures and the deck runs dry, {name}! Everything on the felt—one final draw decides who walks into the dawn!',
    },
    choices: [
      'The house ends tonight, Croupier. I’m shattering Death’s Seal and walking free.',
      'Three phases, rigged odds, zero exits? Wouldn’t have it any other way.',
      'Before we flip the cards—tell me Vesper didn’t put you up to this.',
    ],
    defeatReplies: [
      'All three masks… ash on the felt… the Deck is broken, {name}. Walk into the dawn…',
      'You called every raise and broke the house… the greatest Scoundrel ever dealt, {name}…',
      'Vesper? That old scribe has been rooting for you since the Crypt… go free, {name}…',
    ],
  },
};

export function getBossDialogue(bossId, bossName = 'Dungeon Boss', fallbackQuote = 'Your fate is sealed.', phase = 1) {
  const entry = bossId ? BOSS_DIALOGUES[bossId] : null;
  if (entry) {
    const phaseIntro = entry.phaseIntros?.[phase];
    return phaseIntro ? { ...entry, intro: phaseIntro } : entry;
  }
  return {
    intro: fallbackQuote || 'Your fate is sealed, {name}.',
    choices: [
      `Step aside, ${bossName}. The Sovereign Deck must be restored.`,
      'Let’s keep this brief—my luck’s hot and my blade’s barely holding together.',
      'Quick question: if I win, do I get to keep your dramatic lighting?',
    ],
    defeatReplies: [
      'Stronger than I judged… carry the Ledger forward, {name}…',
      'Barely holding together… and still enough to best me, {name}…',
      'Take the lighting… you’ve earned the spotlight, {name}…',
    ],
  };
}

/**
 * Vesper, Keeper of the Ledger — Lore-Authentic Crossroads Quest-Giver NPC.
 * Former Court Scribe from the night the Sovereign Deck shattered; bound to the Crossroads brazier
 * outside the Whispering Crypt to ink each Knave's name into the Ledger before the Deck erases it.
 */
export function getVesperMilestoneId(profile) {
  const defeated = new Set(profile?.bossesDefeated || []);
  const seals = ['pharaoh-khepri', 'drowned-warden', 'ignis-ironclad', 'briar-queen', 'star-eater'];
  const sealsClaimed = seals.filter((id) => defeated.has(id)).length;
  const cleared = Math.max(0, Number(profile?.dungeonsCleared || 0));
  const played = Math.max(0, Number(profile?.gamesPlayed || 0));
  const hasFallen = played > cleared;
  if (defeated.has('grand-croupier')) return 'ch3-done';
  if (defeated.has('dealer-of-fates')) return 'ch2-done';
  if (defeated.has('bell-toller-seraph') || defeated.has('vaelen-soulsmith')) return 'ch2-relic';
  if (defeated.has('crimson-scoundrel')) return 'ch1-done';
  if (sealsClaimed >= 5) return 'five-seals';
  if (sealsClaimed >= 3) return 'three-seals';
  if (cleared >= 1) return 'crypt-cleared';
  if (hasFallen) return 'first-defeat';
  return 'intro';
}

export function hasVesperNews(profile) {
  const cur = getVesperMilestoneId(profile);
  return cur !== (profile?.vesperSeenStage || '');
}

const VESPER_IDLE_QUIPS = [
  '“My quill is running dry from logging your close calls, {name}. Do try to drink a potion before 2 HP next time.”',
  '“I’ve inked forty-four cards into this Ledger a hundred times over, {name}. Somehow the monsters still act surprised when you bring a good blade.”',
  '“Fun fact from the old Court archives, {name}: the Crimson Scoundrel used to cheat at dice too, before he graduated to shattering realms.”',
  '“Whenever you pin a Chronicle to my Ledger, {name}, I bind it in red thread. Future delvers deserve to read how you survived.”',
  '“If a Boss asks you a dramatic question, {name}, do give them a memorable answer. I record their Final Words in the Bestiary.”',
  '“A dull sword and a full pouch of hubris—the traditional diet of every great scoundrel, {name}.”',
  '“The Unbound Rift hums louder at night, {name}. Even my inkwell ripples when the eastern winds blow.”',
  '“Between us, {name}, the Guardians spend centuries rehearsing their opening monologues. Mocking them really throws off their rhythm.”',
];

export function getVesperDynamicSpeech(profile, lastRun = null, visitSeed = 0) {
  const name = (profile?.playerName || '').trim() || 'Knave';
  // If there is an unread major campaign milestone, always deliver the milestone speech!
  if (hasVesperNews(profile)) {
    return getVesperQuestStage(profile).speech;
  }
  // Otherwise react to the player's most recent completed run half the time, or share a witty scribe quip
  if (lastRun && visitSeed % 2 === 0 && !lastRun.isTutorial) {
    if (lastRun.status === 'won') {
      if (lastRun.bossDefeated && lastRun.boss?.name) {
        return `I just finished inking your victory over ${lastRun.boss.name} in ${lastRun.dungeonName}, ${name}. Clean brushwork—want to pin that Chronicle to the Ledger?`;
      }
      if ((lastRun.fleeCount || 0) === 0) {
        return `You cleared ${lastRun.dungeonName} without fleeing a single doorway, ${name}. Either you’re fearless or you forgot where the exit was.`;
      }
      return `Another clean conquest in ${lastRun.dungeonName} (${(lastRun.score || 0).toLocaleString()} pts), ${name}. The Ledger grows heavier by the hour.`;
    }
    if (lastRun.status === 'lost') {
      return `Tough break in ${lastRun.dungeonName} on Encounter ${lastRun.roomNumber || 1}, ${name}. I left a tiny scorch mark in the margin—dust off and deal again.`;
    }
  }
  const idx = Math.abs(visitSeed + (profile?.dungeonsCleared || 0) + (profile?.gamesPlayed || 0)) % VESPER_IDLE_QUIPS.length;
  return resolveDialogue(VESPER_IDLE_QUIPS[idx].replace(/^“|”$/g, ''), name);
}

export function getVesperQuestStage(profile) {
  const defeated = new Set(profile?.bossesDefeated || []);
  const seals = ['pharaoh-khepri', 'drowned-warden', 'ignis-ironclad', 'briar-queen', 'star-eater'];
  const sealsClaimed = seals.filter((id) => defeated.has(id)).length;
  const ch1Cleared = defeated.has('crimson-scoundrel');
  const ch2Cleared = defeated.has('dealer-of-fates');
  const ch3Cleared = defeated.has('grand-croupier');
  const hasCh2Relic = defeated.has('bell-toller-seraph') || defeated.has('vaelen-soulsmith');
  const cleared = Math.max(0, Number(profile?.dungeonsCleared || 0));
  const played = Math.max(0, Number(profile?.gamesPlayed || 0));
  const hasFallen = played > cleared;
  const name = (profile?.playerName || '').trim() || 'Knave';

  if (ch3Cleared) {
    return {
      kicker: 'GRAND FINALE COMPLETE · DEATH’S SEAL SHATTERED',
      goalTitle: 'Free Beyond the Sovereign Deck',
      speech: `You actually did it, ${name}—all three masks of the Grand Croupier turned to ash on the felt, and your name burned cleanly off Death’s Ledger. You’re free to walk into the dawn… though if you ever miss the click of forty-four cards, the Unbound Rift and my brazier will always be here.`,
      objective: 'Chase high scores in The Unbound Rift, Daily Deals, Weekly Bounties, and Mastery Contracts.',
    };
  }
  if (ch2Cleared) {
    return {
      kicker: 'CHAPTER III UNLOCKED · THE BURNED COURT',
      goalTitle: 'Ascend the Burned Court & Break the Grand Croupier',
      speech: `The Dealer’s wheel lies shattered, ${name}—and the volcanic road north to Chapter 3: The Burned Court has finally opened! Climb from the Gilded Opera to The Sovereign’s Table and outplay the Grand Croupier’s three-phase final hand to shatter Death’s Seal forever.`,
      objective: 'Use the northern travel arrow on Chapter 2’s Map to enter Chapter 3 and defeat The Grand Croupier.',
    };
  }
  if (ch1Cleared && hasCh2Relic) {
    return {
      kicker: 'CHAPTER II · RELIC CLAIMED',
      goalTitle: 'March on the Citadel of the First Deal',
      speech: `An ancient Relic from the Eclipse Road, ${name}—older even than my Ledger. Carry its blessing north; the Dealer of Fates has stacked his Citadel against anyone who dares walk off his table.`,
      objective: 'Carry your Chapter 2 Relic north and defeat The Dealer of Fates atop the Citadel.',
    };
  }
  if (ch1Cleared) {
    return {
      kicker: 'CHAPTER II · THE MASK CRACKED',
      goalTitle: 'Walk the Eclipse Road & Break the Dealer of Fates',
      speech: `The velvet mask finally fell, ${name}—and it was your own scarred face beneath it. You were the Scoundrel who cheated Death and cut the Deck… yet the true architect still sits north along the Eclipse Road. Follow it to the Citadel and break the Dealer of Fates.`,
      objective: 'Use the northern travel arrow on the Map to enter Chapter 2 and defeat The Dealer of Fates.',
    };
  }
  if (sealsClaimed >= 5) {
    return {
      kicker: 'CHAPTER I FINALE · FIVE SEALS UNITED',
      goalTitle: 'Ascend the Obsidian Throne',
      speech: `All Five Gilded Seals burn warm in your satchel, ${name}! The wards of the Obsidian Throne have shattered. Climb the citadel peak, tear off the Crimson Scoundrel’s mask, and settle the debt that bound you to this table.`,
      objective: 'Enter the Obsidian Throne at the top of the Chapter 1 Map and defeat The Crimson Scoundrel.',
    };
  }
  if (sealsClaimed >= 3) {
    return {
      kicker: `CHAPTER I · ${sealsClaimed} / 5 SEALS RECLAIMED`,
      goalTitle: 'Finish the Remaining Seal Vaults',
      speech: `Three Seals reclaimed, ${name}, and the ink in my Ledger is warming on its own. The Guardians whisper that whoever wears the Crimson Scoundrel’s mask walks with your stride… finish the remaining vaults and see who waits atop the Throne.`,
      objective: `Reclaim the remaining ${5 - sealsClaimed} Seal${5 - sealsClaimed === 1 ? '' : 's'} to shatter the Obsidian Throne’s wards.`,
    };
  }
  if (cleared >= 1) {
    return {
      kicker: `CHAPTER I · ${sealsClaimed} / 5 SEALS RECLAIMED`,
      goalTitle: 'Reclaim the Five Gilded Seals',
      speech: `You conquered the Whispering Crypt, ${name}—and the outer roads have woken. Five cursed vaults hold the Gilded Seals that shattered when the Crimson Scoundrel cheated Death. Claim all five to unlock the Obsidian Throne.`,
      objective: `Defeat the 5 Realm Guardians (${sealsClaimed}/5 Seals reclaimed) to break the wards of the Obsidian Throne.`,
    };
  }
  if (hasFallen) {
    return {
      kicker: 'THE SOVEREIGN DEBT · RE-DEALT',
      goalTitle: 'Conquer the Whispering Crypt',
      speech: `Back at the brazier already, ${name}? That crimson wax seal in your palm won’t let Death keep you until the Deck is settled. It tried to wipe your mind on the way back up—good thing your name, scars, Skills, and Gold are inked in my Ledger.`,
      objective: 'Descend again into the Whispering Crypt to open the five Seal Vaults.',
    };
  }
  return {
    kicker: `CHAPTER I · ${sealsClaimed} / 5 SEALS RECLAIMED`,
    goalTitle: 'Reclaim the Five Gilded Seals',
    speech: `You woke at the Crossroads with Death’s crimson seal warm in your palm, ${name}. When the Crimson Scoundrel snapped the Sovereign Deck in two, its Five Gilded Seals scattered to five cursed vaults. Clear the Whispering Crypt first to open the roads.`,
    objective: 'Clear the Whispering Crypt to unlock the 5 Realm Guardian vaults.',
  };
}
