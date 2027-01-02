// Scroundrel App Controller (Zero Emojis, Pop-up Menu, 1-Tap Combat + Stance Toggle)
import {
  DUNGEONS,
  CARD_DECKS,
  BACKGROUNDS,
  HUD_THEMES,
  getDungeonById,
  isUnlocked,
  isSoundtrackUnlocked,
  isChapter2Unlocked,
  isChapter3Unlocked,
  getActiveLoreRelics,
} from './data/catalog.js';
import { CODEX_ENTRIES, getCodexRarity } from './data/codexLore.js';
import {
  STORY_SEALS,
  CHAPTER2_CINEMATIC_SCENES,
  CHAPTER3_CINEMATIC_SCENES,
  CHAPTER2_RELICS,
  CHAPTER3_EPILOGUE,
  SHORT_STORY,
} from './data/storyLore.js';
import {
  ARCHETYPES,
  isArchetypeUnlocked,
  getDailyDealConfig,
  getArchetypeById,
  getBossPassive,
  MASTERY_CONTRACTS,
  evaluateContracts,
  getMasteryTarget,
  getIsoWeekKey,
  getWeeklyBounties,
  ensureWeeklyBountiesState,
  evaluateWeeklyBounties,
} from './data/endgame.js';
import { playStoryCinematic, playBossEntranceCinematic, playBossDefeatCinematic } from './ui/cinematic.js';
import { getBossDialogue, resolveDialogue, getVesperMilestoneId, hasVesperNews } from './data/bossDialogues.js';
import {
  isSovereignSealsUnlocked,
  getHighestClearedSeal,
  getSovereignSealByLevel,
  getSealTrialClearedIds,
  getEquippedTitle,
  recordSealDungeonClear,
} from './data/sovereignSeals.js';
import { getWeaponCardStyle } from './ui/cardArt.js';
import {
  SHRINE_BOONS,
  VAULT_UPGRADES,
  RUN_PROVISIONS,
  MAX_PROVISION_STACK,
  PATRON_TITHE_COST,
  VESPER_MASTERWORK_WEAPONS,
  getPatronRank,
  getProvisionCost,
  getBoonById,
  getUnlockedBoonIds,
  calculateGoldReward,
} from './data/boons.js';
import {
  getKnavePortrait,
  getLevelProgress,
  getUnspentSkillPoints,
  canUnlockSkill,
  canUpgradeSkillRank,
  getSkillById,
  getSkillUnlockedRank,
  getSkillActiveRank,
  getSkillRankSpec,
  getSkillRankRoman,
  isMulticlassSkills,
  calculateRunXp,
  isShopUnlocked,
  isSkillsUnlocked,
  isDailyUnlocked,
} from './data/skills.js';
import {
  WEAPON_STYLES,
  ALL_WEAPON_STYLE_IDS,
  normalizeEnabledWeaponStyles,
} from './data/weaponStyles.js';
import {
  ROLEPLAY_GEAR,
  getRoleplayGearById,
  normalizeEquippedGear,
  rollDungeonGearDrop,
} from './data/roleplayGear.js';
import { buildKnaveSkillTreeHtml, wireKnaveSkillTreeEvents } from './ui/skillsModal.js';
import {
  createNewRun,
  generateRandomSeed,
  getTutorialCoach,
  resolveCard,
  fleeRoom,
  canFlee,
  canUseWeaponOnMonster,
  getWeaponMaxTarget,
  getCardsRemainingCount,
  previewMonsterDamage,
  useRunesmithReforge,
  getActiveRoomBossPassive,
  getEffectiveMonsterPower,
  getDeckBreakdown,
  getShrineBoonOffers,
  isMulticlassState,
  recordJournalBossDialogue,
  recordJournalBossDefeat,
} from './game/engine.js';
import {
  loadProfile,
  saveProfile,
  loadLastPlayed,
  saveLastPlayed,
  clearLastPlayed,
  loadQuickSave,
  saveQuickSave,
  loadSaveSlots,
  saveToSlot,
  loadFromSlot,
  deleteSaveSlot,
  recordEndlessRun,
  getEndlessBoardForDifficulty,
  recordDailyDealWin,
  resetAllProgress,
  exportBackupCode,
  exportCompactBackupCode,
  exportBackupFileJson,
  importBackupCode,
  importBackupCodeAsync,
} from './game/storage.js';
import { submitRankedScore } from './game/cloudBridge.js';
import {
  playSfx,
  startBackgroundMusic,
  stopBackgroundMusic,
  suspendAudio,
  setAudioBatterySaver,
  setMusicBiome,
  setBossMusicTension,
  SOUNDTRACKS,
  getSoundtrackById,
  triggerHaptic,
  isHapticsSupported,
} from './game/audio.js';
import { ScroundrelFX, spawnFloatingCallout } from './ui/fxCanvas.js';
import { getSuitSvg, getCardArtSvg, getCardArtPath, getCardFlavorName } from './ui/cardArt.js';

const APP_VERSION = 'v316';
const preloadedArt = new Set();
function preloadUpcomingCards(run) {
  if (!run || !Array.isArray(run.deck)) return;
  const upcoming = run.deck.slice(0, 6);
  for (const card of upcoming) {
    const src = getCardArtPath(card);
    if (!src || preloadedArt.has(src)) continue;
    preloadedArt.add(src);
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  }
}
import { iconSvg } from './ui/icons.js';
import { shareRunResult } from './ui/shareCard.js';
import { renderMapView } from './ui/mapView.js';
import { renderHud } from './ui/hudView.js';
import {
  renderCustomizeModal,
  renderSavesModal,
  renderRulesModal,
  renderShrineModal,
  renderTutorialPromptModal,
  renderResultModal,
  renderDungeonJournalModal,
  renderSovereignSealsModal,
  renderCodexModal,
  renderStoryModal,
  renderShortStoryModal,
  renderDailyDealModal,
  renderWeeklyBountiesModal,
  renderArchetypesModal,
  renderContractsModal,
  renderCareerStatsModal,
  renderBackupModal,
  renderVesperModal,
  renderPinnedJournalsModal,
  renderBoonVaultModal,
  renderDungeonEntryModal,
} from './ui/modals.js';
import { esc } from './ui/domUtils.js';

const initialProfile = loadProfile();
const initialChapter =
  initialProfile.lastMapChapter === 3 && isChapter3Unlocked(initialProfile)
    ? 3
    : initialProfile.lastMapChapter === 2 && isChapter2Unlocked(initialProfile)
    ? 2
    : 1;
const savedMapDungeon = initialProfile.lastMapDungeonId ? getDungeonById(initialProfile.lastMapDungeonId) : null;
const initialDungeonId =
  savedMapDungeon && (savedMapDungeon.chapter || 1) === initialChapter
    ? savedMapDungeon.id
    : initialChapter === 2
    ? 'gate-of-oaths'
    : 'whispering-crypt';

const appState = {
  profile: initialProfile,
  activeRun: null,
  view: 'map', // 'map' | 'game'
  activeChapter: initialChapter,
  selectedDungeonId: initialDungeonId,
  endlessDifficulty: 'adventurer',
  packedProvisions: [],
  pendingSeed: generateRandomSeed(),
  barehandedMode: false,
  customizeTab: 'decks',
  codexTab: 'monsters',
  codexRarity: 'all',
  codexSort: 'default',
  codexSelectedId: null,
  menuTab: 'play',
  musicOverride: null,
  undoSnapshot: null,
  openModal: null,
  resultReturnFn: null,
  menuOpen: false,
  deferredInstallPrompt: null,
  isInstalled: false,
};

function isAppInstalled() {
  if (appState.isInstalled) return true;
  return Boolean(
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.matchMedia?.('(display-mode: fullscreen)')?.matches ||
      window.navigator?.standalone === true
  );
}

const dom = {
  mapView: document.getElementById('map-view'),
  gameView: document.getElementById('game-view'),
  hudPanel: document.getElementById('hud-panel'),
  eventText: document.getElementById('event-text'),
  encounterMeta: document.getElementById('encounter-meta'),
  bossAuraBanner: document.getElementById('boss-aura-banner'),
  roomStage: document.getElementById('room-stage'),
  tabletDeckPanel: document.getElementById('tablet-deck-panel'),
  tabletCodexPanel: document.getElementById('tablet-codex-panel'),
  btnToggleTabletDeck: document.getElementById('btn-toggle-tablet-deck'),
  btnToggleTabletCodex: document.getElementById('btn-toggle-tablet-codex'),
  bossEntrance: document.getElementById('boss-entrance'),
  slideFlee: document.getElementById('slide-flee'),
  slideFleeFill: document.getElementById('slide-flee-fill'),
  slideFleeLabel: document.getElementById('slide-flee-label'),
  slideFleeThumb: document.getElementById('slide-flee-thumb'),
  btnTableUndo: document.getElementById('btn-table-undo'),
  dockPips: document.getElementById('dock-pips'),
  btnMenuToggle: document.getElementById('btn-menu-toggle'),
  popupBackdrop: document.getElementById('popup-menu-backdrop'),
  popupMenu: document.getElementById('popup-menu'),
  modalBackdrop: document.getElementById('modal-backdrop'),
  modalTitle: document.getElementById('modal-title'),
  modalHeaderExtra: document.getElementById('modal-header-extra'),
  modalBody: document.getElementById('modal-body'),
  modalClose: document.getElementById('modal-close'),
  toast: document.getElementById('toast'),
  bgCanvas: document.getElementById('bg-canvas'),
  fxCanvas: document.getElementById('fx-canvas'),
};

const fx = new ScroundrelFX(dom.bgCanvas, dom.fxCanvas);
let lastTapCoords = { x: window.innerWidth / 2, y: window.innerHeight * 0.52 };
let toastTimer = null;

function showToast(msg) {
  const text = String(msg || '');
  dom.toast.textContent = text;
  dom.toast.classList.add('show');
  clearTimeout(toastTimer);
  const duration = text.length > 52 ? 3400 : 2400;
  toastTimer = setTimeout(() => dom.toast.classList.remove('show'), duration);
}

function applyCosmetics() {
  const validDeck = CARD_DECKS.some((d) => d.id === appState.profile.selectedDeck)
    ? appState.profile.selectedDeck
    : CARD_DECKS[0].id;
  const validBg = BACKGROUNDS.some((b) => b.id === appState.profile.selectedBackground)
    ? appState.profile.selectedBackground
    : BACKGROUNDS[0].id;
  const validHud = HUD_THEMES.some((h) => h.id === appState.profile.selectedHud)
    ? appState.profile.selectedHud
    : HUD_THEMES[0].id;
  document.body.dataset.deck = validDeck;
  document.body.dataset.bg = validBg;
  document.body.dataset.hud = validHud;
  const isGraphics = appState.profile.visualMode === 'graphics';
  document.body.classList.toggle('graphics-mode', isGraphics);
  document.body.classList.toggle('battery-saver', !isGraphics);
  const ctrlRight = appState.profile.tabletControlSide === 'right';
  const deckCollapsed = Boolean(appState.profile.tabletCollapseDeck);
  const codexCollapsed = Boolean(appState.profile.tabletCollapseCodex);
  document.body.classList.toggle('tablet-controls-right', ctrlRight);
  document.body.classList.toggle('tablet-deck-collapsed', deckCollapsed);
  document.body.classList.toggle('tablet-codex-collapsed', codexCollapsed);
  if (dom.btnToggleTabletDeck) {
    // Deck sits on left by default, right when tabletControlSide === 'right'
    dom.btnToggleTabletDeck.textContent = ctrlRight
      ? deckCollapsed ? '‹' : '›'
      : deckCollapsed ? '›' : '‹';
    dom.btnToggleTabletDeck.setAttribute('aria-expanded', String(!deckCollapsed));
  }
  if (dom.btnToggleTabletCodex) {
    // Codex sits on right by default, left when tabletControlSide === 'right'
    dom.btnToggleTabletCodex.textContent = ctrlRight
      ? codexCollapsed ? '›' : '‹'
      : codexCollapsed ? '‹' : '›';
    dom.btnToggleTabletCodex.setAttribute('aria-expanded', String(!codexCollapsed));
  }
  fx.setBatterySaver(!isGraphics);
  setAudioBatterySaver(!isGraphics);
  fx.setTheme(validBg);
  if (appState.menuOpen) renderPopupMenu();
}

function syncFxPause() {
  const shouldPause =
    appState.view !== 'game' ||
    Boolean(appState.menuOpen) ||
    Boolean(appState.openModal) ||
    Boolean(appState.cinematicActive);
  fx.setOverlayPaused(shouldPause);
}

function getUnlockedSnapshot(profile) {
  const names = new Set();
  for (const d of DUNGEONS) if (isUnlocked(d.unlock, profile)) names.add(`Dungeon: ${d.name}`);
  for (const c of CARD_DECKS) if (isUnlocked(c.unlock, profile)) names.add(`Deck: ${c.name}`);
  for (const b of BACKGROUNDS) if (isUnlocked(b.unlock, profile)) names.add(`Background: ${b.name}`);
  for (const h of HUD_THEMES) if (isUnlocked(h.unlock, profile)) names.add(`HUD: ${h.name}`);
  return names;
}

function getMapMusicTrack() {
  const ch3Cleared =
    Array.isArray(appState.profile?.bossesDefeated) &&
    appState.profile.bossesDefeated.includes('grand-croupier');
  const chosen = appState.profile?.mapMusicTrack;
  if (ch3Cleared && chosen && chosen !== 'default') return chosen;
  return 'crypt';
}

function getCurrentDefaultMusicTrack() {
  if (appState.view === 'game' && appState.activeRun) {
    const d = getDungeonById(appState.activeRun.dungeonId);
    return d?.musicTrack || d?.biome || 'crypt';
  }
  return getMapMusicTrack();
}

function setView(viewName) {
  appState.view = viewName;
  document.body.classList.toggle('view-map', viewName === 'map');
  dom.mapView.classList.toggle('active', viewName === 'map');
  dom.gameView.classList.toggle('active', viewName === 'game');
  syncFxPause();
  if (viewName === 'game' && appState.activeRun) {
    setMusicBiome(appState.musicOverride || getCurrentDefaultMusicTrack());
  } else {
    appState.musicOverride = null;
    setBossMusicTension(false);
    setMusicBiome(getMapMusicTrack());
  }
  renderCurrentView();
}

function renderCurrentView() {
  if (appState.view === 'map') {
    if (appState.activeChapter === 3 && !isChapter3Unlocked(appState.profile)) {
      appState.activeChapter = isChapter2Unlocked(appState.profile) ? 2 : 1;
    } else if (appState.activeChapter === 2 && !isChapter2Unlocked(appState.profile)) {
      appState.activeChapter = 1;
    }
    renderMapView({
      container: dom.mapView,
      profile: appState.profile,
      activeChapter: appState.activeChapter,
      selectedDungeonId: appState.selectedDungeonId,
      endlessDifficulty: appState.endlessDifficulty,
      seedValue: appState.pendingSeed,
      activeRun: appState.activeRun,
      selectedSovereignSeal: appState.selectedSovereignSeal || 0,
      onSelectDungeon: (id) => {
        appState.selectedDungeonId = id;
        appState.profile.lastMapDungeonId = id;
        appState.profile.lastMapChapter = appState.activeChapter;
        saveProfile(appState.profile);
        playSfx('card', appState.profile.soundEnabled);
        renderCurrentView();
        openDungeonEntryModal(id);
      },
      onSwitchChapter: (ch) => {
        appState.activeChapter =
          ch === 3 && isChapter3Unlocked(appState.profile)
            ? 3
            : ch === 2 && isChapter2Unlocked(appState.profile)
            ? 2
            : 1;
        appState.selectedDungeonId =
          appState.activeChapter === 3
            ? 'gilded-opera'
            : appState.activeChapter === 2
            ? 'gate-of-oaths'
            : 'whispering-crypt';
        appState.profile.lastMapChapter = appState.activeChapter;
        appState.profile.lastMapDungeonId = appState.selectedDungeonId;
        saveProfile(appState.profile);
        playSfx('card', appState.profile.soundEnabled);
        renderCurrentView();
      },
      onSelectEndlessDiff: (diffId) => {
        appState.endlessDifficulty = diffId;
        playSfx('card', appState.profile.soundEnabled);
        renderCurrentView();
      },
      onChangeSeed: (val) => {
        appState.pendingSeed = val;
      },
      onCopySeed: (val) => {
        const s = (val || appState.pendingSeed || '').trim();
        if (!s) return;
        navigator.clipboard?.writeText(s).catch(() => {});
        playSfx('card', appState.profile.soundEnabled);
        showToast(`Copied Seed: ${s}`);
      },
      onRerollSeed: () => {
        appState.pendingSeed = generateRandomSeed();
        playSfx('card', appState.profile.soundEnabled);
        renderCurrentView();
      },
      onStartDungeon: (id, seed) => {
        if (id !== 'tutorial-grounds' && !appState.profile.tutorialPrompted) {
          openModal('tutorial-prompt', 'Welcome, Knave', () => {
            renderTutorialPromptModal({
              bodyEl: dom.modalBody,
              onStartTutorial: () => {
                appState.profile.tutorialPrompted = true;
                saveProfile(appState.profile);
                closeModal();
                startNewDungeon('tutorial-grounds');
              },
              onSkip: () => {
                appState.profile.tutorialPrompted = true;
                saveProfile(appState.profile);
                closeModal();
                startNewDungeon(id, seed);
              },
            });
          });
          return;
        }
        startNewDungeon(id, seed);
      },
      onResumeRun: () => {
        if (appState.activeRun && appState.activeRun.status === 'playing') {
          setView('game');
        }
      },
      onOpenMenu: () => setMenuOpen(true),
      onInspectDetails: (dungeon) => openDungeonDetailsModal(dungeon),
      onOpenEndlessBoard: () => openEndlessBoardModal(),
      onOpenDailyDeal: () => openDailyDealModal(),
      onOpenWeeklyBounties: () => openWeeklyBountiesModal(),
      onOpenArchetypes: () => openSkillTreeModal(),
      onOpenVesper: () => openVesperModal(false),
      onOpenSovereignSeals: () => openSovereignSealsModal(),
      onToggleMute: () => {
        const currentlyMuted = appState.profile.soundEnabled === false && appState.profile.musicEnabled === false;
        if (currentlyMuted) {
          appState.profile.soundEnabled = true;
          appState.profile.musicEnabled = true;
          saveProfile(appState.profile);
          startBackgroundMusic(getMapMusicTrack());
          playSfx('card', true);
          showToast('Sound & Music Unmuted');
        } else {
          appState.profile.soundEnabled = false;
          appState.profile.musicEnabled = false;
          saveProfile(appState.profile);
          stopBackgroundMusic();
          showToast('Sound & Music Muted');
        }
        renderCurrentView();
      },
    });
  } else if (appState.activeRun) {
    renderGameTable();
  }
}

function startNewDungeon(dungeonId, seedInput = null, extraOptions = {}) {
  appState.selectedDungeonId = dungeonId;
  appState.barehandedMode = false;
  appState.undoSnapshot = null;
  appState.tabletInspectCard = null;
  appState.musicOverride = null; // Every dungeon always starts with its default soundtrack!
  const chosenSeed = extraOptions.dailyDeal?.seed || seedInput || appState.pendingSeed || generateRandomSeed();
  const isRiftPurist = dungeonId === 'infinite-abyss' && appState.endlessDifficulty === 'legend';
  const isPureOrDaily = Boolean(
    extraOptions.dailyDeal || appState.profile.puristMode || isRiftPurist || dungeonId === 'tutorial-grounds'
  );
  const lvProg = getLevelProgress(appState.profile.xp || 0);
  const unlockedSkillSet = new Set(Array.isArray(appState.profile.unlockedSkills) ? appState.profile.unlockedSkills : []);
  const activeSkills =
    !isPureOrDaily && lvProg.maxActiveSlots > 0
      ? (Array.isArray(appState.profile.equippedSkills) ? appState.profile.equippedSkills : [])
          .filter((id) => unlockedSkillSet.has(id))
          .slice(0, lvProg.maxActiveSlots)
      : [];
  const bag =
    appState.profile.provisionBag && typeof appState.profile.provisionBag === 'object'
      ? appState.profile.provisionBag
      : {};
  const packedCandidates =
    !isPureOrDaily && Array.isArray(appState.packedProvisions) ? [...new Set(appState.packedProvisions)] : [];
  // Only pack provisions the player actually owns in their Satchel & aren't blocked by Iron Knuckles
  const queuedProvs = packedCandidates.filter(
    (id) => (Number(bag[id]) || 0) > 0 && !(id === 'prov-whetstone' && activeSkills.includes('iron-knuckles'))
  );
  const activeSkillRanks = {};
  for (const sid of activeSkills) {
    activeSkillRanks[sid] = getSkillActiveRank(appState.profile, sid);
  }
  appState.activeRun = createNewRun(dungeonId, chosenSeed, {
    puristMode: !extraOptions.dailyDeal && Boolean(appState.profile.puristMode),
    endlessDifficulty: appState.endlessDifficulty,
    relics: getActiveLoreRelics(appState.profile),
    archetypeId: 'scoundrel',
    activeSkills,
    skillRanks: activeSkillRanks,
    sovereignSeal:
      !isPureOrDaily && isSovereignSealsUnlocked(appState.profile)
        ? Math.max(0, Number(appState.selectedSovereignSeal || 0))
        : 0,
    shrinelessChallenge: !isPureOrDaily && Boolean(appState.shrinelessChallenge),
    enabledWeaponStyles: appState.profile.enabledWeaponStyles,
    unlockedWeapons: Array.isArray(appState.profile.unlockedWeapons) ? appState.profile.unlockedWeapons : [],
    equippedGear: normalizeEquippedGear(appState.profile.equippedGear, appState.profile.ownedGear),
    playerName: appState.profile.playerName || 'Knave',
    hardcoreRun: appState.profile.allowUndo === false,
    dailyDeal: extraOptions.dailyDeal || null,
    boonPool: getUnlockedBoonIds(appState.profile),
    boonChoicesCount: (appState.profile.vaultUpgrades || []).includes('vault-3-choices') ? 3 : 2,
    boonRerollAvailable: (appState.profile.vaultUpgrades || []).includes('vault-reroll'),
    provisions: queuedProvs,
  });
  if (queuedProvs.length > 0) {
    if (!appState.profile.provisionBag || typeof appState.profile.provisionBag !== 'object') {
      appState.profile.provisionBag = {};
    }
    for (const id of queuedProvs) {
      appState.profile.provisionBag[id] = Math.max(0, (Number(appState.profile.provisionBag[id]) || 0) - 1);
    }
    appState.packedProvisions = appState.packedProvisions.filter((id) => (Number(appState.profile.provisionBag[id]) || 0) > 0);
  }
  appState.pendingSeed = generateRandomSeed(); // Fresh seed ready for next visit to Map
  appState.profile.gamesPlayed = (appState.profile.gamesPlayed || 0) + 1;
  if (!appState.profile.archetypeRuns || typeof appState.profile.archetypeRuns !== 'object') {
    appState.profile.archetypeRuns = {};
  }
  const usedArch = appState.activeRun.archetypeId || 'scoundrel';
  appState.profile.archetypeRuns[usedArch] = (appState.profile.archetypeRuns[usedArch] || 0) + 1;
  saveProfile(appState.profile);
  saveLastPlayed(appState.activeRun);
  playSfx('card', appState.profile.soundEnabled);
  setView('game');
}

function formatEventText(ev, run) {
  if (!ev) return 'Choose a card from the encounter.';
  const card = ev.card;
  if (!card) return ev.text || 'Choose a card from the encounter.';
  const name = getCardFlavorName(card);
  const isTabletLandscape =
    typeof window !== 'undefined' && window.innerWidth >= 1024 && window.innerWidth > window.innerHeight;
  if (ev.type === 'weapon') return `Equipped ${name} (DEF/ATK ${card.value}).`;
  if (ev.type === 'potion') {
    if (ev.fizzled) return `Loaded Dice fizzled ${name} (+${ev.deltaHp} HP).`;
    if (ev.text && /salvaged/i.test(ev.text)) return ev.text;
    return ev.deltaHp > 0 ? `Drank ${name} (+${ev.deltaHp} HP).` : `Drank ${name} (Full HP).`;
  }
  if (ev.type === 'potion-wasted') return `${name} wasted — 1 potion per encounter.`;
  if (ev.type === 'combat-weapon') {
    if (ev.croupierPhaseShift) return ev.text;
    if (ev.shadowDodgeTriggered) return `Shadow Gambit! Slipped past a lethal blow from ${name} for 0 damage!`;
    if (ev.critTriggered) return `Loaded Dice Crit! Vanquished ${name} for 0 damage!`;
    if (ev.gritTriggered) return `Scoundrel’s Grit defied a lethal blow from ${name} — clung to life at 1 HP!`;
    // Show rich weapon-style combat flavor from the Field Journal!
    if (ev.text) {
      if (isTabletLandscape) return ev.text;
      // Shorten card rank tags slightly for single-line phone bar while preserving weapon flavor
      const compact = ev.text.replace(/\s*\([^)]*[♠♣♦♥]\)/g, '').replace(/\s*\[[^\]]*Chain[^\]]*\]/g, '');
      return compact.length <= 86 ? compact : `${compact.slice(0, 83).trimEnd()}…`;
    }
    const wName = run.weapon ? getCardFlavorName(run.weapon.card) : 'weapon';
    return ev.damage === 0
      ? `Cleanly slew ${name} with ${wName}!`
      : `Slew ${name} with ${wName} (-${ev.damage} HP).`;
  }
  if (ev.type === 'combat-bare') {
    if (ev.croupierPhaseShift) return ev.text;
    if (ev.shadowDodgeTriggered) return `Shadow Gambit! Slipped past a lethal blow from ${name} for 0 damage!`;
    if (ev.critTriggered) return `Loaded Dice Crit! Dropped ${name} barehanded for 0 damage!`;
    if (ev.gritTriggered) return `Scoundrel’s Grit defied a lethal blow from ${name} — clung to life at 1 HP!`;
    return `Fought ${name} barehanded (-${ev.damage} HP).`;
  }
  return ev.text || 'Choose a card from the encounter.';
}

function renderGameTable() {
  const run = appState.activeRun;
  if (!run) return;

  renderHud(dom.hudPanel, run, {
    numericFaceCards: Boolean(appState.profile.numericFaceCards),
    onReforge: () => {
      const res = useRunesmithReforge(appState.activeRun);
      if (!res.ok) return;
      appState.activeRun = res.state;
      saveLastPlayed(appState.activeRun);
      playSfx('unlock', appState.profile.soundEnabled);
      triggerHaptic(18, appState.profile.hapticsEnabled);
      showToast('Runesmith Reforge: MAX reset to ANY!');
      renderGameTable();
    },
    onInspectChain: () => openWeaponChainModal(run),
    onInspectWeaponMods: () => {
      if (!run.weapon) return;
      const base = run.weapon.card.baseValue ?? run.weapon.card.value;
      openModifierBreakdownModal(run, 'weapon', base, true);
    },
    onInspectAllMods: () => openRunModifiersModal(run),
  });

  const coach = getTutorialCoach(run);

  const remaining = getCardsRemainingCount(run);
  const clearedCount = Math.min(run.resolvedInRoom, 3);
  const cardsLeftToPlay = Math.max(0, 3 - clearedCount);
  const isLastPick = cardsLeftToPlay === 1 && run.deck.length > 0 && run.status === 'playing';
  const pipsHtml =
    run.deck.length > 0
      ? `<span class="meta-pips" title="${cardsLeftToPlay} card${cardsLeftToPlay === 1 ? '' : 's'} left to resolve in this encounter">${[0, 1, 2]
          .map(
            (i) =>
              `<span class="enc-pip ${i < cardsLeftToPlay ? 'filled' : ''} ${
                isLastPick && i === 0 ? 'is-last-pick' : ''
              }"></span>`
          )
          .join('')}</span>`
      : `<span class="meta-chip" style="color:var(--gold)">Final</span>`;
  const baseEventMsg = formatEventText(run.lastEvent, run);
  const eventMsg = isLastPick
    ? `${baseEventMsg} · 1 move left — the last card stays`
    : baseEventMsg;
  dom.eventText.classList.remove('is-scrolling');
  dom.eventText.innerHTML = `<span class="event-text-inner">${esc(eventMsg)}</span>`;

  // Stationary Gambler Deck Sight & Active Class/Daily Pact info chip!
  const suitSym = { spades: '♠', clubs: '♣', diamonds: '♦', hearts: '♥', shrine: '✦' };
  const gamblerPeekHtml =
    run.archetypeId === 'gambler' && Array.isArray(run.deck) && run.deck.length > 0 && run.status === 'playing'
      ? `<span class="meta-chip is-sight" title="Gambler Deck Sight: Next 2 cards">${run.deck
          .slice(0, 2)
          .map((c) => (c.type === 'shrine' ? '✦' : `${c.rank}${suitSym[c.suit] || ''}`))
          .join(' ')}</span>`
      : '';
  const activeArch = run.archetypeId ? getArchetypeById(run.archetypeId) : null;
  const activeArchShort = activeArch ? activeArch.name.replace(/^The /, '') : '';
  const activeModChipHtml = run.isDailyDeal
    ? `<button type="button" class="meta-chip is-mod-btn" data-action="inspect-run-mods" title="View Today's Daily Pact">${iconSvg('sun', 'meta-ico')} Pact</button>`
    : run.archetypeId && run.archetypeId !== 'scoundrel'
    ? `<button type="button" class="meta-chip is-mod-btn" data-action="inspect-run-mods" title="View Active Class: ${esc(activeArch?.name || '')}">${iconSvg(
        activeArch.icon,
        'meta-ico'
      )}<span class="mod-chip-label">${esc(activeArchShort)}</span></button>`
    : '';

  const activeBossPassive = getActiveRoomBossPassive(run);
  const bossInRoom = (run.room || []).find((c) => c && c.isBoss);
  setBossMusicTension(Boolean(bossInRoom && run.status === 'playing'));
  if (dom.gameView) {
    if (bossInRoom) {
      const d = getDungeonById(run.dungeonId);
      dom.gameView.dataset.bossAura = d?.biome || 'throne';
    } else {
      delete dom.gameView.dataset.bossAura;
    }
  }
  const activeBoonsCount = Array.isArray(run.activeBoons) ? run.activeBoons.length : 0;
  const boonChipHtml =
    activeBoonsCount > 0
      ? `<button type="button" class="meta-chip is-mod-btn" data-action="inspect-run-mods" title="View Active Shrine Boons">${iconSvg('sparkle', 'meta-ico')} ${activeBoonsCount}</button>`
      : '';
  if (dom.bossAuraBanner) {
    if (activeBossPassive) {
      dom.bossAuraBanner.hidden = false;
      let phasePipsHtml = '';
      if (bossInRoom && bossInRoom.bossId === 'grand-croupier') {
        const curPhase = Math.max(1, Math.min(3, Number(bossInRoom.croupierPhase || run.croupierPhase || 1)));
        const roman = curPhase === 3 ? 'III' : curPhase === 2 ? 'II' : 'I';
        phasePipsHtml = `<span class="croupier-phase-pips" aria-label="Phase ${roman} of 3">
          <span class="cp-pip ${curPhase >= 1 ? 'is-lit' : ''}">◆</span>
          <span class="cp-pip ${curPhase >= 2 ? 'is-lit' : ''}">◆</span>
          <span class="cp-pip ${curPhase >= 3 ? 'is-lit' : ''}">◆</span>
          <b>P${roman}</b>
        </span>`;
      }
      dom.bossAuraBanner.innerHTML = `
        <span class="boss-aura-tag">${iconSvg('crown', 'meta-ico')} ${esc(activeBossPassive.name)}</span>
        ${phasePipsHtml}
        <span class="boss-aura-text"><span class="boss-aura-text-inner">${esc(activeBossPassive.summary)}</span></span>
      `;
      dom.bossAuraBanner.onclick = () => openRunModifiersModal(run);
      const auraWrap = dom.bossAuraBanner.querySelector('.boss-aura-text');
      const auraInner = auraWrap?.querySelector('.boss-aura-text-inner');
      if (auraWrap && auraInner) {
        auraWrap.classList.remove('is-scrolling');
        requestAnimationFrame(() => {
          const overflow = auraInner.scrollWidth - auraWrap.clientWidth;
          if (overflow > 3) {
            auraWrap.style.setProperty('--ticker-dist', `-${overflow + 10}px`);
            auraWrap.style.setProperty('--ticker-dur', `${Math.max(5.5, Math.min(12, 3.6 + overflow / 30)).toFixed(2)}s`);
            auraWrap.classList.add('is-scrolling');
          }
        });
      }
    } else {
      dom.bossAuraBanner.hidden = true;
      dom.bossAuraBanner.innerHTML = '';
      dom.bossAuraBanner.onclick = null;
    }
  }
  const deckTrackerOn = appState.profile.deckTrackerEnabled !== false;
  const bd = getDeckBreakdown(run);

  if (dom.dockPips) {
    if (deckTrackerOn && !run.isTutorial) {
      const shrinePart =
        bd.shrines > 0 || (run.shrinePerWave || 0) > 0
          ? `<span class="ddc-cell is-shrine" title="Shrines left in deck">✦<b>${bd.shrines}</b></span>`
          : '';
      dom.dockPips.innerHTML = `
        <button type="button" class="dock-deck-counter ${shrinePart ? 'has-4' : 'has-3'}" data-action="inspect-deck" title="Tap for full Draw Pile breakdown (${bd.total} cards left)">
          <span class="ddc-cell is-mon" title="Monsters left in deck">♠♣<b>${bd.monsters}</b></span>
          <span class="ddc-cell is-wep" title="Weapons left in deck">♦<b>${bd.weapons}</b></span>
          <span class="ddc-cell is-pot" title="Potions left in deck">♥<b>${bd.potions}</b></span>
          ${shrinePart}
        </button>
      `;
      dom.dockPips.querySelector('[data-action="inspect-deck"]')?.addEventListener('click', () => {
        openDeckBreakdownModal(run);
      });
    } else {
      dom.dockPips.innerHTML = pipsHtml;
    }
  }

  dom.encounterMeta.innerHTML = run.isEndless
    ? `
      ${activeModChipHtml}
      ${gamblerPeekHtml}
      <span class="meta-chip endless-score-chip">${iconSvg('trophy', 'meta-ico')} ${Number(run.score || 0).toLocaleString()}</span>
      <button type="button" class="meta-chip is-deck-btn" data-action="inspect-journal" title="Open Field Journal">W${run.waveNumber || 1} · Enc ${run.roomNumber}</button>
    `
    : `
      ${activeModChipHtml}
      ${gamblerPeekHtml}
      <button type="button" class="meta-chip is-deck-btn" data-action="inspect-journal" title="Open Field Journal">Enc ${run.roomNumber}</button>
      ${
        !deckTrackerOn
          ? `<span class="meta-chip" id="deck-stack-chip">${iconSvg('cards', 'meta-ico')} ${run.deck.length}</span>`
          : ''
      }
    `;

  dom.encounterMeta.querySelectorAll('[data-action="inspect-run-mods"]').forEach((el) => {
    el.addEventListener('click', () => openRunModifiersModal(run));
  });
  dom.encounterMeta.querySelector('[data-action="inspect-journal"]')?.addEventListener('click', () => {
    openDungeonJournalModal(run);
  });
  dom.encounterMeta.querySelector('[data-action="inspect-deck"]')?.addEventListener('click', () => {
    openDeckBreakdownModal(run);
  });

  // Track newly discovered artwork for the Vault Codex (exact CODEX_ENTRIES IDs only)
  let discoveredChanged = false;
  let newlyDiscoveredName = '';
  if (!Array.isArray(appState.profile.discoveredArt)) appState.profile.discoveredArt = [];
  for (const c of run.room) {
    if (!c) continue;
    const p = getCardArtPath(c);
    const file = p ? p.split('/').pop() : null;
    const entry = c.isBoss
      ? CODEX_ENTRIES.find((e) => e.bossId && (e.bossId === c.bossId || e.bossId === run.boss?.id))
      : file
      ? CODEX_ENTRIES.find((e) => !e.bossId && (e.id === file || e.img === file))
      : null;
    const key = entry ? entry.id : file;
    if (key && !appState.profile.discoveredArt.includes(key)) {
      appState.profile.discoveredArt.push(key);
      discoveredChanged = true;
      if (!newlyDiscoveredName && entry?.name && !run.isTutorial) {
        newlyDiscoveredName = entry.name;
      }
    }
  }
  if (discoveredChanged) {
    saveProfile(appState.profile);
    if (newlyDiscoveredName && run.status === 'playing') {
      showCodexDiscoveryToast(newlyDiscoveredName);
    }
  }

  // Trigger dramatic Boss Entrance Banner + Deep War-Horn once per Boss card (supports every Endless Wave Boss!)
  const bossCard = run.room.find((c) => c && c.isBoss);
  if (bossCard && run.lastBossAnnouncedId !== bossCard.id && run.status === 'playing') {
    run.lastBossAnnouncedId = bossCard.id;
    saveLastPlayed(run);
    triggerBossEntrance(bossCard, run);
  }
  requestAnimationFrame(() => {
    const inner = dom.eventText.querySelector('.event-text-inner');
    if (!inner) return;
    const overflow = inner.scrollWidth - dom.eventText.clientWidth;
    if (overflow > 4) {
      dom.eventText.style.setProperty('--ticker-dist', `-${overflow + 10}px`);
      dom.eventText.style.setProperty('--ticker-dur', `${Math.max(5.5, Math.min(12, 3.6 + overflow / 32)).toFixed(2)}s`);
      dom.eventText.classList.add('is-scrolling');
    }
  });

  // Render or clear live Tutorial Coach Banner
  let coachEl = document.getElementById('tutorial-coach-banner');
  if (coach) {
    if (!coachEl) {
      coachEl = document.createElement('div');
      coachEl.id = 'tutorial-coach-banner';
      coachEl.className = 'tutorial-coach';
      dom.roomStage.parentNode.insertBefore(coachEl, dom.roomStage);
    }
    coachEl.innerHTML = `
      <div class="coach-step">${iconSvg('book', 'inline-ico')} ${esc(coach.step)}</div>
      <div class="coach-text">${esc(coach.text)}</div>
    `;
  } else if (coachEl) {
    coachEl.remove();
  }

  const slotsHtml = [];
  for (let i = 0; i < 4; i++) {
    const card = run.room[i];
    if (!card) {
      slotsHtml.push(`
        <div class="empty-slot" aria-label="Cleared slot">
          <div class="empty-slot-sigil" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="38" height="38">
              <path d="M32 6 L58 32 L32 58 L6 32 Z" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.55"/>
              <path d="M32 14 L50 32 L32 50 L14 32 Z" fill="none" stroke="currentColor" stroke-width="1" opacity="0.35"/>
              <path d="M32 22 L37 32 L32 42 L27 32 Z" fill="currentColor" opacity="0.32"/>
            </svg>
            <span>Cleared</span>
          </div>
        </div>
      `);
      continue;
    }

    const displayRank = appState.profile.numericFaceCards ? String(card.value) : card.rank;
    const cardName = getCardFlavorName(card);
    const isTutCard = Boolean(coach && coach.highlightCardId === card.id);
    const rarityTag = card.isBoss
      ? `${iconSvg('crown', 'badge-ico')} `
      : card.rarity === 'mythic'
      ? `${iconSvg('sparkle', 'badge-ico')} `
      : card.rarity === 'rare'
      ? `✦ `
      : '';
    const rarityCardCls = card.isBoss
      ? 'is-boss'
      : card.rarity === 'mythic'
      ? 'is-mythic'
      : card.rarity === 'rare'
      ? 'is-rare'
      : '';
    const rarityNameCls = card.isBoss
      ? 'is-boss-name'
      : card.rarity === 'mythic'
      ? 'is-mythic-name'
      : card.rarity === 'rare'
      ? 'is-rare-name'
      : '';

    if (card.type === 'monster') {
      const effPower = getEffectiveMonsterPower(run, card);
      const displayMonsterRank =
        effPower !== card.value
          ? `${effPower}`
          : displayRank;
      const canUseWep = canUseWeaponOnMonster(run.weapon, card, run.archetypeId, run);
      const wepDmg = canUseWep ? previewMonsterDamage(run, card, true) : null;
      const bareDmg = previewMonsterDamage(run, card, false);
      const runSkillsM = !run.puristMode && (!run.isDailyDeal || run.dailyFeaturedSkill) ? run.activeSkills || [] : [];
      const mMulti = isMulticlassState(run);
      const mRank = (id) => (runSkillsM.includes(id) ? Math.max(1, Number(run.skillRanks?.[id] || 1)) : 0);
      const hhRM = mRank('heavy-hand');
      const hasHeavyHand = hhRM > 0;
      const step = (run.archetypeId === 'brawler' ? 2 : 1) + (hhRM >= 3 ? 2 : hhRM > 0 ? 1 : 0) + (activeBossPassive?.extraMaxDecay || 0);
      const nextMax = Math.max(0, effPower - step);
      const curMax = getWeaponMaxTarget(run.weapon, run.archetypeId, run);
      const carryoverCls = run.carryoverCardId === card.id ? 'is-carryover' : '';

      // Per-card passive skill cues so players immediately see when a skill modifies this monster
      const cardSkillCues = [];
      if (canUseWep) {
        const hhThresh = hhRM >= 2 ? 9 : 10;
        if (hhRM > 0 && effPower >= hhThresh) {
          const hhAmt = hhRM === 3 ? (mMulti ? 2 : 4) : hhRM === 2 ? (mMulti ? 2 : 3) : (mMulti ? 1 : 2);
          cardSkillCues.push(`Heavy +${hhAmt}`);
        }
        const abRM = mRank('ambush-blade');
        if (abRM > 0 && (run.weaponStrikesThisRoom || 0) === 0) {
          const abAmt = abRM === 3 ? (mMulti ? 2 : 4) : abRM === 2 ? (mMulti ? 2 : 3) : (mMulti ? 1 : 2);
          cardSkillCues.push(`Ambush +${abAmt}`);
        }
        if ((run.salveNextStrikeBonus || 0) > 0) {
          cardSkillCues.push(`Salve +${run.salveNextStrikeBonus}`);
        }
      }
      if (mRank('warlord-bulwark') > 0 && (run.monsterHitsThisRoom || 0) === 0) {
        cardSkillCues.push('Bulwark');
      }
      const monsterSkillCueHtml =
        appState.profile.showCardSkillCues !== false && cardSkillCues.length > 0
          ? `<span class="card-skill-cue" title="Active skill modifiers on this target">✦ ${esc(cardSkillCues.slice(0, 2).join(' · '))}</span>`
          : '';

      const effectiveHp = run.hp + Math.max(0, run.overhealShield || 0);
      let wepMain = 'No Blade';
      let wepSub = 'Equip ♦';
      let wepClass = 'is-locked';
      let wepLethal = false;
      if (canUseWep) {
        wepLethal = wepDmg >= effectiveHp;
        wepMain = wepDmg === 0 ? 'Safe' : `-${wepDmg} HP`;
        wepSub = wepLethal ? 'Lethal' : `MAX→${nextMax}`;
        wepClass = wepLethal ? 'is-lethal' : wepDmg === 0 ? 'is-safe' : 'is-armed';
      } else if (run.weapon) {
        wepMain = `MAX ≤${curMax}`;
        wepSub = 'Too Strong';
      }

      const bareLethal = bareDmg >= effectiveHp;
      const bareMain = bareDmg === 0 ? 'Safe' : `-${bareDmg} HP`;
      const bareSub = bareLethal ? 'Lethal' : run.weapon ? 'Keep MAX' : 'Barehand';
      const pulseWep = isTutCard && coach.highlightAction === 'weapon';
      const pulseBare = isTutCard && coach.highlightAction === 'barehanded';

      const dealDelayStyle = carryoverCls ? '' : `style="--deal-delay:${i * 55}ms"`;

      slotsHtml.push(`
        <div
          class="play-card type-monster ${rarityCardCls} ${carryoverCls}"
          data-card-id="${esc(card.id)}"
          ${dealDelayStyle}
        >
          <div class="card-scene-wrap">
            ${getCardArtSvg(card)}
          </div>
          <div class="card-deck-frame" aria-hidden="true"></div>
          <div class="card-foil" aria-hidden="true"></div>

          <div class="card-top-overlay">
            <div class="card-power-shield ${effPower > card.value ? 'is-buffed' : ''}">
              <span class="card-power-num">${esc(displayMonsterRank)}</span>
              ${getSuitSvg(card.suit)}
            </div>
            <div class="card-top-right-col">
              <div class="card-top-name ${rarityNameCls}" title="${esc(cardName)}">
                <span class="card-top-name-inner">${rarityTag}${esc(cardName)}</span>
              </div>
              ${
                appState.profile.showDefeatedOnCards && appState.profile.showDefeatedOnCards !== 'off'
                  ? (() => {
                      const mode = appState.profile.showDefeatedOnCards === 'progress' ? 'progress' : 'count';
                      const cardArtPath = getCardArtPath(card);
                      const artFile = cardArtPath ? cardArtPath.split('/').pop() : null;
                      const entry = card.isBoss
                        ? CODEX_ENTRIES.find((e) => e.bossId && (e.bossId === card.bossId || e.bossId === run.boss?.id))
                        : artFile
                        ? CODEX_ENTRIES.find((e) => !e.bossId && (e.id === artFile || e.img === artFile))
                        : null;
                      const kills = entry ? (appState.profile.defeatedMonsters?.[entry.id] || 0) : 0;
                      const rarity = entry ? getCodexRarity(entry) : card.isBoss ? 'boss' : card.rarity || 'common';
                      const target = getMasteryTarget(rarity);
                      const isMastered = target > 0 && kills >= target;
                      const label =
                        mode === 'progress'
                          ? isMastered
                            ? `★ ${kills}/${target}`
                            : `${kills}/${target}`
                          : `×${kills}`;
                      return `<span class="card-defeated-badge ${isMastered && mode === 'progress' ? 'is-gilded' : ''}" title="Defeated ${kills}${mode === 'progress' ? ` / ${target} for Gilded` : '×'}">${esc(label)}</span>`;
                    })()
                  : ''
              }
              ${monsterSkillCueHtml}
            </div>
          </div>

          <div class="card-dual-actions">
            <button
              type="button"
              class="card-act-btn act-weapon ${wepClass} ${pulseWep ? 'tutorial-pulse' : ''}"
              data-card-id="${esc(card.id)}"
              data-mode="weapon"
              ${canUseWep ? '' : 'disabled'}
              aria-label="Fight ${esc(cardName)} with weapon (${esc(wepMain)}${wepLethal ? ' lethal' : ''})"
            >
              <span class="act-main">${iconSvg(wepLethal ? 'skull' : 'sword', 'act-ico')}${esc(wepMain)}</span>
              <span class="act-sub">${esc(wepSub)}</span>
            </button>
            <button
              type="button"
              class="card-act-btn act-bare ${bareLethal ? 'is-lethal' : ''} ${pulseBare ? 'tutorial-pulse' : ''}"
              data-card-id="${esc(card.id)}"
              data-mode="barehanded"
              aria-label="Fight ${esc(cardName)} barehanded (${esc(bareMain)}${bareLethal ? ' lethal' : ''})"
            >
              <span class="act-main">${iconSvg(bareLethal ? 'skull' : 'fist', 'act-ico')}${esc(bareMain)}</span>
              <span class="act-sub">${esc(bareSub)}</span>
            </button>
          </div>
        </div>
      `);
    } else {
      let statTone = 'tone-equip';
      let statHtml = '';
      if (card.type === 'shrine') {
        statTone = 'tone-safe';
        statHtml = `${iconSvg('sparkle', 'badge-ico')} Choose Blessing`;
      } else if (card.type === 'weapon') {
        const runSkills = !run.puristMode && (!run.isDailyDeal || run.dailyFeaturedSkill) ? run.activeSkills || [] : [];
        const isMulti = isMulticlassState(run);
        if (runSkills.includes('iron-knuckles')) {
          statTone = 'tone-heal';
          statHtml = `${iconSvg('fist', 'badge-ico')} Shatter (+${isMulti ? 1 : 2} HP)`;
        } else {
          const forgeBonus = runSkills.includes('bloodforged-edge') ? (isMulti ? 1 : 2) : 0;
          const temperedBonus = runSkills.includes('tempered-steel') && !isMulti ? 1 : 0;
          const salvePen = runSkills.includes('soothing-salve') ? -1 : 0;
          const netWepMod = forgeBonus + temperedBonus + salvePen;
          const hasHeavy = runSkills.includes('heavy-hand');
          const heavyTag = isMulti ? '+1*' : '+2*';
          const modChipHtml =
            netWepMod !== 0 || hasHeavy
              ? `<span class="mod-chip ${netWepMod < 0 ? 'is-neg' : 'is-pos'}" role="button" tabindex="0" data-mod-kind="weapon" data-mod-base="${card.value}" title="Tap to see modifier source">${netWepMod > 0 ? `+${netWepMod}` : netWepMod < 0 ? `${netWepMod}` : heavyTag}</span>`
              : '';
          statTone = 'tone-equip';
          statHtml = `${iconSvg('sword', 'badge-ico')} Equip · ${card.value}${modChipHtml}`;
        }
      } else if (card.type === 'potion') {
        const runSkills = !run.puristMode && (!run.isDailyDeal || run.dailyFeaturedSkill) ? run.activeSkills || [] : [];
        const isMulti = isMulticlassState(run);
        const pRank = (id) => (runSkills.includes(id) ? Math.max(1, Number(run.skillRanks?.[id] || 1)) : 0);
        const ddR = pRank('double-draught');
        const maxPotions = ddR >= 3 ? 99 : run.archetypeId === 'alchemist' || ddR > 0 ? 2 : 1;
        const oeR = pRank('overflow-elixir');
        const shieldCap = oeR === 3 ? (isMulti ? 6 : 10) : oeR === 2 ? (isMulti ? 5 : 8) : (isMulti ? 4 : 6);
        if (run.potionUsedThisRoom) {
          const pvR = pRank('panacea-vessel');
          const pvSalvage = pvR === 3 ? (isMulti ? 2 : 4) : pvR === 2 ? (isMulti ? 2 : 3) : pvR === 1 ? (isMulti ? 1 : 2) : 0;
          const salvageHeal =
            (!run.puristMode && (run.activeBoons || []).includes('boon-alchemist-residue') ? 2 : 0) + pvSalvage;
          if (salvageHeal > 0) {
            const healAmt = Math.min(run.maxHp - run.hp, salvageHeal);
            const overflowAmt =
              oeR > 0 && pvR === 0 && run.hp + salvageHeal > run.maxHp
                ? Math.min(shieldCap - (run.overhealShield || 0), run.hp + salvageHeal - run.maxHp)
                : 0;
            statTone = 'tone-heal';
            statHtml =
              healAmt > 0 && overflowAmt > 0
                ? `${iconSvg('heart', 'badge-ico')} Salvage +${healAmt} (+${overflowAmt} Shld)`
                : healAmt > 0
                ? `${iconSvg('heart', 'badge-ico')} Salvage +${healAmt} HP`
                : overflowAmt > 0
                ? `${iconSvg('shield', 'badge-ico')} Shield +${overflowAmt}`
                : `${iconSvg('heart', 'badge-ico')} Full HP`;
          } else {
            statTone = 'tone-wasted';
            statHtml = `Wasted (${maxPotions}/Enc)`;
          }
        } else {
          const archHealDelta = run.archetypeId === 'alchemist' ? -2 : 0;
          const btR = pRank('bitter-tonic');
          const bfR = pRank('bloodforged-edge');
          const abR = pRank('ambush-blade');
          const caR = pRank('crimson-alchemist');
          const rrR = pRank('runesmith-reforge');
          const ddBonus =
            ddR >= 2 && (run.potionsUsedThisRoom || 0) >= 1
              ? ddR >= 3 ? 3 : 2
              : 0;
          const skillHealDelta =
            (btR === 3 ? (isMulti ? 3 : 5) : btR === 2 ? (isMulti ? 3 : 4) : btR === 1 ? (isMulti ? 2 : 3) : 0) +
            ddBonus +
            (bfR >= 3 ? -3 : bfR > 0 ? -2 : 0) +
            (abR >= 2 ? -2 : abR === 1 ? -1 : 0) +
            (caR >= 2 ? -1 : 0) +
            (rrR >= 3 ? -1 : 0);
          const chaliceBonus = !run.puristMode && (run.activeBoons || []).includes('boon-sovereign-chalice') ? 2 : 0;
          const dailyHealBonus = run.dailyModifier?.potionBonus || 0;
          const bossPotionDelta = activeBossPassive?.potionDelta || 0;
          const sealPotionPen = run.sealMods?.potionPenalty || 0;
          const totalPotMod = archHealDelta + skillHealDelta + chaliceBonus + dailyHealBonus + bossPotionDelta - sealPotionPen;
          const rawHeal = activeBossPassive?.suppressPotions
            ? 1 + chaliceBonus
            : Math.max(1, card.value + totalPotMod);
          const healAmt = Math.min(run.maxHp - run.hp, rawHeal);
          const overflowAmt =
            oeR > 0 && run.hp + rawHeal > run.maxHp
              ? Math.min(shieldCap - (run.overhealShield || 0), run.hp + rawHeal - run.maxHp)
              : 0;
          const potModChip =
            !activeBossPassive?.suppressPotions && totalPotMod !== 0
              ? `<span class="mod-chip ${totalPotMod < 0 ? 'is-neg' : 'is-pos'}" role="button" tabindex="0" data-mod-kind="potion" data-mod-base="${card.value}" title="Tap to see modifier source">${totalPotMod > 0 ? `+${totalPotMod}` : `${totalPotMod}`}</span>`
              : '';
          statTone = 'tone-heal';
          statHtml =
            healAmt > 0 && overflowAmt > 0
              ? `${iconSvg('heart', 'badge-ico')} +${card.value}${potModChip} (+${overflowAmt} Shld)`
              : healAmt > 0
              ? `${iconSvg('heart', 'badge-ico')} Heal ${card.value}${potModChip}`
              : overflowAmt > 0
              ? `${iconSvg('shield', 'badge-ico')} Shield +${overflowAmt}`
              : `${iconSvg('heart', 'badge-ico')} Full HP`;
        }
      }

      const carryoverCls = run.carryoverCardId === card.id ? 'is-carryover' : '';
      const dealDelayStyle = carryoverCls ? '' : `style="--deal-delay:${i * 55}ms"`;
      slotsHtml.push(`
        <button
          type="button"
          class="play-card type-${card.type} ${isTutCard ? 'tutorial-pulse' : ''} ${carryoverCls}"
          data-card-id="${esc(card.id)}"
          data-mode="single"
          ${dealDelayStyle}
          aria-label="${esc(cardName)} ${esc(displayRank)} ${esc(card.suit)}"
        >
          <div class="card-scene-wrap">
            ${getCardArtSvg(card)}
          </div>
          <div class="card-deck-frame" aria-hidden="true"></div>
          <div class="card-foil" aria-hidden="true"></div>

          <div class="card-top-overlay">
            <div class="card-power-shield">
              <span class="card-power-num">${esc(displayRank)}</span>
              ${getSuitSvg(card.suit)}
            </div>
            <div class="card-top-name" title="${esc(cardName)}"><span class="card-top-name-inner">${esc(cardName)}</span></div>
          </div>

          <div class="card-bottom-banner">
            <span class="card-stat-line ${statTone}">${statHtml}</span>
          </div>
        </button>
      `);
    }
  }

  dom.roomStage.innerHTML = slotsHtml.join('');

  // Auto-scroll any overflowing card title ribbon (e.g., long Boss names like "The Bell-Toller Seraph")
  renderTabletSidebars(run);

  requestAnimationFrame(() => {
    dom.roomStage.querySelectorAll('.card-top-name').forEach((wrap) => {
      const inner = wrap.querySelector('.card-top-name-inner');
      if (!inner) return;
      wrap.classList.remove('is-scrolling');
      const overflow = inner.scrollWidth - wrap.clientWidth;
      if (overflow > 3) {
        wrap.style.setProperty('--ticker-dist', `-${overflow + 8}px`);
        wrap.style.setProperty('--ticker-dur', `${Math.max(4.6, Math.min(10, 2.8 + overflow / 26)).toFixed(2)}s`);
        wrap.classList.add('is-scrolling');
      }
    });
  });
  preloadUpcomingCards(run);

  let suppressCardClickUntil = 0;

  // Tablet Landscape: mouse hover updates the live Vault Codex Inspector immediately
  // (Never run on touch pointerenter — iPadOS/Safari swallows the tap click if pointerenter mutates the DOM!)
  dom.roomStage.querySelectorAll('[data-card-id]').forEach((cardEl) => {
    cardEl.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (window.innerWidth < 1024 || window.innerWidth <= window.innerHeight) return;
      const cid = cardEl.dataset.cardId;
      const found = run.room.find((c) => c && c.id === cid);
      if (found) {
        appState.tabletInspectCard = found;
        renderTabletCodexPanel(run);
      }
    });
  });

  // Wire clickable modifier breakdown chips on cards (stop propagation so card isn't played)
  dom.roomStage.querySelectorAll('.mod-chip[data-mod-kind]').forEach((chip) => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      suppressCardClickUntil = Date.now() + 250;
      openModifierBreakdownModal(run, chip.dataset.modKind, Number(chip.dataset.modBase || 0), false);
    });
  });

  // Wire single-action cards (weapons, potions, shrines)
  dom.roomStage.querySelectorAll('button.play-card[data-card-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (e.target.closest('.mod-chip')) return;
      if (Date.now() < suppressCardClickUntil) {
        e.preventDefault();
        return;
      }
      const rect = btn.getBoundingClientRect();
      lastTapCoords = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      handleCardTap(btn.dataset.cardId, 'single');
    });
  });

  // Wire dual-action monster buttons (Weapon vs Barehanded directly on each monster card!)
  dom.roomStage.querySelectorAll('.card-act-btn[data-card-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (Date.now() < suppressCardClickUntil) {
        e.preventDefault();
        return;
      }
      if (btn.disabled) return;
      const cardEl = btn.closest('.play-card') || btn;
      const rect = cardEl.getBoundingClientRect();
      lastTapCoords = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      handleCardTap(btn.dataset.cardId, btn.dataset.mode);
    });
  });

  // Wire Long-Press (380ms) & Desktop Right-Click on any card to inspect Bestiary/Armory Lore & Boss Passive!
  dom.roomStage.querySelectorAll('.play-card[data-card-id]').forEach((cardEl) => {
    let holdTimer = null;
    let inspectedThisPress = false;
    let startX = 0;
    let startY = 0;
    const cancelHold = () => {
      cardEl.classList.remove('is-holding');
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
    };
    const triggerInspect = () => {
      if (inspectedThisPress) return;
      inspectedThisPress = true;
      cancelHold();
      const card = (appState.activeRun?.room || []).find((c) => c && c.id === cardEl.dataset.cardId);
      if (!card) return;
      suppressCardClickUntil = Date.now() + 550;
      playSfx('card', appState.profile.soundEnabled);
      triggerHaptic(18, appState.profile.hapticsEnabled);
      if (window.innerWidth >= 1024 && window.innerWidth > window.innerHeight && dom.tabletCodexPanel) {
        appState.tabletInspectCard = card;
        appState.tabletRightTab = 'inspect';
        renderTabletCodexPanel(appState.activeRun);
      } else {
        openCardInspectModal(card, appState.activeRun);
      }
    };
    cardEl.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      if (e.target.closest('.mod-chip') || e.target.closest('.card-act-btn')) return;
      inspectedThisPress = false;
      startX = e.clientX;
      startY = e.clientY;
      cancelHold();
      cardEl.classList.add('is-holding');
      holdTimer = setTimeout(() => {
        holdTimer = null;
        triggerInspect();
      }, 380);
    });
    cardEl.addEventListener('pointermove', (e) => {
      if (!holdTimer) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 18) {
        cancelHold();
      }
    });
    cardEl.addEventListener('pointerup', cancelHold);
    cardEl.addEventListener('pointercancel', cancelHold);
    cardEl.addEventListener('pointerleave', cancelHold);
    cardEl.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      triggerInspect();
    });
  });

  // 3D Balatro-style tilt on all cards (mouse only so touch taps stay rock-solid)
  dom.roomStage.querySelectorAll('.play-card').forEach((cardEl) => {
    cardEl.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = cardEl.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      cardEl.style.transform = `rotateY(${(px * 12).toFixed(1)}deg) rotateX(${(-py * 12).toFixed(1)}deg) scale(1.015)`;
    });
    cardEl.addEventListener('pointerleave', () => {
      cardEl.style.transform = '';
    });
  });

  // Bottom bar: Menu + Undo + Slide-to-Flee (click button on PC)
  const fleeAllowed = canFlee(run);
  updateSlideFleeState(fleeAllowed, run);
}

const isDesktopLayout = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(min-width: 860px) and (min-height: 560px) and (orientation: landscape)').matches;

const isFleeClickButton = () => {
  const mode = appState.profile?.fleeControlMode || 'auto';
  if (mode === 'button') return true;
  if (mode === 'slide') return false;
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches && isDesktopLayout();
};

function updateSlideFleeState(fleeAllowed, run) {
  const desktop = isFleeClickButton();
  const isShadowstepReady = Boolean(
    fleeAllowed &&
      run.fledLastRoom &&
      !run.puristMode &&
      Array.isArray(run.activeBoons) &&
      run.activeBoons.includes('boon-shadowstep') &&
      !run.shadowstepUsed
  );
  dom.slideFlee.classList.toggle('disabled', !fleeAllowed);
  dom.slideFlee.classList.toggle('is-click-btn', desktop);
  dom.slideFlee.classList.toggle('is-shadowstep', isShadowstepReady);
  dom.slideFlee.setAttribute('role', desktop ? 'button' : 'slider');
  dom.slideFlee.setAttribute(
    'aria-label',
    isShadowstepReady ? 'Shadowstep Flee' : desktop ? 'Flee Encounter' : 'Slide to Flee'
  );
  dom.slideFlee.setAttribute('aria-disabled', String(!fleeAllowed));
  dom.slideFleeThumb.style.transition = 'transform 0.22s ease';
  dom.slideFleeFill.style.transition = 'width 0.22s ease';
  dom.slideFleeThumb.style.transform = 'translateX(0px)';
  dom.slideFleeFill.style.width = '0%';
  dom.slideFleeThumb.innerHTML = iconSvg('flee', 'btn-ico');

  if (fleeAllowed) {
    if (isShadowstepReady) {
      dom.slideFleeLabel.innerHTML = desktop
        ? `${iconSvg('flee', 'btn-ico')}<span>Shadowstep Flee</span>`
        : `<span>Shadowstep Flee</span><span class="slide-chevrons" aria-hidden="true"><span>›</span><span>›</span><span>›</span></span>`;
    } else {
      dom.slideFleeLabel.innerHTML = desktop
        ? `${iconSvg('flee', 'btn-ico')}<span>Flee Encounter</span>`
        : `<span>Slide to Flee</span><span class="slide-chevrons" aria-hidden="true"><span>›</span><span>›</span><span>›</span></span>`;
    }
  } else {
    const bossNoFlee = Boolean(getActiveRoomBossPassive(run)?.noFlee);
    const reason =
      run.archetypeId === 'runesmith' || run.dailyModifier?.noFlee
        ? 'No Flee'
        : bossNoFlee
        ? 'Boss · No Flee'
        : run.fledLastRoom
        ? 'Fled Last Room'
        : 'In Combat';
    dom.slideFleeLabel.innerHTML = `<span>${reason}</span>`;
  }

  // Sync 1-Step Undo Dock Button (disabled in Hardcore, Ranked Daily Deals & Unbound Rift, or when toggled off)
  if (dom.btnTableUndo) {
    const isRankedMode = Boolean(run.isDailyDeal || run.isEndless);
    const allowUndo = !isRankedMode && !run.hardcoreRun && appState.profile.allowUndo !== false;
    dom.btnTableUndo.style.display = allowUndo ? '' : 'none';
    dom.btnTableUndo.disabled = !allowUndo || !appState.undoSnapshot || run.status !== 'playing';
  }
}

let bossBannerTimer = null;
function triggerBossEntrance(bossCard, run) {
  playSfx('boss', appState.profile.soundEnabled);
  triggerHaptic([45, 55, 75], appState.profile.hapticsEnabled);
  const artSrc = getCardArtPath(bossCard);
  const matchedDungeon = bossCard.bossId
    ? DUNGEONS.find((d) => d.boss && d.boss.id === bossCard.bossId)
    : null;
  const currentDungeon = getDungeonById(run.dungeonId);
  const fallbackQuote =
    bossCard.bossQuote ||
    matchedDungeon?.boss?.quote ||
    run.boss?.quote ||
    'Your fate is sealed.';
  const title =
    bossCard.bossTitle ||
    matchedDungeon?.boss?.title ||
    run.boss?.title ||
    'Dungeon Sovereign';
  const accent = matchedDungeon?.accent || currentDungeon?.accent || '#d45064';
  const passive = getActiveRoomBossPassive(run);
  const playerName = (appState.profile.playerName || '').trim() || 'Knave';
  const dialogue = getBossDialogue(bossCard.bossId, bossCard.bossName, fallbackQuote, bossCard.croupierPhase || 1);

  if (appState.profile.bossCinematicsEnabled !== false) {
    appState.cinematicActive = true;
    syncFxPause();
    playBossEntranceCinematic({
      bossName: bossCard.bossName || 'Dungeon Boss',
      bossTitle: title,
      quote: resolveDialogue(dialogue.intro, playerName),
      choices: dialogue.choices.map((line) => resolveDialogue(line, playerName)),
      heardChoices: bossCard.bossId && Array.isArray(appState.profile.bossFinalWords?.[bossCard.bossId])
        ? appState.profile.bossFinalWords[bossCard.bossId]
        : [],
      playerName,
      artSrc,
      power: bossCard.value,
      wave: run.isEndless ? run.waveNumber || run.wave || 1 : null,
      accent,
      passive,
      onChoose: (choiceIdx) => {
        run.bossDialogueChoice = choiceIdx;
        run.bossDialogueBossId = bossCard.bossId || null;
        recordJournalBossDialogue(run, {
          bossName: bossCard.bossName || 'Dungeon Boss',
          intro: resolveDialogue(dialogue.intro, playerName),
          playerName,
          reply: resolveDialogue(dialogue.choices[choiceIdx] || dialogue.choices[0], playerName),
        });
        saveLastPlayed(run);
        playSfx('card', appState.profile.soundEnabled);
        appState.cinematicActive = false;
        syncFxPause();
      },
    });
    return;
  }

  if (!dom.bossEntrance) return;
  dom.bossEntrance.innerHTML = `
    <div class="boss-entrance-card">
      <img class="boss-entrance-portrait" src="${esc(artSrc)}" alt="${esc(bossCard.bossName || 'Boss')}" />
      <div class="boss-entrance-info">
        <div class="boss-entrance-kicker">${iconSvg('crown', 'inline-ico')} BOSS ENCOUNTER</div>
        <div class="boss-entrance-name">${esc(bossCard.bossName || 'Dungeon Boss')}</div>
        <div class="boss-entrance-title">${esc(title)}</div>
        <div class="boss-entrance-quote">“${esc(resolveDialogue(dialogue.intro, playerName))}”</div>
        ${
          passive
            ? `<div class="boss-entrance-passive">${iconSvg('sparkle', 'inline-ico')} <strong>${esc(passive.name)}:</strong> ${esc(passive.summary)}</div>`
            : ''
        }
      </div>
    </div>
  `;
  dom.bossEntrance.classList.add('show');
  clearTimeout(bossBannerTimer);
  bossBannerTimer = setTimeout(() => {
    dom.bossEntrance.classList.remove('show');
  }, 3000);
}

function triggerBossDefeatCinematic(bossCard, run, onDone) {
  const artSrc = getCardArtPath(bossCard);
  const matchedDungeon = bossCard.bossId
    ? DUNGEONS.find((d) => d.boss && d.boss.id === bossCard.bossId)
    : null;
  const currentDungeon = getDungeonById(run.dungeonId);
  const title =
    bossCard.bossTitle ||
    matchedDungeon?.boss?.title ||
    run.boss?.title ||
    'Dungeon Sovereign';
  const accent = matchedDungeon?.accent || currentDungeon?.accent || '#eab95c';
  const playerName = (appState.profile.playerName || '').trim() || 'Knave';
  const dialogue = getBossDialogue(bossCard.bossId, bossCard.bossName, bossCard.bossQuote);
  const idx =
    run.bossDialogueBossId === (bossCard.bossId || null) && typeof run.bossDialogueChoice === 'number'
      ? run.bossDialogueChoice
      : 0;
  const chosenLine = resolveDialogue(dialogue.choices[idx] || dialogue.choices[0], playerName);
  const defeatReply = resolveDialogue(dialogue.defeatReplies[idx] || dialogue.defeatReplies[0], playerName);
  recordJournalBossDefeat(run, {
    bossName: bossCard.bossName || 'Dungeon Boss',
    defeatReply,
  });
  if (bossCard.bossId) {
    if (!appState.profile.bossFinalWords || typeof appState.profile.bossFinalWords !== 'object') {
      appState.profile.bossFinalWords = {};
    }
    const heard = Array.isArray(appState.profile.bossFinalWords[bossCard.bossId])
      ? appState.profile.bossFinalWords[bossCard.bossId]
      : [];
    if (!heard.includes(idx)) {
      heard.push(idx);
      appState.profile.bossFinalWords[bossCard.bossId] = heard;
      saveProfile(appState.profile);
    }
  }
  saveLastPlayed(run);

  appState.cinematicActive = true;
  syncFxPause();
  const isUnmaskBoss = bossCard.bossId === 'crimson-scoundrel';
  const unmaskPortraitSrc = isUnmaskBoss ? `./${getKnavePortrait(appState.profile.selectedPortrait).src}` : '';
  playBossDefeatCinematic({
    bossName: bossCard.bossName || 'Dungeon Boss',
    bossTitle: title,
    playerName,
    chosenLine,
    defeatReply,
    artSrc,
    unmaskPortraitSrc,
    accent,
    continueLabel: run.status === 'won' ? 'Claim Victory ›' : 'Continue Descent ›',
    onFinish: () => {
      appState.cinematicActive = false;
      syncFxPause();
      if (typeof onDone === 'function') onDone();
    },
  });
}

function handleUndo() {
  if (!appState.activeRun || appState.activeRun.status !== 'playing') return;
  if (
    appState.activeRun.isDailyDeal ||
    appState.activeRun.isEndless ||
    appState.activeRun.hardcoreRun ||
    appState.profile.allowUndo === false ||
    !appState.undoSnapshot
  ) {
    return;
  }
  appState.activeRun = { ...appState.undoSnapshot, usedUndo: true };
  appState.undoSnapshot = null;
  saveLastPlayed(appState.activeRun);
  playSfx('undo', appState.profile.soundEnabled);
  triggerHaptic(10, appState.profile.hapticsEnabled);
  renderGameTable();
  showToast('Undid last move');
}

function wireSlideToFlee() {
  let dragging = false;
  let startX = 0;
  let maxTravel = 0;
  let currentX = 0;

  const getMaxTravel = () => {
    const trackW = dom.slideFlee.clientWidth;
    const thumbW = dom.slideFleeThumb.clientWidth || 44;
    return Math.max(1, trackW - thumbW - 8);
  };

  const onDown = (e) => {
    if (isFleeClickButton()) return;
    if (!appState.activeRun || !canFlee(appState.activeRun)) return;
    dragging = true;
    startX = e.clientX;
    maxTravel = getMaxTravel();
    currentX = 0;
    dom.slideFlee.classList.add('dragging');
    dom.slideFleeThumb.style.transition = 'none';
    dom.slideFleeFill.style.transition = 'none';
    dom.slideFlee.setPointerCapture?.(e.pointerId);
  };

  const onMove = (e) => {
    if (!dragging) return;
    currentX = Math.max(0, Math.min(maxTravel, e.clientX - startX));
    const pct = Math.round((currentX / maxTravel) * 100);
    const thumbW = dom.slideFleeThumb.clientWidth || 44;
    dom.slideFleeThumb.style.transform = `translateX(${currentX}px)`;
    dom.slideFleeFill.style.width = `${Math.round(currentX + thumbW * 0.55)}px`;
    dom.slideFlee.setAttribute('aria-valuenow', String(pct));
  };

  const resetThumb = () => {
    dom.slideFleeThumb.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)';
    dom.slideFleeFill.style.transition = 'width 0.24s cubic-bezier(0.22, 1, 0.36, 1)';
    dom.slideFleeThumb.style.transform = 'translateX(0px)';
    dom.slideFleeFill.style.width = '0px';
    dom.slideFlee.setAttribute('aria-valuenow', '0');
  };

  const onUp = (e) => {
    if (!dragging) return;
    dragging = false;
    dom.slideFlee.classList.remove('dragging');
    try {
      dom.slideFlee.releasePointerCapture?.(e.pointerId);
    } catch {}
    const ratio = currentX / maxTravel;
    resetThumb();
    if (ratio >= 0.76) {
      handleFlee();
    }
  };

  dom.slideFlee.addEventListener('pointerdown', onDown);
  dom.slideFlee.addEventListener('pointermove', onMove);
  dom.slideFlee.addEventListener('pointerup', onUp);
  dom.slideFlee.addEventListener('pointercancel', onUp);
  dom.slideFlee.addEventListener('lostpointercapture', () => {
    if (!dragging) return;
    dragging = false;
    dom.slideFlee.classList.remove('dragging');
    resetThumb();
  });
  dom.slideFlee.addEventListener('click', () => {
    if (!isFleeClickButton()) return;
    if (!appState.activeRun || !canFlee(appState.activeRun)) return;
    handleFlee();
  });

  const mq = window.matchMedia('(min-width: 860px) and (min-height: 560px) and (orientation: landscape)');
  mq.addEventListener?.('change', () => {
    if (appState.activeRun && appState.view === 'game') {
      updateSlideFleeState(canFlee(appState.activeRun), appState.activeRun);
    }
  });
}

function handleCardTap(cardId, mode = 'weapon') {
  const run = appState.activeRun;
  if (!run || run.status !== 'playing') return;
  const card = run.room.find((c) => c && c.id === cardId);
  if (!card) return;

  if (card.type === 'shrine') {
    playSfx('unlock', appState.profile.soundEnabled);
    const renderShrine = () => {
      const boonOffers = getShrineBoonOffers(run, run.boonRerollCount || 0);
      const rerollsLeft = Number(run.boonRerollsLeft ?? (run.boonRerollAvailable ? 1 : 0));
      renderShrineModal({
        bodyEl: dom.modalBody,
        runState: run,
        boonOffers,
        rerollsLeft: boonOffers.length > 0 ? rerollsLeft : 0,
        onRerollBoons: () => {
          const left = Number(run.boonRerollsLeft ?? (run.boonRerollAvailable ? 1 : 0));
          if (left <= 0) return;
          run.boonRerollsLeft = left - 1;
          run.boonRerollAvailable = run.boonRerollsLeft > 0;
          run.boonRerollCount = (run.boonRerollCount || 0) + 1;
          saveLastPlayed(run);
          playSfx('card', appState.profile.soundEnabled);
          renderShrine();
        },
        onChoose: (shrineChoice, boonId, replaceBoonId = null) => {
          closeModal();
          executeCard(cardId, { shrineChoice, boonId, replaceBoonId });
        },
      });
    };
    openModal('shrine', 'Sanctuary Shrine', renderShrine);
    return;
  }

  const useWeapon = mode === 'weapon' && canUseWeaponOnMonster(run.weapon, card, run.archetypeId, run);
  executeCard(cardId, { mode: useWeapon ? 'weapon' : 'barehanded' });
}

function executeCard(cardId, options) {
  const run = appState.activeRun;
  if (!run || run.status !== 'playing') return;

  const prevWave = run.waveNumber || 1;
  const prevSnapshot = JSON.parse(JSON.stringify(run));
  const foundCard = run.room.find((c) => c && c.id === cardId);
  if (foundCard) appState.tabletInspectCard = foundCard;

  const result = resolveCard(run, cardId, options);
  if (!result.ok) return;

  // Disallow undoing after a room advances (3rd card deals 3 new cards — prevents peek-and-rewind cheese!)
  appState.undoSnapshot = result.state.status === 'playing' && !result.roomAdvanced ? prevSnapshot : null;
  appState.activeRun = result.state;
  // Equipping a new weapon resets stance back to Armed
  if (result.state.lastEvent?.type === 'weapon') {
    appState.barehandedMode = false;
  }
  saveLastPlayed(appState.activeRun);

  const ev = result.state.lastEvent;
  const { x, y } = lastTapCoords;
  if (ev?.type === 'shrine-heal') {
    playSfx('potion', appState.profile.soundEnabled);
    triggerHaptic([15, 25, 20], appState.profile.hapticsEnabled);
    fx.spawnBurst(x, y, 'potion');
    if (ev.deltaHp > 0) pulseHeal();
    spawnFloatingCallout(x, y, 'FULL HP!', 'safe');
  } else if (ev?.type === 'shrine-boon') {
    playSfx('unlock', appState.profile.soundEnabled);
    triggerHaptic([15, 25, 20], appState.profile.hapticsEnabled);
    fx.spawnBurst(x, y, 'weapon');
    const b = getBoonById(ev.boonId);
    spawnFloatingCallout(x, y, b ? `BOON: ${b.name}` : 'BOON CLAIMED!', 'chain');
  } else if (ev?.type === 'shrine-reforge') {
    playSfx('weapon', appState.profile.soundEnabled);
    triggerHaptic([15, 25, 20], appState.profile.hapticsEnabled);
    fx.spawnBurst(x, y, 'weapon');
    spawnFloatingCallout(x, y, 'REFORGED!', 'weapon');
  } else if (ev?.type === 'weapon') {
    playSfx('weapon', appState.profile.soundEnabled);
    triggerHaptic(35, appState.profile.hapticsEnabled);
    pulseWeapon();
    fx.spawnBurst(x, y, 'weapon');
    spawnFloatingCallout(x, y, `DEF/ATK ${ev.card.value}`, 'weapon');
  } else if (ev?.type === 'potion') {
    playSfx('potion', appState.profile.soundEnabled);
    triggerHaptic(35, appState.profile.hapticsEnabled);
    fx.spawnBurst(x, y, 'potion');
    if (ev.deltaHp > 0) pulseHeal();
    if (ev.fizzled) {
      spawnFloatingCallout(x, y, `FIZZLED · +${ev.deltaHp} HP`, 'wasted');
      showBuffTriggerBanner('Loaded Dice · Potion Fizzled', `+${ev.deltaHp} HP`, 'warn');
    } else if (ev.text && /salvaged/i.test(ev.text)) {
      spawnFloatingCallout(x, y, ev.deltaHp > 0 ? `SALVAGE +${ev.deltaHp} HP` : 'SALVAGED!', 'heal');
      showBuffTriggerBanner('Panacea Vessel', ev.deltaHp > 0 ? `Salvaged +${ev.deltaHp} HP` : 'Salvaged into Shield', 'heal');
    } else {
      spawnFloatingCallout(x, y, ev.deltaHp > 0 ? `+${ev.deltaHp} HP` : 'FULL HP', 'heal');
    }
  } else if (ev?.type === 'potion-wasted') {
    playSfx('wasted', appState.profile.soundEnabled);
    spawnFloatingCallout(x, y, 'WASTED', 'wasted');
  } else if (ev?.type === 'combat-weapon') {
    recordMonsterDefeat(ev.card);
    if (!result.state.isTutorial && result.state.hp > 0 && result.state.weapon?.card) {
      const styleId = getWeaponCardStyle(result.state.weapon.card);
      if (styleId) {
        if (!Array.isArray(result.state.pendingStyleKills)) {
          result.state.pendingStyleKills = [];
        }
        result.state.pendingStyleKills.push(styleId);
        saveLastPlayed(result.state);
      }
    }
    playSfx('slash', appState.profile.soundEnabled);
    fx.spawnBurst(x, y, ev.isBoss ? 'boss' : 'slash');
    const ptsTag = result.state.isEndless && ev.killPoints ? ` · +${ev.killPoints}` : '';
    if (ev.damage > 0) {
      setTimeout(() => playSfx('hit', appState.profile.soundEnabled), 90);
      pulseDamage(ev.damage >= 8 || ev.isBoss);
      spawnFloatingCallout(x, y, `-${ev.damage} HP${ptsTag}`, 'dmg');
    } else {
      triggerHaptic(35, appState.profile.hapticsEnabled);
      spawnFloatingCallout(x, y, ev.vampHeal > 0 ? 'SLAIN · +1 HP!' : `SLAIN!${ptsTag}`, 'safe');
      if (ev.vampHeal > 0) pulseHeal();
    }
    if (ev.croupierPhaseShift) {
      fx.spawnBurst(x, y, 'boss');
      playSfx('boss', appState.profile.soundEnabled);
      triggerHaptic([45, 55, 85], appState.profile.hapticsEnabled);
      if (dom.gameView) {
        dom.gameView.classList.remove('croupier-phase-flash');
        void dom.gameView.offsetWidth;
        dom.gameView.classList.add('croupier-phase-flash');
        setTimeout(() => dom.gameView?.classList.remove('croupier-phase-flash'), 650);
      }
      const pLabel =
        ev.croupierPhaseShift === 2 ? 'PHASE II · THE BURNED RAISE!' : 'PHASE III · THE FINAL ALL-IN!';
      spawnFloatingCallout(x, Math.max(90, y - 48), pLabel, 'chain');
      showToast(ev.text);
    }
    if (ev.critTriggered) {
      fx.spawnBurst(x, y, 'weapon');
      setTimeout(() => {
        playSfx('unlock', appState.profile.soundEnabled);
        triggerHaptic(28, appState.profile.hapticsEnabled);
        spawnFloatingCallout(x, Math.max(90, y - 42), 'LOADED DICE · CRIT!', 'chain');
        showBuffTriggerBanner('Loaded Dice · Critical Hit!', '0 Damage Taken', 'gold');
      }, 90);
    }
    if (ev.vampHeal > 0 && !ev.critTriggered && !ev.gritTriggered && !ev.shadowDodgeTriggered) {
      showBuffTriggerBanner('Crimson Alchemist', `Restored +${ev.vampHeal} HP`, 'heal');
    }
    if (ev.shadowDodgeTriggered) {
      fx.spawnBurst(x, y, 'boss');
      setTimeout(() => {
        playSfx('unlock', appState.profile.soundEnabled);
        triggerHaptic([30, 40, 60], appState.profile.hapticsEnabled);
        spawnFloatingCallout(x, Math.max(90, y - 40), 'SHADOW GAMBIT · DODGED!', 'chain');
        showBuffTriggerBanner('Shadow Gambit · Lethal Hit Dodged!', '0 Damage Taken', 'gold');
      }, 100);
    }
    if (ev.gritTriggered) {
      fx.spawnBurst(x, y, 'boss');
      setTimeout(() => {
        playSfx('unlock', appState.profile.soundEnabled);
        triggerHaptic([35, 50, 70], appState.profile.hapticsEnabled);
        spawnFloatingCallout(x, Math.max(90, y - 40), 'SCOUNDREL’S GRIT · 1 HP!', 'chain');
        showBuffTriggerBanner('Scoundrel’s Grit · Defied Death!', 'Clung to life at 1 HP', 'gold');
      }, 110);
    }
    if (ev.chainBonus > 0 && ev.weaponChain >= 2) {
      setTimeout(() => {
        playSfx('unlock', appState.profile.soundEnabled);
        spawnFloatingCallout(
          x,
          Math.max(90, y - 34),
          `${ev.weaponChain}× BLADE CHAIN +${ev.chainBonus}!`,
          'chain'
        );
      }, 140);
    }
  } else if (ev?.type === 'combat-bare') {
    recordMonsterDefeat(ev.card);
    playSfx('hit', appState.profile.soundEnabled);
    fx.spawnBurst(x, y, ev.gritTriggered || ev.shadowDodgeTriggered ? 'boss' : 'hit');
    if (!ev.shadowDodgeTriggered) pulseDamage(ev.damage >= 8 || ev.isBoss);
    const ptsTag = result.state.isEndless && ev.killPoints ? ` · +${ev.killPoints}` : '';
    spawnFloatingCallout(
      x,
      y,
      ev.shadowDodgeTriggered ? 'SHADOW GAMBIT · DODGED!' : `-${ev.damage} HP${ptsTag}`,
      ev.shadowDodgeTriggered ? 'chain' : 'dmg'
    );
    if (ev.critTriggered) {
      playSfx('unlock', appState.profile.soundEnabled);
      triggerHaptic(28, appState.profile.hapticsEnabled);
      spawnFloatingCallout(x, Math.max(90, y - 42), 'LOADED DICE · CRIT!', 'chain');
      showBuffTriggerBanner('Loaded Dice · Critical Hit!', '0 Damage Taken', 'gold');
    }
    if (ev.shadowDodgeTriggered) {
      playSfx('unlock', appState.profile.soundEnabled);
      triggerHaptic([30, 40, 60], appState.profile.hapticsEnabled);
      showBuffTriggerBanner('Shadow Gambit · Lethal Hit Dodged!', '0 Damage Taken', 'gold');
    }
    if (ev.gritTriggered) {
      setTimeout(() => {
        playSfx('unlock', appState.profile.soundEnabled);
        triggerHaptic([35, 50, 70], appState.profile.hapticsEnabled);
        spawnFloatingCallout(x, Math.max(90, y - 40), 'SCOUNDREL’S GRIT · 1 HP!', 'chain');
        showBuffTriggerBanner('Scoundrel’s Grit · Defied Death!', 'Clung to life at 1 HP', 'gold');
      }, 110);
    }
    if (ev.vampHeal > 0 && !ev.critTriggered && !ev.gritTriggered && !ev.shadowDodgeTriggered) {
      showBuffTriggerBanner('Crimson Alchemist', `Restored +${ev.vampHeal} HP`, 'heal');
    }
  }

  if (result.state.isEndless && result.state.hp > 0 && (result.state.waveNumber || 1) > prevWave) {
    const banked = bankPendingBestiaryKills(result.state);
    const styleBanked = bankPendingStyleKills(result.state);
    const newWaveContracts = evaluateContracts(appState.profile, result.state, getDungeonById(result.state.dungeonId));
    saveProfile(appState.profile);
    saveLastPlayed(result.state);
    playSfx('win', appState.profile.soundEnabled);
    triggerHaptic([30, 40, 60], appState.profile.hapticsEnabled);
    showWaveClearBanner(prevWave, result.state.waveNumber, {
      bestiaryCount: banked.count,
      styleCount: styleBanked.count,
      newlyGilded: banked.newlyGilded,
      newTitle: newWaveContracts.find((c) => c.reward && c.reward.startsWith('Title:'))?.reward || '',
    });
  }

  renderGameTable();

  const bossSlainNow =
    (ev?.type === 'combat-weapon' || ev?.type === 'combat-bare') &&
    ev.isBoss &&
    !ev.croupierPhaseShift &&
    result.state.hp > 0;

  if (bossSlainNow && appState.profile.bossCinematicsEnabled !== false) {
    triggerBossDefeatCinematic(ev.card, result.state, () => {
      if (result.state.status !== 'playing') {
        handleRunFinished(result.state);
      }
    });
    return;
  }

  if (result.state.status !== 'playing') {
    if (bossSlainNow && result.state.status === 'won') {
      // Brief celebratory boss-shatter beat before Victory modal opens
      fx.spawnBurst(window.innerWidth / 2, window.innerHeight * 0.45, 'boss');
      setTimeout(() => {
        if (appState.activeRun && appState.activeRun.status === 'won') {
          handleRunFinished(appState.activeRun);
        }
      }, 600);
      return;
    }
    handleRunFinished(result.state);
  }
}

let buffBannerEl = null;
let buffBannerTimer = null;
function showBuffTriggerBanner(title, detail, tone = 'gold') {
  if (typeof document === 'undefined' || !title) return;
  if (!buffBannerEl) {
    buffBannerEl = document.createElement('div');
    buffBannerEl.className = 'buff-trigger-banner';
    buffBannerEl.setAttribute('role', 'status');
    document.body.appendChild(buffBannerEl);
  }
  buffBannerEl.className = `buff-trigger-banner tone-${tone}`;
  buffBannerEl.innerHTML = `<span class="btb-title">✦ ${esc(title)}</span>${
    detail ? `<span class="btb-detail">${esc(detail)}</span>` : ''
  }`;
  void buffBannerEl.offsetWidth;
  buffBannerEl.classList.add('is-visible');
  clearTimeout(buffBannerTimer);
  buffBannerTimer = setTimeout(() => {
    buffBannerEl?.classList.remove('is-visible');
  }, 2100);
}

let codexToastEl = null;
let codexToastTimer = null;
function showCodexDiscoveryToast(entryName) {
  if (typeof document === 'undefined' || !entryName) return;
  if (!codexToastEl) {
    codexToastEl = document.createElement('div');
    codexToastEl.className = 'codex-discovery-toast';
    codexToastEl.setAttribute('role', 'status');
    document.body.appendChild(codexToastEl);
  }
  codexToastEl.innerHTML = `<span class="cdt-kicker">✦ Compendium</span><strong>${esc(entryName)}</strong>`;
  codexToastEl.classList.add('is-visible');
  clearTimeout(codexToastTimer);
  codexToastTimer = setTimeout(() => {
    codexToastEl?.classList.remove('is-visible');
  }, 2600);
}

function recordMonsterDefeat(card) {
  if (!card || !appState.activeRun || appState.activeRun.hp <= 0) return;
  const p = getCardArtPath(card);
  const file = p ? p.split('/').pop() : null;
  if (!Array.isArray(appState.activeRun.pendingSlainKeys)) {
    appState.activeRun.pendingSlainKeys = [];
  }
  const entry = card.isBoss
    ? CODEX_ENTRIES.find((e) => e.bossId && (e.bossId === card.bossId || e.bossId === appState.activeRun?.boss?.id))
    : file
    ? CODEX_ENTRIES.find((e) => !e.bossId && (e.id === file || e.img === file))
    : null;
  const key = entry ? entry.id : file;
  if (key) appState.activeRun.pendingSlainKeys.push(key);
  saveLastPlayed(appState.activeRun);
}

function bankPendingBestiaryKills(runState) {
  const keys = Array.isArray(runState?.pendingSlainKeys) ? runState.pendingSlainKeys : [];
  if (!keys.length) return { count: 0, newlyGilded: [] };
  if (!appState.profile.defeatedMonsters || typeof appState.profile.defeatedMonsters !== 'object') {
    appState.profile.defeatedMonsters = {};
  }
  const newlyGilded = [];
  let count = 0;
  for (const key of keys) {
    const entry = CODEX_ENTRIES.find((e) => e.id === key);
    const target = entry ? getMasteryTarget(getCodexRarity(entry)) : null;
    const prev = appState.profile.defeatedMonsters[key] || 0;
    const next = prev + 1;
    appState.profile.defeatedMonsters[key] = next;
    count += 1;
    if (entry && target && prev < target && next >= target && !newlyGilded.includes(entry.name)) {
      newlyGilded.push(entry.name);
    }
  }
  runState.pendingSlainKeys = [];
  return { count, newlyGilded };
}

function bankPendingStyleKills(runState) {
  const styles = Array.isArray(runState?.pendingStyleKills) ? runState.pendingStyleKills : [];
  if (!styles.length) return { count: 0 };
  if (!appState.profile.weaponStyleKills || typeof appState.profile.weaponStyleKills !== 'object') {
    appState.profile.weaponStyleKills = {};
  }
  for (const styleId of styles) {
    if (!styleId) continue;
    appState.profile.weaponStyleKills[styleId] = (Number(appState.profile.weaponStyleKills[styleId]) || 0) + 1;
  }
  const count = styles.length;
  runState.pendingStyleKills = [];
  return { count };
}

let waveBannerTimer = null;
function showWaveClearBanner(clearedWave, nextWave, info = {}) {
  if (!dom.gameView) return;
  dom.gameView.querySelector('.wave-clear-banner')?.remove();
  if (waveBannerTimer) clearTimeout(waveBannerTimer);
  const parts = [];
  if (info.bestiaryCount > 0) parts.push(`+${info.bestiaryCount} Bestiary`);
  if (info.styleCount > 0) parts.push(`+${info.styleCount} Weapon Mastery`);
  if (info.newlyGilded?.length) parts.push(`Gilded: ${info.newlyGilded[0]}`);
  if (info.newTitle) parts.push(`Unlocked ${info.newTitle}`);
  const subText = parts.length ? parts.join(' · ') : `Entering Wave ${nextWave}`;
  const el = document.createElement('div');
  el.className = 'wave-clear-banner';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = `
    <div class="wave-clear-kicker">UNBOUND RIFT · WAVE ${clearedWave} CLEARED</div>
    <div class="wave-clear-title">Entering Wave ${nextWave}</div>
    <div class="wave-clear-sub">${esc(subText)}</div>
  `;
  dom.gameView.appendChild(el);
  waveBannerTimer = setTimeout(() => {
    el.classList.add('is-fading');
    setTimeout(() => el.remove(), 420);
  }, 2600);
}

let heavyHitTimer = null;
let hudShakeTimer = null;
let hudHealTimer = null;
let hudWeaponTimer = null;
function pulseDamage(heavy = false) {
  triggerHaptic(heavy ? [55, 40, 75] : 40, appState.profile.hapticsEnabled);
  dom.hudPanel.classList.remove('shake-hit');
  void dom.hudPanel.offsetWidth;
  dom.hudPanel.classList.add('shake-hit');
  clearTimeout(hudShakeTimer);
  hudShakeTimer = setTimeout(() => {
    dom.hudPanel?.classList.remove('shake-hit');
  }, 360);
  if (heavy && dom.gameView) {
    dom.gameView.classList.remove('heavy-hit-flash');
    void dom.gameView.offsetWidth;
    dom.gameView.classList.add('heavy-hit-flash');
    clearTimeout(heavyHitTimer);
    heavyHitTimer = setTimeout(() => {
      dom.gameView?.classList.remove('heavy-hit-flash');
    }, 380);
  }
}

function pulseHeal() {
  dom.hudPanel.classList.remove('pulse-heal');
  void dom.hudPanel.offsetWidth;
  dom.hudPanel.classList.add('pulse-heal');
  clearTimeout(hudHealTimer);
  hudHealTimer = setTimeout(() => {
    dom.hudPanel?.classList.remove('pulse-heal');
  }, 650);
}

function pulseWeapon() {
  dom.hudPanel.classList.remove('pulse-weapon');
  void dom.hudPanel.offsetWidth;
  dom.hudPanel.classList.add('pulse-weapon');
  clearTimeout(hudWeaponTimer);
  hudWeaponTimer = setTimeout(() => {
    dom.hudPanel?.classList.remove('pulse-weapon');
  }, 520);
}

function animateCardsToDeck(onDone) {
  const deckChip = document.getElementById('deck-stack-chip');
  const cards = [...dom.roomStage.querySelectorAll('.play-card')];
  if (!deckChip || cards.length === 0) {
    onDone();
    return;
  }

  const target = deckChip.getBoundingClientRect();
  const tx = target.left + target.width / 2;
  const ty = target.top + target.height / 2;

  cards.forEach((cardEl, idx) => {
    const r = cardEl.getBoundingClientRect();
    const ghost = cardEl.cloneNode(true);
    ghost.className = 'flying-card-ghost';
    ghost.style.left = `${r.left}px`;
    ghost.style.top = `${r.top}px`;
    ghost.style.width = `${r.width}px`;
    ghost.style.height = `${r.height}px`;
    ghost.style.transform = 'translate(0, 0) scale(1) rotate(0deg)';
    ghost.style.opacity = '1';
    document.body.appendChild(ghost);
    cardEl.style.opacity = '0';

    const dx = tx - (r.left + r.width / 2);
    const dy = ty - (r.top + r.height / 2);
    const rot = (idx % 2 === 0 ? -1 : 1) * (10 + idx * 3);

    setTimeout(() => {
      ghost.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(0.14) rotate(${rot}deg)`;
      ghost.style.opacity = '0.25';
    }, 20 + idx * 55);

    setTimeout(() => {
      ghost.remove();
      const chip = document.getElementById('deck-stack-chip');
      if (chip) {
        chip.classList.remove('deck-pulse');
        void chip.offsetWidth;
        chip.classList.add('deck-pulse');
      }
    }, 380 + idx * 55);
  });

  setTimeout(onDone, 360);
}

function handleFlee() {
  if (!appState.activeRun) return;
  const res = fleeRoom(appState.activeRun);
  if (!res.ok) return;
  // Disallow undoing a Flee so players cannot peek at the next 4 cards and rewind!
  appState.undoSnapshot = null;
  const usedShadowstep = Boolean(res.state.lastEvent?.usedShadowstep);
  playSfx(usedShadowstep ? 'unlock' : 'flee', appState.profile.soundEnabled);
  triggerHaptic(usedShadowstep ? [18, 30, 24] : 14, appState.profile.hapticsEnabled);
  fx.spawnBurst(window.innerWidth / 2, window.innerHeight * 0.55, usedShadowstep ? 'boss' : 'flee');
  spawnFloatingCallout(
    window.innerWidth / 2,
    window.innerHeight * 0.5,
    usedShadowstep ? 'SHADOWSTEP CLOAK!' : 'RETURNED TO DECK',
    usedShadowstep ? 'chain' : 'wasted'
  );
  if (usedShadowstep) {
    showToast('Shadowstep Cloak: Slipped past a second encounter! (1× charge spent)');
  }

  animateCardsToDeck(() => {
    appState.activeRun = res.state;
    saveLastPlayed(appState.activeRun);
    renderGameTable();
  });
}

function handleRunFinished(runState) {
  const beforeUnlocks = getUnlockedSnapshot(appState.profile);
  const wasCh2UnlockedBefore = isChapter2Unlocked(appState.profile);
  const wasCh3UnlockedBefore = isChapter3Unlocked(appState.profile);

  let bankedMastery = { count: 0, newlyGilded: [] };
  if (runState.status === 'won') {
    if (runState.isTutorial) {
      appState.profile.tutorialCompleted = true;
      appState.profile.tutorialPrompted = true;
    } else {
      bankedMastery = bankPendingBestiaryKills(runState);
      bankPendingStyleKills(runState);
      appState.profile.dungeonsCleared = (appState.profile.dungeonsCleared || 0) + 1;
      if (!appState.profile.clearedDungeonIds.includes(runState.dungeonId)) {
        appState.profile.clearedDungeonIds.push(runState.dungeonId);
      }
      if (runState.boss && runState.bossDefeated) {
        if (!appState.profile.bossesDefeated.includes(runState.boss.id)) {
          appState.profile.bossesDefeated.push(runState.boss.id);
        }
      }
      if (runState.sovereignSeal > 0) {
        const sealRes = recordSealDungeonClear(appState.profile, runState.dungeonId, runState.sovereignSeal);
        if (sealRes.advancedToSeal > 0) {
          const sObj = getSovereignSealByLevel(sealRes.advancedToSeal);
          showToast(`Sovereign Seal ${sObj ? sObj.roman : sealRes.advancedToSeal} Mastered!`);
        }
      }
      if (runState.archetypeId) {
        if (!Array.isArray(appState.profile.archetypesWon)) appState.profile.archetypesWon = [];
        if (!appState.profile.archetypesWon.includes(runState.archetypeId)) {
          appState.profile.archetypesWon.push(runState.archetypeId);
        }
        if (runState.dungeonId && !runState.isEndless) {
          if (
            !appState.profile.dungeonArchetypeClears ||
            typeof appState.profile.dungeonArchetypeClears !== 'object'
          ) {
            appState.profile.dungeonArchetypeClears = {};
          }
          const list = Array.isArray(appState.profile.dungeonArchetypeClears[runState.dungeonId])
            ? appState.profile.dungeonArchetypeClears[runState.dungeonId]
            : [];
          if (!list.includes(runState.archetypeId)) {
            list.push(runState.archetypeId);
          }
          appState.profile.dungeonArchetypeClears[runState.dungeonId] = list;
        }
      }
      if (runState.isDailyDeal && runState.dailyDateKey) {
        const shieldRes = recordDailyDealWin(appState.profile, runState.dailyDateKey, runState.score);
        if (shieldRes?.shieldUsed) {
          setTimeout(() => showToast(`Streak Shield saved your ${appState.profile.dailyStreak}-day streak!`), 900);
        } else if (shieldRes?.earnedShield) {
          setTimeout(() => showToast('Earned +1 Daily Streak Shield!'), 900);
        }
      }
    }
    playSfx('win', appState.profile.soundEnabled);
    triggerHaptic([30, 40, 60], appState.profile.hapticsEnabled);
  } else {
    playSfx('lose', appState.profile.soundEnabled);
    triggerHaptic([50, 50, 80], appState.profile.hapticsEnabled);
  }

  appState.profile.lifetimeMonstersSlain =
    (appState.profile.lifetimeMonstersSlain || 0) + (runState.monstersSlain || 0);
  const dungeonObj = getDungeonById(runState.dungeonId);
  let goldEarned = calculateGoldReward(runState);
  if (goldEarned > 0) {
    appState.profile.gold = (appState.profile.gold || 0) + goldEarned;
  }
  const beforeLvProg = getLevelProgress(appState.profile.xp || 0);
  const xpEarned = calculateRunXp(runState);
  if (xpEarned > 0) {
    appState.profile.xp = (appState.profile.xp || 0) + xpEarned;
  }
  const afterLvProg = getLevelProgress(appState.profile.xp || 0);
  const leveledUpTo = afterLvProg.level > beforeLvProg.level ? afterLvProg.level : null;
  const levelUnlockNotes = [];
  if (leveledUpTo) {
    if (beforeLvProg.level < 2 && afterLvProg.level >= 2) {
      levelUnlockNotes.push('Vesper’s Shop unlocked — spend Gold on Provisions & Shrine Buffs!');
    }
    if (beforeLvProg.level < 3 && afterLvProg.level >= 3) {
      levelUnlockNotes.push('Skill Tree & Slot 1 unlocked — tap your Portrait to spend your Skill Point!');
    }
    if (beforeLvProg.level < 5 && afterLvProg.level >= 5) {
      levelUnlockNotes.push('Daily Deal & Weekly Bounties unlocked on the World Map!');
    }
    if (beforeLvProg.level < 6 && afterLvProg.level >= 6) {
      levelUnlockNotes.push('2nd Active Skill Slot unlocked — Multiclassing is now open!');
    }
    if (beforeLvProg.level < 11 && afterLvProg.level >= 11) {
      levelUnlockNotes.push('3rd Active Skill Slot unlocked — full endgame builds ready!');
    }
    setTimeout(() => playSfx('unlock', appState.profile.soundEnabled), 420);
  }
  updateDockPortraitButton();
  const newContracts = evaluateContracts(appState.profile, runState, dungeonObj);
  const weeklyResult = evaluateWeeklyBounties(appState.profile, runState, dungeonObj);
  if ((weeklyResult.newlyCompleted || []).length > 0) {
    const bountyGold = weeklyResult.newlyCompleted.length * 30 + (weeklyResult.earnedCrown ? 75 : 0);
    const bountyXp = weeklyResult.newlyCompleted.length * 40;
    appState.profile.gold = (appState.profile.gold || 0) + bountyGold;
    appState.profile.xp = (appState.profile.xp || 0) + bountyXp;
    goldEarned += bountyGold;
    xpEarned += bountyXp;
    setTimeout(() => {
      showToast(
        weeklyResult.earnedCrown
          ? `Weekly Crown Earned! +${bountyGold} G · +${bountyXp} XP`
          : `Weekly Bounty Cleared! +${bountyGold} G · +${bountyXp} XP`
      );
    }, 650);
  }
  if (newContracts.length > 0 || weeklyResult.newlyCompleted.length > 0) {
    setTimeout(() => playSfx('unlock', appState.profile.soundEnabled), 500);
  }

  // Build encouraging "Progress Saved" lines for Defeat modal
  const defeatProgressLines = [];
  if (runState.status !== 'won' && !dungeonObj?.isTutorial) {
    if (goldEarned > 0) {
      defeatProgressLines.push(`+${goldEarned} Gold earned for Vesper’s Shop (${(appState.profile.gold || 0).toLocaleString()} Gold total)`);
    }
    for (const prog of weeklyResult.progressed || []) {
      defeatProgressLines.push(`Weekly Bounty — ${prog.bounty.name}: ${prog.current}/${prog.target}`);
    }
    if ((runState.monstersSlain || 0) > 0) {
      defeatProgressLines.push(
        runState.isEndless
          ? `Cleared waves kept their Bestiary & Weapon Mastery kills · +${runState.monstersSlain} added to Knave’s Record`
          : `Conquer the dungeon to bank Bestiary & Weapon Mastery kills · +${runState.monstersSlain} added to Knave’s Record`
      );
    }
  }

  if (appState.profile.bestScore === null || runState.score > appState.profile.bestScore) {
    appState.profile.bestScore = runState.score;
  }

  let endlessMeta = null;
  if (runState.isEndless) {
    endlessMeta = recordEndlessRun(appState.profile, runState);
  }

  // Forward verified ranked scores to Google Play Games Services when active
  if ((runState.isDailyDeal && runState.status === 'won') || runState.isEndless) {
    submitRankedScore(runState).catch(() => {});
  }

  saveProfile(appState.profile);

  const afterUnlocks = getUnlockedSnapshot(appState.profile);
  const newUnlocks = [...afterUnlocks].filter((u) => !beforeUnlocks.has(u));
  if (newUnlocks.length > 0) {
    setTimeout(() => playSfx('unlock', appState.profile.soundEnabled), 350);
  }

  const justUnlockedCh2 = !wasCh2UnlockedBefore && isChapter2Unlocked(appState.profile);
  const justUnlockedCh3 = !wasCh3UnlockedBefore && isChapter3Unlocked(appState.profile);

  let gearDrop = null;
  if (runState.status === 'won' && !runState.isTutorial && !runState.isDailyDeal) {
    const rolled = rollDungeonGearDrop(appState.profile, runState.seed || '');
    if (rolled) {
      if (!Array.isArray(appState.profile.ownedGear)) appState.profile.ownedGear = [];
      if (!appState.profile.ownedGear.includes(rolled.id)) {
        appState.profile.ownedGear.push(rolled.id);
        gearDrop = rolled;
      }
    }
  }

  let newlyGildedDungeon = false;
  if (
    runState.status === 'won' &&
    !runState.isTutorial &&
    !runState.isEndless &&
    !runState.isDailyDeal &&
    !runState.puristMode &&
    (runState.shrinelessChallenge || (runState.shrinesUsed || 0) === 0)
  ) {
    const dObj = getDungeonById(runState.dungeonId);
    const ch = dObj?.chapter || 1;
    const bosses = Array.isArray(appState.profile.bossesDefeated) ? appState.profile.bossesDefeated : [];
    const chGildedUnlocked =
      (ch === 1 && bosses.includes('crimson-scoundrel')) ||
      (ch === 2 && bosses.includes('dealer-of-fates')) ||
      (ch === 3 && bosses.includes('grand-croupier'));
    if (chGildedUnlocked) {
      if (!Array.isArray(appState.profile.gildedDungeonIds)) appState.profile.gildedDungeonIds = [];
      if (!appState.profile.gildedDungeonIds.includes(runState.dungeonId)) {
        appState.profile.gildedDungeonIds.push(runState.dungeonId);
        newlyGildedDungeon = true;
        // First-time Shrineless Gilded bonus (+40 G!)
        appState.profile.gold = (appState.profile.gold || 0) + 40;
        goldEarned += 40;
      }
    }
  }

  const sealTrialInfo =
    runState.sovereignSeal > 0 && !runState.isEndless
      ? (() => {
          const sealObj = getSovereignSealByLevel(runState.sovereignSeal);
          if (!sealObj) return null;
          const clearedIds = getSealTrialClearedIds(appState.profile, sealObj.level);
          const isTrialDungeon = (sealObj.trialDungeons || []).includes(runState.dungeonId);
          const sealCompleted = (sealObj.trialDungeons || []).every((id) => clearedIds.includes(id));
          const remainingNames = (sealObj.trialDungeons || [])
            .filter((id) => !clearedIds.includes(id))
            .map((id) => getDungeonById(id)?.name || id);
          return {
            sealObj,
            trialCleared: runState.status === 'won' && isTrialDungeon,
            sealCompleted,
            remainingNames,
          };
        })()
      : null;

  const showResultModal = () => {
    appState.resultReturnFn = showResultModal;
    openModal(
      'result',
      runState.isEndless ? 'Endless Descent' : runState.status === 'won' ? 'Victory' : 'Defeat',
      () => {
        renderResultModal({
          bodyEl: dom.modalBody,
          runState,
          goldEarned,
          xpEarned,
          leveledUpTo,
          xpProgress: afterLvProg,
          levelUnlockNotes,
          newUnlocks,
          newContracts,
          weeklyResult,
          bankedMastery,
          sealTrialInfo,
          newlyGildedDungeon,
          gearDrop,
          defeatProgressLines,
          endlessBoard: endlessMeta?.board || null,
          endlessEntryId: endlessMeta?.entryId || null,
          isNewEndlessRecord: Boolean(endlessMeta?.isNewRecord),
          onOpenJournal: () => openDungeonJournalModal(runState, showResultModal),
          onInspectContract: (contract) => {
            playSfx('card', appState.profile.soundEnabled);
            openModal('contract-detail', 'Mastery Completed', () => {
              dom.modalBody.innerHTML = `
                <div class="rule-block">
                  <h3>${iconSvg('trophy', 'inline-ico')} ${esc(contract.name)} <span class="contract-tier-tag" style="margin-left:6px;">${esc(contract.tier)}</span></h3>
                  <p>${esc(contract.desc)}</p>
                  ${
                    contract.reward
                      ? `<div class="contract-reward-tag">${iconSvg('gift', 'inline-ico')} Unlocked: ${esc(contract.reward)}</div>`
                      : ''
                  }
                </div>
                <button type="button" class="primary-btn" data-action="back-result" style="width:100%;">
                  ${iconSvg('undo', 'btn-ico')} Back to Run Summary
                </button>
              `;
              dom.modalBody.querySelector('[data-action="back-result"]')?.addEventListener('click', () => {
                showResultModal();
              });
            });
          },
          onPlayAgain: () => {
            appState.resultReturnFn = null;
            closeModal();
            if (runState.isDailyDeal) {
              const cfg = getDailyDealConfig(runState.dailyDateKey || undefined);
              startNewDungeon(cfg.dungeonId, cfg.seed, { dailyDeal: cfg });
            } else {
              startNewDungeon(runState.dungeonId, generateRandomSeed());
            }
          },
          onRetrySameSeed: () => {
            appState.resultReturnFn = null;
            closeModal();
            startNewDungeon(runState.dungeonId, runState.seed);
          },
          onReturnMap: () => {
            appState.resultReturnFn = null;
            closeModal();
          if (runState.status === 'won' && runState.dungeonId === 'croupier-table') {
            if (appState.profile.musicEnabled) startBackgroundMusic('croupier');
            playStoryCinematic({
              scenes: CHAPTER3_EPILOGUE,
              finishLabel: 'Return to Crossroads',
              onFinish: () => {
                appState.activeChapter = 3;
                appState.selectedDungeonId = 'croupier-table';
                setView('map');
              },
            });
            return;
          }
          if (justUnlockedCh3) {
            if (appState.profile.musicEnabled) startBackgroundMusic('opera');
            playStoryCinematic({
              scenes: CHAPTER3_CINEMATIC_SCENES,
              finishLabel: 'Enter Chapter 3',
              onFinish: () => {
                appState.activeChapter = 3;
                appState.selectedDungeonId = 'gilded-opera';
                appState.profile.lastMapChapter = 3;
                appState.profile.lastMapDungeonId = 'gilded-opera';
                saveProfile(appState.profile);
                setView('map');
                showToast('Chapter 3 Unlocked: The Burned Court!');
              },
            });
            return;
          }
          if (justUnlockedCh2) {
            // Play Chapter 2 continuation cinematic, then slide map up to Chapter 2!
            if (appState.profile.musicEnabled) startBackgroundMusic('throne');
            playStoryCinematic({
              scenes: CHAPTER2_CINEMATIC_SCENES,
              finishLabel: 'Enter Chapter 2',
              onFinish: () => {
                appState.activeChapter = 1;
                appState.selectedDungeonId = 'obsidian-throne';
                setView('map');
                setTimeout(() => {
                  const track = dom.mapView.querySelector('.map-slider-track');
                  if (track) {
                    track.classList.remove('is-ch1');
                    track.classList.add('is-ch2');
                  }
                  setTimeout(() => {
                    appState.activeChapter = 2;
                    appState.selectedDungeonId = 'gate-of-oaths';
                    renderCurrentView();
                    showToast('Chapter 2 Unlocked: The Eclipse Road!');
                  }, 640);
                }, 380);
              },
            });
          } else {
            setView('map');
          }
        },
      onShareResult: async (btn) => {
        btn.disabled = true;
        const orig = btn.innerHTML;
        btn.textContent = 'Rendering...';
        const res = await shareRunResult(runState);
        btn.disabled = false;
        btn.innerHTML = orig;
        if (res.ok) {
          showToast(
            res.method === 'native'
              ? 'Shared run card!'
              : 'Saved share card PNG & copied summary!'
          );
        }
      },
    });
  });
  };
  showResultModal();
}

// ---------------- Pop-Up Game Menu ----------------
function renderPopupMenu() {
  const soundOn = appState.profile.soundEnabled;
  const musicOn = appState.profile.musicEnabled;
  const undoOn = appState.profile.allowUndo !== false;
  const puristOn = Boolean(appState.profile.puristMode);
  const numericOn = Boolean(appState.profile.numericFaceCards);
  const inActiveDungeon = Boolean(appState.activeRun && appState.activeRun.status === 'playing');
  const strictNoQuickSave = Boolean(
    inActiveDungeon && (appState.activeRun.isDailyDeal || appState.activeRun.hardcoreRun)
  );
  const canQuickSave = inActiveDungeon && !strictNoQuickSave;
  const hasQuickSave = Boolean(loadQuickSave()) && !strictNoQuickSave;
  const tab = ['play', 'knave', 'progress', 'customize', 'settings'].includes(appState.menuTab)
    ? appState.menuTab
    : 'play';

  const menuTabsHtml = [
    { id: 'play', label: 'Play' },
    { id: 'knave', label: 'Skills' },
    { id: 'progress', label: 'Progress' },
    { id: 'customize', label: 'Customize' },
    { id: 'settings', label: 'Settings' },
  ]
    .map(
      (t) =>
        `<button type="button" class="seg-tab ${t.id === tab ? 'active' : ''}" data-menu-tab="${t.id}">${esc(t.label)}</button>`
    )
    .join('');

  const discoveredSet = new Set(appState.profile.discoveredArt || []);
  const defeatedBossSet = new Set(appState.profile.bossesDefeated || []);
  const codexFoundCount = CODEX_ENTRIES.filter(
    (e) => discoveredSet.has(e.id) || (e.bossId && defeatedBossSet.has(e.bossId))
  ).length;
  const unlockedDecks = CARD_DECKS.filter((d) => isUnlocked(d.unlock, appState.profile)).length;
  const unlockedBgs = BACKGROUNDS.filter((b) => isUnlocked(b.unlock, appState.profile)).length;
  const unlockedHuds = HUD_THEMES.filter((h) => isUnlocked(h.unlock, appState.profile)).length;
  const unlockedTracks = SOUNDTRACKS.filter((s) => isSoundtrackUnlocked(s.id, appState.profile)).length;

  const wbState = ensureWeeklyBountiesState(appState.profile);
  const wbList = getWeeklyBounties(wbState.weekKey);
  const wbDone = wbList.filter((b) => (wbState.completed || []).includes(b.id)).length;

  let bodyHtml = '';
  if (tab === 'knave') {
    bodyHtml = buildKnaveSkillTreeHtml({
      profile: appState.profile,
      selectedSkillId: appState.selectedSkillId || 'heavy-hand',
      inspectedRank: appState.inspectedSkillRank || null,
      skillPopoverOpen: Boolean(appState.skillPopoverOpen),
      inActiveDungeon,
      activeRunSkills: inActiveDungeon ? appState.activeRun.activeSkills || [] : null,
      activeRunSkillRanks: inActiveDungeon ? appState.activeRun.skillRanks || null : null,
    });
  } else if (tab === 'play') {
    bodyHtml = `
      <div class="popup-grid-2">
        <button type="button" class="popup-item" data-menu="quicksave" ${canQuickSave ? '' : 'disabled'}>
          ${iconSvg('bolt', 'menu-ico')}
          <span>Quick Save</span>
        </button>
        <button type="button" class="popup-item" data-menu="quickload" ${hasQuickSave ? '' : 'disabled'}>
          ${iconSvg('play', 'menu-ico')}
          <span>Quick Load</span>
        </button>
      </div>
      <div class="popup-grid-2">
        <button type="button" class="popup-item" data-menu="save">
          ${iconSvg('save', 'menu-ico')}
          <span>Save</span>
        </button>
        <button type="button" class="popup-item" data-menu="load">
          ${iconSvg('cards', 'menu-ico')}
          <span>Load</span>
        </button>
      </div>
      <div class="popup-divider"></div>
      <button type="button" class="popup-item" data-menu="map">
        ${iconSvg('map', 'menu-ico')}
        <span>World Map</span>
      </button>
      <button type="button" class="popup-item" data-menu="vesper">
        ${iconSvg('book', 'menu-ico')}
        <span>Vesper’s Ledger</span>
        <span class="menu-pill is-gold">${hasVesperNews(appState.profile) ? 'New' : 'Shop & Quest'}</span>
      </button>
      ${
        inActiveDungeon
          ? `<button type="button" class="popup-item danger-item" data-menu="abandon-run">
               ${iconSvg('skull', 'menu-ico')}
               <span>Abandon Run</span>
             </button>`
          : ''
      }
      ${
        isDailyUnlocked(appState.profile)
          ? `<button type="button" class="popup-item" data-menu="daily">
               ${iconSvg('sun', 'menu-ico')}
               <span>Daily Deal</span>
               <span class="menu-pill is-gold">${appState.profile.dailyStreak ? `Streak ${appState.profile.dailyStreak}` : 'Today'}</span>
             </button>
             <button type="button" class="popup-item" data-menu="bounties">
               ${iconSvg('flame', 'menu-ico')}
               <span>Weekly Bounties</span>
               <span class="menu-pill is-gold">${wbDone}/3</span>
             </button>`
          : ''
      }
      ${
        appState.activeRun?.seed
          ? `<button type="button" class="popup-item" data-menu="journal">
               ${iconSvg('book', 'menu-ico')}
               <span>Field Journal</span>
               <span class="menu-pill is-gold">${(appState.activeRun.journal || []).length}</span>
             </button>
             <button type="button" class="popup-item" data-menu="copy-seed">
               ${iconSvg('copy', 'menu-ico')}
               <span>Copy Seed</span>
               <span class="menu-pill is-gold">${esc(appState.activeRun.seed)}</span>
             </button>`
          : ''
      }
      <button type="button" class="popup-item" data-menu="rules">
        ${iconSvg('book', 'menu-ico')}
        <span>How to Play</span>
      </button>
      ${
        !isAppInstalled()
          ? `<button type="button" class="popup-item" data-menu="install-app">
               ${iconSvg('sparkle', 'menu-ico')}
               <span>Install App</span>
               <span class="menu-pill is-gold">${appState.deferredInstallPrompt ? 'Ready' : 'Offline'}</span>
             </button>`
          : ''
      }
      <div class="popup-divider"></div>
      <button type="button" class="popup-item is-danger" data-menu="new-game">
        ${iconSvg('undo', 'menu-ico')}
        <span>New Game</span>
      </button>
    `;
  } else if (tab === 'progress') {
    bodyHtml = `
      <button type="button" class="popup-item" data-menu="contracts">
        ${iconSvg('trophy', 'menu-ico')}
        <span>Mastery Contracts</span>
        <span class="menu-pill is-gold">${(appState.profile.completedContracts || []).length}/${MASTERY_CONTRACTS.length}</span>
      </button>
      <button type="button" class="popup-item" data-menu="codex">
        ${iconSvg('codex', 'menu-ico')}
        <span>Compendium</span>
        <span class="menu-pill is-gold">${codexFoundCount}/${CODEX_ENTRIES.length}</span>
      </button>
      <button type="button" class="popup-item" data-menu="vesper">
        ${iconSvg('book', 'menu-ico')}
        <span>Vesper’s Ledger (Quest)</span>
        <span class="menu-pill is-gold">${esc((appState.profile.playerName || '').trim() || 'Set Name')}</span>
      </button>
      <button type="button" class="popup-item" data-menu="story">
        ${iconSvg('crown', 'menu-ico')}
        <span>Story &amp; Lore</span>
        <span class="menu-pill is-gold">${STORY_SEALS.filter((s) => (appState.profile.bossesDefeated || []).includes(s.bossId)).length}/${STORY_SEALS.length} Seals</span>
      </button>
      <button type="button" class="popup-item" data-menu="career">
        ${iconSvg('shield', 'menu-ico')}
        <span>Knave’s Record</span>
        <span class="menu-pill">${appState.profile.dungeonsCleared || 0} Wins</span>
      </button>
    `;
  } else if (tab === 'customize') {
    const curDeck = CARD_DECKS.find((d) => d.id === appState.profile.selectedDeck) || CARD_DECKS[0];
    const curBg = BACKGROUNDS.find((b) => b.id === appState.profile.selectedBackground) || BACKGROUNDS[0];
    const curHud = HUD_THEMES.find((h) => h.id === appState.profile.selectedHud) || HUD_THEMES[0];
    bodyHtml = `
      <button type="button" class="popup-item popup-customize-card" data-menu="customize-decks">
        <img class="popup-customize-thumb ${curDeck.isGlowDeck ? 'is-glow-thumb' : ''}" ${curDeck.isGlowDeck ? `data-glow-deck="${esc(curDeck.id)}"` : ''} src="${esc(curDeck.frameImg)}" alt="" />
        <span class="menu-rich-text">
          <strong>Card Deck (${unlockedDecks}/${CARD_DECKS.length})</strong>
          <small>${esc(curDeck.name)}</small>
        </span>
        <span class="menu-pill is-gold">Change</span>
      </button>
      <button type="button" class="popup-item popup-customize-card" data-menu="customize-backgrounds">
        <img class="popup-customize-thumb" src="${esc(curBg.bgImg)}" alt="" />
        <span class="menu-rich-text">
          <strong>Background (${unlockedBgs}/${BACKGROUNDS.length})</strong>
          <small>${esc(curBg.name)}</small>
        </span>
        <span class="menu-pill is-gold">Change</span>
      </button>
      <button type="button" class="popup-item popup-customize-card" data-menu="customize-huds">
        ${
          curHud.isCssHud
            ? `<div class="popup-customize-thumb is-wide css-hud-thumb" data-css-hud="${esc(curHud.id)}"><div class="css-hud-thumb-bars"><span class="css-hud-thumb-hp"></span><span class="css-hud-thumb-sub"></span></div></div>`
            : `<img class="popup-customize-thumb is-wide" src="${esc(curHud.hudImg)}" alt="" />`
        }
        <span class="menu-rich-text">
          <strong>HUD Style (${unlockedHuds}/${HUD_THEMES.length})</strong>
          <small>${esc(curHud.name)}</small>
        </span>
        <span class="menu-pill is-gold">Change</span>
      </button>
      <button type="button" class="popup-item popup-customize-card" data-menu="customize-music">
        <div class="popup-customize-thumb is-music">${iconSvg(appState.profile.musicEnabled ? 'soundOn' : 'soundOff', 'btn-ico')}</div>
        <span class="menu-rich-text">
          <strong>Soundtrack (${unlockedTracks}/${SOUNDTRACKS.length})</strong>
          <small>${
            !appState.profile.musicEnabled
              ? 'Muted in Settings'
              : appState.musicOverride
              ? esc(getSoundtrackById(appState.musicOverride).name)
              : `${esc(getSoundtrackById(getCurrentDefaultMusicTrack()).name)} (Default)`
          }</small>
        </span>
        <span class="menu-pill is-gold">Change</span>
      </button>
      ${(() => {
        const showAdvancedCust = (appState.profile.dungeonsCleared || 0) >= 1 || lvProg.level >= 2;
        if (!showAdvancedCust) return '';
        const ownedGearIds = Array.isArray(appState.profile.ownedGear) ? appState.profile.ownedGear : [];
        const eqGear = normalizeEquippedGear(appState.profile.equippedGear, ownedGearIds);
        const wornCount = Object.values(eqGear).filter(Boolean).length;
        return `
          <button type="button" class="popup-item popup-customize-card" data-menu="customize-gear">
            <div class="popup-customize-thumb is-music">${iconSvg('sparkle', 'btn-ico')}</div>
            <span class="menu-rich-text">
              <strong>Roleplay Gear (${ownedGearIds.length}/${ROLEPLAY_GEAR.length})</strong>
              <small>${wornCount > 0 ? `${wornCount}/4 Worn · Zero Stats` : '4 Slots · Fantasy RPG & Comedy'}</small>
            </span>
            <span class="menu-pill is-gold">Equip</span>
          </button>
        `;
      })()}
      <div class="popup-divider"></div>
      <button type="button" class="popup-item" data-menu="vesper-identity">
        ${iconSvg('book', 'menu-ico')}
        <span>Name &amp; Portrait</span>
        <span class="menu-pill is-gold">${esc((appState.profile.playerName || '').trim() || 'Knave')}</span>
      </button>
      ${
        (appState.profile.dungeonsCleared || 0) >= 1 || lvProg.level >= 2
          ? `<button type="button" class="popup-item" data-menu="weapon-styles">
               ${iconSvg('sword', 'menu-ico')}
               <span>Weapon Styles</span>
               <span class="menu-pill is-gold">${(() => {
                 const cnt = normalizeEnabledWeaponStyles(appState.profile.enabledWeaponStyles).length;
                 return cnt >= ALL_WEAPON_STYLE_IDS.length ? 'All 7' : `${cnt}/7`;
               })()}</span>
             </button>`
          : ''
      }
    `;
  } else {
    bodyHtml = `
      <button type="button" class="popup-item popup-toggle" data-menu="purist-mode">
        ${iconSvg('shield', 'menu-ico')}
        <span>Difficulty</span>
        <span class="menu-pill ${puristOn ? 'is-on' : 'is-gold'}">${puristOn ? 'Purist' : 'Regular'}</span>
      </button>
      ${
        puristOn
          ? `<div class="settings-purist-note">Purist (Hardest): Classic 44-card rules — 20 HP, Unarmed, No Shrines, No Relics or Class abilities.</div>`
          : ''
      }
      <div class="popup-divider"></div>
      <button type="button" class="popup-item popup-toggle" data-menu="sound">
        ${iconSvg(soundOn ? 'soundOn' : 'soundOff', 'menu-ico')}
        <span>Sound Effects</span>
        <span class="menu-pill ${soundOn ? 'is-on' : ''}">${soundOn ? 'On' : 'Off'}</span>
      </button>
      <button type="button" class="popup-item popup-toggle" data-menu="music">
        ${iconSvg(musicOn ? 'soundOn' : 'soundOff', 'menu-ico')}
        <span>Background Music</span>
        <span class="menu-pill ${musicOn ? 'is-on' : ''}">${musicOn ? 'On' : 'Off'}</span>
      </button>
      <button type="button" class="popup-item popup-toggle" data-menu="haptics">
        ${iconSvg('fist', 'menu-ico')}
        <span>Haptic Rumble</span>
        <span class="menu-pill ${isHapticsSupported() && appState.profile.hapticsEnabled !== false ? 'is-on' : ''}">${
          !isHapticsSupported() ? 'Unsupported' : appState.profile.hapticsEnabled !== false ? 'On' : 'Off'
        }</span>
      </button>
      <div class="popup-divider"></div>
      <button type="button" class="popup-item popup-toggle" data-menu="allow-undo">
        ${iconSvg('undo', 'menu-ico')}
        <span>1-Step Undo</span>
        <span class="menu-pill ${undoOn ? 'is-on' : ''}">${undoOn ? 'On' : 'Hardcore'}</span>
      </button>
      <button type="button" class="popup-item popup-toggle" data-menu="face-cards">
        ${iconSvg('cards', 'menu-ico')}
        <span>Card Ranks</span>
        <span class="menu-pill is-gold">${numericOn ? '11–14' : 'J, Q, K, A'}</span>
      </button>
      <button type="button" class="popup-item popup-toggle" data-menu="deck-tracker">
        ${iconSvg('codex', 'menu-ico')}
        <span>Draw Pile Tracker</span>
        <span class="menu-pill ${appState.profile.deckTrackerEnabled !== false ? 'is-on' : ''}">${appState.profile.deckTrackerEnabled !== false ? 'On' : 'Off'}</span>
      </button>
      <button type="button" class="popup-item popup-toggle" data-menu="show-defeated">
        ${iconSvg('swords', 'menu-ico')}
        <span>Defeated Counter</span>
        <span class="menu-pill ${
          appState.profile.showDefeatedOnCards === 'progress'
            ? 'is-gold'
            : appState.profile.showDefeatedOnCards && appState.profile.showDefeatedOnCards !== 'off'
            ? 'is-on'
            : ''
        }">${
          appState.profile.showDefeatedOnCards === 'progress'
            ? 'Count / Gilded'
            : appState.profile.showDefeatedOnCards && appState.profile.showDefeatedOnCards !== 'off'
            ? 'Count'
            : 'Off'
        }</span>
      </button>
      <button type="button" class="popup-item popup-toggle" data-menu="card-skill-cues">
        ${iconSvg('sparkle', 'menu-ico')}
        <span>Card Skill Cues</span>
        <span class="menu-pill ${appState.profile.showCardSkillCues !== false ? 'is-on' : ''}">${appState.profile.showCardSkillCues !== false ? 'On' : 'Off'}</span>
      </button>
      <button type="button" class="popup-item popup-toggle" data-menu="boss-cinematics">
        ${iconSvg('crown', 'menu-ico')}
        <span>Boss Cinematics</span>
        <span class="menu-pill ${appState.profile.bossCinematicsEnabled !== false ? 'is-on' : ''}">${appState.profile.bossCinematicsEnabled !== false ? 'On' : 'Banner'}</span>
      </button>
      <button type="button" class="popup-item popup-toggle" data-menu="visual-mode">
        ${iconSvg('sparkle', 'menu-ico')}
        <span>Visual Mode</span>
        <span class="menu-pill ${appState.profile.visualMode === 'graphics' ? 'is-on' : 'is-gold'}">${appState.profile.visualMode === 'graphics' ? 'Graphics' : 'Performance'}</span>
      </button>
      <button type="button" class="popup-item popup-toggle" data-menu="tablet-side">
        ${iconSvg('layers', 'menu-ico')}
        <span>Tablet Controls Side</span>
        <span class="menu-pill is-gold">${appState.profile.tabletControlSide === 'right' ? 'Right' : 'Left'}</span>
      </button>
      <button type="button" class="popup-item popup-toggle" data-menu="flee-control">
        ${iconSvg('flee', 'menu-ico')}
        <span>Flee Control</span>
        <span class="menu-pill is-gold">${
          appState.profile.fleeControlMode === 'slide'
            ? 'Slide'
            : appState.profile.fleeControlMode === 'button'
            ? 'Button'
            : 'Auto'
        }</span>
      </button>
      <div class="popup-divider"></div>
      <button type="button" class="popup-item" data-menu="backup">
        ${iconSvg('save', 'menu-ico')}
        <span>Backup &amp; Transfer</span>
      </button>
      <div style="text-align:center; font-size:11px; color:#8f8270; padding:6px 0 2px; letter-spacing:0.06em; text-transform:uppercase;">Knave’s Descent · Build ${APP_VERSION}</div>
    `;
  }

  const headerLvProg = getLevelProgress(appState.profile.xp || 0);
  const headerPortrait = getKnavePortrait(appState.profile.selectedPortrait);
  const headerKnaveName = (appState.profile.playerName || '').trim() || 'Knave';
  const headerTitleObj = getEquippedTitle(appState.profile);
  const headerHighestSeal = getHighestClearedSeal(appState.profile);
  const headerSealObj = getSovereignSealByLevel(headerHighestSeal);
  const headerSealBadge = headerSealObj
    ? `<span class="popup-seal-crest" title="Highest Sovereign Seal Cleared">Seal ${headerSealObj.roman}</span>`
    : '';
  const headerTitleHtml = headerTitleObj
    ? `<div class="popup-char-title">${esc(headerTitleObj.name)}</div>`
    : '';
  const headerGold = Math.max(0, Number(appState.profile.gold || 0));

  const showHeroArt = tab === 'play' || tab === 'progress' || tab === 'customize';
  const prevMenuTab = dom.popupMenu.dataset.activeTab || '';
  const prevItemsScroll = prevMenuTab === tab ? dom.popupMenu.querySelector('.popup-items')?.scrollTop || 0 : 0;
  dom.popupMenu.dataset.activeTab = tab;
  dom.popupMenu.classList.toggle('is-knave-tab', tab === 'knave');
  dom.popupMenu.classList.toggle('has-hero-art', showHeroArt);

  const headerHtml = showHeroArt
    ? `
      <div class="popup-hero-header">
        <button type="button" class="popup-hero-tap" data-menu="skills" title="View Knave Skill Tree &amp; Portrait">
          <img class="popup-hero-img" src="${esc(headerPortrait.src)}" alt="${esc(headerKnaveName)}" />
          <div class="popup-hero-scrim"></div>
          <div class="popup-hero-meta">
            <div class="popup-char-name-row">
              <span class="popup-char-name">${esc(headerKnaveName)}</span>
              <span class="popup-char-lv">Lv. ${headerLvProg.level}</span>
              ${headerSealBadge}
            </div>
            ${headerTitleHtml}
            <div class="popup-char-xp-track">
              <div class="popup-char-xp-fill" style="width:${headerLvProg.pct}%"></div>
            </div>
          </div>
        </button>
        <div class="popup-hero-floating">
          <span class="modal-header-gold popup-header-gold" title="Your Gold">
            ${iconSvg('crown', 'inline-ico')}
            <span>${headerGold.toLocaleString()} G</span>
          </span>
          <button type="button" class="close-btn hero-float-close" data-menu="close" aria-label="Close Menu">${iconSvg('close', 'btn-ico')}</button>
        </div>
      </div>
    `
    : `
      <div class="popup-header popup-compact-header">
        <div class="popup-compact-meta">
          <div class="popup-char-name-row">
            <span class="popup-char-name">${esc(headerKnaveName)}</span>
            <span class="popup-char-lv">Lv. ${headerLvProg.level}</span>
          </div>
          <div class="popup-char-xp-track">
            <div class="popup-char-xp-fill" style="width:${headerLvProg.pct}%"></div>
          </div>
        </div>
        <div class="popup-header-right">
          <span class="modal-header-gold popup-header-gold" title="Your Gold">
            ${iconSvg('crown', 'inline-ico')}
            <span>${headerGold.toLocaleString()} G</span>
          </span>
          <button type="button" class="close-btn" data-menu="close" aria-label="Close Menu">${iconSvg('close', 'btn-ico')}</button>
        </div>
      </div>
    `;

  dom.popupMenu.innerHTML = `
    ${headerHtml}
    <div class="popup-tabs-wrap">
      <div class="seg-tabs popup-5-tabs">${menuTabsHtml}</div>
    </div>
    <div class="popup-items">
      ${bodyHtml}
    </div>
  `;

  if (prevItemsScroll > 0) {
    const newItemsEl = dom.popupMenu.querySelector('.popup-items');
    if (newItemsEl) newItemsEl.scrollTop = prevItemsScroll;
  }

  if (tab === 'knave') {
    wireKnaveSkillTreeEvents(dom.popupMenu, {
      onSelectSkill: (skillId) => {
        if (appState.selectedSkillId === skillId && appState.skillPopoverOpen) {
          appState.skillPopoverOpen = false;
        } else {
          appState.selectedSkillId = skillId;
          appState.inspectedSkillRank = getSkillActiveRank(appState.profile, skillId) || 1;
          appState.skillPopoverOpen = true;
        }
        playSfx('card', appState.profile.soundEnabled);
        renderPopupMenu();
        if (appState.skillPopoverOpen) {
          requestAnimationFrame(() => {
            dom.popupMenu.querySelector('.st-orb-popover')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          });
        }
      },
      onSelectSkillRank: (rankNum) => {
        const sid = appState.selectedSkillId || 'heavy-hand';
        const r = Math.max(1, Math.min(3, Math.floor(Number(rankNum) || 1)));
        appState.inspectedSkillRank = r;
        const unlockedRank = getSkillUnlockedRank(appState.profile, sid);
        if (unlockedRank > 0 && r <= unlockedRank) {
          if (inActiveDungeon) {
            showToast('Vault-Bound Oath: Return to the Crossroads to switch active skill rank.');
          } else {
            if (!appState.profile.equippedSkillRanks || typeof appState.profile.equippedSkillRanks !== 'object') {
              appState.profile.equippedSkillRanks = {};
            }
            appState.profile.equippedSkillRanks[sid] = r;
            saveProfile(appState.profile);
            const sk = getSkillById(sid);
            showToast(`${sk?.name || 'Skill'} set to Rank ${getSkillRankRoman(r)}`);
          }
        }
        playSfx('card', appState.profile.soundEnabled);
        renderPopupMenu();
      },
      onUpgradeSkillRank: (skillId) => {
        const check = canUpgradeSkillRank(skillId, appState.profile);
        if (!check.ok) {
          showToast(check.reason);
          return;
        }
        const sk = getSkillById(skillId);
        if (!appState.profile.skillRanks || typeof appState.profile.skillRanks !== 'object') {
          appState.profile.skillRanks = {};
        }
        if (!appState.profile.equippedSkillRanks || typeof appState.profile.equippedSkillRanks !== 'object') {
          appState.profile.equippedSkillRanks = {};
        }
        appState.profile.skillRanks[skillId] = check.nextRank;
        appState.profile.equippedSkillRanks[skillId] = check.nextRank;
        appState.inspectedSkillRank = check.nextRank;
        saveProfile(appState.profile);
        updateDockPortraitButton();
        renderCurrentView();
        playSfx('unlock', appState.profile.soundEnabled);
        showToast(`${sk?.name || 'Skill'} upgraded to Rank ${getSkillRankRoman(check.nextRank)}!`);
        renderPopupMenu();
      },
      onSwitchBranch: (skillId) => {
        appState.selectedSkillId = skillId;
        appState.skillPopoverOpen = false;
        playSfx('card', appState.profile.soundEnabled);
        renderPopupMenu();
        if (appState.skillPopoverOpen) {
          requestAnimationFrame(() => {
            dom.popupMenu.querySelector('.st-orb-popover')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          });
        }
      },
      onClosePopover: () => {
        appState.skillPopoverOpen = false;
        playSfx('card', appState.profile.soundEnabled);
        renderPopupMenu();
        if (appState.skillPopoverOpen) {
          requestAnimationFrame(() => {
            dom.popupMenu.querySelector('.st-orb-popover')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          });
        }
      },
      onDismissSkillsIntro: () => {
        appState.profile.skillsIntroSeen = true;
        delete appState.profile.skillsIntroForceShow;
        saveProfile(appState.profile);
        playSfx('card', appState.profile.soundEnabled);
        renderPopupMenu();
      },
      onShowSkillsIntro: () => {
        appState.profile.skillsIntroForceShow = true;
        playSfx('card', appState.profile.soundEnabled);
        renderPopupMenu();
      },
      onUnlockSkill: (skillId) => {
        const check = canUnlockSkill(skillId, appState.profile);
        if (!check.ok) {
          showToast(check.reason);
          return;
        }
        const sk = getSkillById(skillId);
        appState.profile.skillsIntroSeen = true;
        if (!Array.isArray(appState.profile.unlockedSkills)) appState.profile.unlockedSkills = [];
        appState.profile.unlockedSkills.push(skillId);
        const prog = getLevelProgress(appState.profile.xp || 0);
        if (!Array.isArray(appState.profile.equippedSkills)) appState.profile.equippedSkills = [];
        if (!inActiveDungeon && appState.profile.equippedSkills.length < prog.maxActiveSlots) {
          appState.profile.equippedSkills.push(skillId);
        }
        saveProfile(appState.profile);
        updateDockPortraitButton();
        renderCurrentView();
        playSfx('unlock', appState.profile.soundEnabled);
        showToast(
          inActiveDungeon
            ? `Unlocked ${sk?.name || 'Skill'} — equip at the Crossroads!`
            : `Unlocked ${sk?.name || 'Skill'}!`
        );
        renderPopupMenu();
      },
      onToggleEquipSkill: (skillId) => {
        if (inActiveDungeon) {
          showToast('Vault-Bound Oath: Return to the Crossroads to alter equipped skills.');
          return;
        }
        const prog = getLevelProgress(appState.profile.xp || 0);
        if (!Array.isArray(appState.profile.equippedSkills)) appState.profile.equippedSkills = [];
        const idx = appState.profile.equippedSkills.indexOf(skillId);
        if (idx >= 0) {
          appState.profile.equippedSkills.splice(idx, 1);
          playSfx('card', appState.profile.soundEnabled);
        } else {
          if (appState.profile.equippedSkills.length >= prog.maxActiveSlots) {
            showToast(`All ${prog.maxActiveSlots} skill slot${prog.maxActiveSlots > 1 ? 's' : ''} full — tap one above to swap.`);
            return;
          }
          appState.profile.equippedSkills.push(skillId);
          playSfx('unlock', appState.profile.soundEnabled);
        }
        saveProfile(appState.profile);
        renderCurrentView();
        renderPopupMenu();
      },
    });
  }

  dom.popupMenu.querySelectorAll('[data-menu-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.menuTab = btn.dataset.menuTab;
      renderPopupMenu();
    });
  });

  dom.popupMenu.querySelectorAll('[data-menu]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.menu;
      if (action === 'copy-seed') {
        const seed = appState.activeRun?.seed || '';
        if (seed) {
          navigator.clipboard?.writeText(seed).catch(() => {});
          showToast(`Copied Seed: ${seed}`);
        }
        setMenuOpen(false);
        return;
      }
      if (action === 'allow-undo') {
        appState.profile.allowUndo = appState.profile.allowUndo === false;
        if (!appState.profile.allowUndo) appState.undoSnapshot = null;
        saveProfile(appState.profile);
        renderPopupMenu();
        renderCurrentView();
        showToast(
          appState.profile.allowUndo
            ? '1-Step Undo enabled'
            : 'Hardcore Mode: Undo disabled'
        );
        return;
      }
      if (action === 'card-skill-cues') {
        appState.profile.showCardSkillCues = appState.profile.showCardSkillCues === false;
        saveProfile(appState.profile);
        renderPopupMenu();
        renderCurrentView();
        showToast(appState.profile.showCardSkillCues ? 'Card Skill Cues: On' : 'Card Skill Cues: Off');
        return;
      }
      if (action === 'show-defeated') {
        const cur = appState.profile.showDefeatedOnCards;
        const nextMode =
          !cur || cur === 'off' ? 'count' : cur === 'count' || cur === true ? 'progress' : 'off';
        appState.profile.showDefeatedOnCards = nextMode === 'off' ? false : nextMode;
        saveProfile(appState.profile);
        renderPopupMenu();
        renderCurrentView();
        showToast(
          nextMode === 'progress'
            ? 'Defeated Counter: Count / Gilded target'
            : nextMode === 'count'
            ? 'Defeated Counter: Count only'
            : 'Defeated Counter: Off'
        );
        return;
      }
      if (
        action === 'customize-decks' ||
        action === 'customize-backgrounds' ||
        action === 'customize-huds' ||
        action === 'customize-music' ||
        action === 'customize-gear'
      ) {
        appState.customizeTab = action.replace('customize-', '');
        setMenuOpen(false);
        openCustomizeModal();
        return;
      }
      if (action === 'codex') {
        setMenuOpen(false);
        openCodexModal();
        return;
      }
      if (action === 'journal') {
        setMenuOpen(false);
        if (appState.activeRun) openDungeonJournalModal(appState.activeRun);
        return;
      }
      if (action === 'install-app') {
        setMenuOpen(false);
        handleInstallApp();
        return;
      }
      if (action === 'daily') {
        setMenuOpen(false);
        openDailyDealModal();
        return;
      }
      if (action === 'bounties') {
        setMenuOpen(false);
        openWeeklyBountiesModal();
        return;
      }
      if (action === 'skills') {
        appState.menuTab = 'knave';
        renderPopupMenu();
        return;
      }
      if (action === 'contracts') {
        setMenuOpen(false);
        openContractsModal();
        return;
      }
      if (action === 'career') {
        setMenuOpen(false);
        openCareerStatsModal();
        return;
      }
      if (action === 'backup') {
        setMenuOpen(false);
        openBackupModal();
        return;
      }
      if (action === 'vesper') {
        setMenuOpen(false);
        openVesperModal(false);
        return;
      }
      if (action === 'vesper-identity') {
        setMenuOpen(false);
        openVesperModal(false, true);
        return;
      }
      if (action === 'story') {
        setMenuOpen(false);
        openStoryModal();
        return;
      }
      if (action === 'purist-mode') {
        appState.profile.puristMode = !appState.profile.puristMode;
        saveProfile(appState.profile);
        renderPopupMenu();
        renderCurrentView();
        showToast(
          appState.profile.puristMode
            ? 'Purist Mode On: Classic 44-card rules (next run)'
            : 'Adventure Mode On: Shrines & Starter Blades enabled'
        );
        return;
      }
      if (action === 'deck-tracker') {
        appState.profile.deckTrackerEnabled = appState.profile.deckTrackerEnabled === false;
        saveProfile(appState.profile);
        renderPopupMenu();
        if (appState.view === 'game' && appState.activeRun) renderGameTable();
        showToast(
          appState.profile.deckTrackerEnabled
            ? 'Draw Pile Tracker enabled (tap deck count to inspect)'
            : 'Draw Pile Tracker disabled'
        );
        return;
      }
      if (action === 'boss-cinematics') {
        appState.profile.bossCinematicsEnabled = appState.profile.bossCinematicsEnabled === false;
        saveProfile(appState.profile);
        renderPopupMenu();
        showToast(
          appState.profile.bossCinematicsEnabled
            ? 'Boss Entrance Cinematics enabled'
            : 'Boss Entrance set to compact banner only'
        );
        return;
      }
      if (action === 'weapon-styles') {
        setMenuOpen(false);
        openWeaponStylesModal();
        return;
      }
      if (action === 'visual-mode') {
        appState.profile.visualMode = appState.profile.visualMode === 'graphics' ? 'performance' : 'graphics';
        appState.profile.batterySaver = appState.profile.visualMode !== 'graphics';
        appState.profile.ambientEmbers = appState.profile.visualMode === 'graphics';
        saveProfile(appState.profile);
        applyCosmetics();
        renderPopupMenu();
        showToast(
          appState.profile.visualMode === 'graphics'
            ? 'Graphics Mode: Breathing cards, foil glints & ambient embers ON'
            : 'Performance Mode: Cool battery & 0% idle GPU (combat FX stay ON)'
        );
        return;
      }
      if (action === 'tablet-side') {
        appState.profile.tabletControlSide = appState.profile.tabletControlSide === 'right' ? 'left' : 'right';
        saveProfile(appState.profile);
        applyCosmetics();
        renderPopupMenu();
        showToast(`Tablet Landscape Controls moved to ${appState.profile.tabletControlSide === 'right' ? 'Right' : 'Left'} side.`);
        return;
      }
      if (action === 'flee-control') {
        const cur = appState.profile.fleeControlMode || 'auto';
        const next = cur === 'auto' ? 'slide' : cur === 'slide' ? 'button' : 'auto';
        appState.profile.fleeControlMode = next;
        saveProfile(appState.profile);
        renderPopupMenu();
        if (appState.activeRun && appState.view === 'game') {
          updateSlideFleeState(canFlee(appState.activeRun), appState.activeRun);
        }
        const label =
          next === 'slide'
            ? 'Slide to Flee (always touch slider)'
            : next === 'button'
            ? 'Tap Button (always clickable button)'
            : 'Auto (Slide on touchscreens, Button on PC mouse)';
        showToast(`Flee Control: ${label}`);
        return;
      }
      if (action === 'face-cards') {
        appState.profile.numericFaceCards = !appState.profile.numericFaceCards;
        saveProfile(appState.profile);
        renderPopupMenu();
        if (appState.view === 'game' && appState.activeRun) renderGameTable();
        showToast(
          appState.profile.numericFaceCards
            ? 'Showing numeric values (11, 12, 13, 14)'
            : 'Showing classic ranks (J, Q, K, A)'
        );
        return;
      }
      if (action === 'sound') {
        appState.profile.soundEnabled = !appState.profile.soundEnabled;
        saveProfile(appState.profile);
        applyCosmetics();
        showToast(appState.profile.soundEnabled ? 'SFX On' : 'SFX Muted');
        return;
      }
      if (action === 'music') {
        appState.profile.musicEnabled = !appState.profile.musicEnabled;
        saveProfile(appState.profile);
        if (appState.profile.musicEnabled) startBackgroundMusic();
        else stopBackgroundMusic();
        renderPopupMenu();
        showToast(appState.profile.musicEnabled ? 'Music On' : 'Music Muted');
        return;
      }
      if (action === 'haptics') {
        if (!isHapticsSupported()) {
          showToast('Haptic Rumble is not supported by this browser/device.');
          return;
        }
        appState.profile.hapticsEnabled = appState.profile.hapticsEnabled === false;
        saveProfile(appState.profile);
        let pulsed = false;
        if (appState.profile.hapticsEnabled) {
          pulsed = triggerHaptic([60, 45, 60], true);
        }
        renderPopupMenu();
        showToast(
          !appState.profile.hapticsEnabled
            ? 'Haptic Rumble Off'
            : pulsed
            ? 'Haptic Rumble On (check phone vibration settings if you felt nothing)'
            : 'Haptic Rumble enabled, but your browser blocked vibration.'
        );
        return;
      }
      if (action === 'quicksave') {
        if (!appState.activeRun || appState.activeRun.status !== 'playing') return;
        saveQuickSave(appState.activeRun);
        playSfx('potion', appState.profile.soundEnabled);
        setMenuOpen(false);
        showToast('Quick Saved!');
        return;
      }
      if (action === 'quickload') {
        const qs = loadQuickSave();
        if (!qs) return;
        appState.activeRun = qs;
        appState.barehandedMode = false;
        saveLastPlayed(qs);
        playSfx('card', appState.profile.soundEnabled);
        setMenuOpen(false);
        setView('game');
        showToast(`Quick Loaded ${qs.dungeonName} (Rm ${qs.roomNumber})`);
        return;
      }
      setMenuOpen(false);
      if (action === 'map') setView('map');
      else if (action === 'abandon-run') {
        if (!appState.activeRun || appState.activeRun.status !== 'playing') return;
        const dName = appState.activeRun.dungeonName || 'this dungeon';
        openModal('abandon-run', 'Abandon Descent?', () => {
          dom.modalBody.innerHTML = `
            <p class="modal-lead">Retreat from <strong>${esc(dName)}</strong> and forfeit this active run? Your skill loadout will unlock immediately at the Crossroads.</p>
            <div class="confirm-actions">
              <button type="button" class="metal-btn" id="btnCancelAbandon">Keep Fighting</button>
              <button type="button" class="metal-btn danger-btn" id="btnConfirmAbandon">Abandon Run</button>
            </div>
          `;
          dom.modalBody.querySelector('#btnCancelAbandon')?.addEventListener('click', () => closeModal());
          dom.modalBody.querySelector('#btnConfirmAbandon')?.addEventListener('click', () => {
            appState.activeRun = null;
            appState.undoSnapshot = null;
            appState.barehandedMode = false;
            clearLastPlayed();
            closeModal();
            setView('map');
            playSfx('flee', appState.profile.soundEnabled);
            showToast('Run abandoned — returned to the Crossroads.');
          });
        });
      }
      else if (action === 'new-game') openNewGameConfirmModal();
      else if (action === 'customize') openCustomizeModal();
      else if (action === 'save') openSavesModal('save');
      else if (action === 'load') openSavesModal('load');
      else if (action === 'rules') openRulesModal();
    });
  });
}

function updateDockPortraitButton() {
  if (!dom.btnMenuToggle) return;
  if (appState.menuOpen) {
    dom.btnMenuToggle.classList.remove('portrait-menu-btn', 'has-sp');
    dom.btnMenuToggle.innerHTML = iconSvg('close', 'fab-ico');
    return;
  }
  const prog = getLevelProgress(appState.profile.xp || 0);
  const unspentSp = getUnspentSkillPoints(appState.profile);
  const portrait = getKnavePortrait(appState.profile.selectedPortrait);
  dom.btnMenuToggle.classList.add('portrait-menu-btn');
  dom.btnMenuToggle.classList.toggle('has-sp', unspentSp > 0);
  dom.btnMenuToggle.setAttribute('aria-label', `Open Knave Menu (Level ${prog.level})`);
  dom.btnMenuToggle.innerHTML = `
    <img class="portrait-menu-img" src="${esc(portrait.src)}" alt="" />
    <span class="portrait-lv-badge">${prog.level}</span>
    ${
      unspentSp > 0
        ? `<span class="portrait-sp-pips" aria-hidden="true">${
            unspentSp <= 5
              ? '<span class="portrait-sp-dot"></span>'.repeat(unspentSp)
              : `<span class="portrait-sp-count">${unspentSp}</span>`
          }</span>`
        : ''
    }
  `;
}

function setMenuOpen(open, { keepTab = false } = {}) {
  appState.menuOpen = open;
  if (open && !keepTab) {
    appState.menuTab = 'play';
  }
  dom.btnMenuToggle.setAttribute('aria-expanded', String(open));
  updateDockPortraitButton();
  if (open) {
    renderPopupMenu();
    dom.popupBackdrop.classList.toggle('is-map-docked', appState.view === 'map');
    dom.popupBackdrop.classList.add('open');
  } else {
    dom.popupBackdrop.classList.remove('open');
    dom.popupBackdrop.classList.remove('is-map-docked');
    if (appState.returnToDungeonEntryId && appState.view === 'map') {
      const returnId = appState.returnToDungeonEntryId;
      appState.returnToDungeonEntryId = null;
      openDungeonEntryModal(returnId);
      return;
    }
  }
  syncFxPause();
}

// ---------------- Modal Management ----------------
const EXPANDED_MODAL_IDS = new Set([
  'customize',
  'codex',
  'contracts',
  'rules',
  'story',
  'journal',
  'skills',
  'dungeon-entry',
  'vesper',
]);

const HERO_TOP_MODAL_IDS = new Set([
  'dungeon-entry',
  'vesper',
]);

function openModal(id, title, renderFn) {
  appState.openModal = id;
  dom.modalTitle.textContent = title;
  if (dom.modalHeaderExtra) dom.modalHeaderExtra.innerHTML = '';
  dom.modalClose.style.display = id === 'result' ? 'none' : '';
  const sheet = dom.modalBackdrop.querySelector('.modal-sheet');
  if (sheet) {
    sheet.classList.toggle('is-expanded', EXPANDED_MODAL_IDS.has(id));
    sheet.classList.toggle('is-result-sheet', id === 'result');
    sheet.classList.toggle('is-hero-top', HERO_TOP_MODAL_IDS.has(id));
  }
  dom.modalBackdrop.classList.toggle('is-centered', id === 'card-inspect');
  dom.modalBackdrop.classList.toggle('is-fullbleed', id === 'dungeon-entry');
  dom.modalBackdrop.classList.toggle('is-map-docked', appState.view === 'map');
  dom.modalBody.classList.toggle('is-pinned-layout', id === 'customize');
  renderFn();
  dom.modalBackdrop.classList.add('open');
  syncFxPause();
}

function closeModal() {
  appState.openModal = null;
  dom.modalClose.style.display = '';
  if (dom.modalHeaderExtra) dom.modalHeaderExtra.innerHTML = '';
  dom.modalBackdrop.classList.remove('open');
  dom.modalBackdrop.classList.remove('is-centered');
  dom.modalBackdrop.classList.remove('is-fullbleed');
  dom.modalBackdrop.classList.remove('is-map-docked');
  dom.modalBody.classList.remove('is-pinned-layout');
  dom.modalBody.classList.remove('has-scroll-fade');
  syncFxPause();
}

function dismissModal() {
  if (appState.openModal === 'result') return;
  if (appState.resultReturnFn) {
    appState.resultReturnFn();
    return;
  }
  const closingId = appState.openModal;
  closeModal();
  if (closingId !== 'dungeon-entry' && appState.returnToDungeonEntryId && appState.view === 'map') {
    const returnId = appState.returnToDungeonEntryId;
    appState.returnToDungeonEntryId = null;
    openDungeonEntryModal(returnId);
  }
}

function openCustomizeModal() {
  const render = (preserveScroll = false) => {
    const prevScroll = preserveScroll ? dom.modalBody.querySelector('.cosmetic-grid')?.scrollTop || 0 : 0;
    renderCustomizeModal({
      bodyEl: dom.modalBody,
      profile: appState.profile,
      activeTab: appState.customizeTab,
      defaultMusicTrack: getCurrentDefaultMusicTrack(),
      musicOverride: appState.musicOverride,
      onSwitchTab: (tab) => {
        appState.customizeTab = tab;
        render();
      },
      onInspectLocked: ({ itemName, contractId, hint }) => {
        playSfx('card', appState.profile.soundEnabled);
        const contract = contractId ? MASTERY_CONTRACTS.find((c) => c.id === contractId) : null;
        openModal('unlock-info', contract ? 'Required Contract' : 'How to Unlock', () => {
          dom.modalBody.innerHTML = contract
            ? `
              <div class="rule-block">
                <h3>${iconSvg('trophy', 'inline-ico')} ${esc(contract.name)} <span class="contract-tier-tag" style="margin-left:6px;">${esc(contract.tier)}</span></h3>
                <p>${esc(contract.desc)}</p>
                <div class="contract-reward-tag">${iconSvg('gift', 'inline-ico')} Unlocks: ${esc(itemName)}</div>
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:4px;">
                <button type="button" class="metal-btn" data-action="back-customize">Back</button>
                <button type="button" class="primary-btn" data-action="goto-contracts">All Contracts</button>
              </div>
            `
            : `
              <div class="rule-block">
                <h3>${iconSvg('lock', 'inline-ico')} ${esc(itemName)}</h3>
                <p>${esc(hint)}</p>
              </div>
              <button type="button" class="metal-btn" data-action="back-customize" style="width:100%;">Back to Customize</button>
            `;
          dom.modalBody.querySelector('[data-action="back-customize"]')?.addEventListener('click', () => {
            openCustomizeModal();
          });
          dom.modalBody.querySelector('[data-action="goto-contracts"]')?.addEventListener('click', () => {
            openContractsModal();
          });
        });
      },
      onEnableMusic: () => {
        appState.profile.musicEnabled = true;
        saveProfile(appState.profile);
        const track = appState.musicOverride || getCurrentDefaultMusicTrack();
        setMusicBiome(track);
        startBackgroundMusic(track);
        showToast('Background Music On');
        render();
      },
      onEquipGear: (slotId, gearId) => {
        if (!appState.profile.equippedGear || typeof appState.profile.equippedGear !== 'object') {
          appState.profile.equippedGear = { footwear: null, amulet: null, gloves: null, attire: null };
        }
        if (slotId === '__all__') {
          appState.profile.equippedGear = { footwear: null, amulet: null, gloves: null, attire: null };
          saveProfile(appState.profile);
          playSfx('card', appState.profile.soundEnabled);
          showToast('Unequipped all roleplay equipment.');
          render();
          return;
        }
        appState.profile.equippedGear[slotId] = gearId || null;
        saveProfile(appState.profile);
        playSfx('card', appState.profile.soundEnabled);
        const item = gearId ? getRoleplayGearById(gearId) : null;
        showToast(item ? `Equipped ${item.name}!` : `Unequipped ${slotId}.`);
        render(true);
      },
      onSelectMapMusic: (trackId) => {
        appState.profile.mapMusicTrack = trackId || 'default';
        saveProfile(appState.profile);
        if (appState.view === 'map' && appState.profile.musicEnabled) {
          const nextTrack = getMapMusicTrack();
          setMusicBiome(nextTrack);
          startBackgroundMusic(nextTrack);
        }
        const label = trackId === 'default' ? 'Default (Whispering Crypt)' : getSoundtrackById(trackId).name;
        showToast(`World Map Theme: ${label}`);
        render(true);
      },
      onSelectCosmetic: (kind, id) => {
        if (kind === 'music') {
          if (id === '__default__') {
            appState.musicOverride = null;
            const defId = getCurrentDefaultMusicTrack();
            setMusicBiome(defId);
            showToast(`Music: ${getSoundtrackById(defId).name} (Default)`);
          } else {
            appState.musicOverride = id;
            setMusicBiome(id);
            if (appState.profile.musicEnabled) startBackgroundMusic(id);
            showToast(`Playing: ${getSoundtrackById(id).name}`);
          }
          playSfx('card', appState.profile.soundEnabled);
          render(true);
          return;
        }
        if (kind === 'deck') appState.profile.selectedDeck = id;
        if (kind === 'background') appState.profile.selectedBackground = id;
        if (kind === 'hud') appState.profile.selectedHud = id;
        saveProfile(appState.profile);
        applyCosmetics();
        playSfx('card', appState.profile.soundEnabled);
        render(true);
        if (appState.view === 'game' && appState.activeRun) renderGameTable();
      },
    });
    if (preserveScroll && prevScroll > 0) {
      const grid = dom.modalBody.querySelector('.cosmetic-grid');
      if (grid) grid.scrollTop = prevScroll;
    }
  };
  openModal('customize', 'Customize Themes', () => render(false));
}

function openSavesModal(mode = 'both') {
  const title = mode === 'save' ? 'Save Game' : mode === 'load' ? 'Load Game' : 'Save Slots & Resume';
  const render = () => {
    renderSavesModal({
      bodyEl: dom.modalBody,
      mode,
      lastPlayed: loadLastPlayed(),
      quickSave: loadQuickSave(),
      slots: loadSaveSlots(),
      activeRun: appState.activeRun,
      onLoadLastPlayed: () => {
        const last = loadLastPlayed();
        if (!last) return;
        appState.activeRun = last;
        appState.barehandedMode = false;
        closeModal();
        setView('game');
        showToast('Resumed Last Played run');
      },
      onLoadQuickSave: () => {
        if (appState.activeRun?.status === 'playing' && (appState.activeRun.isDailyDeal || appState.activeRun.hardcoreRun)) {
          showToast('Quick Load is disabled during Daily Deals and Hardcore descents.');
          return;
        }
        const qs = loadQuickSave();
        if (!qs) return;
        appState.activeRun = qs;
        appState.barehandedMode = false;
        saveLastPlayed(qs);
        playSfx('card', appState.profile.soundEnabled);
        closeModal();
        setView('game');
        showToast('Loaded Quick Save');
      },
      onSaveSlot: (idx) => {
        const runToSave =
          appState.activeRun && appState.activeRun.status === 'playing' ? appState.activeRun : null;
        saveToSlot(idx, runToSave, appState.profile);
        playSfx('potion', appState.profile.soundEnabled);
        showToast(`Saved campaign to Slot ${idx + 1}`);
        render();
      },
      onLoadSlot: (idx) => {
        const loaded = loadFromSlot(idx);
        if (!loaded) return;
        if (loaded.profile) {
          appState.profile = loaded.profile;
          saveProfile(appState.profile);
          applyCosmetics();
        }
        appState.activeRun = loaded.state || null;
        appState.undoSnapshot = null;
        appState.barehandedMode = false;
        appState.musicOverride = null;
        if (loaded.state) {
          saveLastPlayed(loaded.state);
          playSfx('card', appState.profile.soundEnabled);
          closeModal();
          setView('game');
          showToast(`Loaded Slot ${idx + 1} (${loaded.state.dungeonName})`);
        } else {
          appState.activeChapter = isChapter2Unlocked(appState.profile) ? appState.activeChapter : 1;
          appState.selectedDungeonId = appState.activeChapter === 2 ? 'gate-of-oaths' : 'whispering-crypt';
          playSfx('card', appState.profile.soundEnabled);
          closeModal();
          setView('map');
          showToast(`Loaded Campaign Slot ${idx + 1}`);
        }
      },
      onDeleteSlot: (idx) => {
        deleteSaveSlot(idx);
        showToast(`Cleared Save Slot ${idx + 1}`);
        render();
      },
    });
  };
  openModal('saves', title, render);
}

function openCardInspectModal(card, run) {
  const artPath = getCardArtPath(card);
  const artFile = artPath ? artPath.split('/').pop() : null;
  const cardName = getCardFlavorName(card);
  const codexEntry = card.isBoss
    ? CODEX_ENTRIES.find((e) => e.bossId && (e.bossId === card.bossId || e.bossId === run?.boss?.id)) || null
    : (artFile && CODEX_ENTRIES.find((e) => !e.bossId && (e.id === artFile || e.img === artFile))) || null;

  const rarity = codexEntry ? getCodexRarity(codexEntry) : card.isBoss ? 'boss' : card.rarity || null;
  const bossId = card.isBoss ? card.bossId || run?.boss?.id || codexEntry?.bossId : null;
  const bossPassive = bossId ? getBossPassive(bossId) : null;
  const bossPassiveHtml = bossPassive
    ? `<div class="boss-codex-passive">${iconSvg('crown', 'inline-ico')} <strong>${esc(bossPassive.name)}:</strong> ${esc(bossPassive.summary)}${
        run?.puristMode ? ' <em>(Disabled in Purist Mode)</em>' : ''
      }</div>`
    : '';

  let slayBadgeHtml = '';
  if (codexEntry && codexEntry.category === 'monsters') {
    const kills = (appState.profile.defeatedMonsters || {})[codexEntry.id] || 0;
    const target = getMasteryTarget(rarity);
    const mastered = kills >= target;
    slayBadgeHtml = mastered
      ? `<div class="codex-slain-pill is-mastered">${iconSvg('crown', 'inline-ico')} Gilded Master (×${kills})</div>`
      : `<div class="codex-slain-pill ${kills > 0 ? 'is-slain' : ''}">${iconSvg('swords', 'inline-ico')} Defeated ${kills} / ${target}</div>`;
  }

  const rarityPillHtml =
    rarity && rarity !== 'common'
      ? `<div class="codex-rarity-pill rarity-${esc(rarity)}">${esc(rarity)}</div>`
      : '';

  const wepStyleId = card.type === 'weapon' ? getWeaponCardStyle(card) : null;
  const wepStyleObj = wepStyleId ? WEAPON_STYLES.find((s) => s.id === wepStyleId) : null;
  const wepStylePillHtml = wepStyleObj
    ? `<div class="codex-tier-badge" style="color:#fde68a; border-color:rgba(214,173,96,0.45);">${esc(wepStyleObj.name)}</div>`
    : '';

  const tierLabel = codexEntry
    ? codexEntry.tier
    : card.type === 'shrine'
    ? 'Sanctuary Shrine'
    : card.type === 'weapon'
    ? `Weapon · DEF/ATK ${card.value}`
    : card.type === 'potion'
    ? `Health Potion · +${card.value} HP`
    : `Monster · Power ${card.value}`;

  const loreText = codexEntry
    ? codexEntry.lore
    : card.type === 'shrine'
    ? 'An ancient stone altar untouched by the Sovereign’s curse. Choose between restoring your Full HP or Reforging your weapon (+2 ATK and MAX reset to ANY).'
    : 'A relic of the shattered Sovereign Deck.';

  openModal('card-inspect', card.isBoss ? 'Boss Lore' : 'Card Lore', () => {
    dom.modalBody.innerHTML = `
      <div class="codex-detail">
        <div class="codex-hero-card is-inspect-hero ${rarity ? `rarity-${esc(rarity)}` : ''}">
          <div class="codex-hero-img" role="img" aria-label="${esc(cardName)}" style="background-image:url('${esc(artPath || './assets/art/shrine-sanctuary.webp')}'); background-size:cover; background-position:center 22%; width:100%; height:100%;"></div>
        </div>
        <div class="codex-detail-meta">
          <div class="codex-badges-row">
            <div class="codex-tier-badge">${esc(tierLabel)}</div>
            ${wepStylePillHtml}
            ${rarityPillHtml}
            ${slayBadgeHtml}
          </div>
          <h3 class="codex-detail-title">${esc(codexEntry?.name || cardName)}</h3>
          ${bossPassiveHtml}
          <p class="codex-detail-lore">${esc(loreText)}</p>
        </div>
      </div>
    `;
  });
}

function openWeaponChainModal(run) {
  const slain = run?.weapon?.slain || [];
  const wepName = run?.weapon ? getCardFlavorName(run.weapon.card) : 'Equipped Blade';
  const rowsHtml = slain
    .map((m, i) => {
      const sym = m.suit === 'spades' ? '♠' : '♣';
      const name = getCardFlavorName(m);
      return `
        <div class="chain-slain-row">
          <span class="chain-slain-idx">#${i + 1}</span>
          <strong>${esc(name)}</strong>
          <span class="chain-slain-val">${esc(m.rank)}${sym} (${m.value})</span>
        </div>
      `;
    })
    .join('');
  openModal('weapon-chain', `${run.weaponChain || slain.length}× Blade Chain`, () => {
    dom.modalBody.innerHTML = `
      <div class="rule-block" style="margin-bottom:4px;">
        <h3>${iconSvg('sword', 'inline-ico')} ${esc(wepName)} (DEF/ATK ${run.weapon?.card?.value || 0})</h3>
        <p>Consecutive kills with this blade: <strong>${run.weaponChain || 0}×</strong> · Total Combo Bonus: <strong>+${(run.comboScoreBonus || 0).toLocaleString()} pts</strong></p>
      </div>
      <div class="chain-slain-list">${rowsHtml}</div>
    `;
  });
}

function getJournalPinId(runState) {
  return runState?.pinId || `${runState?.dungeonId || 'run'}:${runState?.startedAt || runState?.seed || '0'}`;
}

function openDungeonJournalModal(runState, onBack = null) {
  const pinId = getJournalPinId(runState);
  const render = () => {
    const pinnedList = Array.isArray(appState.profile.pinnedJournals) ? appState.profile.pinnedJournals : [];
    const isPinned = pinnedList.some((p) => p.id === pinId);
    renderDungeonJournalModal({
      bodyEl: dom.modalBody,
      runState,
      playerName: appState.profile.playerName || '',
      isPinned,
      onTogglePin: () => {
        if (!Array.isArray(appState.profile.pinnedJournals)) appState.profile.pinnedJournals = [];
        const existingIdx = appState.profile.pinnedJournals.findIndex((p) => p.id === pinId);
        if (existingIdx >= 0) {
          appState.profile.pinnedJournals.splice(existingIdx, 1);
          saveProfile(appState.profile);
          showToast('Removed Chronicle from Vesper’s Ledger');
        } else {
          if (appState.profile.pinnedJournals.length >= 10) {
            showToast('Ledger full (10/10) — unpin an older Chronicle first');
            return;
          }
          appState.profile.pinnedJournals.unshift({
            id: pinId,
            pinId,
            savedAt: Date.now(),
            dungeonId: runState.dungeonId,
            dungeonName: runState.dungeonName,
            seed: runState.seed,
            status: runState.status,
            score: runState.score || 0,
            roomNumber: runState.roomNumber || 1,
            journal: Array.isArray(runState.journal) ? runState.journal.slice(0, 240) : [],
            roomHands: runState.roomHands ? { ...runState.roomHands } : {},
          });
          saveProfile(appState.profile);
          playSfx('unlock', appState.profile.soundEnabled);
          showToast('Pinned Chronicle to Vesper’s Ledger!');
        }
        render();
      },
      onBack,
      onShareJournal: async (text) => {
        if (navigator.share) {
          try {
            await navigator.share({
              title: `Knave's Descent — ${runState.dungeonName || 'Field Journal'}`,
              text,
            });
            showToast('Chronicle shared!');
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        try {
          await navigator.clipboard?.writeText(text);
          showToast('Chronicle copied to clipboard!');
        } catch {
          showToast('Could not copy chronicle');
        }
      },
    });
  };
  openModal('journal', 'Field Journal', render);
}

function openPinnedJournalsModal(onBackToVesper = null) {
  const render = () => {
    renderPinnedJournalsModal({
      bodyEl: dom.modalBody,
      pinnedJournals: appState.profile.pinnedJournals || [],
      onBack: onBackToVesper,
      onOpenJournal: (pinId) => {
        const entry = (appState.profile.pinnedJournals || []).find((p) => p.id === pinId);
        if (!entry) return;
        openDungeonJournalModal(entry, () => openPinnedJournalsModal(onBackToVesper));
      },
      onDeletePinned: (pinId) => {
        appState.profile.pinnedJournals = (appState.profile.pinnedJournals || []).filter((p) => p.id !== pinId);
        saveProfile(appState.profile);
        showToast('Removed Chronicle from Ledger');
        render();
      },
    });
  };
  openModal('pinned-journals', 'Vesper’s Pinned Chronicles', render);
}

function buildDeckBreakdownHtml(run) {
  const b = getDeckBreakdown(run);
  const onTable = (run.room || []).filter(Boolean).length;
  return `
    <div class="rule-block" style="margin-bottom:10px;">
      <h3>${iconSvg('cards', 'inline-ico')} Draw Pile (${b.total} left · ${onTable} on table)</h3>
      <div class="career-grid" style="margin-top:8px;">
        <div class="career-stat-box"><strong>${b.monsters}</strong><span>Monsters (♠/♣)</span></div>
        <div class="career-stat-box"><strong>${b.weapons}</strong><span>Weapons (♦)</span></div>
        <div class="career-stat-box"><strong>${b.potions}</strong><span>Potions (♥)</span></div>
        <div class="career-stat-box"><strong>${b.shrines}</strong><span>Shrines (✦)</span></div>
      </div>
      <div style="margin-top:8px; text-align:center; font-size:12px;">
        ${
          b.bossInDeck
            ? '<span style="color:#ff9ba8;">Dungeon Boss still lurks below!</span>'
            : run.boss && !run.bossDefeated
            ? '<span style="color:#ffe28a;">Dungeon Boss is on the table!</span>'
            : '<span style="color:#8cf0be;">No Boss remaining in deck.</span>'
        }
      </div>
    </div>
  `;
}

function buildRunModifiersHtml(run) {
  const bossPassive = getActiveRoomBossPassive(run);
  const isMulti = isMulticlassState(run);
  const blocks = [];
  if (bossPassive) {
    blocks.push(`
      <div class="rule-block" style="border-color:rgba(232,68,92,0.55);">
        <h3 style="color:#ff9ba8;">${iconSvg('crown', 'inline-ico')} Boss Aura: ${esc(bossPassive.name)}</h3>
        <p>${esc(bossPassive.summary)}</p>
      </div>
    `);
  }
  if (Array.isArray(run.activeBoons) && run.activeBoons.length > 0) {
    const boonLines = run.activeBoons
      .map((id) => getBoonById(id))
      .filter(Boolean)
      .map((b) => {
        let statusTag = '';
        if (b.id === 'boon-shadowstep') {
          statusTag = run.shadowstepUsed
            ? ' <span class="boon-state-tag is-spent">Spent</span>'
            : ' <span class="boon-state-tag is-ready">Ready</span>';
        } else if (b.id === 'boon-blood-pact') {
          statusTag = run.gritUsed
            ? ' <span class="boon-state-tag is-spent">Spent</span>'
            : ' <span class="boon-state-tag is-ready">Ready</span>';
        }
        return `<li><strong>${esc(b.name)}${statusTag}:</strong> ${esc(b.desc)}</li>`;
      })
      .join('');
    blocks.push(`
      <div class="rule-block" style="border-color:rgba(234,185,92,0.5);">
        <h3 style="color:#f3c969;">${iconSvg('sparkle', 'inline-ico')} Active Shrine Boons (${run.activeBoons.length}/3)</h3>
        <ul style="margin:4px 0 0 16px; padding:0; display:flex; flex-direction:column; gap:4px; font-size:12.5px;">${boonLines}</ul>
      </div>
    `);
  }
  if (run.isDailyDeal && run.dailyModifier) {
    blocks.push(`
      <div class="rule-block">
        <h3>${iconSvg('sun', 'inline-ico')} Daily Pact: ${esc(run.dailyModifier.name)}</h3>
        <p>${esc(run.dailyModifier.summary)}</p>
      </div>
    `);
  }
  const activeRelics =
    !run.puristMode && !run.isEndless && !run.isDailyDeal && !run.isTutorial
      ? run.activeRelics || getActiveLoreRelics(appState.profile)
      : null;
  const relicList = [];
  if (activeRelics?.hasSilentBell) {
    relicList.push({ name: 'The Silent Bell', desc: '+2 Max HP (Chapter 2 · Weeping Belfry Relic)' });
  }
  if (activeRelics?.hasFirstWhetstone) {
    relicList.push({ name: 'The First Whetstone', desc: '+1 Starter Weapon ATK (Chapter 2 · Forged Blade Relic)' });
  }
  if (relicList.length > 0) {
    blocks.push(`
      <div class="rule-block">
        <h3>${iconSvg('crown', 'inline-ico')} Campaign Relics (${relicList.length})</h3>
        ${relicList
          .map(
            (r) => `
              <div style="margin-top:6px;">
                <strong style="color:#f5d68e;">${esc(r.name)}</strong>
                <p style="color:#9be8b8; margin:2px 0 0;">+ ${esc(r.desc)}</p>
              </div>
            `
          )
          .join('')}
      </div>
    `);
  }

  if (run.shrinelessChallenge) {
    blocks.push(`
      <div class="rule-block" style="border-color:rgba(244,206,114,0.62);">
        <h3 style="color:#ffe8a6;">★ Gilded Shrineless Challenge</h3>
        <p style="margin:2px 0 0; color:#e6dcc8;">0 Sanctuary Shrines dealt in this descent — conquer the realm to gild it!</p>
      </div>
    `);
  }

  const activeSkills =
    !run.puristMode && (!run.isDailyDeal || run.dailyFeaturedSkill) && Array.isArray(run.activeSkills)
      ? run.activeSkills.map((id) => getSkillById(id)).filter(Boolean)
      : [];
  if (activeSkills.length > 0) {
    blocks.push(`
      <div class="rule-block">
        <h3>${iconSvg('sparkle', 'inline-ico')} ${
          run.dailySundayShowcase
            ? 'Sunday Skill Showcase'
            : `Active Knave Skills (${activeSkills.length})${isMulti ? ' · Split Focus' : ''}`
        }</h3>
        ${activeSkills
          .map((sk) => {
            const rk = Math.max(1, Math.min(3, Number(run.skillRanks?.[sk.id] || 1)));
            const spec = getSkillRankSpec(sk.id, rk) || sk;
            const rkTag = rk >= 2 ? ` ${getSkillRankRoman(rk)}` : '';
            return `
              <div style="margin-top:6px;">
                <strong style="color:#fff2d6;">${esc(sk.name)}${rkTag}</strong>
                <p style="color:#9be8b8; margin:2px 0;">+ ${esc(isMulti && spec.multiPro ? spec.multiPro : spec.pro)}</p>
                <p style="color:#e8a4ad; margin:0;">− ${esc(spec.con)}</p>
              </div>
            `;
          })
          .join('')}
      </div>
    `);
  } else if (blocks.length === 0) {
    blocks.push(`
      <div class="rule-block">
        <h3>${iconSvg('shield', 'inline-ico')} Standard Descent</h3>
        <p>No active Shrine Boons or Knave Skills equipped for this run.</p>
      </div>
    `);
  }
  return blocks.join('');
}

function openDeckBreakdownModal(run) {
  openRunModifiersModal(run);
}

function openRunModifiersModal(run) {
  const showDeck = appState.profile.deckTrackerEnabled !== false && !run.isTutorial;
  openModal('run-mods', showDeck ? 'Draw Pile & Active Rules' : 'Active Run Rules', () => {
    dom.modalBody.innerHTML = `${showDeck ? buildDeckBreakdownHtml(run) : ''}${buildRunModifiersHtml(run)}`;
  });
}

function openWeeklyBountiesModal() {
  openModal('bounties', 'Weekly Bounties', () => {
    renderWeeklyBountiesModal({ bodyEl: dom.modalBody, profile: appState.profile });
  });
}

function openCareerStatsModal() {
  openModal('career', 'Knave’s Record', () => {
    renderCareerStatsModal({ bodyEl: dom.modalBody, profile: appState.profile });
  });
}

async function openBackupModal() {
  const compactCode = await exportCompactBackupCode();
  const handleRestore = async (raw, errMsg = null) => {
    if (errMsg) {
      showToast(errMsg);
      return;
    }
    const res = await importBackupCodeAsync(raw);
    if (!res.ok) {
      showToast(res.reason || 'Invalid backup code');
      return;
    }
    appState.profile = res.profile;
    appState.activeRun = null;
    appState.undoSnapshot = null;
    applyCosmetics();
    closeModal();
    setView('map');
    playSfx('unlock', appState.profile.soundEnabled);
    showToast('Backup restored successfully!');
  };

  openModal('backup', 'Backup & Transfer', () => {
    renderBackupModal({
      bodyEl: dom.modalBody,
      backupCode: compactCode,
      onCopyCode: async (code, textareaEl) => {
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(code);
          } else if (textareaEl) {
            textareaEl.focus();
            textareaEl.select();
            document.execCommand('copy');
          }
        } catch {
          if (textareaEl) {
            textareaEl.focus();
            textareaEl.select();
            try {
              document.execCommand('copy');
            } catch {}
          }
        }
        playSfx('card', appState.profile.soundEnabled);
        showToast(`Compact code copied (${code.length.toLocaleString()} chars)!`);
      },
      onDownloadFile: () => {
        try {
          const json = exportBackupFileJson();
          const blob = new Blob([json], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `knaves-descent-backup-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          playSfx('card', appState.profile.soundEnabled);
          showToast('Backup file downloaded — share it to your other phone!');
        } catch {
          showToast('Could not download backup file on this browser.');
        }
      },
      onImportCode: (raw) => handleRestore(raw),
      onImportFile: (text, err) => handleRestore(text, err),
    });
  });
}

async function handleInstallApp() {
  if (isAppInstalled()) {
    showToast("Knave's Descent is already installed!");
    return;
  }
  if (appState.deferredInstallPrompt) {
    try {
      const promptEvent = appState.deferredInstallPrompt;
      appState.deferredInstallPrompt = null;
      promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice?.outcome === 'accepted') {
        appState.isInstalled = true;
        showToast("Installing Knave's Descent to your device…");
      }
      if (appState.menuOpen) renderPopupMenu();
      return;
    } catch {
      // Fall through to manual instructions
    }
  }
  openModal('install', "Install Knave's Descent", () => {
    dom.modalBody.innerHTML = `
      <p class="daily-hint" style="margin:0 0 10px;">Install <strong>Knave’s Descent</strong> as a full-screen offline app—no app store needed and zero battery drain in the background.</p>
      <div class="rule-block">
        <h3>Android (Chrome / Edge / Brave)</h3>
        <p>Tap the browser menu (<strong>⋮</strong>) in the top corner and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
      </div>
      <div class="rule-block">
        <h3>iPhone / iPad (Safari)</h3>
        <p>Tap the <strong>Share</strong> icon at the bottom of Safari, scroll down, and tap <strong>Add to Home Screen</strong>.</p>
      </div>
      <div class="rule-block">
        <h3>Desktop (Chrome / Edge)</h3>
        <p>Click the <strong>Install</strong> icon inside the right edge of your address bar.</p>
      </div>
    `;
  });
}

function openDailyDealModal() {
  const dailyConfig = getDailyDealConfig();
  openModal('daily-deal', 'Universal Daily Deal', () => {
    renderDailyDealModal({
      bodyEl: dom.modalBody,
      profile: appState.profile,
      dailyConfig,
      onStartDaily: (cfg) => {
        closeModal();
        startNewDungeon(cfg.dungeonId, cfg.seed, { dailyDeal: cfg });
      },
      onShareDaily: async (cfg, dungeon, bestScore, streak) => {
        const scorePart = bestScore !== null ? `Score: ${bestScore.toLocaleString()} pts` : 'Cleared';
        const classPart = cfg.isSundayShowcase && cfg.archetype ? ` · Class: ${cfg.archetype.name}` : '';
        const text = `Knave's Descent — Daily Deal (${cfg.dateKey})\n${dungeon.name} · Pact: ${cfg.modifier.name}${classPart}\n${scorePart} · Streak: ${streak} · Seed: ${cfg.seed}`;
        if (navigator.share) {
          try {
            await navigator.share({ title: "Knave's Descent — Daily Deal", text });
            showToast('Daily result shared!');
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        try {
          await navigator.clipboard?.writeText(text);
          showToast('Daily result copied to clipboard!');
        } catch {
          showToast('Could not copy Daily result');
        }
      },
    });
  });
}

function openModifierBreakdownModal(run, kind, baseVal, isEquipped = false) {
  playSfx('card', appState.profile.soundEnabled);
  const runSkills = !run.puristMode && (!run.isDailyDeal || run.dailyFeaturedSkill) ? run.activeSkills || [] : [];
  const isMulti = isMulticlassState(run);
  const activeBossPassive = getActiveRoomBossPassive(run);
  const rows = [];
  let total = baseVal;

  if (kind === 'weapon') {
    rows.push({ label: 'Base Weapon Power', val: `${baseVal}`, tone: 'neutral' });
    const bloodforgedVal = runSkills.includes('bloodforged-edge') ? (isMulti ? 1 : 2) : 0;
    if (bloodforgedVal > 0) {
      rows.push({
        label: `Bloodforged Edge (${isMulti ? 'Split Focus' : 'Fighter Skill'})`,
        val: `+${bloodforgedVal}`,
        tone: 'pos',
      });
      total += bloodforgedVal;
    }
    if (runSkills.includes('tempered-steel') && !isMulti) {
      rows.push({ label: 'Tempered Steel (Fighter Skill)', val: '+1', tone: 'pos' });
      total += 1;
    }
    if (runSkills.includes('ambush-blade') && (run.weaponStrikesThisRoom || 0) === 0) {
      const ambVal = isMulti ? 1 : 2;
      rows.push({
        label: `Ambush Blade (1st Strike${isMulti ? ' · Split' : ''})`,
        val: `+${ambVal}`,
        tone: 'pos',
      });
      total += ambVal;
    }
    if (runSkills.includes('soothing-salve')) {
      rows.push({ label: 'Soothing Salve (Healer Con)', val: '-1', tone: 'neg' });
      total = Math.max(1, total - 1);
    }
    if (isEquipped && run.weapon) {
      const shrineBonus =
        typeof run.weapon.card.shrineReforgeBonus === 'number'
          ? run.weapon.card.shrineReforgeBonus
          : Math.max(0, run.weapon.card.value - baseVal - bloodforgedVal);
      if (shrineBonus > 0) {
        rows.push({ label: 'Sanctuary Shrine Reforge', val: `+${shrineBonus}`, tone: 'pos' });
        total += shrineBonus;
      }
    }
    const isFresh = isEquipped && run.weapon && (!run.weapon.slain || run.weapon.slain.length === 0);
    if (isFresh && !run.puristMode && (run.activeBoons || []).includes('boon-first-strike')) {
      rows.push({ label: 'First Strike Oil (Fresh Blade Boon)', val: '+2', tone: 'pos' });
      total += 2;
    }
    if (runSkills.includes('heavy-hand')) {
      rows.push({
        label: `Heavy Hand (${isMulti ? 'Split Focus' : 'Fighter Skill'})`,
        val: `+${isMulti ? 1 : 2} vs. 10+`,
        tone: 'pos',
      });
    }
  } else {
    rows.push({ label: 'Base Potion Heal', val: `+${baseVal} HP`, tone: 'neutral' });
    if (runSkills.includes('bitter-tonic')) {
      const btVal = isMulti ? 2 : 3;
      rows.push({
        label: `Bitter Tonic (${isMulti ? 'Split Focus' : 'Healer Skill'})`,
        val: `+${btVal}`,
        tone: 'pos',
      });
      total += btVal;
    }
    if (runSkills.includes('bloodforged-edge')) {
      rows.push({ label: 'Bloodforged Edge (Fighter Con)', val: '-2', tone: 'neg' });
      total -= 2;
    }
    if (runSkills.includes('ambush-blade')) {
      rows.push({ label: 'Ambush Blade (Rogue Con)', val: '-1', tone: 'neg' });
      total -= 1;
    }
    if (!run.puristMode && (run.activeBoons || []).includes('boon-sovereign-chalice')) {
      rows.push({ label: 'Sovereign’s Chalice (Shrine Boon)', val: '+2', tone: 'pos' });
      total += 2;
    }
    if (run.dailyModifier?.potionBonus) {
      const b = run.dailyModifier.potionBonus;
      rows.push({ label: `${run.dailyModifier.name} (Daily Pact)`, val: b > 0 ? `+${b}` : `${b}`, tone: b > 0 ? 'pos' : 'neg' });
      total += b;
    }
    if (activeBossPassive?.potionDelta) {
      const d = activeBossPassive.potionDelta;
      rows.push({ label: `${activeBossPassive.bossName} Aura`, val: d > 0 ? `+${d}` : `${d}`, tone: d > 0 ? 'pos' : 'neg' });
      total += d;
    }
    total = Math.max(1, total);
  }

  openModal('card-inspect', kind === 'weapon' ? 'Weapon Modifiers' : 'Potion Modifiers', () => {
    dom.modalBody.innerHTML = `
      <div class="mod-breakdown-list">
        ${rows
          .map(
            (r) => `
              <div class="mod-breakdown-row">
                <span>${esc(r.label)}</span>
                <strong class="mod-val-${r.tone}">${esc(r.val)}</strong>
              </div>
            `
          )
          .join('')}
        <div class="mod-breakdown-total">
          <span>${kind === 'weapon' ? 'Effective Weapon Power' : 'Effective Heal Amount'}</span>
          <strong>${kind === 'weapon' ? total : `+${total} HP`}</strong>
        </div>
      </div>
    `;
  });
}

function openSkillTreeModal() {
  appState.menuTab = 'knave';
  setMenuOpen(true, { keepTab: true });
}

function openContractsModal() {
  let activeTier = 'all';
  let statusFilter = 'all';
  const render = () => {
    renderContractsModal({
      bodyEl: dom.modalBody,
      profile: appState.profile,
      activeTier,
      statusFilter,
      onSwitchTier: (tier) => {
        activeTier = tier;
        render();
      },
      onSwitchStatus: (status) => {
        statusFilter = status;
        render();
      },
    });
  };
  openModal('contracts', 'Mastery Contracts', render);
}

function openEndlessBoardModal() {
  let activeDiff = appState.profile.puristMode ? 'purist' : appState.endlessDifficulty || 'adventurer';
  const tabs = [
    { id: 'novice', label: 'Novice' },
    { id: 'adventurer', label: 'Adventurer' },
    { id: 'veteran', label: 'Veteran' },
    { id: 'purist', label: 'Purist' },
  ];

  const render = () => {
    const board = getEndlessBoardForDifficulty(appState.profile, activeDiff);
    const tabsHtml = tabs
      .map(
        (t) =>
          `<button type="button" class="seg-tab ${t.id === activeDiff ? 'active' : ''}" data-board-diff="${t.id}">${t.label}</button>`
      )
      .join('');
    const activeLabel = tabs.find((t) => t.id === activeDiff)?.label || activeDiff;
    dom.modalBody.innerHTML = `
      <div class="seg-tabs">${tabsHtml}</div>
      <div class="endless-board">
        <div class="endless-board-head">
          <span>${iconSvg('trophy', 'inline-ico')} ${esc(activeLabel)} Leaderboard</span>
          <span class="endless-board-sub">${board.length > 0 ? `Top ${board.length} Runs` : 'No Runs Yet'}</span>
        </div>
        ${
          board.length > 0
            ? `<div class="endless-board-rows" style="max-height:50dvh;">
                ${board
                  .map(
                    (row, i) => `
                      <div class="endless-row">
                        <span class="endless-rank">#${i + 1}</span>
                        <span class="endless-score">${Number(row.score || 0).toLocaleString()}</span>
                        <span class="endless-meta">W${row.wave || 1} · ${row.slain || 0} slain</span>
                        <span class="endless-seed">${esc(row.seed || '')}</span>
                      </div>
                    `
                  )
                  .join('')}
              </div>`
            : `<div class="endless-empty-note" style="padding:10px 2px;">No ${esc(activeLabel)} runs recorded yet. Enter The Unbound Rift to set your first record!</div>`
        }
      </div>
    `;
    dom.modalBody.querySelectorAll('[data-board-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDiff = btn.dataset.boardDiff;
        render();
      });
    });
  };

  openModal('endless-board', 'Endless Leaderboard', render);
}

function openWeaponStylesModal() {
  const render = () => {
    const enabled = new Set(normalizeEnabledWeaponStyles(appState.profile.enabledWeaponStyles));
    const allOn = enabled.size >= ALL_WEAPON_STYLE_IDS.length;
    const rowsHtml = WEAPON_STYLES.map((st) => {
      const checked = enabled.has(st.id);
      return `
        <button type="button" class="wstyle-row ${checked ? 'is-on' : ''}" data-toggle-wstyle="${esc(st.id)}">
          <span class="wstyle-check" aria-hidden="true">${checked ? '✓' : ''}</span>
          <span class="wstyle-body">
            <strong>${esc(st.name)}</strong>
            <small>${esc(st.desc)}</small>
          </span>
        </button>
      `;
    }).join('');

    dom.modalBody.innerHTML = `
      <div class="wstyle-modal-wrap">
        <p class="modal-lead">Choose which weapon classes appear in your descents (including Starter &amp; Shrine weapons) and tailor your Journal combat prose. Pure roleplay — stats stay 100% balanced.</p>
        <div class="wstyle-list">${rowsHtml}</div>
        <div class="wstyle-foot">
          <button type="button" class="metal-btn" id="btnEnableAllWstyles" ${allOn ? 'disabled' : ''}>Enable All 7</button>
          <button type="button" class="primary-btn" id="btnDoneWstyles">Done</button>
        </div>
      </div>
    `;

    dom.modalBody.querySelectorAll('[data-toggle-wstyle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleWstyle;
        const cur = new Set(normalizeEnabledWeaponStyles(appState.profile.enabledWeaponStyles));
        if (cur.has(id)) {
          if (cur.size <= 1) {
            showToast('Keep at least 1 weapon style enabled.');
            return;
          }
          cur.delete(id);
        } else {
          cur.add(id);
        }
        appState.profile.enabledWeaponStyles = Array.from(cur);
        saveProfile(appState.profile);
        playSfx('card', appState.profile.soundEnabled);
        render();
      });
    });

    dom.modalBody.querySelector('#btnEnableAllWstyles')?.addEventListener('click', () => {
      appState.profile.enabledWeaponStyles = [...ALL_WEAPON_STYLE_IDS];
      saveProfile(appState.profile);
      playSfx('unlock', appState.profile.soundEnabled);
      render();
    });

    dom.modalBody.querySelector('#btnDoneWstyles')?.addEventListener('click', () => closeModal());
  };
  openModal('weapon-styles', 'Weapon Styles', render);
}

function openDungeonEntryModal(dungeonId) {
  const dungeon = getDungeonById(dungeonId || appState.selectedDungeonId);
  if (!dungeon) return;
  if (appState.lastEntryDungeonId !== dungeon.id) {
    appState.shrinelessChallenge = false;
    appState.lastEntryDungeonId = dungeon.id;
  }
  const render = () => {
    renderDungeonEntryModal({
      bodyEl: dom.modalBody,
      dungeon,
      profile: appState.profile,
      endlessDifficulty: appState.endlessDifficulty,
      seedValue: appState.pendingSeed,
      packedProvisions: appState.packedProvisions,
      sovereignSeal: appState.selectedSovereignSeal || 0,
      shrinelessChallenge: Boolean(appState.shrinelessChallenge),
      onToggleShrineless: () => {
        appState.shrinelessChallenge = !appState.shrinelessChallenge;
        playSfx('card', appState.profile.soundEnabled);
        render();
      },
      onSelectEndlessDiff: (diffId) => {
        appState.endlessDifficulty = diffId;
        playSfx('card', appState.profile.soundEnabled);
        render();
      },
      onSelectSeal: (sealLv) => {
        appState.selectedSovereignSeal = sealLv;
        playSfx('card', appState.profile.soundEnabled);
        render();
      },
      onJumpToDungeon: (targetId) => {
        if (!targetId || targetId === dungeon.id) return;
        playSfx('card', appState.profile.soundEnabled);
        openDungeonEntryModal(targetId);
      },
      onToggleProvision: (provId) => {
        const list = Array.isArray(appState.packedProvisions) ? [...appState.packedProvisions] : [];
        const idx = list.indexOf(provId);
        if (idx >= 0) list.splice(idx, 1);
        else list.push(provId);
        appState.packedProvisions = list;
        playSfx('card', appState.profile.soundEnabled);
        render();
      },
      onChangeSeed: (val) => {
        appState.pendingSeed = val;
      },
      onCopySeed: (val) => {
        const s = (val || appState.pendingSeed || '').trim();
        if (!s) return;
        navigator.clipboard?.writeText(s).catch(() => {});
        playSfx('card', appState.profile.soundEnabled);
        showToast(`Copied Seed: ${s}`);
      },
      onRerollSeed: () => {
        appState.pendingSeed = generateRandomSeed();
        playSfx('card', appState.profile.soundEnabled);
        render();
      },
      onStartDungeon: (id, seed) => {
        appState.returnToDungeonEntryId = null;
        closeModal();
        if (id !== 'tutorial-grounds' && !appState.profile.tutorialPrompted) {
          openModal('tutorial-prompt', 'Welcome, Knave', () => {
            renderTutorialPromptModal({
              bodyEl: dom.modalBody,
              onStartTutorial: () => {
                appState.profile.tutorialPrompted = true;
                saveProfile(appState.profile);
                closeModal();
                startNewDungeon('tutorial-grounds');
              },
              onSkip: () => {
                appState.profile.tutorialPrompted = true;
                saveProfile(appState.profile);
                closeModal();
                startNewDungeon(id, seed);
              },
            });
          });
          return;
        }
        startNewDungeon(id, seed);
      },
      onInspectDetails: (d) => {
        appState.returnToDungeonEntryId = dungeon.id;
        openDungeonDetailsModal(d);
      },
      onOpenEndlessBoard: () => {
        appState.returnToDungeonEntryId = dungeon.id;
        openEndlessBoardModal();
      },
      onOpenSkills: () => {
        appState.returnToDungeonEntryId = dungeon.id;
        closeModal();
        openSkillTreeModal();
      },
      onOpenShop: () => {
        appState.returnToDungeonEntryId = dungeon.id;
        openBoonVaultModal(() => {
          appState.returnToDungeonEntryId = null;
          openDungeonEntryModal(dungeon.id);
        });
      },
      onOpenSovereignSeals: () => {
        appState.returnToDungeonEntryId = dungeon.id;
        openSovereignSealsModal(() => {
          appState.returnToDungeonEntryId = null;
          openDungeonEntryModal(dungeon.id);
        });
      },
    });
  };
  openModal('dungeon-entry', dungeon.name, render);
}

function openSovereignSealsModal(onReturn = null) {
  const render = () => {
    renderSovereignSealsModal({
      bodyEl: dom.modalBody,
      profile: appState.profile,
      activeSealLevel: appState.selectedSovereignSeal || 0,
      onSelectSeal: (sealLv) => {
        appState.selectedSovereignSeal = sealLv;
        playSfx('card', appState.profile.soundEnabled);
        if (appState.view === 'map') renderCurrentView();
        render();
      },
      onJumpToDungeon: (targetId) => {
        if (!targetId) return;
        const target = getDungeonById(targetId);
        if (target) {
          appState.activeChapter = target.chapter || 1;
          appState.selectedDungeonId = targetId;
          appState.profile.lastMapChapter = appState.activeChapter;
          appState.profile.lastMapDungeonId = targetId;
          saveProfile(appState.profile);
          if (appState.view === 'map') renderCurrentView();
        }
        playSfx('card', appState.profile.soundEnabled);
        appState.returnToDungeonEntryId = null;
        openDungeonEntryModal(targetId);
      },
    });
    if (onReturn) {
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'metal-btn';
      backBtn.style.marginTop = '10px';
      backBtn.style.width = '100%';
      backBtn.innerHTML = `${iconSvg('undo', 'btn-ico')} Back`;
      backBtn.addEventListener('click', () => onReturn());
      dom.modalBody.appendChild(backBtn);
    }
  };
  openModal('sovereign-seals', 'Sovereign Seals Decree', render);
}

function openDungeonDetailsModal(dungeon) {
  if (!dungeon) return;
  const clearedSet = new Set(appState.profile.clearedDungeonIds || []);
  const defeatedBossSet = new Set(appState.profile.bossesDefeated || []);
  const unlocked = isUnlocked(dungeon.unlock, appState.profile);
  const cleared = clearedSet.has(dungeon.id);
  const seal = STORY_SEALS.find((s) => s.dungeonId === dungeon.id);
  const sealClaimed = Boolean(seal && defeatedBossSet.has(seal.bossId));
  const relic = dungeon.relicRewardId
    ? CHAPTER2_RELICS.find((r) => r.id === dungeon.relicRewardId)
    : null;
  const relicClaimed = Boolean(relic && defeatedBossSet.has(relic.bossId));
  const activeRelics = getActiveLoreRelics(appState.profile);

  const blocks = [];
  if (dungeon.boss) {
    const bp = getBossPassive(dungeon.boss.id);
    if (bp) {
      blocks.push(`
        <div class="rule-block" style="border-color:rgba(232,68,92,0.5);">
          <h3 style="color:#ff9ba8;">${iconSvg('crown', 'inline-ico')} Boss Aura · ${esc(dungeon.boss.name)}</h3>
          <p><strong>${esc(bp.name)}:</strong> ${esc(bp.summary)}${
            appState.profile.puristMode ? ' <em>(Disabled in Purist Difficulty)</em>' : ''
          }</p>
        </div>
      `);
    }
  }
  if (seal) {
    blocks.push(`
      <div class="rule-block">
        <h3>${iconSvg(sealClaimed ? 'check' : seal.icon, 'inline-ico')} ${
          sealClaimed ? `Reclaimed: ${esc(seal.name)}` : `Relic Guarded: ${esc(seal.name)}`
        }</h3>
        <p>${
          sealClaimed
            ? esc(seal.epilogue)
            : `Defeat ${esc(seal.bossName)} in ${esc(dungeon.name)} to reclaim this Seal.`
        }</p>
      </div>
    `);
  }
  if (relic) {
    blocks.push(`
      <div class="rule-block">
        <h3>${iconSvg(relicClaimed ? 'check' : relic.icon, 'inline-ico')} ${
          relicClaimed ? `Active Relic: ${esc(relic.name)}` : `Special Relic: ${esc(relic.name)}`
        }</h3>
        <p>${esc(relic.lore)}</p>
      </div>
    `);
  }
  if (!dungeon.isEndless && dungeon.rewardLabel) {
    blocks.push(`
      <div class="rule-block">
        <h3>${iconSvg(cleared ? 'check' : unlocked ? 'gift' : 'lock', 'inline-ico')} ${
          !unlocked ? 'Unlock Requirement' : cleared ? 'Completion Reward (Claimed)' : 'Completion Reward'
        }</h3>
        <p>${esc(dungeon.rewardLabel)}</p>
      </div>
    `);
  }
  if (!appState.profile.puristMode && !dungeon.isTutorial && (activeRelics.hasSilentBell || activeRelics.hasFirstWhetstone)) {
    const list = [];
    if (activeRelics.hasSilentBell) list.push('<strong>Aegis of the Silent Bell</strong>: +2 Max HP');
    if (activeRelics.hasFirstWhetstone) list.push('<strong>Whetstone of the First King</strong>: +1 Starter Blade ATK');
    blocks.push(`
      <div class="rule-block">
        <h3>${iconSvg('sparkle', 'inline-ico')} ${
          dungeon.isEndless ? 'Rift Interference' : 'Active Campaign Blessings'
        }</h3>
        <p>${
          dungeon.isEndless
            ? 'The Unbound Rift’s unstable arcane field suppresses Campaign Relics so every Leaderboard run is judged on skill alone.'
            : list.join('<br/>')
        }</p>
      </div>
    `);
  }

  openModal('dungeon-details', dungeon.name, () => {
    dom.modalBody.innerHTML =
      blocks.join('') ||
      `<div class="rule-block"><p>${esc(dungeon.description)}</p></div>`;
  });
}

function openRulesModal() {
  openModal('rules', "How to Play Knave's Descent", () => renderRulesModal(dom.modalBody));
}

function openNewGameConfirmModal() {
  openModal('new-game', 'Start a New Campaign?', () => {
    dom.modalBody.innerHTML = `
      <div class="rule-block">
        <h3>Fresh Campaign (Save Slots Stay Safe)</h3>
        <p>Starting a <strong>New Game</strong> resets your active campaign—dungeons, Seals, Chapter 2 unlock, Bestiary, and active run—so you can play from the beginning.</p>
        <p style="margin-top:6px;">Your <strong>3 manual Save Slots stay completely intact</strong>! Save your current campaign to a slot first if you want to return to it anytime for Chapter 2 or The Unbound Rift.</p>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px; margin-top:6px;">
        <button type="button" class="metal-btn" data-action="save-before-new">${iconSvg('save', 'btn-ico')} Save Current Campaign to a Slot First</button>
        <div style="display:grid; grid-template-columns:1fr 1.25fr; gap:10px;">
          <button type="button" class="metal-btn" data-action="cancel-new-game">Cancel</button>
          <button type="button" class="primary-btn" data-action="confirm-new-game">Start New Game</button>
        </div>
      </div>
    `;
    dom.modalBody.querySelector('[data-action="save-before-new"]').addEventListener('click', () => {
      closeModal();
      openSavesModal('save');
    });
    dom.modalBody.querySelector('[data-action="cancel-new-game"]').addEventListener('click', closeModal);
    dom.modalBody.querySelector('[data-action="confirm-new-game"]').addEventListener('click', () => {
      closeModal();
      appState.profile = resetAllProgress();
      appState.activeRun = null;
      appState.undoSnapshot = null;
      appState.musicOverride = null;
      appState.activeChapter = 1;
      appState.selectedDungeonId = 'whispering-crypt';
      appState.pendingSeed = generateRandomSeed();
      applyCosmetics();
      setView('map');
      showToast('New Campaign started! Your Save Slots remain intact.');
      if (appState.profile.musicEnabled) startBackgroundMusic('crypt');
      playStoryCinematic({
        onFinish: () => {
          try {
            window.localStorage.setItem('scroundrel_intro_seen_v1', '1');
          } catch {}
          openVesperModal(true);
        },
      });
    });
  });
}

function openVesperModal(isFirstGreeting = false, startWithNameEditor = false) {
  appState.vesperVisitCount = (appState.vesperVisitCount || 0) + 1;
  const visitSeed = appState.vesperVisitCount;
  const milestoneId = getVesperMilestoneId(appState.profile);
  if (appState.profile.vesperSeenStage !== milestoneId) {
    appState.profile.vesperSeenStage = milestoneId;
    saveProfile(appState.profile);
    if (appState.view === 'map') renderCurrentView();
  }
  let showNameEditor = Boolean(startWithNameEditor);
  const render = () => {
    renderVesperModal({
      bodyEl: dom.modalBody,
      profile: appState.profile,
      lastRun: appState.activeRun || loadLastPlayed(),
      visitSeed,
      isFirstGreeting,
      showNameEditor,
      onStartTutorial: (name, portraitId, titleId) => {
        appState.profile.playerName = name;
        if (portraitId) appState.profile.selectedPortrait = portraitId;
        if (titleId) appState.profile.selectedTitle = titleId;
        appState.profile.vesperGreeted = true;
        appState.profile.tutorialPrompted = true;
        saveProfile(appState.profile);
        updateDockPortraitButton();
        closeModal();
        showToast(name ? `Inked as ${name} — entering Proving Grounds!` : 'Entering Proving Grounds!');
        startNewDungeon('tutorial-grounds');
      },
      onSaveName: (name, portraitId, titleId) => {
        appState.profile.playerName = name;
        if (portraitId) appState.profile.selectedPortrait = portraitId;
        if (titleId) appState.profile.selectedTitle = titleId;
        appState.profile.vesperGreeted = true;
        if (isFirstGreeting) {
          appState.profile.tutorialPrompted = true;
          appState.selectedDungeonId = 'whispering-crypt';
        }
        saveProfile(appState.profile);
        updateDockPortraitButton();
        renderCurrentView();
        if (showNameEditor && !isFirstGreeting) {
          showNameEditor = false;
          showToast(name ? `Identity updated — ${name}!` : 'Portrait updated — remaining nameless as Knave.');
          render();
          return;
        }
        closeModal();
        showToast(name ? `Inked in the Ledger as ${name}!` : 'Likeness inked — remaining nameless as Knave.');
      },
      onOpenBoonVault: () => {
        openBoonVaultModal(() => openVesperModal(false, false));
      },
      onOpenPinnedJournals: () => {
        openPinnedJournalsModal(() => openVesperModal(false, false));
      },
      onOpenCodex: () => {
        closeModal();
        openCodexModal();
      },
      onOpenStory: () => {
        closeModal();
        openStoryModal();
      },
      onOpenSovereignSeals: () => {
        openSovereignSealsModal(() => openVesperModal(false, false));
      },
      onToggleNameEditor: (flag) => {
        showNameEditor = Boolean(flag);
        render();
      },
      onClose: () => {
        appState.profile.vesperGreeted = true;
        if (isFirstGreeting) {
          appState.profile.tutorialPrompted = true;
        }
        saveProfile(appState.profile);
        closeModal();
      },
    });
  };
  openModal('vesper', isFirstGreeting ? 'Vesper, Keeper of the Ledger' : 'Vesper’s Ledger & Quest', render);
}

function openBoonVaultModal(onBackToVesper = null) {
  const render = () => {
    if (dom.modalHeaderExtra) {
      const currentGold = Math.max(0, Number(appState.profile.gold || 0));
      dom.modalHeaderExtra.innerHTML = `
        <span class="modal-header-gold" aria-label="Your Gold">
          ${iconSvg('crown', 'inline-ico')}
          <span>${currentGold.toLocaleString()} G</span>
        </span>
      `;
    }
    renderBoonVaultModal({
      bodyEl: dom.modalBody,
      profile: appState.profile,
      inActiveDungeon: Boolean(appState.activeRun && appState.activeRun.status === 'playing' && !appState.activeRun.isTutorial),
      onBack: onBackToVesper,
      onRespecSkills: () => {
        const RESPEC_COST = 100;
        const gold = Math.max(0, Number(appState.profile.gold || 0));
        if (gold < RESPEC_COST) return;
        if (appState.activeRun && appState.activeRun.status === 'playing' && !appState.activeRun.isTutorial) return;
        if (!Array.isArray(appState.profile.unlockedSkills) || appState.profile.unlockedSkills.length === 0) return;
        appState.profile.gold = gold - RESPEC_COST;
        appState.profile.unlockedSkills = [];
        appState.profile.equippedSkills = [];
        appState.profile.skillRanks = {};
        appState.profile.equippedSkillRanks = {};
        saveProfile(appState.profile);
        updateDockPortraitButton();
        playSfx('unlock', appState.profile.soundEnabled);
        const refunded = getUnspentSkillPoints(appState.profile);
        showToast(`Ledger wiped clean — ${refunded} Skill Point${refunded === 1 ? '' : 's'} refunded!`);
        render();
      },
      onBuyWeapon: (weaponId) => {
        const w = VESPER_MASTERWORK_WEAPONS.find((x) => x.id === weaponId);
        if (!w) return;
        const gold = Math.max(0, Number(appState.profile.gold || 0));
        if (gold < w.cost) return;
        if (!Array.isArray(appState.profile.unlockedWeapons)) appState.profile.unlockedWeapons = [];
        if (appState.profile.unlockedWeapons.includes(w.id)) return;
        appState.profile.gold = gold - w.cost;
        appState.profile.unlockedWeapons.push(w.id);
        saveProfile(appState.profile);
        playSfx('unlock', appState.profile.soundEnabled);
        showToast(`Masterwork Unlocked: ${w.name}!`);
        render();
      },
      onBuyGear: (gearId) => {
        const g = getRoleplayGearById(gearId);
        if (!g) return;
        const gold = Math.max(0, Number(appState.profile.gold || 0));
        if (gold < g.cost) return;
        if (!Array.isArray(appState.profile.ownedGear)) appState.profile.ownedGear = [];
        if (appState.profile.ownedGear.includes(g.id)) return;
        appState.profile.gold = gold - g.cost;
        appState.profile.ownedGear.push(g.id);
        if (!appState.profile.equippedGear || typeof appState.profile.equippedGear !== 'object') {
          appState.profile.equippedGear = { footwear: null, amulet: null, gloves: null, attire: null };
        }
        if (!appState.profile.equippedGear[g.slot]) {
          appState.profile.equippedGear[g.slot] = g.id;
        }
        saveProfile(appState.profile);
        playSfx('unlock', appState.profile.soundEnabled);
        showToast(`Curio Acquired: ${g.name}!`);
        render();
      },
      onBuyProvision: (provId) => {
        const prov = RUN_PROVISIONS.find((p) => p.id === provId);
        if (!prov) return;
        const gold = Math.max(0, Number(appState.profile.gold || 0));
        const knaveLv = getLevelProgress(appState.profile.xp || 0).level;
        const cost = getProvisionCost(prov, knaveLv);
        if (gold < cost) return;
        if (!appState.profile.provisionBag || typeof appState.profile.provisionBag !== 'object') {
          appState.profile.provisionBag = {};
        }
        const curQty = Math.max(0, Number(appState.profile.provisionBag[prov.id] || 0));
        if (curQty >= MAX_PROVISION_STACK) return;
        appState.profile.gold = gold - cost;
        appState.profile.provisionBag[prov.id] = curQty + 1;
        saveProfile(appState.profile);
        playSfx('unlock', appState.profile.soundEnabled);
        showToast(`Added ${prov.name} to Satchel (${curQty + 1}/${MAX_PROVISION_STACK})!`);
        render();
      },
      onBuyBoon: (boonId) => {
        const boon = SHRINE_BOONS.find((b) => b.id === boonId);
        if (!boon) return;
        const gold = Math.max(0, Number(appState.profile.gold || 0));
        if (gold < boon.cost) return;
        if (!Array.isArray(appState.profile.unlockedBoons)) appState.profile.unlockedBoons = [];
        if (appState.profile.unlockedBoons.includes(boon.id)) return;
        appState.profile.gold = gold - boon.cost;
        appState.profile.unlockedBoons.push(boon.id);
        saveProfile(appState.profile);
        playSfx('unlock', appState.profile.soundEnabled);
        showToast(`Unlocked Shrine Buff: ${boon.name}!`);
        render();
      },
      onBuyUpgrade: (upId) => {
        const up = VAULT_UPGRADES.find((u) => u.id === upId);
        if (!up) return;
        const gold = Math.max(0, Number(appState.profile.gold || 0));
        if (gold < up.cost) return;
        if (!Array.isArray(appState.profile.vaultUpgrades)) appState.profile.vaultUpgrades = [];
        if (appState.profile.vaultUpgrades.includes(up.id)) return;
        appState.profile.gold = gold - up.cost;
        appState.profile.vaultUpgrades.push(up.id);
        saveProfile(appState.profile);
        playSfx('unlock', appState.profile.soundEnabled);
        showToast(`Unlocked ${up.name}!`);
        render();
      },
      onBuyTithe: () => {
        const gold = Math.max(0, Number(appState.profile.gold || 0));
        if (gold < PATRON_TITHE_COST) return;
        appState.profile.gold = gold - PATRON_TITHE_COST;
        appState.profile.patronTithes = (appState.profile.patronTithes || 0) + 1;
        saveProfile(appState.profile);
        playSfx('unlock', appState.profile.soundEnabled);
        const rank = getPatronRank(appState.profile.patronTithes);
        showToast(`Tithed ${PATRON_TITHE_COST} Gold · ${rank.title} (Rank ${rank.level})!`);
        render();
      },
    });
  };
  openModal('boon-vault', 'Vesper’s Shop', render);
}

function openStoryModal() {
  openModal('story', 'Chronicle of the Knave', () => {
    renderStoryModal({
      bodyEl: dom.modalBody,
      profile: appState.profile,
      onWatchCinematic: () => {
        closeModal();
        if (appState.profile.musicEnabled) startBackgroundMusic('crypt');
        playStoryCinematic();
      },
      onWatchCh2Cinematic: () => {
        closeModal();
        if (appState.profile.musicEnabled) startBackgroundMusic('throne');
        playStoryCinematic({
          scenes: CHAPTER2_CINEMATIC_SCENES,
          finishLabel: 'Return to Map',
        });
      },
      onReadShortStory: () => {
        openModal('story', SHORT_STORY.title, () => {
          renderShortStoryModal({
            bodyEl: dom.modalBody,
            profile: appState.profile,
            onBack: () => openStoryModal(),
          });
          dom.modalBody.scrollTop = 0;
        });
      },
    });
  });
}

function openCodexModal() {
  appState.codexSelectedId = null;
  let savedScroll = 0;
  const render = (restoreScroll = false) => {
    renderCodexModal({
      bodyEl: dom.modalBody,
      profile: appState.profile,
      activeTab: appState.codexTab,
      rarityFilter: appState.codexRarity,
      sortBy: appState.codexSort || 'default',
      selectedId: appState.codexSelectedId,
      onSwitchTab: (tab) => {
        appState.codexTab = tab;
        appState.codexRarity = 'all';
        appState.codexSelectedId = null;
        savedScroll = 0;
        render(false);
        dom.modalBody.scrollTop = 0;
      },
      onSwitchRarity: (rarity) => {
        appState.codexRarity = rarity;
        savedScroll = 0;
        render(false);
        dom.modalBody.scrollTop = 0;
      },
      onChangeSort: (sortVal) => {
        appState.codexSort = sortVal;
        savedScroll = 0;
        render(false);
        dom.modalBody.scrollTop = 0;
      },
      onSelectEntry: (id) => {
        if (id) {
          savedScroll = dom.modalBody.scrollTop || 0;
          appState.codexSelectedId = id;
          render(false);
          dom.modalBody.scrollTop = 0;
        } else {
          appState.codexSelectedId = null;
          render(true);
        }
      },
    });
    if (restoreScroll && savedScroll > 0) {
      dom.modalBody.scrollTop = savedScroll;
    }
  };
  openModal('codex', 'Compendium', () => render(false));
}

// ---------------- Android Hardware / Gesture Back Button Support ----------------
function wireAndroidBackButton() {
  if (typeof window === 'undefined' || !window.history || typeof window.history.pushState !== 'function') {
    return;
  }
  const pushGuard = () => {
    try {
      window.history.pushState({ scroundrelGuard: true }, '', window.location.href);
    } catch {
      // Ignore in restricted history contexts
    }
  };

  try {
    window.history.replaceState({ scroundrelRoot: true }, '', window.location.href);
    pushGuard();
  } catch {
    return;
  }

  let exitArmedUntil = 0;

  window.addEventListener('popstate', () => {
    // 1. Close fullscreen Intro / Chapter 2 / Boss Entrance Cinematic if playing
    const bossCine = document.getElementById('boss-cinematic-overlay');
    if (bossCine) {
      const dismissBtn = bossCine.querySelector('[data-boss-cine="close"]') || bossCine.querySelector('[data-boss-choice="0"]');
      dismissBtn?.click();
      pushGuard();
      return;
    }
    const cine = document.getElementById('story-cinematic-overlay');
    if (cine) {
      cine.querySelector('[data-cine="skip"]')?.click();
      pushGuard();
      return;
    }

    // 2. Step back from Bestiary creature detail -> Bestiary grid
    if (appState.openModal === 'codex' && appState.codexSelectedId) {
      dom.modalBody.querySelector('[data-codex-back]')?.click();
      pushGuard();
      return;
    }

    // 3. Close any open modal (Victory/Defeat stays locked until an action button is chosen)
    if (appState.openModal) {
      dismissModal();
      pushGuard();
      return;
    }

    // 4. Close Pop-Up Game Menu
    if (appState.menuOpen) {
      setMenuOpen(false);
      pushGuard();
      return;
    }

    // 5. Return from active Dungeon -> Realm Map (run is already auto-saved!)
    if (appState.view === 'game') {
      if (appState.activeRun) saveLastPlayed(appState.activeRun);
      setView('map');
      showToast('Returned to Realm Map (run auto-saved)');
      pushGuard();
      return;
    }

    // 6. On Chapter 2 Map -> slide back down to Chapter 1 Map
    if (appState.view === 'map' && appState.activeChapter === 2) {
      const downBtn = dom.mapView.querySelector('[data-switch-chapter="1"]');
      if (downBtn) {
        downBtn.click();
      } else {
        appState.activeChapter = 1;
        appState.selectedDungeonId = 'whispering-crypt';
        renderCurrentView();
      }
      pushGuard();
      return;
    }

    // 7. Top-level Chapter 1 Map: require double-Back within 2s to exit/minimize
    const now = Date.now();
    if (now < exitArmedUntil) {
      return; // Allow browser/Android to exit naturally
    }
    exitArmedUntil = now + 2000;
    showToast('Press Back again to exit');
    pushGuard();
  });
}

function syncViewportHeight() {
  const h = Math.round(window.visualViewport?.height || window.innerHeight || 0);
  if (h > 200) {
    document.documentElement.style.setProperty('--app-height', `${h}px`);
  }
}

// ---------------- Event Wiring & Boot ----------------
function wireEvents() {
  syncViewportHeight();
  window.addEventListener('resize', syncViewportHeight, { passive: true });
  window.visualViewport?.addEventListener('resize', syncViewportHeight, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(syncViewportHeight, 120), { passive: true });
  updateDockPortraitButton();
  dom.modalClose.innerHTML = iconSvg('close', 'btn-ico');
  if (dom.btnTableUndo) {
    dom.btnTableUndo.innerHTML = iconSvg('undo', 'btn-ico');
    dom.btnTableUndo.addEventListener('click', handleUndo);
  }
  if (dom.bossEntrance) {
    dom.bossEntrance.addEventListener('click', () => {
      dom.bossEntrance.classList.remove('show');
    });
  }
  if (dom.roomStage) {
    dom.roomStage.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  dom.btnMenuToggle.addEventListener('click', () => setMenuOpen(!appState.menuOpen));
  dom.btnToggleTabletDeck?.addEventListener('click', () => {
    appState.profile.tabletCollapseDeck = !appState.profile.tabletCollapseDeck;
    saveProfile(appState.profile);
    applyCosmetics();
    playSfx('card', appState.profile.soundEnabled);
  });
  dom.btnToggleTabletCodex?.addEventListener('click', () => {
    appState.profile.tabletCollapseCodex = !appState.profile.tabletCollapseCodex;
    saveProfile(appState.profile);
    applyCosmetics();
    playSfx('card', appState.profile.soundEnabled);
  });
  dom.popupBackdrop.addEventListener('click', (e) => {
    if (e.target === dom.popupBackdrop) setMenuOpen(false);
  });

  wireSlideToFlee();
  wireAndroidBackButton();

  dom.modalClose.addEventListener('click', dismissModal);
  dom.modalBackdrop.addEventListener('click', (e) => {
    if (e.target === dom.modalBackdrop) dismissModal();
  });
  document.addEventListener('keydown', (e) => {
    // Ignore shortcuts when typing in seed input or during fullscreen intro cinematic
    if (document.getElementById('story-cinematic-overlay')) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'Escape') {
      if (appState.menuOpen) setMenuOpen(false);
      else if (appState.openModal) dismissModal();
      else setMenuOpen(true);
      return;
    }

    if (appState.menuOpen || appState.openModal) return;
    if (appState.view !== 'game' || !appState.activeRun || appState.activeRun.status !== 'playing') return;

    // PC Keyboard Shortcuts: 1-4 play card (Shift+1-4 barehanded), Z undo, F flee, M map
    if (['1', '2', '3', '4'].includes(e.key)) {
      const slotIdx = Number(e.key) - 1;
      const card = appState.activeRun.room[slotIdx];
      if (!card) return;
      e.preventDefault();
      const cardEl = dom.roomStage.querySelector(`[data-card-id="${card.id}"]`);
      if (cardEl) {
        const rect = cardEl.getBoundingClientRect();
        lastTapCoords = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
      if (card.type === 'monster') {
        handleCardTap(card.id, e.shiftKey ? 'bare' : 'weapon');
      } else {
        handleCardTap(card.id, 'single');
      }
    } else if (e.key.toLowerCase() === 'z' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      handleUndo();
    } else if (e.key.toLowerCase() === 'f') {
      e.preventDefault();
      handleFlee();
    } else if (e.key.toLowerCase() === 'm') {
      e.preventDefault();
      setView('map');
    }
  });

  // Keep mobile screen awake while playing (Screen Wake Lock API)
  let wakeLockSentinel = null;
  const requestWakeLock = async () => {
    if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    if (wakeLockSentinel && !wakeLockSentinel.released) return;
    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
      });
    } catch {
      // Ignore if battery saver or browser denies wake lock
    }
  };
  requestWakeLock();

  // Start ambient dungeon music, wake lock, and portrait lock on first user tap
  const unlockAudio = () => {
    if (appState.profile.musicEnabled) {
      startBackgroundMusic();
    }
    requestWakeLock();
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      screen.orientation.lock('portrait').catch(() => {});
    }
    window.removeEventListener('pointerdown', unlockAudio);
    window.removeEventListener('keydown', unlockAudio);
  };
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio, { passive: true });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    appState.deferredInstallPrompt = e;
    if (appState.menuOpen) renderPopupMenu();
  });
  window.addEventListener('appinstalled', () => {
    appState.deferredInstallPrompt = null;
    appState.isInstalled = true;
    if (appState.menuOpen) renderPopupMenu();
    showToast("Knave's Descent installed!");
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (appState.activeRun) saveLastPlayed(appState.activeRun);
      stopBackgroundMusic();
      suspendAudio();
    } else {
      setTimeout(syncViewportHeight, 80);
      requestWakeLock();
      if (appState.profile.musicEnabled) {
        const resumeTrack =
          appState.view === 'game'
            ? appState.musicOverride || getCurrentDefaultMusicTrack()
            : 'crypt';
        startBackgroundMusic(resumeTrack);
      }
    }
  });
  window.addEventListener('pagehide', () => {
    if (appState.activeRun) saveLastPlayed(appState.activeRun);
  });
}

function renderTabletSidebars(run) {
  if (!run || !dom.tabletDeckPanel || !dom.tabletCodexPanel) return;
  if (window.innerWidth < 1024 || window.innerWidth <= window.innerHeight) return;

  // 1) Control Column Middle Panel: Always-On Live Draw Pile + Active Buffs & Rules
  const bd = getDeckBreakdown(run);
  const sealObj = run.sovereignSeal > 0 ? getSovereignSealByLevel(run.sovereignSeal) : null;
  const activeSkills = !run.puristMode && !run.isDailyDeal && Array.isArray(run.activeSkills) ? run.activeSkills : [];
  const multi = isMulticlassSkills(activeSkills);
  const activeBoons = Array.isArray(run.activeBoons) ? run.activeBoons : [];
  const activeProvs = Array.isArray(run.activeProvisions) ? run.activeProvisions : [];
  const bossPassive = getActiveRoomBossPassive(run);

  const skillChips = activeSkills
    .map((id) => {
      const sk = getSkillById(id);
      if (!sk) return '';
      const rk = Math.max(1, Math.min(3, Number(run.skillRanks?.[id] || 1)));
      const spec = getSkillRankSpec(id, rk) || sk;
      const pro = multi && spec.multiPro ? spec.multiPro : spec.pro;
      const rkTag = rk >= 2 ? ` ${getSkillRankRoman(rk)}` : '';
      return `<div class="tp-buff-row"><strong>${esc(sk.name)}${rkTag}</strong><small>${esc(pro)}</small></div>`;
    })
    .join('');
  const boonChips = activeBoons
    .map((id) => {
      const b = getBoonById(id);
      if (!b) return '';
      return `<div class="tp-buff-row is-boon"><strong>✦ ${esc(b.name)}</strong><small>${esc(b.desc)}</small></div>`;
    })
    .join('');
  const provChips = activeProvs
    .map((id) => {
      const p = RUN_PROVISIONS.find((x) => x.id === id);
      if (!p) return '';
      return `<div class="tp-buff-row is-prov"><strong>${esc(p.name)}</strong><small>${esc(p.desc)}</small></div>`;
    })
    .join('');
  const activeRelics =
    !run.puristMode && !run.isEndless && !run.isDailyDeal && !run.isTutorial
      ? run.activeRelics || getActiveLoreRelics(appState.profile)
      : null;
  const relicChips = [
    activeRelics?.hasSilentBell
      ? `<div class="tp-buff-row is-boon"><strong>✦ The Silent Bell</strong><small>+2 Max HP (Chapter 2 Relic)</small></div>`
      : '',
    activeRelics?.hasFirstWhetstone
      ? `<div class="tp-buff-row is-boon"><strong>✦ The First Whetstone</strong><small>+1 Starter Weapon ATK (Chapter 2 Relic)</small></div>`
      : '',
  ].join('');

  dom.tabletDeckPanel.innerHTML = `
    <div class="tp-head">
      <span class="tp-title">${iconSvg('layers', 'inline-ico')} Draw Pile</span>
      <span class="tp-badge">${bd.total} Left</span>
    </div>
    <div class="tp-deck-grid">
      <div class="tp-deck-stat is-mon"><span>♣ Monsters</span><strong>${bd.monsters}</strong></div>
      <div class="tp-deck-stat is-wpn"><span>♦ Weapons</span><strong>${bd.weapons}</strong></div>
      <div class="tp-deck-stat is-pot"><span>♥ Potions</span><strong>${bd.potions}</strong></div>
      <div class="tp-deck-stat is-shr"><span>✦ Shrines</span><strong>${bd.shrines}</strong></div>
    </div>
    <div class="tp-boss-line ${bd.bossInDeck ? 'is-lurking' : ''}">
      ${iconSvg('crown', 'inline-ico')}
      <span>${
        run.bossDefeated
          ? 'Dungeon Boss Vanquished'
          : bd.bossInDeck
          ? `${esc(run.boss?.name || 'Boss')} lurks in deck`
          : bossPassive
          ? `${esc(run.boss?.name || 'Boss')} in encounter!`
          : 'No Boss in remaining deck'
      }</span>
    </div>
    <div class="tp-divider"></div>
    <div class="tp-head">
      <span class="tp-title">${iconSvg('sparkle', 'inline-ico')} Active Buffs &amp; Rules</span>
      ${sealObj ? `<span class="tp-badge is-seal">Seal ${sealObj.roman}</span>` : ''}
    </div>
    <div class="tp-buffs-scroll">
      ${
        run.puristMode
          ? `<div class="tp-buff-row"><strong>Purist Mode</strong><small>Classic 44-card rules · No Skills, Relics or Shrines.</small></div>`
          : ''
      }
      ${
        run.shrinelessChallenge
          ? `<div class="tp-buff-row is-boon"><strong>★ Shrineless Challenge</strong><small>0 Sanctuary Shrines · Conquer to Gild</small></div>`
          : ''
      }
      ${
        sealObj
          ? `<div class="tp-buff-row is-seal"><strong>Sovereign Seal ${sealObj.roman}</strong><small>${esc(sealObj.rule)}</small></div>`
          : ''
      }
      ${
        bossPassive
          ? `<div class="tp-buff-row is-boss"><strong>Boss Trait · ${esc(bossPassive.name)}</strong><small>${esc(bossPassive.summary)}</small></div>`
          : ''
      }
      ${relicChips}
      ${skillChips}
      ${boonChips}
      ${provChips}
      ${
        !run.puristMode && !sealObj && !bossPassive && !relicChips && !skillChips && !boonChips && !provChips
          ? `<div class="tp-empty-note">Standard descent rules active. Equip Skills or claim Shrine Boons to see live buffs here.</div>`
          : ''
      }
    </div>
  `;

  renderTabletCodexPanel(run);
}

function renderTabletCodexPanel(run) {
  if (!run || !dom.tabletCodexPanel) return;
  if (window.innerWidth < 1024 || window.innerWidth <= window.innerHeight) return;
  const activeTab = appState.tabletRightTab === 'journal' ? 'journal' : 'inspect';

  let bodyHtml = '';
  if (activeTab === 'journal') {
    const entries = Array.isArray(run.journal) ? [...run.journal].reverse() : [];
    const glyphs = {
      'combat-weapon': '⚔',
      'combat-bare': '✊',
      potion: '♥',
      'potion-wasted': '✕',
      weapon: '♦',
      shrine: '✦',
      'shrine-reforge': '✦',
      'shrine-boon': '✦',
      flee: '↩',
      info: '✧',
    };
    const fmtTabletInk = (txt) => {
      let s = esc(txt || '');
      s = s.replace(/(\(-\d+\s*HP\))/g, '<span class="j-dmg-num">$1</span>');
      s = s.replace(/(\(\+\d+\s*HP[^)]*\))/g, '<span class="j-heal-num">$1</span>');
      return s;
    };
    bodyHtml = entries.length
      ? `<div class="tp-journal-list">
           ${entries
             .map((entry) => {
               const k = entry.type || entry.kind || 'info';
               const g = glyphs[k] || '•';
               return `
                 <div class="tp-journal-item is-${esc(k)}">
                   <span class="tp-journal-enc">${g} Enc ${entry.enc || entry.room || 1}</span>
                   <span class="tp-journal-txt">${fmtTabletInk(entry.text || '')}</span>
                 </div>
               `;
             })
             .join('')}
         </div>`
      : `<div class="tp-empty-note">Your Field Journal will record every strike, potion, and parley as you descend.</div>`;
  } else {
    const card = appState.tabletInspectCard || null;
    if (!card) {
      bodyHtml = `
        <div class="tp-inspect-prompt">
          ${iconSvg('codex', 'btn-ico')}
          <strong>Compendium Inspector</strong>
          <p>Press &amp; hold (or hover) any card on the table to inspect its artwork, weapon style, and lore.</p>
        </div>
      `;
    } else {
      const artPath = getCardArtPath(card);
      const file = artPath ? artPath.split('/').pop() : '';
      const entry = card.isBoss
        ? CODEX_ENTRIES.find((e) => e.bossId && (e.bossId === card.bossId || e.bossId === run.boss?.id))
        : file
        ? CODEX_ENTRIES.find((e) => !e.bossId && (e.id === file || e.img === file))
        : null;
      const title = entry?.name || getCardFlavorName(card);
      const wepStyleId = card.type === 'weapon' ? getWeaponCardStyle(card) : null;
      const wepStyleName = wepStyleId ? WEAPON_STYLES.find((s) => s.id === wepStyleId)?.name || '' : '';
      const baseTier = entry?.tier || (card.type === 'shrine' ? 'Sanctuary Shrine' : card.type === 'potion' ? 'Healing Elixir' : card.type === 'weapon' ? 'Weapon' : 'Dungeon Foe');
      const tier = wepStyleName ? `${baseTier} · ${wepStyleName}` : baseTier;
      const lore =
        entry?.lore ||
        (card.type === 'shrine'
          ? 'An ancient stone sanctuary glowing in the vault gloom. Offers a choice of Full Heal, Weapon Reforge, or a permanent Shrine Boon.'
          : 'A card drawn from the shifting Sovereign Deck.');
      const rarity = entry ? getCodexRarity(entry) : card.isBoss ? 'boss' : card.rarity || '';
      const kills = entry && entry.category === 'monsters' ? (appState.profile.defeatedMonsters?.[entry.id] || 0) : 0;
      const target = entry && entry.category === 'monsters' ? getMasteryTarget(rarity) : 0;
      const bp = card.isBoss ? getBossPassive(card.bossId || run.boss?.id) : null;
      const effVal = card.type === 'monster' ? getEffectiveMonsterPower(run, card) : card.value;
      const masteryPct = target > 0 ? Math.min(100, Math.round((kills / target) * 100)) : 0;
      bodyHtml = `
        <div class="tp-inspect-wrap">
          ${
            artPath
              ? `<div class="tp-inspect-art-box ${rarity ? `rarity-${rarity}` : ''}">
                   <img class="tp-inspect-art" src="${esc(artPath)}" alt="${esc(title)}" />
                   ${effVal > 0 ? `<span class="tp-inspect-val">${card.type === 'weapon' ? `ATK ${effVal}` : card.type === 'potion' ? `+${effVal} HP` : `PWR ${effVal}`}</span>` : ''}
                 </div>`
              : ''
          }
          <div class="tp-inspect-meta">
            <div class="tp-inspect-tier">${esc(tier)}</div>
            <h3 class="tp-inspect-name">${esc(title)}</h3>
            ${
              bp
                ? `<div class="tp-buff-row is-boss"><strong>${esc(bp.name)}</strong><small>${esc(bp.summary)}</small></div>`
                : ''
            }
            ${
              target > 0
                ? `<div class="tp-mastery-line">
                     <div class="tp-mastery-top"><span>Gilded Mastery</span><strong>${kills} / ${target}</strong></div>
                     <div class="tp-mastery-bar"><span style="width:${masteryPct}%"></span></div>
                   </div>`
                : ''
            }
            <p class="tp-inspect-lore">${esc(lore)}</p>
          </div>
        </div>
      `;
    }

    // Bottom-half Equipped Weapon mini-card showcase (actual scaled-down card filling the open space!)
    const eqCard = run.weapon?.card || null;
    if (eqCard) {
      const eqArt = getCardArtPath(eqCard);
      const eqName = getCardFlavorName(eqCard);
      const eqStyleId = getWeaponCardStyle(eqCard);
      const eqStyleName = eqStyleId ? WEAPON_STYLES.find((s) => s.id === eqStyleId)?.name || 'Weapon' : 'Weapon';
      const eqMax = getWeaponMaxTarget(run.weapon, run.archetypeId, run);
      const eqMaxLabel = eqMax === Infinity ? 'ANY' : eqMax >= 2 ? `≤${eqMax}` : '0';
      const chainCount = run.weaponChain || 0;
      bodyHtml += `
        <div class="tp-ew-stage">
          <div class="tp-ew-stage-head">
            <span>${iconSvg('sword', 'inline-ico')} Equipped Weapon</span>
            <small>${esc(eqStyleName)}</small>
          </div>
          <div class="tp-ew-card">
            ${eqArt ? `<img class="tp-ew-card-art" src="${esc(eqArt)}" alt="${esc(eqName)}" />` : ''}
            <div class="tp-ew-card-top">
              <span class="tp-ew-card-rank">${eqCard.value}♦</span>
              <span class="tp-ew-card-name">${esc(eqName)}</span>
            </div>
            <div class="tp-ew-card-foot">
              <span class="tp-ew-pill is-atk">DEF/ATK <strong>${eqCard.value}</strong></span>
              <span class="tp-ew-pill is-max ${eqMax !== Infinity && eqMax <= 4 ? 'is-low' : ''}">MAX <strong>${esc(eqMaxLabel)}</strong></span>
              ${chainCount >= 2 ? `<span class="tp-ew-pill is-chain">${chainCount}×</span>` : ''}
            </div>
          </div>
        </div>
      `;
    } else {
      bodyHtml += `
        <div class="tp-ew-stage">
          <div class="tp-ew-stage-head">
            <span>${iconSvg('fist', 'inline-ico')} Equipped Weapon</span>
            <small>Unarmed</small>
          </div>
          <div class="tp-equipped-weapon-card is-unarmed">
            <div class="tp-ew-thumb">${iconSvg('fist', 'btn-ico')}</div>
            <div class="tp-ew-info">
              <div class="tp-ew-name">Unarmed</div>
              <div class="tp-ew-stats"><span class="tp-ew-pill">Tap any ♦ Weapon to arm</span></div>
            </div>
          </div>
        </div>
      `;
    }
  }

  // Live Context Notices (Tutorial Guide, Boss Aura, Active Seal/Pact) placed right above Dungeon Name footer
  const noticeBlocks = [];
  const coach = getTutorialCoach(run);
  if (coach) {
    noticeBlocks.push(`
      <div class="tp-notice is-tutorial">
        <div class="tp-notice-head">${iconSvg('book', 'inline-ico')} ${esc(coach.step)}</div>
        <div class="tp-notice-body">${esc(coach.text)}</div>
      </div>
    `);
  }
  const activeBossPassive = getActiveRoomBossPassive(run);
  if (activeBossPassive) {
    noticeBlocks.push(`
      <div class="tp-notice is-boss">
        <div class="tp-notice-head">${iconSvg('crown', 'inline-ico')} Boss Aura · ${esc(activeBossPassive.name)}</div>
        <div class="tp-notice-body">${esc(activeBossPassive.summary)}</div>
      </div>
    `);
  }
  if (run.dailyModifier?.name) {
    noticeBlocks.push(`
      <div class="tp-notice is-pact">
        <div class="tp-notice-head">${iconSvg('sparkle', 'inline-ico')} Daily Pact · ${esc(run.dailyModifier.name)}</div>
        <div class="tp-notice-body">${esc(run.dailyModifier.desc || '')}</div>
      </div>
    `);
  }
  const noticesHtml = noticeBlocks.length ? `<div class="tp-notices">${noticeBlocks.join('')}</div>` : '';

  // Pinned Run Ledger Footer (brings back Encounter Pips + Run Stats)
  const clearedInRoom = Math.min(run.resolvedInRoom || 0, 3);
  const leftInRoom = Math.max(0, 3 - clearedInRoom);
  const isLastPick = leftInRoom === 1 && run.deck.length > 0 && run.status === 'playing';
  const ledgerPips =
    run.deck.length > 0
      ? `<span class="meta-pips" title="${leftInRoom} move${leftInRoom === 1 ? '' : 's'} left in this room">${[0, 1, 2]
          .map(
            (i) =>
              `<span class="enc-pip ${i < leftInRoom ? 'filled' : ''} ${
                isLastPick && i === 0 ? 'is-last-pick' : ''
              }"></span>`
          )
          .join('')}</span>`
      : `<span class="tp-badge">Final Room</span>`;
  const dungeonLabel = run.isEndless
    ? `Unbound Rift · Wave ${run.endlessWave || 1}`
    : run.dungeonName || 'Descent';

  dom.tabletCodexPanel.innerHTML = `
    <div class="tp-tabs" role="tablist">
      <button type="button" class="tp-tab ${activeTab === 'inspect' ? 'is-active' : ''}" data-tp-tab="inspect">${iconSvg('book', 'inline-ico')} Inspect</button>
      <button type="button" class="tp-tab ${activeTab === 'journal' ? 'is-active' : ''}" data-tp-tab="journal">${iconSvg('scroll', 'inline-ico')} Journal</button>
    </div>
    <div class="tp-codex-body">${bodyHtml}</div>
    ${noticesHtml}
    <div class="tp-run-footer">
      <div class="tp-run-foot-head">
        <span class="tp-run-dungeon">${esc(dungeonLabel)}</span>
        ${ledgerPips}
      </div>
      <div class="tp-run-foot-stats">
        <div class="tp-rf-stat"><span>Room</span><strong>#${run.roomNumber || 1}</strong></div>
        <div class="tp-rf-stat"><span>Slain</span><strong>${run.monstersDefeated || 0}</strong></div>
        <div class="tp-rf-stat"><span>Moves</span><strong>${leftInRoom} left</strong></div>
      </div>
    </div>
  `;

  dom.tabletCodexPanel.querySelectorAll('[data-tp-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.tabletRightTab = btn.dataset.tpTab;
      playSfx('card', appState.profile.soundEnabled);
      renderTabletCodexPanel(run);
    });
  });
}

let bootSplashActive = true;

function dismissBootSplash() {
  if (!bootSplashActive) return;
  bootSplashActive = false;
  const el = document.getElementById('boot-splash');
  if (!el) return;
  el.classList.add('is-hidden');
  setTimeout(() => el.remove(), 420);
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded) return;
      // Only auto-reload while the boot splash is still up (never yank the player mid-tap!)
      if (bootSplashActive) {
        reloaded = true;
        window.location.reload();
      } else {
        showToast('New update ready — will apply on next launch!');
      }
    });
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        const updating = Boolean(reg.installing || reg.waiting);
        setTimeout(() => dismissBootSplash(), updating ? 1350 : 620);
      })
      .catch(() => {
        setTimeout(() => dismissBootSplash(), 620);
      });
    // Hard safety cap so splash never hangs
    setTimeout(() => dismissBootSplash(), 1800);
  } else {
    setTimeout(() => dismissBootSplash(), 550);
  }
}

function boot() {
  // Always register SW and guarantee splash dismissal first so the app can never hang on a black screen
  setTimeout(() => dismissBootSplash(), 2200);
  registerServiceWorker();

  try {
    applyCosmetics();
    wireEvents();

    const last = loadLastPlayed();
    if (last && last.status === 'playing') {
      try {
        appState.activeRun = last;
        appState.selectedDungeonId = last.dungeonId || 'whispering-crypt';
        setView('game');
        showToast(`Resumed ${last.dungeonName} (Encounter ${last.roomNumber})`);
      } catch (runErr) {
        console.error('Failed to resume saved run, returning to World Map:', runErr);
        clearLastPlayed();
        appState.activeRun = null;
        setView('map');
      }
    } else {
      appState.activeRun = last;
      setView('map');
      if (!appState.profile.vesperGreeted && !(appState.profile.playerName || '').trim()) {
        setTimeout(() => {
          if (appState.view === 'map' && !appState.openModal) {
            openVesperModal(true);
          }
        }, 360);
      }
    }
  } catch (bootErr) {
    console.error('Boot recovery triggered:', bootErr);
    dismissBootSplash();
    try {
      setView('map');
    } catch {}
  }
}

boot();
