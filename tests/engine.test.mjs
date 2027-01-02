import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  createStandardDeck,
  createNewRun,
  resolveCard,
  fleeRoom,
  canFlee,
  canUseWeaponOnMonster,
  getWeaponMaxTarget,
  previewMonsterDamage,
  useRunesmithReforge,
  calculateScore,
  getActiveRoomBossPassive,
  getEffectiveMonsterPower,
  getDeckBreakdown,
  getShrineBoonOffers,
  MAX_HP,
} from '../src/game/engine.js';
import { SHRINE_BOONS, VAULT_UPGRADES, RUN_PROVISIONS, calculateGoldReward, getProvisionCost } from '../src/data/boons.js';
import {
  SKILLS,
  getLevelProgress,
  getXpToNextLevel,
  canUnlockSkill,
  isShopUnlocked,
  isSkillsUnlocked,
  isDailyUnlocked,
  calculateRunXp,
} from '../src/data/skills.js';
import {
  DAILY_MODIFIERS,
  BOSS_PASSIVES,
  MASTERY_CONTRACTS,
  WEEKLY_BOUNTY_SLOTS,
  getDailyDealConfig,
  evaluateContracts,
  getMasteryTarget,
  getIsoWeekKey,
  getWeeklyBounties,
  evaluateWeeklyBounties,
} from '../src/data/endgame.js';
import { CODEX_ENTRIES } from '../src/data/codexLore.js';
import { recordDailyDealWin } from '../src/game/storage.js';
import { DUNGEONS, CARD_DECKS, BACKGROUNDS, HUD_THEMES, isUnlocked } from '../src/data/catalog.js';

test('standard deck has exactly 44 cards with no red face cards or red aces', () => {
  const deck = createStandardDeck();
  assert.equal(deck.length, 44);
  const redHigh = deck.filter(
    (c) => (c.suit === 'hearts' || c.suit === 'diamonds') && c.value > 10
  );
  assert.equal(redHigh.length, 0);
  const monsters = deck.filter((c) => c.type === 'monster');
  const weapons = deck.filter((c) => c.type === 'weapon');
  const potions = deck.filter((c) => c.type === 'potion');
  assert.equal(monsters.length, 26);
  assert.equal(weapons.length, 9);
  assert.equal(potions.length, 9);
});

test('new purist run starts at 20 HP with 4 cards in room and 40 in deck', () => {
  const run = createNewRun('whispering-crypt', () => 0.5, { puristMode: true });
  assert.equal(run.hp, MAX_HP);
  assert.equal(run.room.length, 4);
  assert.equal(run.deck.length, 40);
  assert.equal(run.weapon, null);
  assert.equal(run.roomNumber, 1);
  assert.equal(canFlee(run), true);
});

test('boss dungeon crowns Ace of Spades and places it in the final third of the deck', () => {
  const run = createNewRun('sunken-reliquary', () => 0.5, { puristMode: true });
  const allCards = [...run.room, ...run.deck];
  assert.equal(allCards.length, 44);
  const bossCard = allCards.find((c) => c.isBoss);
  assert.ok(bossCard);
  assert.equal(bossCard.suit, 'spades');
  assert.equal(bossCard.value, 14);
  const idxInDeck = run.deck.findIndex((c) => c.isBoss);
  assert.ok(idxInDeck >= 27, `Expected boss in final third, got deck index ${idxInDeck}`);
});

test('fleeing sends 4 cards to bottom of deck and forbids back-to-back fleeing', () => {
  const run = createNewRun('whispering-crypt', () => 0.25);
  const firstRoomIds = run.room.map((c) => c.id);
  const fled = fleeRoom(run);
  assert.equal(fled.ok, true);
  assert.equal(fled.state.fledLastRoom, true);
  assert.equal(canFlee(fled.state), false);
  const bottomFour = fled.state.deck.slice(-4).map((c) => c.id);
  assert.deepEqual(bottomFour, firstRoomIds);
});

test('weapon durability enforces strictly descending monster values and allows barehanded choice', () => {
  const run = createNewRun('whispering-crypt', () => 0.5, { puristMode: true });
  // Craft a controlled room
  run.room = [
    { id: 'diamonds-7', suit: 'diamonds', value: 7, rank: '7', type: 'weapon', isBoss: false },
    { id: 'spades-10', suit: 'spades', value: 10, rank: '10', type: 'monster', isBoss: false },
    { id: 'clubs-10', suit: 'clubs', value: 10, rank: '10', type: 'monster', isBoss: false },
    { id: 'clubs-6', suit: 'clubs', value: 6, rank: '6', type: 'monster', isBoss: false },
  ];

  // Equip 7♦
  let res = resolveCard(run, 'diamonds-7');
  assert.equal(res.state.weapon.card.value, 7);
  assert.equal(getWeaponMaxTarget(res.state.weapon), Infinity);

  // Strike 10♠ with 7♦ -> takes 3 damage, weapon cap drops to <= 9
  res = resolveCard(res.state, 'spades-10', { mode: 'weapon' });
  assert.equal(res.state.hp, 17);
  assert.equal(getWeaponMaxTarget(res.state.weapon), 9);

  // Cannot use weapon on 10♣ (equal to 10)
  const clubs10 = res.state.room.find((c) => c && c.id === 'clubs-10');
  assert.equal(canUseWeaponOnMonster(res.state.weapon, clubs10), false);

  // Can use weapon on 6♣ (strictly lower than 10)
  const clubs6 = res.state.room.find((c) => c && c.id === 'clubs-6');
  assert.equal(canUseWeaponOnMonster(res.state.weapon, clubs6), true);

  // Verify fixed 4-slot stability: slot 0 & 1 are now null, slots 2 & 3 kept their exact indices
  assert.equal(res.state.room[0], null);
  assert.equal(res.state.room[1], null);
  assert.equal(res.state.room[2].id, 'clubs-10');
  assert.equal(res.state.room[3].id, 'clubs-6');

  // Fighting 6♣ barehanded takes 6 dmg and preserves weapon cap at 9
  res = resolveCard(res.state, 'clubs-6', { mode: 'barehanded' });
  assert.equal(res.state.hp, 11);
  assert.equal(getWeaponMaxTarget(res.state.weapon), 9);
});

test('only one potion heals per room and HP caps at 20', () => {
  const run = createNewRun('whispering-crypt', () => 0.5, { puristMode: true });
  run.hp = 15;
  run.room = [
    { id: 'hearts-8', suit: 'hearts', value: 8, rank: '8', type: 'potion', isBoss: false },
    { id: 'hearts-5', suit: 'hearts', value: 5, rank: '5', type: 'potion', isBoss: false },
    { id: 'spades-4', suit: 'spades', value: 4, rank: '4', type: 'monster', isBoss: false },
    { id: 'clubs-2', suit: 'clubs', value: 2, rank: '2', type: 'monster', isBoss: false },
  ];

  // 1st potion heals from 15 to 20 (capped)
  let res = resolveCard(run, 'hearts-8');
  assert.equal(res.state.hp, 20);
  assert.equal(res.state.potionUsedThisRoom, true);

  // Take 4 damage barehanded -> 16 HP
  res = resolveCard(res.state, 'spades-4', { mode: 'barehanded' });
  assert.equal(res.state.hp, 16);

  // 2nd potion in same room is wasted -> HP stays 16 (and advances room since 3 cards resolved)
  res = resolveCard(res.state, 'hearts-5');
  assert.equal(res.state.hp, 16);
  assert.equal(res.state.lastEvent.type, 'potion-wasted');
});

test('scoring is always positive and rewards kills, boss, and victory HP', () => {
  const winState = {
    status: 'won',
    hp: 20,
    maxHp: 20,
    cardsCleared: 44,
    monstersSlain: 26,
    monsterValueSlain: 208,
    bossDefeated: true,
    lastCardResolved: { type: 'potion', value: 6 },
    deck: [],
    room: [],
  };
  // 44*10 + 208*15 + 300 + 500 + 20*35 + 6*25 = 440 + 3120 + 300 + 500 + 700 + 150 = 5210
  assert.equal(calculateScore(winState), 5210);

  const lossState = {
    status: 'lost',
    hp: -2,
    maxHp: 20,
    cardsCleared: 14,
    monstersSlain: 6,
    monsterValueSlain: 42,
    bossDefeated: false,
    deck: [{ type: 'monster', value: 10 }],
    room: [{ type: 'monster', value: 4 }],
  };
  // 14*10 + 42*15 = 140 + 630 = 770 (positive!)
  assert.equal(calculateScore(lossState), 770);
});

test('same dungeon and seed produce identical shuffled deck and art variants', () => {
  const runA = createNewRun('sunscorched-necropolis', 'FRIEND99');
  const runB = createNewRun('sunscorched-necropolis', 'FRIEND99');
  const runC = createNewRun('sunscorched-necropolis', 'OTHER123');
  assert.equal(runA.seed, 'FRIEND99');
  assert.deepEqual(
    runA.room.map((c) => `${c.id}:${c.artVariant}:${c.biome}`),
    runB.room.map((c) => `${c.id}:${c.artVariant}:${c.biome}`)
  );
  assert.deepEqual(
    runA.deck.map((c) => c.id),
    runB.deck.map((c) => c.id)
  );
  assert.notDeepEqual(
    runA.deck.map((c) => c.id),
    runC.deck.map((c) => c.id)
  );
});

test('dungeon difficulty tiers apply distinct max HP, starter blades, shrines, and boss power', () => {
  const novice = createNewRun('whispering-crypt', 'NOVICE1');
  assert.equal(novice.maxHp, 24);
  assert.equal(novice.weapon.card.value, 4);
  const noviceShrines = [...novice.room, ...novice.deck].filter((c) => c && c.type === 'shrine');
  assert.equal(noviceShrines.length, 3);

  // Test Shrine reforge & full heal
  novice.hp = 10;
  novice.weapon.slain = [{ id: 'spades-5', suit: 'spades', value: 5, rank: '5', type: 'monster' }];
  novice.room[0] = noviceShrines[0];
  const reforged = resolveCard(novice, noviceShrines[0].id, { shrineChoice: 'reforge' });
  assert.equal(reforged.state.weapon.card.value, 6); // 4 + 2
  assert.equal(reforged.state.weapon.slain.length, 0); // CAP reset to ANY!

  const healed = resolveCard(novice, noviceShrines[0].id, { shrineChoice: 'heal' });
  assert.equal(healed.state.hp, 24);

  const master = createNewRun('astral-observatory', 'MASTER1');
  const masterShrines = [...master.room, ...master.deck].filter((c) => c && c.type === 'shrine');
  assert.equal(masterShrines.length, 2);

  const legend = createNewRun('obsidian-throne', 'LEGEND1');
  assert.equal(legend.maxHp, 20);
  assert.equal(legend.hp, 20);
  assert.equal(legend.weapon, null);
  assert.equal(legend.scoreMultiplier, 1.25);
  const boss = [...legend.room, ...legend.deck].find((c) => c && c.isBoss);
  assert.equal(boss.value, 18);
});

test('cosmetic and dungeon unlocks progress accurately', () => {
  const fresh = { dungeonsCleared: 0, bossesDefeated: [], completedContracts: [] };
  // Starter cosmetics: 11 Decks (5 classic + 6 Class Decks), 3 Backgrounds, 10 HUDs (4 classic + 6 Class HUDs)
  assert.equal(CARD_DECKS.filter((d) => isUnlocked(d.unlock, fresh)).length, 11);
  assert.equal(BACKGROUNDS.filter((b) => isUnlocked(b.unlock, fresh)).length, 3);
  assert.equal(HUD_THEMES.filter((h) => isUnlocked(h.unlock, fresh)).length, 10);
  // Fresh profile: Proving Grounds, Whispering Crypt, and The Unbound Rift are open (4 outer Seal vaults unlock after clearing Crypt)
  assert.equal(DUNGEONS.filter((d) => isUnlocked(d.unlock, fresh)).length, 3);
  assert.equal(
    DUNGEONS.filter((d) => isUnlocked(d.unlock, { ...fresh, dungeonsCleared: 1 })).length,
    7
  );

  const veteran = {
    dungeonsCleared: 5,
    bossesDefeated: ['pharaoh-khepri', 'drowned-warden', 'ignis-ironclad', 'briar-queen', 'star-eater'],
    completedContracts: ['c-clean-blade', 'c-bare-debut', 'c-crypt-healthy'],
  };
  assert.equal(DUNGEONS.filter((d) => isUnlocked(d.unlock, veteran)).length, 9);
  assert.equal(CARD_DECKS.filter((d) => isUnlocked(d.unlock, veteran)).length, 16); // 11 starter + 4 campaign + 1 contract
  assert.equal(HUD_THEMES.filter((h) => isUnlocked(h.unlock, veteran)).length, 14); // 10 starter + 3 campaign + 1 contract
  assert.equal(BACKGROUNDS.filter((b) => isUnlocked(b.unlock, veteran)).length, 7); // 2 starter + 3 campaign + 1 contract
});

test('tutorial dungeon deals scripted 3-encounter training deck', () => {
  const tut = createNewRun('tutorial-grounds');
  assert.equal(tut.isTutorial, true);
  assert.equal(tut.room[0].id, 'diamonds-6');
  assert.equal(tut.room[1].id, 'spades-9');
  assert.equal(tut.room[2].id, 'clubs-3');
  assert.equal(tut.room[3].id, 'hearts-5');
  assert.equal(tut.deck.length, 5);
});

test('endless mode replenishes infinite waves, spawns escalating bosses, and empowers wave 2+ face cards', () => {
  let run = createNewRun('infinite-abyss', 'ENDLESS1');
  assert.equal(run.isEndless, true);
  assert.equal(run.waveNumber, 1);
  // Wave 1 includes the easiest boss (Pharaoh Khepri, power 14)
  const w1Boss = [...run.room, ...run.deck].find((c) => c && c.isBoss);
  assert.ok(w1Boss);
  assert.equal(w1Boss.bossName, 'Pharaoh Khepri');
  assert.equal(w1Boss.value, 14);

  // Trim deck down to 10 cards and resolve one card -> should append Wave 2 with Boss 15 & +1 face cards!
  run.deck = run.deck.slice(0, 10);
  const firstCard = run.room.find(Boolean);
  const res = resolveCard(run, firstCard.id, { mode: 'weapon' });
  assert.equal(res.ok, true);
  assert.equal(res.state.waveNumber, 2);
  assert.ok(res.state.deck.length >= 40);
  const w2Boss = res.state.deck.find((c) => c && c.id.startsWith('w2-') && c.isBoss);
  assert.ok(w2Boss);
  assert.equal(w2Boss.bossName, 'The Drowned Warden');
  assert.equal(w2Boss.value, 15);
  const w2Jack = res.state.deck.find((c) => c && c.id === 'w2-clubs-11');
  assert.equal(w2Jack.value, 12); // 11 + 1 empowered boost on Wave 2!
});

test('chapter 2 dungeons use eclipse biome and passive lore relics apply only outside purist mode', () => {
  const ch2 = createNewRun('gate-of-oaths', 'ECLIPSE1', {
    relics: { bonusMaxHp: 2, bonusStarterAtk: 1 },
  });
  assert.equal(ch2.maxHp, 22); // 20 base + 2 Silent Bell
  assert.equal(ch2.weapon.card.value, 3); // 2 base + 1 Whetstone
  assert.equal(ch2.boss.id, 'oathbreaker-knight');

  const puristCh2 = createNewRun('gate-of-oaths', 'ECLIPSE1', {
    puristMode: true,
    relics: { bonusMaxHp: 2, bonusStarterAtk: 1 },
  });
  assert.equal(puristCh2.maxHp, 20);
  assert.equal(puristCh2.weapon, null);

  // Endless Mode (The Unbound Rift) suppresses Campaign Relics due to Rift Interference!
  const riftRun = createNewRun('infinite-abyss', 'RIFTREL', {
    endlessDifficulty: 'legend',
    relics: { bonusMaxHp: 2, bonusStarterAtk: 1 },
  });
  assert.equal(riftRun.maxHp, 20);
  assert.equal(riftRun.weapon, null);
});

test('balanced archetypes, daily deal determinism, mastery targets, and contracts work accurately', () => {
  // Alchemist: -2 Max HP, 2 potions per room, each heals -2 HP (min 1)
  let alc = createNewRun('whispering-crypt', 'ALC1', { archetypeId: 'alchemist' });
  assert.equal(alc.maxHp, 22); // 24 - 2
  alc.hp = 10;
  alc.room[0] = { id: 'p1', suit: 'hearts', value: 5, rank: '5', type: 'potion' };
  alc.room[1] = { id: 'p2', suit: 'hearts', value: 4, rank: '4', type: 'potion' };
  alc = resolveCard(alc, 'p1').state;
  assert.equal(alc.hp, 13); // +3 (5 - 2)
  alc = resolveCard(alc, 'p2').state;
  assert.equal(alc.hp, 15); // +2 (4 - 2) — 2nd potion works!

  // Brawler: Unarmed start, barehanded blocks 3 dmg, weapon MAX drops by 2
  const brw = createNewRun('whispering-crypt', 'BRW1', { archetypeId: 'brawler' });
  assert.equal(brw.weapon, null);
  assert.equal(previewMonsterDamage(brw, { type: 'monster', value: 7 }, false), 4); // 7 - 3
  assert.equal(getWeaponMaxTarget({ card: { value: 6 }, slain: [{ value: 9 }] }, 'brawler'), 7); // 9 - 2

  // Runesmith: Cannot Flee, Reforge resets MAX to ANY once per run
  let rsm = createNewRun('whispering-crypt', 'RSM1', { archetypeId: 'runesmith' });
  assert.equal(canFlee(rsm), false);
  rsm.weapon.slain.push({ value: 5 });
  const reforged = useRunesmithReforge(rsm);
  assert.equal(reforged.ok, true);
  assert.equal(reforged.state.weapon.slain.length, 0);
  assert.equal(useRunesmithReforge(reforged.state).ok, false);

  // Daily Deal is 100% deterministic for a UTC date AND enforces Classic Scoundrel class!
  const d1 = getDailyDealConfig('2026-12-26');
  const d2 = getDailyDealConfig('2026-12-26');
  assert.deepEqual(d1, d2);
  const dailyRun = createNewRun(d1.dungeonId, d1.seed, { dailyDeal: d1, archetypeId: 'gambler' });
  assert.equal(dailyRun.archetypeId, 'scoundrel');
  assert.equal(dailyRun.isDailyDeal, true);

  // Mastery targets (banked on victory / wave clear): 10 Common, 6 Rare, 4 Mythic, 3 Boss
  assert.equal(getMasteryTarget('common'), 10);
  assert.equal(getMasteryTarget('rare'), 6);
  assert.equal(getMasteryTarget('mythic'), 4);
  assert.equal(getMasteryTarget('boss'), 3);

  // Mastery Contracts evaluate cleanly
  const prof = { dungeonsCleared: 1, bossesDefeated: [], clearedDungeonIds: [], archetypesWon: ['alchemist'], dailyDealsCompleted: [] };
  const newly = evaluateContracts(prof, { status: 'won', wastedPotions: 0, hp: 3, barehandedKills: 5 }, { difficulty: 2 });
  assert.ok(newly.some((c) => c.id === 'c-first-blood'));
  assert.ok(newly.some((c) => c.id === 'c-no-waste'));
  assert.ok(newly.some((c) => c.id === 'c-brink'));
});

test('18 daily pacts, sunday class showcase, and rotating weekly bounties work accurately', () => {
  assert.equal(DAILY_MODIFIERS.length, 18);

  // Saturday (2026-12-26) is strictly Classic Scoundrel
  const sat = getDailyDealConfig('2026-12-26');
  assert.equal(sat.isSundayShowcase, false);
  assert.equal(sat.archetypeId, 'scoundrel');

  // Sunday (2026-12-27) is a Sunday Skill Showcase featuring a rotating skill worldwide
  const sun = getDailyDealConfig('2026-12-27');
  assert.equal(sun.isSundayShowcase, true);
  assert.ok(typeof sun.featuredSkillId === 'string' && sun.featuredSkillId.length > 0);
  const sunRun = createNewRun(sun.dungeonId, sun.seed, { dailyDeal: sun });
  assert.equal(sunRun.dailyFeaturedSkill, sun.featuredSkillId);
  assert.deepEqual(sunRun.activeSkills, [sun.featuredSkillId]);
  assert.equal(sunRun.dailySundayShowcase, true);

  // Weekly Bounties are deterministic per ISO week and award a Crown when all 3 complete
  const wk = getIsoWeekKey(new Date('2026-12-26T12:00:00Z'));
  assert.equal(wk, '2026-W52');
  const bList = getWeeklyBounties(wk);
  assert.equal(bList.length, 3);
  const prof = { weeklyCrowns: 0, weeklyBounties: null };
  const res = evaluateWeeklyBounties(
    prof,
    {
      status: 'won',
      monstersSlain: 40,
      bossesSlainInRun: 2,
      barehandedKills: 15,
      shrinesUsed: 5,
      usedUndo: false,
      hp: 18,
      fleeCount: 0,
      wastedPotions: 0,
      potionsDrankCount: 12,
      weaponsEquipped: 10,
      roomNumber: 12,
      score: 3000,
      puristMode: true,
      weapon: { card: { value: 8 }, slain: [] },
      isDailyDeal: true,
      isEndless: true,
      waveNumber: 3,
      archetypeId: bList[2].id.startsWith('wb-class-') ? bList[2].id.replace('wb-class-', '') : 'scoundrel',
    },
    { isTutorial: false },
    wk
  );
  assert.equal(res.newlyCompleted.length, 3);
  assert.equal(res.earnedCrown, true);
  assert.equal(prof.weeklyCrowns, 1);

  // Verify Gilded Boss requires BOTH 3 kills AND all 3 Final Words heard to trigger c-first-mastery!
  const bossProfIncomplete = {
    defeatedMonsters: { 'boss-scoundrel.webp': 3 },
    bossesDefeated: ['crimson-scoundrel'],
    bossFinalWords: { 'crimson-scoundrel': [0, 1] },
    completedContracts: [],
  };
  assert.ok(!evaluateContracts(bossProfIncomplete, null, null).some((c) => c.id === 'c-first-mastery'));

  const bossProf = {
    defeatedMonsters: { 'boss-scoundrel.webp': 3 },
    bossesDefeated: ['crimson-scoundrel'],
    bossFinalWords: { 'crimson-scoundrel': [0, 1, 2] },
    completedContracts: [],
  };
  const newlyBoss = evaluateContracts(bossProf, null, null);
  assert.ok(newlyBoss.some((c) => c.id === 'c-first-mastery'));
});

test('all 18 boss passives, weapon combo chains, draw pile breakdown, and streak shields work accurately', () => {
  assert.equal(Object.keys(BOSS_PASSIVES).length, 18);

  // Boss passives: Drowned Warden blocks Flee; Ignis adds +2 barehanded dmg; Star-Eater buffs other monsters +1
  const wardenRun = createNewRun('sunken-reliquary', 'WARDEN1');
  wardenRun.room[0] = { id: 'boss-w', suit: 'spades', value: 14, rank: 'A', type: 'monster', isBoss: true, bossId: 'drowned-warden', bossName: 'The Drowned Warden' };
  assert.equal(getActiveRoomBossPassive(wardenRun)?.name, 'Abyssal Undertow');
  assert.equal(canFlee(wardenRun), false);

  // Purist Mode disables Boss passives
  const puristWarden = createNewRun('sunken-reliquary', 'WARDEN1', { puristMode: true });
  puristWarden.room[0] = { id: 'boss-w', suit: 'spades', value: 14, rank: 'A', type: 'monster', isBoss: true, bossId: 'drowned-warden', bossName: 'The Drowned Warden' };
  assert.equal(getActiveRoomBossPassive(puristWarden), null);

  // Star-Eater buffs other monsters by +1 Power
  const starRun = createNewRun('astral-observatory', 'STAR1');
  starRun.room[0] = { id: 'boss-s', suit: 'spades', value: 16, rank: '16', type: 'monster', isBoss: true, bossId: 'star-eater', bossName: 'The Star-Eater' };
  const grunt = { id: 'g1', suit: 'clubs', value: 6, rank: '6', type: 'monster', isBoss: false };
  starRun.room[1] = grunt;
  assert.equal(getEffectiveMonsterPower(starRun, grunt), 7);

  // Weapon Combo Chain awards bonus score at 2+ consecutive weapon kills
  let chainRun = createNewRun('whispering-crypt', 'CHAIN1');
  chainRun.weapon = { card: { id: 'w10', suit: 'diamonds', value: 10, rank: '10', type: 'weapon' }, slain: [] };
  chainRun.room[0] = { id: 'm9', suit: 'spades', value: 9, rank: '9', type: 'monster' };
  chainRun.room[1] = { id: 'm6', suit: 'clubs', value: 6, rank: '6', type: 'monster' };
  chainRun = resolveCard(chainRun, 'm9', { mode: 'weapon' }).state;
  assert.equal(chainRun.weaponChain, 1);
  assert.equal(chainRun.comboScoreBonus, 0);
  chainRun = resolveCard(chainRun, 'm6', { mode: 'weapon' }).state;
  assert.equal(chainRun.weaponChain, 2);
  assert.ok(chainRun.comboScoreBonus >= 50);

  // Draw Pile breakdown counts remaining deck cards without exposing order
  const bd = getDeckBreakdown(chainRun);
  assert.equal(bd.total, bd.monsters + bd.weapons + bd.potions + bd.shrines);

  // Daily Streak Shield preserves streak across a 1-day gap and awards at 7 clears
  const prof = { dailyDealsCompleted: ['2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06'], dailyBestScores: {}, dailyStreak: 6, dailyStreakShields: 0, lastDailyDate: '2026-12-06' };
  const r7 = recordDailyDealWin(prof, '2026-12-07', 250);
  assert.equal(r7.earnedShield, true);
  assert.equal(prof.dailyStreakShields, 1);
  // Skip Dec 8, play Dec 9 -> Shield saves the streak!
  const r9 = recordDailyDealWin(prof, '2026-12-09', 260);
  assert.equal(r9.shieldUsed, true);
  assert.equal(prof.dailyStreak, 8);
  assert.equal(prof.dailyStreakShields, 0);
});

test('daily deal overrides purist mode for global fairness and all assets/IDs are intact', () => {
  const sun = getDailyDealConfig('2026-12-27');
  const normalDaily = createNewRun(sun.dungeonId, sun.seed, { dailyDeal: sun, puristMode: false });
  const puristDaily = createNewRun(sun.dungeonId, sun.seed, { dailyDeal: sun, puristMode: true });
  assert.equal(puristDaily.puristMode, false);
  assert.equal(puristDaily.archetypeId, normalDaily.archetypeId);
  assert.deepEqual(
    puristDaily.room.map((c) => c?.id),
    normalDaily.room.map((c) => c?.id)
  );

  // Asset integrity & zero duplicate IDs
  const root = path.resolve(import.meta.dirname, '..');
  const assertAsset = (rel) => {
    if (!rel) return;
    const p = path.join(root, rel.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(p), `Missing asset: ${rel}`);
  };
  for (const d of DUNGEONS) {
    assertAsset(d.victoryImg);
    if (d.boss) {
      assert.ok(BOSS_PASSIVES[d.boss.id], `Missing BOSS_PASSIVE for ${d.boss.id}`);
      assert.ok(CODEX_ENTRIES.some((e) => e.bossId === d.boss.id), `Missing CODEX entry for ${d.boss.id}`);
    }
  }
  for (const c of CARD_DECKS) assertAsset(c.frameImg);
  for (const b of BACKGROUNDS) assertAsset(b.bgImg);
  for (const h of HUD_THEMES) assertAsset(h.hudImg);
  for (const e of CODEX_ENTRIES) assertAsset(`assets/art/${e.img || e.id}`);

  const assertUnique = (arr, label) => {
    const ids = new Set(arr.map((x) => x.id));
    assert.equal(ids.size, arr.length, `Duplicate ID in ${label}`);
  };
  assertUnique(DUNGEONS, 'DUNGEONS');
  assertUnique(CODEX_ENTRIES, 'CODEX_ENTRIES');
  assertUnique(MASTERY_CONTRACTS, 'MASTERY_CONTRACTS');
  assertUnique(DAILY_MODIFIERS, 'DAILY_MODIFIERS');
  assertUnique(
    [...WEEKLY_BOUNTY_SLOTS.combat, ...WEEKLY_BOUNTY_SLOTS.feat, ...WEEKLY_BOUNTY_SLOTS.mode],
    'WEEKLY_BOUNTIES'
  );
  assertUnique(SHRINE_BOONS, 'SHRINE_BOONS');
  assertUnique(VAULT_UPGRADES, 'VAULT_UPGRADES');
  assertUnique(RUN_PROVISIONS, 'RUN_PROVISIONS');
});

test('shrine boons, gold provisions, rewards, and purist exclusion work accurately', () => {
  const run = createNewRun('whispering-crypt', 'BOONTEST', {
    boonPool: SHRINE_BOONS.map((b) => b.id),
    boonChoicesCount: 3,
    boonRerollAvailable: true,
  });
  const offers = getShrineBoonOffers(run, 0);
  assert.equal(offers.length, 3);

  // Purist Mode disables all Shrine Boons
  const purist = createNewRun('whispering-crypt', 'BOONTEST', { puristMode: true });
  assert.equal(getShrineBoonOffers(purist, 0).length, 0);

  // Claiming a Shrine Boon adds it to activeBoons
  const shrineCard = { id: 'shrine-test', suit: 'shrine', value: 0, rank: '✦', type: 'shrine' };
  run.room = [shrineCard, { id: 'm1', suit: 'spades', value: 6, rank: '6', type: 'monster' }, null, null];
  const claimed = resolveCard(run, 'shrine-test', { shrineChoice: 'boon', boonId: 'boon-first-strike' });
  assert.equal(claimed.ok, true);
  assert.ok(claimed.state.activeBoons.includes('boon-first-strike'));

  // First-Strike Oil gives +2 ATK on fresh weapon (ATK 4 + 2 = 6 -> 0 dmg vs 6 monster)
  const s = claimed.state;
  s.weapon = { card: { id: 'w4', suit: 'diamonds', value: 4, rank: '4', type: 'weapon' }, slain: [] };
  assert.equal(previewMonsterDamage(s, s.room[1], true), 0);

  // Vampiric Fang heals +1 HP on clean weapon kill
  s.activeBoons.push('boon-vampiric-fang', 'boon-honed-floor', 'boon-boss-bane', 'boon-iron-knuckles');
  s.hp = 15;
  const hitRes = resolveCard(s, 'm1', { mode: 'weapon' });
  assert.equal(hitRes.state.hp, 16);

  // Honed Floor keeps weapon MAX at >= 4 even after slaying a 3
  const worn = { card: { value: 6 }, slain: [{ value: 3 }] };
  assert.equal(getWeaponMaxTarget(worn, 'scoundrel', hitRes.state), 4);

  // Boss-Bane reduces Boss power by 2
  const bossCard = { id: 'b1', suit: 'spades', value: 16, rank: 'A', type: 'monster', isBoss: true };
  assert.equal(getEffectiveMonsterPower(hitRes.state, bossCard), 14);

  // Iron Guard reduces barehanded damage by 2
  const m8 = { id: 'm8', suit: 'clubs', value: 8, rank: '8', type: 'monster' };
  assert.equal(previewMonsterDamage(hitRes.state, m8, false), 6);

  // Shadowstep Cloak allows consecutive Flee once
  const fRun = createNewRun('whispering-crypt', 'SHADOW1');
  fRun.activeBoons = ['boon-shadowstep'];
  fRun.fledLastRoom = true;
  assert.equal(canFlee(fRun), true);
  const fled = fleeRoom(fRun);
  assert.equal(fled.ok, true);
  assert.equal(fled.state.shadowstepUsed, true);
  assert.equal(canFlee(fled.state), false);

  // Scoundrel's Grit saves from lethal blow at 1 HP once
  const gRun = createNewRun('whispering-crypt', 'GRIT1');
  gRun.activeBoons = ['boon-blood-pact'];
  gRun.hp = 3;
  gRun.room = [{ id: 'lethal-m', suit: 'spades', value: 10, rank: '10', type: 'monster' }, null, null, null];
  const survived = resolveCard(gRun, 'lethal-m', { mode: 'barehanded' });
  assert.equal(survived.state.hp, 1);
  assert.equal(survived.state.gritUsed, true);
  assert.equal(survived.state.status, 'playing');

  // Gold rewards both Victory and Defeat + single-run Provisions apply cleanly outside Purist
  assert.equal(calculateGoldReward({ monstersSlain: 10, bossesSlainInRun: 0, bossDefeated: false, status: 'lost' }), 20);
  assert.equal(calculateGoldReward({ monstersSlain: 20, bossesSlainInRun: 0, bossDefeated: true, status: 'won' }), 77);
  const provRun = createNewRun('whispering-crypt', 'PROV1', {
    provisions: ['prov-tonic', 'prov-whetstone', 'prov-coin'],
    boonRerollAvailable: true,
  });
  assert.equal(provRun.maxHp, 26); // 24 + 2 Tonic
  assert.equal(provRun.weapon.card.value, 5); // 4 + 1 Whetstone
  assert.equal(provRun.boonRerollsLeft, 2); // 1 Scribe's Reroll + 1 Fortune's Coin
});

test('knave leveling, progressive unlocks, and 3-branch trade-off skill tree work accurately', () => {
  // XP ramp softens after Lv. 11 (+110 up to Lv 11, +55 after Lv 11)
  assert.equal(getXpToNextLevel(1), 200);
  assert.equal(getXpToNextLevel(11), 1300);
  assert.equal(getXpToNextLevel(12), 1355);

  // Progressive disclosure unlocks at Lv 2 (Shop), Lv 3 (Skills + Slot 1), Lv 4 (Daily), Lv 6 (Slot 2), Lv 11 (Slot 3)
  assert.equal(isShopUnlocked({ xp: 0, dungeonsCleared: 0, gold: 0 }), false);
  assert.equal(isShopUnlocked({ xp: 200, dungeonsCleared: 0, gold: 0 }), true);
  assert.equal(isSkillsUnlocked({ xp: 200 }), false);
  assert.equal(isSkillsUnlocked({ xp: 510 }), true);
  assert.equal(getLevelProgress(510).maxActiveSlots, 1);
  assert.equal(getLevelProgress(2100).maxActiveSlots, 2);
  assert.equal(getLevelProgress(6950).maxActiveSlots, 3);
  assert.equal(isDailyUnlocked({ xp: 930, dungeonsCleared: 1 }), false);
  assert.equal(isDailyUnlocked({ xp: 1460, dungeonsCleared: 1 }), true);

  // Skill prerequisites & Skill Point cost checks (1 -> 2 -> 1 -> 2 diamond tree = 18 skills)
  assert.equal(SKILLS.length, 18);
  const lv3Profile = { xp: 510, unlockedSkills: [] };
  assert.equal(canUnlockSkill('heavy-hand', lv3Profile).ok, true);
  assert.equal(canUnlockSkill('iron-knuckles', lv3Profile).ok, false); // Requires heavy-hand
  assert.equal(canUnlockSkill('tempered-steel', lv3Profile).ok, false); // Requires heavy-hand
  // T3 unlocks from EITHER T2 branch (reqAny)
  const t2bProfile = { xp: 6950, unlockedSkills: ['heavy-hand', 'tempered-steel'] };
  assert.equal(canUnlockSkill('runesmith-reforge', t2bProfile).ok, true);
  const t2bHealer = { xp: 6950, unlockedSkills: ['double-draught', 'soothing-salve'] };
  assert.equal(canUnlockSkill('overflow-elixir', t2bHealer).ok, true);
  const t2bRogue = { xp: 6950, unlockedSkills: ['cutpurse', 'ambush-blade'] };
  assert.equal(canUnlockSkill('loaded-dice', t2bRogue).ok, true);

  // Pure Path vs. Multiclass Split Focus:
  // Pure Fighter (Heavy Hand + Bloodforged Edge) keeps full +2/+2 Pros
  const pureFighterRun = createNewRun('whispering-crypt', 'SKILLP', {
    activeSkills: ['heavy-hand', 'bloodforged-edge'],
  });
  assert.equal(pureFighterRun.weapon.card.value, 6); // 4 starter + 2 (Pure Bloodforged Edge)
  const m10 = { id: 'm10', suit: 'spades', value: 10, rank: '10', type: 'monster' };
  assert.equal(previewMonsterDamage(pureFighterRun, m10, true), 2); // 10 - (6 + 2 Heavy Hand) = 2

  // Multiclass (Fighter + Rogue: Heavy Hand + Bloodforged Edge + Cutpurse) applies Split Focus (+1/+1)
  const skRun = createNewRun('whispering-crypt', 'SKILL1', {
    activeSkills: ['heavy-hand', 'bloodforged-edge', 'cutpurse'],
  });
  assert.equal(skRun.maxHp, 22); // 24 - 2 (Cutpurse)
  assert.equal(skRun.weapon.card.value, 5); // 4 starter + 1 (Split Focus Bloodforged Edge)
  // Heavy Hand Split Focus gives +1 vs Monsters >= 10 -> 5 + 1 = 6 weapon atk -> 10 - 6 = 4 dmg
  assert.equal(previewMonsterDamage(skRun, m10, true), 4);
  // Heavy Hand still degrades weapon MAX 1 extra lower (slaying 10 -> MAX 8 instead of 9)
  const heavyWorn = { card: { value: 6 }, slain: [{ value: 10 }] };
  assert.equal(getWeaponMaxTarget(heavyWorn, 'scoundrel', skRun), 8);

  // Pure Iron Knuckles disables weapon equipping (shatters for +1 HP) & blocks 3 barehanded
  const bRun = createNewRun('whispering-crypt', 'BRAWL1', { activeSkills: ['iron-knuckles'] });
  assert.equal(bRun.weapon, null);
  bRun.hp = 18;
  bRun.room = [{ id: 'w7', suit: 'diamonds', value: 7, rank: '7', type: 'weapon' }, null, null, null];
  const shattered = resolveCard(bRun, 'w7');
  assert.equal(shattered.state.weapon, null);
  assert.equal(shattered.state.hp, 19);

  // Multiclass Iron Knuckles + Bitter Tonic: diamond shatter drops to +1 HP & barehanded block caps at -3
  const multiBrawl = createNewRun('whispering-crypt', 'MBRAWL1', {
    activeSkills: ['iron-knuckles', 'bitter-tonic'],
  });
  multiBrawl.hp = 18;
  multiBrawl.room = [{ id: 'w7', suit: 'diamonds', value: 7, rank: '7', type: 'weapon' }, null, null, null];
  const multiShattered = resolveCard(multiBrawl, 'w7');
  assert.equal(multiShattered.state.hp, 19); // +1 HP under Split Focus

  // Cumulative -Max HP skill penalties cap at -3 so multi-penalty & multiclass builds remain viable
  const multiPenRun = createNewRun('obsidian-throne', 'HP_CAP1', {
    activeSkills: ['bitter-tonic', 'double-draught', 'crimson-alchemist'],
  });
  assert.equal(multiPenRun.maxHp, 17); // 20 - 3 cap (instead of 20 - 7 = 13)

  // Purist Mode disables all skills cleanly (both global Purist and Unbound Rift Purist)
  const pureRun = createNewRun('whispering-crypt', 'PURE1', {
    puristMode: true,
    activeSkills: ['cutpurse', 'bloodforged-edge'],
  });
  assert.deepEqual(pureRun.activeSkills, []);
  assert.equal(pureRun.maxHp, 20);
  const riftPurist = createNewRun('infinite-abyss', 'RPURE1', {
    endlessDifficulty: 'legend',
    activeSkills: ['bitter-tonic', 'overflow-elixir', 'panacea-vessel'],
    provisions: ['prov-tonic'],
  });
  assert.equal(riftPurist.puristMode, true);
  assert.deepEqual(riftPurist.activeSkills, []);
  assert.deepEqual(riftPurist.activeProvisions, []);
  assert.equal(riftPurist.maxHp, 20);
  assert.equal(riftPurist.weapon, null);
  assert.equal(riftPurist.scoreMultiplier, 1.5);

  // Cutpurse boosts both Gold (+35% Pure) and XP (+25% Pure)
  const xpNormal = calculateRunXp({ runXpFromMonsters: 200, status: 'won', activeSkills: [] });
  const xpCutpurse = calculateRunXp({ runXpFromMonsters: 200, status: 'won', activeSkills: ['cutpurse'] });
  assert.equal(xpNormal, 225);
  assert.equal(xpCutpurse, Math.round(225 * 1.25));

  // Provision prices scale up with Knave Level so consumables stay balanced late-game
  const tonic = RUN_PROVISIONS.find((p) => p.id === 'prov-tonic');
  assert.equal(getProvisionCost(tonic, 2), 75);
  assert.ok(getProvisionCost(tonic, 10) > getProvisionCost(tonic, 2));
  assert.ok(getProvisionCost(tonic, 20) > getProvisionCost(tonic, 10));

  // Anti-cheese: Pure Iron Knuckles (-4) + Iron Guard (-2) caps at -5 barehanded damage reduction
  const capRun = createNewRun('whispering-crypt', 'CAP1', { activeSkills: ['iron-knuckles'] });
  capRun.activeBoons = ['boon-iron-knuckles'];
  const m9 = { id: 'm9', suit: 'spades', value: 9, rank: '9', type: 'monster' };
  assert.equal(previewMonsterDamage(capRun, m9, false), 4); // 9 - 5 = 4 (not 9 - 6 = 3)
  // Multiclass Iron Knuckles (-3) + Iron Guard (-2) caps at -4 barehanded damage reduction
  const multiCapRun = createNewRun('whispering-crypt', 'MCAP1', { activeSkills: ['iron-knuckles', 'bitter-tonic'] });
  multiCapRun.activeBoons = ['boon-iron-knuckles'];
  assert.equal(previewMonsterDamage(multiCapRun, m9, false), 5); // 9 - 4 = 5

  // Hard 3-Boon Cap + Swap at Sanctuary Shrines
  const boonCapRun = createNewRun('infinite-abyss', 'BOONCAP', {});
  boonCapRun.activeBoons = ['boon-vampiric-fang', 'boon-first-strike', 'boon-iron-knuckles'];
  boonCapRun.room = [{ id: 'shrine-cap', suit: 'shrine', type: 'shrine', value: 0 }, null, null, null];
  const swapped = resolveCard(boonCapRun, 'shrine-cap', {
    shrineChoice: 'boon',
    boonId: 'boon-blood-pact',
    replaceBoonId: 'boon-first-strike',
  });
  assert.equal(swapped.state.activeBoons.length, 3);
  assert.ok(swapped.state.activeBoons.includes('boon-blood-pact'));
  assert.ok(!swapped.state.activeBoons.includes('boon-first-strike'));

  // Anti-cheese: Sleight of Hand flee heal caps at 3x per dungeon
  const fleeRun = createNewRun('whispering-crypt', 'FLEE3', { activeSkills: ['sleight-of-hand'] });
  fleeRun.hp = 10;
  fleeRun.sleightHealsUsed = 3;
  const fledCapped = fleeRoom(fleeRun);
  assert.equal(fledCapped.ok, true);
  assert.equal(fledCapped.state.hp, 10); // No 4th flee heal!

  // New Diamond Branch Skills (T2B & T4B across all 3 classes)
  // 1. Tempered Steel: +1 weapon power Pure, durability floor 3, +2 barehanded con
  const tsRun = createNewRun('whispering-crypt', 'TSTEEL', { activeSkills: ['tempered-steel'] });
  assert.equal(tsRun.weapon.card.value, 5); // 4 starter + 1
  const lowWorn = { card: { value: 5 }, slain: [{ value: 2 }] };
  assert.equal(getWeaponMaxTarget(lowWorn, 'scoundrel', tsRun), 3); // Floor 3
  assert.equal(previewMonsterDamage(tsRun, m9, false), 11); // 9 + 2 barehanded con

  // 2. Warlord's Bulwark: +3 Max HP Pure, -2 dmg on 1st monster hit per room
  const wbRun = createNewRun('whispering-crypt', 'WBULW', { activeSkills: ['warlord-bulwark'] });
  assert.equal(wbRun.maxHp, 27); // 24 + 3
  assert.equal(previewMonsterDamage(wbRun, m9, false), 7); // 9 - 2

  // 3. Soothing Salve: +2 Overheal Shield on potion Pure, -1 weapon power con
  const ssRun = createNewRun('whispering-crypt', 'SSALVE', { activeSkills: ['soothing-salve'] });
  ssRun.room = [{ id: 'p4', suit: 'hearts', value: 4, rank: '4', type: 'potion' }, null, null, null];
  const ssAfter = resolveCard(ssRun, 'p4');
  assert.equal(ssAfter.state.overhealShield, 2);
  assert.equal(previewMonsterDamage(ssRun, m9, true), 6); // 9 - (4 - 1) = 6

  // 4. Panacea Vessel: +4 Max HP Pure, wasted 2nd potion heals +2 HP, fleeing costs 2 HP
  const pvRun = createNewRun('whispering-crypt', 'PANACEA', { activeSkills: ['panacea-vessel'] });
  assert.equal(pvRun.maxHp, 28); // 24 + 4
  pvRun.hp = 20;
  pvRun.potionsUsedThisRoom = 1;
  pvRun.potionUsedThisRoom = true;
  pvRun.room = [{ id: 'p5', suit: 'hearts', value: 5, rank: '5', type: 'potion' }, null, null, null];
  const pvSalvage = resolveCard(pvRun, 'p5');
  assert.equal(pvSalvage.state.hp, 22); // +2 HP salvage
  const pvFlee = createNewRun('whispering-crypt', 'PANFLEE', { activeSkills: ['panacea-vessel'] });
  pvFlee.hp = 20;
  assert.equal(fleeRoom(pvFlee).state.hp, 18); // -2 HP flee cost

  // 5. Ambush Blade: +2 Power on 1st weapon strike per room Pure
  const abRun = createNewRun('whispering-crypt', 'AMBUSH', { activeSkills: ['ambush-blade'] });
  assert.equal(previewMonsterDamage(abRun, m9, true), 3); // 9 - (4 + 2) = 3

  // 6. Shadow Gambit: dodges 1 lethal hit per dungeon for 0 damage
  const sgRun = createNewRun('whispering-crypt', 'SGAMB', { activeSkills: ['shadow-gambit'] });
  sgRun.hp = 5;
  sgRun.room = [{ id: 'm14', suit: 'spades', value: 14, rank: 'A', type: 'monster' }, null, null, null];
  const sgRes = resolveCard(sgRun, 'm14', { mode: 'barehanded' });
  assert.equal(sgRes.state.hp, 5); // Dodged lethal completely!
  assert.equal(sgRes.state.shadowGambitUsed, true);
  assert.equal(sgRes.state.lastEvent.shadowDodgeTriggered, true);
});

test('deterministic anti-clump shuffle prevents dead openings and >6 monster streaks outside purist mode', () => {
  for (let i = 0; i < 200; i++) {
    const seed = `CLUMP${i}`;
    const run = createNewRun('obsidian-throne', seed, {});
    const fullOrder = [...run.room.filter(Boolean), ...run.deck];
    const opening8 = fullOrder.slice(0, 8);
    assert.ok(opening8.some((c) => c.type === 'weapon'), `Seed ${seed} missing weapon in opening 8`);
    assert.ok(opening8.some((c) => c.type === 'potion'), `Seed ${seed} missing potion in opening 8`);

    let maxStreak = 0;
    let cur = 0;
    for (const c of fullOrder) {
      if (c.type === 'monster') {
        cur++;
        if (cur > maxStreak) maxStreak = cur;
      } else {
        cur = 0;
      }
    }
    assert.ok(maxStreak <= 6, `Seed ${seed} had ${maxStreak} consecutive monsters`);

    // Boss still stays in the final third of the deck
    const bossPos = fullOrder.findIndex((c) => c.isBoss);
    assert.ok(bossPos >= fullOrder.length - 16, `Seed ${seed} boss moved too early (${bossPos})`);
  }

  // Same seed still produces identical smoothed order (100% deterministic)
  const r1 = createNewRun('obsidian-throne', 'DET99', {});
  const r2 = createNewRun('obsidian-throne', 'DET99', {});
  assert.deepEqual(
    [...r1.room, ...r1.deck].map((c) => c?.id),
    [...r2.room, ...r2.deck].map((c) => c?.id)
  );
});


test('weapon styles filter starter/deck/shrine weapons & Chapter 3 Burned Court dungeons are intact', async () => {
  const { isChapter3Unlocked, DUNGEONS } = await import('../src/data/catalog.js');
  const { CODEX_ENTRIES } = await import('../src/data/codexLore.js');
  const { getBossPassive } = await import('../src/data/endgame.js');

  // Bows-only roleplay run: starter weapon, deck weapons, and shrine-forged weapon are ALL bows!
  const bowRun = createNewRun('whispering-crypt', 'BOWS1', { enabledWeaponStyles: ['bows'] });
  assert.equal(bowRun.weapon.card.weaponStyle, 'bows');
  const deckWeapons = [...bowRun.room.filter(Boolean), ...bowRun.deck].filter((c) => c.type === 'weapon');
  assert.ok(deckWeapons.length >= 8);
  for (const w of deckWeapons) {
    assert.equal(w.weaponStyle, 'bows', `Expected bow weapon, got ${w.customWeaponName} (${w.weaponStyle})`);
  }

  // Chapter 3: The Burned Court (7 dungeons, unlocked after Dealer of Fates, all with boss passives)
  assert.equal(isChapter3Unlocked({ bossesDefeated: [] }), false);
  assert.equal(isChapter3Unlocked({ bossesDefeated: ['dealer-of-fates'] }), true);
  const ch3 = DUNGEONS.filter((d) => d.chapter === 3);
  assert.equal(ch3.length, 7);
  for (const d of ch3) {
    assert.ok(d.musicTrack, `Ch3 dungeon ${d.id} missing musicTrack`);
    assert.ok(getBossPassive(d.boss.id), `Ch3 boss ${d.boss.id} missing boss passive`);
  }

  // Places Codex tab populated
  const places = CODEX_ENTRIES.filter((e) => e.category === 'places');
  assert.ok(places.length >= 12);
});


test('difficulty XP & Gold bonuses and 3-phase Grand Croupier boss shift work accurately', async () => {
  const { calculateGoldReward, getDifficultyRewardBonus } = await import('../src/data/boons.js');
  const { calculateRunXp } = await import('../src/data/skills.js');
  const { getActiveRoomBossPassive } = await import('../src/game/engine.js');

  // Difficulty XP & Gold Bonus: Novice 1.0x, Veteran 1.25x, Master/Legend/Ch3 1.4x
  assert.equal(getDifficultyRewardBonus({ dungeonDifficulty: 1 }).mult, 1.0);
  assert.equal(getDifficultyRewardBonus({ dungeonDifficulty: 3 }).mult, 1.25);
  assert.equal(getDifficultyRewardBonus({ dungeonDifficulty: 5 }).mult, 1.4);
  assert.equal(getDifficultyRewardBonus({ isEndless: true, endlessDifficulty: 'veteran' }).mult, 1.25);
  assert.equal(getDifficultyRewardBonus({ isEndless: true, endlessDifficulty: 'legend' }).mult, 1.4);

  const novGold = calculateGoldReward({ monstersSlain: 20, status: 'won', dungeonDifficulty: 1 });
  const vetGold = calculateGoldReward({ monstersSlain: 20, status: 'won', dungeonDifficulty: 3 });
  const legGold = calculateGoldReward({ monstersSlain: 20, status: 'won', dungeonDifficulty: 5 });
  assert.equal(vetGold, Math.round(novGold * 1.25));
  assert.equal(legGold, Math.round(novGold * 1.4));

  const novXp = calculateRunXp({ runXpFromMonsters: 200, status: 'won', dungeonDifficulty: 1 });
  const vetXp = calculateRunXp({ runXpFromMonsters: 200, status: 'won', dungeonDifficulty: 3 });
  assert.equal(vetXp, Math.round(novXp * 1.25));

  // 3-Phase Grand Croupier Retreat: Phase 1 (20) flees into deck >=4 cards deep -> Phase 2 (18) -> Phase 3 (16) -> Defeated!
  const runRetreat = createNewRun('croupier-table', 'CROUP1', {});
  runRetreat.hp = 20;
  runRetreat.maxHp = 20;
  runRetreat.weapon = { card: { id: 'w10', suit: 'diamonds', value: 10, rank: '10', type: 'weapon' }, slain: [] };
  const croupierP1 = {
    id: 'boss-croupier',
    suit: 'spades',
    value: 20,
    rank: '20',
    type: 'monster',
    isBoss: true,
    bossId: 'grand-croupier',
    bossName: 'Grand Croupier · Phase I',
    bossTitle: 'Sovereign of the Burned Court',
    bossArtKey: 'boss-dealer',
    croupierPhase: 1,
  };
  runRetreat.room = [croupierP1, null, null, null];
  // With 12 cards left in deck, Phase I must flee the room and re-enter deck at index >= 4 (at least 1 room in between)
  runRetreat.deck = Array.from({ length: 12 }, (_, i) => ({ id: `d${i}`, suit: 'hearts', value: 3, rank: '3', type: 'potion' }));
  const afterP1 = resolveCard(runRetreat, 'boss-croupier', { mode: 'weapon' }).state;
  assert.equal(afterP1.bossDefeated, false);
  assert.equal(afterP1.lastEvent.croupierPhaseShift, 2);
  assert.equal(afterP1.croupierPhase, 2);
  assert.equal(afterP1.room.find((c) => c && c.isBoss), undefined, 'Phase I should leave the room');
  const p2Idx = afterP1.deck.findIndex((c) => c && c.isBoss);
  assert.ok(p2Idx >= 4, `Phase II should be inserted at least 4 cards deep in deck (got ${p2Idx})`);
  assert.equal(afterP1.deck[p2Idx].croupierPhase, 2);
  assert.equal(afterP1.deck[p2Idx].value, 18);

  // Final-room fallback (empty deck): shifts in-place Phase 1 -> Phase 2 -> Phase 3 -> Victory!
  const run = createNewRun('croupier-table', 'CROUP2', {});
  run.hp = 20;
  run.maxHp = 20;
  run.weapon = { card: { id: 'w10', suit: 'diamonds', value: 10, rank: '10', type: 'weapon' }, slain: [] };
  run.room = [{ ...croupierP1 }, null, null, null];
  run.deck = [];

  // Hit Phase 1 -> Shifts to Phase 2 (Power 18), stays in room since deck is empty, not yet defeated
  const p2 = resolveCard(run, 'boss-croupier', { mode: 'weapon' }).state;
  assert.equal(p2.bossDefeated, false);
  assert.equal(p2.lastEvent.croupierPhaseShift, 2);
  assert.equal(p2.croupierPhase, 2);
  assert.equal(p2.room[0].croupierPhase, 2);
  assert.equal(p2.room[0].value, 18);
  assert.equal(getActiveRoomBossPassive(p2).name, 'The Burned Raise (Phase II)');

  // Hit Phase 2 -> Shifts to Phase 3 (Power 16)
  p2.hp = 20;
  p2.weapon = { card: { id: 'w10b', suit: 'diamonds', value: 10, rank: '10', type: 'weapon' }, slain: [] };
  const p3 = resolveCard(p2, p2.room[0].id, { mode: 'weapon' }).state;
  assert.equal(p3.bossDefeated, false);
  assert.equal(p3.lastEvent.croupierPhaseShift, 3);
  assert.equal(p3.room[0].croupierPhase, 3);
  assert.equal(p3.room[0].value, 16);
  assert.equal(getActiveRoomBossPassive(p3).name, 'The Final All-In (Phase III)');

  // Hit Phase 3 -> Finally vanquished & Victory!
  p3.hp = 20;
  p3.weapon = { card: { id: 'w10c', suit: 'diamonds', value: 10, rank: '10', type: 'weapon' }, slain: [] };
  const win = resolveCard(p3, p3.room[0].id, { mode: 'weapon' }).state;
  assert.equal(win.bossDefeated, true);
  assert.equal(win.status, 'won');
});

test('Sovereign Seals I-X Trial of Three, modifiers, Weapon Style Mastery Contracts & Titles work', async () => {
  const {
    isSovereignSealsUnlocked,
    getMaxPlayableSeal,
    recordSealDungeonClear,
    getHighestClearedSeal,
    getUnlockedTitles,
    getEquippedTitle,
  } = await import('../src/data/sovereignSeals.js');
  const { evaluateContracts } = await import('../src/data/endgame.js');
  const { calculateGoldReward } = await import('../src/data/boons.js');
  const { calculateRunXp } = await import('../src/data/skills.js');

  // 1. Strictly hidden before defeating Grand Croupier, unlocked after
  const freshProfile = { bossesDefeated: ['crimson-scoundrel', 'dealer-of-fates'], completedContracts: [] };
  assert.equal(isSovereignSealsUnlocked(freshProfile), false);
  assert.equal(getMaxPlayableSeal(freshProfile), 0);

  const postCh3 = {
    bossesDefeated: ['crimson-scoundrel', 'dealer-of-fates', 'grand-croupier'],
    completedContracts: [],
    weaponStyleKills: { crossbows: 100, bows: 25 },
  };
  assert.equal(isSovereignSealsUnlocked(postCh3), true);
  assert.equal(getMaxPlayableSeal(postCh3), 1);

  // 2. Trial of Three for Seal I: sunscorched-necropolis + gate-of-oaths + gilded-opera -> clears Seal I & unlocks Seal II
  const r1 = recordSealDungeonClear(postCh3, 'sunscorched-necropolis', 1);
  assert.equal(r1.trialUpdated, true);
  assert.equal(r1.advancedToSeal, 0);
  const r2 = recordSealDungeonClear(postCh3, 'gate-of-oaths', 1);
  assert.equal(r2.advancedToSeal, 0);
  const r3 = recordSealDungeonClear(postCh3, 'gilded-opera', 1);
  assert.equal(r3.advancedToSeal, 1);
  assert.equal(getHighestClearedSeal(postCh3), 1);
  assert.equal(getMaxPlayableSeal(postCh3), 2);

  // 3. Tougher Seal modifiers: Seal II potionHealPenalty (-1), Seal III starterWeaponPenalty (-2) & shrineHealPenalty (-2), Seal V allMonsterBonus (+1) & maxHpPenalty (-2) & fleeHpCost (2), Seal X +150% XP/Gold
  const baseRun = createNewRun('whispering-crypt', 'SEALX', {});
  const seal3Run = createNewRun('whispering-crypt', 'SEALX', { sovereignSeal: 3 });
  assert.equal(seal3Run.weapon.card.value, Math.max(1, baseRun.weapon.card.value - 2));
  seal3Run.hp = 10;
  seal3Run.room = [{ id: 'shrine-1', suit: 'shrine', type: 'shrine', value: 0 }, null, null, null];
  const healed = resolveCard(seal3Run, 'shrine-1', { shrineChoice: 'heal' }).state;
  assert.equal(healed.hp, seal3Run.maxHp - 2);

  const seal2Pot = createNewRun('whispering-crypt', 'SEALP', { sovereignSeal: 2 });
  seal2Pot.hp = 10;
  seal2Pot.room = [{ id: 'p5', suit: 'hearts', value: 5, rank: '5', type: 'potion' }, null, null, null];
  const drank = resolveCard(seal2Pot, 'p5').state;
  assert.equal(drank.hp, 14); // 5 - 1 Seal II potion penalty = +4 HP

  const seal5Run = createNewRun('whispering-crypt', 'SEALX', { sovereignSeal: 5 });
  assert.equal(seal5Run.maxHp, baseRun.maxHp - 2);
  const fled = fleeRoom(seal5Run).state;
  assert.equal(fled.hp, seal5Run.hp - 2);
  const baseLowMonster = [...baseRun.room.filter(Boolean), ...baseRun.deck].find(
    (c) => c.type === 'monster' && !c.isBoss && c.value <= 10
  );
  const seal5SameMonster = [...seal5Run.room.filter(Boolean), ...seal5Run.deck].find(
    (c) => c.id === baseLowMonster.id
  );
  assert.equal(seal5SameMonster.value, baseLowMonster.value + 1);

  const baseGold = calculateGoldReward({ monstersSlain: 20, status: 'won', dungeonDifficulty: 1 });
  const seal10Gold = calculateGoldReward({ monstersSlain: 20, status: 'won', dungeonDifficulty: 1, sovereignSeal: 10 });
  assert.equal(seal10Gold, Math.round(baseGold * 2.5));
  const baseXp = calculateRunXp({ runXpFromMonsters: 200, status: 'won', dungeonDifficulty: 1 });
  const seal10Xp = calculateRunXp({ runXpFromMonsters: 200, status: 'won', dungeonDifficulty: 1, sovereignSeal: 10 });
  assert.equal(seal10Xp, Math.round(baseXp * 2.5));

  // 4. 3-Tier Weapon Style Mastery (30/75/150) & Seal contracts unlock Prestige Titles
  const newlyCompleted = evaluateContracts(postCh3, { status: 'won', dungeonId: 'gilded-opera' });
  const ids = newlyCompleted.map((c) => c.id);
  assert.ok(ids.includes('c-style-crossbows-1'));
  assert.ok(ids.includes('c-style-crossbows-2'));
  assert.ok(ids.includes('c-style-crossbows-3'));
  assert.ok(ids.includes('c-style-bows-1'));
  assert.ok(!ids.includes('c-style-bows-2'));
  assert.ok(ids.includes('c-seal-1'));
  postCh3.completedContracts.push(...ids);

  const titles = getUnlockedTitles(postCh3).map((t) => t.name);
  assert.ok(titles.includes('Bolt Flinger'));
  assert.ok(titles.includes('Quarrel Warden'));
  assert.ok(titles.includes('Dread Arbalest'));
  assert.ok(titles.includes('Fletched Hand'));
  assert.ok(titles.includes('Sealbreaker'));
  postCh3.selectedTitle = 'title-crossbows-3';
  assert.equal(getEquippedTitle(postCh3)?.name, 'Dread Arbalest');
});

test('3-Rank Skill Tree gates, dial-your-rank, -3 Max HP cap, Rank II/III mechanics, SP respec & Masterwork weapons work', async () => {
  const {
    isRank2Unlocked,
    isRank3Unlocked,
    canUpgradeSkillRank,
    getSkillActiveRank,
    getSpentSkillPoints,
    getUnspentSkillPoints,
  } = await import('../src/data/skills.js');
  const { VESPER_MASTERWORK_WEAPONS, MASTERWORK_WEAPON_ID_SET } = await import('../src/data/boons.js');
  const { pickStyledWeaponForRank } = await import('../src/ui/cardArt.js');

  // 1. Chapter 2 & Chapter 3 gates for Rank II & Rank III
  const prof = {
    xp: 50000, // High level with plenty of SP
    bossesDefeated: [],
    unlockedSkills: ['heavy-hand', 'tempered-steel', 'runesmith-reforge'],
    skillRanks: { 'tempered-steel': 1 },
    equippedSkillRanks: {},
  };
  assert.equal(isRank2Unlocked(prof), false);
  assert.equal(isRank3Unlocked(prof), false);
  assert.equal(canUpgradeSkillRank('tempered-steel', prof).ok, false);

  prof.bossesDefeated.push('dealer-of-fates');
  assert.equal(isRank2Unlocked(prof), true);
  assert.equal(isRank3Unlocked(prof), false);
  const up2 = canUpgradeSkillRank('tempered-steel', prof);
  assert.equal(up2.ok, true);
  assert.equal(up2.nextRank, 2);
  assert.equal(up2.cost, 1);

  prof.skillRanks['tempered-steel'] = 2;
  assert.equal(canUpgradeSkillRank('tempered-steel', prof).ok, false); // Needs Ch. 3

  prof.bossesDefeated.push('grand-croupier');
  assert.equal(isRank3Unlocked(prof), true);
  const up3 = canUpgradeSkillRank('tempered-steel', prof);
  assert.equal(up3.ok, true);
  assert.equal(up3.nextRank, 3);
  assert.equal(up3.cost, 2);

  // 2. Dial-your-rank & SP respec accounting
  prof.skillRanks['tempered-steel'] = 3;
  assert.equal(getSkillActiveRank(prof, 'tempered-steel'), 3);
  prof.equippedSkillRanks['tempered-steel'] = 2;
  assert.equal(getSkillActiveRank(prof, 'tempered-steel'), 2);
  // Base costs: heavy-hand(1) + tempered-steel(1) + runesmith-reforge(2) = 4, plus Rank II(+1) + Rank III(+2) = 7 SP
  assert.equal(getSpentSkillPoints(prof), 7);
  const spBeforeRespec = getUnspentSkillPoints(prof);
  prof.unlockedSkills = [];
  prof.skillRanks = {};
  prof.equippedSkillRanks = {};
  assert.equal(getSpentSkillPoints(prof), 0);
  assert.equal(getUnspentSkillPoints(prof), spBeforeRespec + 7);

  // 3. Cumulative -3 Max HP cap across Rank III skills (crimson-alchemist R3 = -4, bitter-tonic R3 = -3, double-draught R3 = -3 -> capped at -3!)
  const baseRun = createNewRun('whispering-crypt', 'CAPTEST1');
  const cappedRun = createNewRun('whispering-crypt', 'CAPTEST1', {
    activeSkills: ['double-draught', 'bitter-tonic', 'crimson-alchemist'],
    skillRanks: { 'double-draught': 3, 'bitter-tonic': 3, 'crimson-alchemist': 3 },
  });
  assert.equal(cappedRun.maxHp, baseRun.maxHp - 3);

  // 4. Runesmith's Reforge Rank III: 2 charges + +1 ATK per Reforge
  const rrRun = createNewRun('whispering-crypt', 'RRTEST1', {
    activeSkills: ['runesmith-reforge'],
    skillRanks: { 'runesmith-reforge': 3 },
  });
  assert.equal(rrRun.reforgeChargesLeft, 2);
  const startAtk = rrRun.weapon.card.value;
  rrRun.weapon.slain.push({ id: 'dummy-m', value: 8 });
  const rf1 = useRunesmithReforge(rrRun);
  assert.equal(rf1.ok, true);
  assert.equal(rf1.state.reforgeChargesLeft, 1);
  assert.equal(rf1.state.weapon.card.value, startAtk + 1);
  assert.equal(rf1.state.reforgeUsed, false);
  const rf2 = useRunesmithReforge(rf1.state);
  assert.equal(rf2.ok, true);
  assert.equal(rf2.state.reforgeChargesLeft, 0);
  assert.equal(rf2.state.weapon.card.value, startAtk + 2);
  assert.equal(rf2.state.reforgeUsed, true);

  // 5. Soothing Salve Rank III: drinking a potion empowers next weapon strike (+2 ATK pure) & consumes on strike
  const ssRun = createNewRun('whispering-crypt', 'SSTEST1', {
    activeSkills: ['soothing-salve'],
    skillRanks: { 'soothing-salve': 3 },
  });
  ssRun.room = [
    { id: 'pot-test', suit: 'hearts', rank: '5', value: 5, type: 'potion' },
    { id: 'mon-test', suit: 'spades', rank: '8', value: 8, type: 'monster', isBoss: false },
    { id: 'wep-test', suit: 'diamonds', rank: '4', value: 4, type: 'weapon' },
    { id: 'mon-test-2', suit: 'clubs', rank: '4', value: 4, type: 'monster', isBoss: false },
  ];
  const afterPot = resolveCard(ssRun, 'pot-test').state;
  assert.equal(afterPot.salveNextStrikeBonus, 2);
  assert.ok(afterPot.overhealShield >= 4);
  const afterStrike = resolveCard(afterPot, 'mon-test', { mode: 'weapon' }).state;
  assert.equal(afterStrike.salveNextStrikeBonus, 0);

  // 6. Shadow Gambit Rank III: lethal dodge restores +3 HP
  const sgRun = createNewRun('whispering-crypt', 'SGTEST1', {
    activeSkills: ['shadow-gambit'],
    skillRanks: { 'shadow-gambit': 3 },
  });
  sgRun.hp = 5;
  sgRun.room = [
    { id: 'big-mon', suit: 'spades', rank: 'K', value: 13, type: 'monster', isBoss: false },
    { id: 'm2', suit: 'clubs', rank: '2', value: 2, type: 'monster', isBoss: false },
    { id: 'm3', suit: 'clubs', rank: '3', value: 3, type: 'monster', isBoss: false },
    { id: 'm4', suit: 'clubs', rank: '4', value: 4, type: 'monster', isBoss: false },
  ];
  const afterDodge = resolveCard(sgRun, 'big-mon', { mode: 'barehanded' }).state;
  assert.equal(afterDodge.shadowGambitUsed, true);
  assert.equal(afterDodge.hp, 8); // 5 HP + 3 HP dodge heal!

  // 7. All regular weapons are unlocked by default (no shop lock on regular weapons)
  assert.equal(VESPER_MASTERWORK_WEAPONS.length, 14);
  const pickedBow = pickStyledWeaponForRank(10, ['bows'], 0);
  assert.ok(pickedBow && pickedBow.style === 'bows');
});

test('AAA Polish v313: conflict-free mergeProfiles, GPGS cloudBridge & Rift +4 HP wave breather', async () => {
  const { mergeProfiles, getDefaultProfile } = await import('../src/game/storage.js');
  const {
    registerCloudProvider,
    isCloudSyncAvailable,
    syncCloudProfile,
    submitRankedScore,
    GPGS_LEADERBOARD_KEYS,
  } = await import('../src/game/cloudBridge.js');
  const { appendEndlessWave } = await import('../src/game/engine.js');

  // 1. Deterministic conflict-free merge between phone & tablet saves
  const phone = {
    ...getDefaultProfile(),
    updatedAt: 1000,
    playerName: 'VicnaPhone',
    selectedDeck: 'obsidian-gold',
    xp: 2400,
    gold: 180,
    dungeonsCleared: 12,
    bossesDefeated: ['khepri', 'crimson-scoundrel'],
    gildedDungeonIds: ['whispering-crypt'],
    unlockedSkills: ['bitter-tonic', 'panacea-vessel'],
    skillRanks: { 'bitter-tonic': 2, 'panacea-vessel': 1 },
    ownedGear: ['gear-soup-spoon'],
    defeatedMonsters: { 'grave-hound': 9, 'khepri': 2 },
    dailyDealsCompleted: ['2027-01-01'],
  };
  const tablet = {
    ...getDefaultProfile(),
    updatedAt: 2000,
    playerName: 'VicnaTablet',
    selectedDeck: 'class-healer',
    xp: 2100,
    gold: 310,
    dungeonsCleared: 15,
    bossesDefeated: ['crimson-scoundrel', 'dealer-of-fates'],
    gildedDungeonIds: ['sunken-catacombs'],
    unlockedSkills: ['bitter-tonic', 'overflow-elixir'],
    skillRanks: { 'bitter-tonic': 1, 'overflow-elixir': 3 },
    ownedGear: ['gear-oven-mitts'],
    defeatedMonsters: { 'grave-hound': 12, 'amber-chimera': 4 },
    dailyDealsCompleted: ['2027-01-02'],
  };

  const merged = mergeProfiles(phone, tablet);
  assert.equal(merged.playerName, 'VicnaTablet'); // Newer timestamp wins preferences
  assert.equal(merged.selectedDeck, 'class-healer');
  assert.equal(merged.xp, 2400); // Monotonic max
  assert.equal(merged.gold, 310);
  assert.equal(merged.dungeonsCleared, 15);
  assert.deepEqual(merged.bossesDefeated.sort(), ['crimson-scoundrel', 'dealer-of-fates', 'khepri']);
  assert.deepEqual(merged.gildedDungeonIds.sort(), ['sunken-catacombs', 'whispering-crypt']);
  assert.equal(merged.skillRanks['bitter-tonic'], 2);
  assert.equal(merged.skillRanks['overflow-elixir'], 3);
  assert.deepEqual(merged.ownedGear.sort(), ['gear-oven-mitts', 'gear-soup-spoon']);
  assert.equal(merged.defeatedMonsters['grave-hound'], 12);
  assert.equal(merged.defeatedMonsters['khepri'], 2);
  assert.equal(merged.defeatedMonsters['amber-chimera'], 4);
  assert.deepEqual(merged.dailyDealsCompleted.sort(), ['2027-01-01', '2027-01-02']);

  // 2. Cloud Bridge adapter (mock GPGS provider)
  assert.equal(isCloudSyncAvailable(), false);
  const submitted = [];
  let savedRemote = null;
  registerCloudProvider({
    name: 'mock-gpgs',
    async loadSnapshot() {
      return tablet;
    },
    async saveSnapshot(prof) {
      savedRemote = prof;
      return true;
    },
    async submitScore(key, score, meta) {
      submitted.push({ key, score, meta });
      return true;
    },
  });
  assert.equal(isCloudSyncAvailable(), true);
  const syncRes = await syncCloudProfile(phone);
  assert.equal(syncRes.synced, true);
  assert.equal(syncRes.profile.xp, 2400);
  assert.equal(savedRemote.xp, 2400);

  const dailySubmit = await submitRankedScore({ isDailyDeal: true, status: 'won', score: 4250, dailyDateKey: '2027-01-02' });
  assert.equal(dailySubmit, true);

  const riftSubmit = await submitRankedScore({
    isEndless: true,
    endlessDifficulty: 'veteran',
    score: 12800,
    waveNumber: 4,
  });
  assert.equal(riftSubmit, true);
  assert.equal(submitted.length, 2);
  assert.equal(submitted[0].key, GPGS_LEADERBOARD_KEYS.daily_deal);
  assert.equal(submitted[1].key, GPGS_LEADERBOARD_KEYS.rift_veteran);

  // Reset provider so other tests remain isolated
  registerCloudProvider(null);

  // 3. Unbound Rift +4 HP Between-Wave Breather (Regular vs Purist)
  const regRift = createNewRun('infinite-abyss', 'RIFTBR1', { endlessDifficulty: 'adventurer' });
  regRift.hp = 10;
  appendEndlessWave(regRift);
  assert.equal(regRift.waveNumber, 2);
  assert.equal(regRift.hp, 14);
  assert.equal(regRift.lastWaveBreatherHeal, 4);

  const puristRift = createNewRun('infinite-abyss', 'RIFTBR2', { puristMode: true });
  puristRift.hp = 10;
  appendEndlessWave(puristRift);
  assert.equal(puristRift.waveNumber, 2);
  assert.equal(puristRift.hp, 10); // Purist gets no breather heal!

  // 4. Healer balance: Panacea Vessel salvage heals HP only (does NOT spill into Overflow Elixir Shield)
  const pvRun = createNewRun('whispering-crypt', 'PVBAL1', {
    activeSkills: ['panacea-vessel', 'overflow-elixir'],
    skillRanks: { 'panacea-vessel': 3, 'overflow-elixir': 3 },
  });
  pvRun.hp = pvRun.maxHp;
  pvRun.potionUsedThisRoom = true;
  pvRun.potionsUsedThisRoom = 1;
  pvRun.overhealShield = 0;
  pvRun.room = [
    { id: 'pot-w', suit: 'hearts', rank: '5', value: 5, type: 'potion' },
    { id: 'm1', suit: 'spades', rank: '4', value: 4, type: 'monster' },
    { id: 'm2', suit: 'clubs', rank: '4', value: 4, type: 'monster' },
    { id: 'm3', suit: 'clubs', rank: '3', value: 3, type: 'monster' },
  ];
  const afterSalvage = resolveCard(pvRun, 'pot-w').state;
  assert.equal(afterSalvage.overhealShield, 0);

  // 5. Fighter balance: Heavy Hand Rank II triggers vs 9+ monsters
  const hhRun = createNewRun('whispering-crypt', 'HHBAL1', {
    activeSkills: ['heavy-hand'],
    skillRanks: { 'heavy-hand': 2 },
  });
  hhRun.weapon = { card: { id: 'w-5', suit: 'diamonds', rank: '5', value: 5, type: 'weapon' }, slain: [] };
  const dmgVs9 = previewMonsterDamage(hhRun, { id: 'm-9', suit: 'spades', rank: '9', value: 9, type: 'monster' }, true);
  assert.equal(dmgVs9, 1); // 9 - (5 + 3 Heavy Hand R2) = 1 damage!
});
