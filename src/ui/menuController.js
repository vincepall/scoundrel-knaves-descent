// Knave Popup Menu Controller: Play, Skills, Progress, Customize & Settings Tabs
import {
  CARD_DECKS,
  BACKGROUNDS,
  HUD_THEMES,
  isUnlocked,
  isSoundtrackUnlocked,
} from '../data/catalog.js';
import { CODEX_ENTRIES } from '../data/codexLore.js';
import { STORY_SEALS } from '../data/storyLore.js';
import {
  MASTERY_CONTRACTS,
  getWeeklyBounties,
  ensureWeeklyBountiesState,
} from '../data/endgame.js';
import { hasVesperNews } from '../data/bossDialogues.js';
import {
  getHighestClearedSeal,
  getSovereignSealByLevel,
  getEquippedTitle,
} from '../data/sovereignSeals.js';
import {
  getKnavePortrait,
  getLevelProgress,
  getUnspentSkillPoints,
  canUnlockSkill,
  canUpgradeSkillRank,
  getSkillById,
  getSkillUnlockedRank,
  getSkillActiveRank,
  getSkillRankRoman,
  isDailyUnlocked,
} from '../data/skills.js';
import {
  ALL_WEAPON_STYLE_IDS,
  normalizeEnabledWeaponStyles,
} from '../data/weaponStyles.js';
import {
  ROLEPLAY_GEAR,
  normalizeEquippedGear,
} from '../data/roleplayGear.js';
import { buildKnaveSkillTreeHtml, wireKnaveSkillTreeEvents } from './skillsModal.js';
import { canFlee } from '../game/engine.js';
import {
  saveProfile,
  saveLastPlayed,
  clearLastPlayed,
  loadQuickSave,
  saveQuickSave,
} from '../game/storage.js';
import {
  playSfx,
  startBackgroundMusic,
  stopBackgroundMusic,
  setMusicVolume,
  setSfxVolume,
  SOUNDTRACKS,
  getSoundtrackById,
  triggerHaptic,
  isHapticsSupported,
} from '../game/audio.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

export function createMenuController(deps) {
  const {
    dom,
    appState,
    APP_VERSION,
    isAppInstalled,
    showToast,
    applyCosmetics,
    syncFxPause,
    getCurrentDefaultMusicTrack,
    setView,
    renderCurrentView,
    renderGameTable,
    updateSlideFleeState,
    openModal,
    closeModal,
    openCustomizeModal,
    openSavesModal,
    openDungeonJournalModal,
    openWeeklyBountiesModal,
    openCareerStatsModal,
    openBackupModal,
    handleInstallApp,
    openDailyDealModal,
    openContractsModal,
    openWeaponStylesModal,
    openDungeonEntryModal,
    openRulesModal,
    openNewGameConfirmModal,
    openVesperModal,
    openStoryModal,
    openCodexModal,
  } = deps;

  // ---------------- Pop-Up Game Menu ----------------
  function renderPopupMenu() {
    const lvProg = getLevelProgress(appState.profile.xp || 0);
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
        ${
          soundOn
            ? `<div class="settings-vol-row">
                 <label for="sfx-vol-slider">SFX Volume</label>
                 <input id="sfx-vol-slider" type="range" min="10" max="100" step="5" value="${Math.round((appState.profile.sfxVolume ?? 0.85) * 100)}" data-vol-slider="sfx" />
                 <span class="settings-vol-val">${Math.round((appState.profile.sfxVolume ?? 0.85) * 100)}%</span>
               </div>`
            : ''
        }
        <button type="button" class="popup-item popup-toggle" data-menu="music">
          ${iconSvg(musicOn ? 'soundOn' : 'soundOff', 'menu-ico')}
          <span>Background Music</span>
          <span class="menu-pill ${musicOn ? 'is-on' : ''}">${musicOn ? 'On' : 'Off'}</span>
        </button>
        ${
          musicOn
            ? `<div class="settings-vol-row">
                 <label for="music-vol-slider">Music Volume</label>
                 <input id="music-vol-slider" type="range" min="10" max="100" step="5" value="${Math.round((appState.profile.musicVolume ?? 0.7) * 100)}" data-vol-slider="music" />
                 <span class="settings-vol-val">${Math.round((appState.profile.musicVolume ?? 0.7) * 100)}%</span>
               </div>`
            : ''
        }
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

    dom.popupMenu.querySelectorAll('[data-vol-slider]').forEach((slider) => {
      slider.addEventListener('input', () => {
        const pct = Math.max(10, Math.min(100, Number(slider.value) || 70));
        const valEl = slider.parentElement?.querySelector('.settings-vol-val');
        if (valEl) valEl.textContent = `${pct}%`;
        if (slider.dataset.volSlider === 'music') {
          appState.profile.musicVolume = pct / 100;
          setMusicVolume(appState.profile.musicVolume);
        } else {
          appState.profile.sfxVolume = pct / 100;
          setSfxVolume(appState.profile.sfxVolume);
        }
        saveProfile(appState.profile);
      });
    });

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

  return {
    renderPopupMenu,
    updateDockPortraitButton,
    setMenuOpen,
  };
}
