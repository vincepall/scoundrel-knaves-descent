// Modals: Customize Gallery, Save Slots Manager, Rules Guide, and Run Result Summary (Zero Emojis)
import {
  CARD_DECKS,
  BACKGROUNDS,
  HUD_THEMES,
  ENDLESS_DIFFICULTIES,
  getEndlessDifficulty,
  getActiveLoreRelics,
  getDungeonById,
  isUnlocked,
  getUnlockProgressText,
  isSoundtrackUnlocked,
  getSoundtrackUnlockText,
} from '../data/catalog.js';
import { getCardsRemainingCount, getWeaponMaxTarget } from '../game/engine.js';
import { getSkillById, getSkillRankRoman } from '../data/skills.js';
import { WEAPON_STYLES } from '../data/weaponStyles.js';
import {
  GEAR_SLOTS,
  ROLEPLAY_GEAR,
  getRoleplayGearById,
  normalizeEquippedGear,
  getVesperRotatingGearStock,
} from '../data/roleplayGear.js';
import {
  SOVEREIGN_SEALS,
  isSovereignSealsUnlocked,
  getHighestClearedSeal,
  getMaxPlayableSeal,
  getSovereignSealByLevel,
  getActiveTrialSeal,
  getSealTrialClearedIds,
  getUnlockedTitles,
  getEquippedTitle,
} from '../data/sovereignSeals.js';
import { SOUNDTRACKS, getSoundtrackById } from '../game/audio.js';
import { getCardFlavorName } from './cardArt.js';
import { CODEX_ENTRIES, getCodexRarity } from '../data/codexLore.js';
import {
  STORY_SEALS,
  ENDGAME_EPILOGUE,
  WORLD_LORE_CHAPTERS,
  CHAPTER2_RELICS,
  CHAPTER2_EPILOGUE,
  SHORT_STORY,
} from '../data/storyLore.js';
import {
  MASTERY_CONTRACTS,
  DAILY_MODIFIERS,
  getBossPassive,
  getMasteryTarget,
  getIsoWeekKey,
  getWeeklyBounties,
  ensureWeeklyBountiesState,
} from '../data/endgame.js';
import {
  RANDOM_KNAVE_NAMES,
  getVesperQuestStage,
  getVesperDynamicSpeech,
} from '../data/bossDialogues.js';
import {
  SHRINE_BOONS,
  VAULT_UPGRADES,
  RUN_PROVISIONS,
  PATRON_TITHE_COST,
  VESPER_MASTERWORK_WEAPONS,
  MAX_ACTIVE_BOONS,
  MAX_PROVISION_STACK,
  getBoonById,
  getPatronRank,
  getProvisionCost,
  getDifficultyRewardBonus,
} from '../data/boons.js';
import {
  isShopUnlocked,
  isSkillsUnlocked,
  getLevelProgress,
  getUnspentSkillPoints,
  KNAVE_PORTRAITS,
  getKnavePortrait,
} from '../data/skills.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

function formatTime(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function renderCustomizeModal({
  bodyEl,
  profile,
  activeTab,
  defaultMusicTrack = 'crypt',
  musicOverride = null,
  onSwitchTab,
  onSelectCosmetic,
  onSelectMapMusic,
  onEquipGear,
  onInspectLocked,
  onEnableMusic,
}) {
  const tabs = [
    { id: 'decks', label: 'Decks' },
    { id: 'backgrounds', label: 'Table' },
    { id: 'huds', label: 'HUDs' },
    { id: 'music', label: 'Music' },
    { id: 'gear', label: 'Gear' },
  ];

  const tabsHtml = tabs
    .map(
      (t) =>
        `<button type="button" class="seg-tab ${t.id === activeTab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
    )
    .join('');

  if (activeTab === 'gear') {
    const ownedIds = Array.isArray(profile?.ownedGear) ? profile.ownedGear : [];
    const ownedSet = new Set(ownedIds);
    const equipped = normalizeEquippedGear(profile?.equippedGear, ownedIds);
    const wornCount = Object.values(equipped).filter(Boolean).length;
    let toneFilter = bodyEl.dataset.gearToneFilter || 'all';

    const renderGearPane = () => {
      bodyEl.dataset.gearToneFilter = toneFilter;
      const ownedItems = ROLEPLAY_GEAR.filter((g) => ownedSet.has(g.id));
      const fantasyOwnedCount = ownedItems.filter((g) => g.tone !== 'comedy').length;
      const comedyOwnedCount = ownedItems.filter((g) => g.tone === 'comedy').length;

      const loadoutSummaryHtml = GEAR_SLOTS.map((slot) => {
        const activeId = equipped[slot.id];
        const activeObj = activeId ? getRoleplayGearById(activeId) : null;
        const isComedy = activeObj?.tone === 'comedy';
        return `
          <div class="gear-loadout-pill ${activeObj ? 'is-filled' : ''}">
            <div class="gear-loadout-slot">${iconSvg(slot.icon, 'inline-ico')} ${esc(slot.name)}</div>
            <div class="gear-loadout-val">
              ${
                activeObj
                  ? `<span class="gear-loadout-name">${esc(activeObj.name)}</span>
                     <span class="gear-tone-tag ${isComedy ? 'is-comedy' : 'is-fantasy'}">${isComedy ? 'Comedy' : 'Fantasy'}</span>`
                  : `<span class="gear-loadout-empty">Empty</span>`
              }
            </div>
            ${
              activeObj
                ? `<button type="button" class="gear-quick-clear" data-gear-slot="${slot.id}" data-gear-id="" title="Unequip ${esc(activeObj.name)}" aria-label="Unequip ${esc(activeObj.name)}">×</button>`
                : ''
            }
          </div>
        `;
      }).join('');

      const filterPillsHtml = `
        <div class="gear-tone-filters" role="group" aria-label="Filter equipment tone">
          <button type="button" class="gear-filter-pill ${toneFilter === 'all' ? 'active' : ''}" data-gear-filter="all">All (${ownedItems.length})</button>
          <button type="button" class="gear-filter-pill ${toneFilter === 'fantasy' ? 'active' : ''}" data-gear-filter="fantasy">Fantasy RPG (${fantasyOwnedCount})</button>
          <button type="button" class="gear-filter-pill ${toneFilter === 'comedy' ? 'active' : ''}" data-gear-filter="comedy">Comedy (${comedyOwnedCount})</button>
        </div>
      `;

      const slotsHtml = GEAR_SLOTS.map((slot) => {
        const activeId = equipped[slot.id];
        const ownedForSlot = ROLEPLAY_GEAR.filter((g) => {
          if (g.slot !== slot.id || !ownedSet.has(g.id)) return false;
          if (toneFilter === 'fantasy') return g.tone !== 'comedy';
          if (toneFilter === 'comedy') return g.tone === 'comedy';
          return true;
        });
        const totalOwnedInSlot = ROLEPLAY_GEAR.filter((g) => g.slot === slot.id && ownedSet.has(g.id)).length;
        return `
          <div class="gear-slot-block">
            <div class="gear-slot-head">
              <span>${iconSvg(slot.icon, 'inline-ico')} ${esc(slot.name)}</span>
              <span class="gear-slot-cur">${totalOwnedInSlot} owned</span>
            </div>
            ${
              ownedForSlot.length > 0
                ? `<div class="gear-card-list">
                     ${ownedForSlot
                       .map((g) => {
                         const isEq = activeId === g.id;
                         const isComedy = g.tone === 'comedy';
                         return `
                           <button
                             type="button"
                             class="gear-item-card ${isEq ? 'is-equipped' : ''}"
                             data-gear-slot="${slot.id}"
                             data-gear-id="${isEq ? '' : esc(g.id)}"
                             title="${isEq ? 'Tap to unequip' : 'Tap to equip'}"
                           >
                             <div class="gear-item-top">
                               <strong class="gear-item-name">${esc(g.name)}</strong>
                               <span class="gear-tone-tag ${isComedy ? 'is-comedy' : 'is-fantasy'}">${isComedy ? 'Comedy' : 'Fantasy'}</span>
                               <span class="gear-eq-pill ${isEq ? 'is-on' : ''}">${isEq ? 'Equipped · Tap to Remove' : 'Equip'}</span>
                             </div>
                             <div class="gear-item-lore">${esc(g.lore)}</div>
                           </button>
                         `;
                       })
                       .join('')}
                   </div>`
                : `<div class="gear-empty-note">${
                    totalOwnedInSlot > 0
                      ? 'No owned items match this tone filter.'
                      : 'None owned yet — find as a dungeon victory drop or buy from Vesper’s rotating stock.'
                  }</div>`
            }
          </div>
        `;
      }).join('');

      bodyEl.innerHTML = `
        <div class="seg-tabs">${tabsHtml}</div>
        <div class="rule-block gear-wardrobe-head" style="margin-bottom:8px;">
          <div class="gear-wardrobe-title-row">
            <h3 style="margin:0;">${iconSvg('sparkle', 'inline-ico')} Roleplay Equipment (${wornCount}/4 Worn · ${ownedSet.size}/${ROLEPLAY_GEAR.length} Owned)</h3>
            ${
              wornCount > 0
                ? `<button type="button" class="metal-btn gear-unequip-all-btn" data-gear-slot="__all__" data-gear-id="">Unequip All</button>`
                : ''
            }
          </div>
          <p style="margin:4px 0 0; font-size:11.5px;">Zero-stat flavor gear that weaves custom combat &amp; travel vignettes into your Field Journal. Filter by <strong>Fantasy RPG</strong> or <strong>Comedy</strong> — tap any equipped piece to unequip.</p>
          <div class="gear-loadout-grid">${loadoutSummaryHtml}</div>
        </div>
        ${filterPillsHtml}
        <div class="gear-slots-wrap">${slotsHtml}</div>
      `;

      bodyEl.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => onSwitchTab(btn.dataset.tab));
      });
      bodyEl.querySelectorAll('[data-gear-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          toneFilter = btn.dataset.gearFilter || 'all';
          renderGearPane();
        });
      });
      bodyEl.querySelectorAll('[data-gear-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (onEquipGear) onEquipGear(btn.dataset.gearSlot, btn.dataset.gearId || null);
        });
      });
    };

    renderGearPane();
    return;
  }

  if (activeTab === 'music') {
    const defTrack = getSoundtrackById(defaultMusicTrack);
    const activeId = musicOverride || '__default__';
    const sortedTracks = [...SOUNDTRACKS].sort(
      (a, b) => Number(isSoundtrackUnlocked(b.id, profile)) - Number(isSoundtrackUnlocked(a.id, profile))
    );
    const musicRows = [
      {
        id: '__default__',
        name: `Dungeon Default (${defTrack.name})`,
        tagline: 'Automatically plays each dungeon’s signature score',
      },
      ...sortedTracks,
    ];

    const cardsHtml = musicRows
      .map((item) => {
        const unlocked = item.id === '__default__' || isSoundtrackUnlocked(item.id, profile);
        const selected = item.id === activeId;
        const badge = selected
          ? '<span class="cosmetic-status status-equipped">Playing</span>'
          : unlocked
          ? '<span class="cosmetic-status status-available">Play</span>'
          : `<span class="cosmetic-status status-locked">${iconSvg('lock', 'inline-ico')} Locked</span>`;
        const lockHint = unlocked ? '' : getSoundtrackUnlockText(item.id, profile);
        return `
          <button
            type="button"
            class="cosmetic-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}"
            data-cosmetic-kind="music"
            data-cosmetic-id="${esc(item.id)}"
            data-locked="${unlocked ? '0' : '1'}"
            data-lock-hint="${esc(lockHint)}"
            data-item-name="${esc(item.name)}"
          >
            <div class="cosmetic-music-ico">${iconSvg(unlocked ? 'soundOn' : 'lock', 'btn-ico')}</div>
            <div class="cosmetic-info">
              <div class="cosmetic-name">${esc(item.name)}</div>
              <div class="cosmetic-tagline">${unlocked ? esc(item.tagline) : esc(lockHint)}</div>
            </div>
            ${badge}
          </button>
        `;
      })
      .join('');

    const mutedBannerHtml =
      profile.musicEnabled === false
        ? `
          <div class="music-muted-banner" role="status">
            <div class="music-muted-text">
              ${iconSvg('soundOff', 'inline-ico')}
              <span>Background Music is turned off in Settings.</span>
            </div>
            <button type="button" class="metal-btn music-unmute-btn" data-action="enable-music">Turn On</button>
          </div>
        `
        : '';

    const ch3Cleared = Array.isArray(profile?.bossesDefeated) && profile.bossesDefeated.includes('grand-croupier');
    const curMapTrack = profile?.mapMusicTrack || 'default';
    const unlockedTracks = SOUNDTRACKS.filter((t) => isSoundtrackUnlocked(t.id, profile));
    const mapMusicPickerHtml = ch3Cleared
      ? `
        <div class="rule-block map-music-picker-box">
          <h3>${iconSvg('crown', 'inline-ico')} World Map Theme (Victory Reward)</h3>
          <p style="margin:0 0 6px; font-size:11.5px;">Choose any unlocked soundtrack to play on the World Map crossroads:</p>
          <select class="vesper-title-select" data-map-music-select aria-label="World Map Music Theme">
            <option value="default" ${curMapTrack === 'default' ? 'selected' : ''}>Default (Whispering Crypt)</option>
            ${unlockedTracks
              .map(
                (t) => `<option value="${esc(t.id)}" ${curMapTrack === t.id ? 'selected' : ''}>${esc(t.name)}</option>`
              )
              .join('')}
          </select>
        </div>
      `
      : `
        <div class="rule-block" style="opacity:0.78;">
          <h3>${iconSvg('lock', 'inline-ico')} World Map Theme</h3>
          <p style="margin:0; font-size:11.5px;">Defeat the Grand Croupier in Chapter III to set any dungeon soundtrack as your World Map theme.</p>
        </div>
      `;

    bodyEl.innerHTML = `
      <div class="seg-tabs">${tabsHtml}</div>
      ${mutedBannerHtml}
      ${mapMusicPickerHtml}
      <div class="cosmetic-grid">${cardsHtml}</div>
    `;

    bodyEl.querySelector('[data-map-music-select]')?.addEventListener('change', (e) => {
      if (onSelectMapMusic) onSelectMapMusic(e.currentTarget.value || 'default');
    });

    bodyEl.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => onSwitchTab(btn.dataset.tab));
    });
    bodyEl.querySelectorAll('[data-cosmetic-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.locked === '1') {
          if (onInspectLocked) {
            onInspectLocked({
              itemName: btn.dataset.itemName,
              contractId: '',
              hint: btn.dataset.lockHint || 'Locked',
            });
          }
          return;
        }
        onSelectCosmetic('music', btn.dataset.cosmeticId);
      });
    });
    const unmuteBtn = bodyEl.querySelector('[data-action="enable-music"]');
    if (unmuteBtn && onEnableMusic) {
      unmuteBtn.addEventListener('click', () => onEnableMusic());
    }
    return;
  }

  let items = CARD_DECKS;
  let currentId = profile.selectedDeck;
  let kind = 'deck';

  if (activeTab === 'backgrounds') {
    items = BACKGROUNDS;
    currentId = profile.selectedBackground;
    kind = 'background';
  } else if (activeTab === 'huds') {
    items = HUD_THEMES;
    currentId = profile.selectedHud;
    kind = 'hud';
  }

  const sortedItems = [...items].sort(
    (a, b) => Number(isUnlocked(b.unlock, profile)) - Number(isUnlocked(a.unlock, profile))
  );

  const cardsHtml = sortedItems
    .map((item) => {
      const unlocked = isUnlocked(item.unlock, profile);
      const selected = item.id === currentId;
      const thumbImg = item.frameImg || item.bgImg || item.hudImg;
      const preview = item.isCssHud
        ? `<div class="cosmetic-thumb css-hud-thumb" data-css-hud="${esc(item.id)}"><div class="css-hud-thumb-bars"><span class="css-hud-thumb-hp"></span><span class="css-hud-thumb-sub"></span></div></div>`
        : thumbImg
        ? item.isGlowDeck
          ? `<img src="${esc(thumbImg)}" alt="" class="cosmetic-thumb is-glow-thumb" data-glow-deck="${esc(item.id)}" />`
          : `<img src="${esc(thumbImg)}" alt="" class="cosmetic-thumb" />`
        : `<div class="swatch-stack">${item.swatch
            .map((hex) => `<span class="swatch-dot" style="background:${hex}"></span>`)
            .join('')}</div>`;
      const badge = selected
        ? '<span class="cosmetic-status status-equipped">Equipped</span>'
        : unlocked
        ? '<span class="cosmetic-status status-available">Select</span>'
        : `<span class="cosmetic-status status-locked">${iconSvg('lock', 'inline-ico')} Locked</span>`;

      const lockHint = unlocked ? '' : getUnlockProgressText(item.unlock, profile);
      const contractId = !unlocked && item.unlock?.type === 'contract' ? item.unlock.contractId : '';
      return `
        <button
          type="button"
          class="cosmetic-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}"
          data-cosmetic-kind="${kind}"
          data-cosmetic-id="${esc(item.id)}"
          data-locked="${unlocked ? '0' : '1'}"
          data-contract-id="${esc(contractId)}"
          data-lock-hint="${esc(lockHint)}"
          data-item-name="${esc(item.name)}"
        >
          ${preview}
          <div class="cosmetic-info">
            <div class="cosmetic-name">${esc(item.name)}</div>
            <div class="cosmetic-tagline">${unlocked ? esc(item.tagline) : esc(lockHint)}</div>
          </div>
          ${badge}
        </button>
      `;
    })
    .join('');

  const curDeck = CARD_DECKS.find((d) => d.id === profile.selectedDeck) || CARD_DECKS[0];
  const curBg = BACKGROUNDS.find((b) => b.id === profile.selectedBackground) || BACKGROUNDS[0];
  const curHud = HUD_THEMES.find((h) => h.id === profile.selectedHud) || HUD_THEMES[0];

  const livePreviewHtml = `
    <div class="customize-live-preview" style="background-image:url('${esc(curBg.bgImg)}');">
      <div class="clp-hud-full ${curHud.isCssHud ? 'is-css-hud' : ''}" ${curHud.isCssHud ? `data-css-hud="${esc(curHud.id)}"` : `style="background-image:url('${esc(curHud.hudImg || '')}');"`}>
        <div class="clp-hud-col">
          <div class="clp-hud-top">
            <span>${iconSvg('heart', 'inline-ico')} HEALTH</span>
            <strong>20 <small>/ 20</small></strong>
          </div>
          <div class="clp-hud-bar"><span style="width:82%;"></span></div>
          <div class="clp-hud-sub">
            <span>POTION READY</span>
            <span>SLAIN: 4</span>
          </div>
        </div>
        <div class="clp-hud-div"></div>
        <div class="clp-hud-col">
          <div class="clp-hud-wname">Runic Longsword</div>
          <div class="clp-hud-twins">
            <span class="clp-crest is-atk">ATK <strong>6</strong></span>
            <span class="clp-crest is-max">MAX <strong>ANY</strong></span>
          </div>
        </div>
      </div>
      <div class="clp-card-row">
        <div class="clp-card ${curDeck.id === 'borderless-canvas' ? 'is-bare' : ''} ${curDeck.isGlowDeck ? 'is-glow-preview' : ''}" ${curDeck.isGlowDeck ? `data-glow-deck="${esc(curDeck.id)}"` : ''}>
          <img class="clp-art" src="./assets/art/monster-14-0.webp" alt="" />
          ${curDeck.frameImg && curDeck.id !== 'borderless-canvas' && !curDeck.isGlowDeck ? `<img class="clp-frame" src="${esc(curDeck.frameImg)}" alt="" />` : ''}
        </div>
        <div class="clp-meta">
          <div class="clp-kicker">Live Preview</div>
          <div><strong>Deck:</strong> ${esc(curDeck.name)}</div>
          <div><strong>Table:</strong> ${esc(curBg.name)}</div>
          <div><strong>HUD:</strong> ${esc(curHud.name)}</div>
        </div>
      </div>
    </div>
  `;

  bodyEl.innerHTML = `
    <div class="seg-tabs">${tabsHtml}</div>
    ${livePreviewHtml}
    <div class="cosmetic-grid">${cardsHtml}</div>
  `;

  bodyEl.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchTab(btn.dataset.tab));
  });

  bodyEl.querySelectorAll('[data-cosmetic-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.locked === '1') {
        if (onInspectLocked) {
          onInspectLocked({
            itemName: btn.dataset.itemName,
            contractId: btn.dataset.contractId || '',
            hint: btn.dataset.lockHint || 'Locked',
          });
        }
        return;
      }
      onSelectCosmetic(btn.dataset.cosmeticKind, btn.dataset.cosmeticId);
    });
  });
}

export function renderSavesModal({
  bodyEl,
  mode = 'both',
  lastPlayed,
  quickSave,
  slots,
  activeRun,
  onLoadLastPlayed,
  onLoadQuickSave,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
}) {
  const canSaveActive = Boolean(activeRun && activeRun.status === 'playing');

  const summarizeRun = (run) => {
    if (!run) return 'Empty slot';
    const cardsLeft = getCardsRemainingCount(run);
    const weapon = run.weapon ? `ATK ${run.weapon.card.value}` : 'Unarmed';
    const statusLabel =
      run.status === 'playing' ? `Room ${run.roomNumber}` : run.status === 'won' ? 'Victory' : 'Defeat';
    return `${run.dungeonName} • ${statusLabel} • HP ${run.hp}/${run.maxHp} • ${weapon} • ${cardsLeft} cards left`;
  };

  const summarizeSlot = (entry) => {
    if (!entry) return 'Empty slot';
    const parts = [];
    if (entry.profile) {
      const bosses = new Set(entry.profile.bossesDefeated || []);
      const seals = STORY_SEALS.filter((s) => bosses.has(s.bossId)).length;
      const ch = bosses.has('dealer-of-fates') ? 'Ch. 3' : bosses.has('crimson-scoundrel') ? 'Ch. 2' : 'Ch. 1';
      parts.push(`${ch} • ${entry.profile.dungeonsCleared || 0} cleared • ${seals}/5 Seals`);
    }
    if (entry.state) {
      parts.push(summarizeRun(entry.state));
    } else if (entry.profile) {
      parts.push('World Map');
    }
    return parts.join(' | ') || 'Empty slot';
  };

  const quickAndAutoHtml =
    mode !== 'save'
      ? `
        <div class="save-card auto-save">
          <div class="save-head">
            <span class="save-title">${iconSvg('bolt', 'inline-ico')} Quick Save</span>
            <span class="save-time">${quickSave ? esc(formatTime(quickSave.savedAt || quickSave.updatedAt)) : 'None yet'}</span>
          </div>
          <div class="save-meta">${esc(summarizeRun(quickSave))}</div>
          <div class="save-actions">
            <button type="button" class="primary-btn" data-action="load-quick" ${quickSave ? '' : 'disabled'}>
              Quick Load
            </button>
          </div>
        </div>
        <div class="save-card auto-save">
          <div class="save-head">
            <span class="save-title">${iconSvg('play', 'inline-ico')} Last Played (Auto-Save)</span>
            <span class="save-time">${lastPlayed ? esc(formatTime(lastPlayed.savedAt || lastPlayed.updatedAt)) : 'None yet'}</span>
          </div>
          <div class="save-meta">${esc(summarizeRun(lastPlayed))}</div>
          <div class="save-actions">
            <button type="button" class="metal-btn" data-action="load-auto" ${lastPlayed ? '' : 'disabled'}>
              Resume Last Played
            </button>
          </div>
        </div>
      `
      : '';

  const slotsHtml = slots
    .map((entry, idx) => {
      const hasData = Boolean(entry && (entry.state || entry.profile));
      const saveBtn =
        mode !== 'load'
          ? `<button type="button" class="primary-btn" data-save-slot="${idx}">
              ${hasData ? 'Overwrite' : 'Save Campaign'}
            </button>`
          : '';
      const loadBtn =
        mode !== 'save'
          ? `<button type="button" class="primary-btn" data-load-slot="${idx}" ${hasData ? '' : 'disabled'}>
              Load
            </button>`
          : '';
      return `
        <div class="save-card">
          <div class="save-head">
            <span class="save-title">${iconSvg('save', 'inline-ico')} Save Slot ${idx + 1}</span>
            <span class="save-time">${hasData ? esc(formatTime(entry.savedAt)) : 'Empty'}</span>
          </div>
          <div class="save-meta">${esc(hasData ? summarizeSlot(entry) : 'Store up to 3 campaigns & runs in browser memory.')}</div>
          <div class="save-actions">
            ${saveBtn}
            ${loadBtn}
            <button type="button" class="metal-btn" data-delete-slot="${idx}" ${hasData ? '' : 'disabled'}>
              Delete
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  bodyEl.innerHTML = `
    <p style="margin:0; font-size:12.5px; color:#b7a996; line-height:1.45;">
      Your current run is always auto-saved to <strong>Last Played</strong>. Use <strong>Quick Save</strong> or up to 3 manual slots anytime.
    </p>
    ${quickAndAutoHtml}
    ${slotsHtml}
  `;

  const loadQuickBtn = bodyEl.querySelector('[data-action="load-quick"]');
  if (loadQuickBtn && quickSave && onLoadQuickSave) {
    loadQuickBtn.addEventListener('click', onLoadQuickSave);
  }
  const loadAutoBtn = bodyEl.querySelector('[data-action="load-auto"]');
  if (loadAutoBtn && lastPlayed) {
    loadAutoBtn.addEventListener('click', onLoadLastPlayed);
  }

  bodyEl.querySelectorAll('[data-save-slot]').forEach((btn) => {
    btn.addEventListener('click', () => onSaveSlot(Number(btn.dataset.saveSlot)));
  });
  bodyEl.querySelectorAll('[data-load-slot]').forEach((btn) => {
    btn.addEventListener('click', () => onLoadSlot(Number(btn.dataset.loadSlot)));
  });
  bodyEl.querySelectorAll('[data-delete-slot]').forEach((btn) => {
    btn.addEventListener('click', () => onDeleteSlot(Number(btn.dataset.deleteSlot)));
  });
}

export function renderRulesModal(bodyEl) {
  const GUIDE_SECTIONS = [
    {
      tab: 'basics',
      title: 'The 44-Card Dungeon',
      keywords: 'deck cards suits monsters weapons potions diamonds hearts spades clubs',
      html: `
        <p>Knave’s Descent uses a standard deck with all red face cards &amp; red Aces removed (44 cards total).</p>
        <ul>
          <li><strong>Spades &amp; Clubs (2–14): Monsters</strong> — Jack = 11, Queen = 12, King = 13, Ace = 14.</li>
          <li><strong>Diamonds (2–10): Weapons</strong> — Reduce damage taken when slaying monsters.</li>
          <li><strong>Hearts (2–10): Health Potions</strong> — Restore health up to your Max HP.</li>
        </ul>
      `,
    },
    {
      tab: 'basics',
      title: 'Encounters & Fleeing',
      keywords: 'room encounter 3 of 4 flee slide escape bottom deck',
      html: `
        <ul>
          <li><strong>Resolve 3 of 4:</strong> Each encounter deals 4 cards. Resolve 3 in any order; the 4th carries over into the next encounter alongside 3 new cards.</li>
          <li><strong>Fleeing:</strong> Before touching any card in an encounter, <strong>Slide to Flee</strong> (or click <strong>Flee Encounter</strong> on PC) to send all 4 cards to the bottom of the deck. You cannot flee twice in a row.</li>
        </ul>
      `,
    },
    {
      tab: 'basics',
      title: 'Controls & Shortcuts',
      keywords: 'controls keyboard pc desktop mobile undo touch shortcuts ranked',
      html: `
        <ul>
          <li><strong>Mobile &amp; Tablet:</strong> Tap a Weapon/Potion to use it, tap a Monster’s <strong>Weapon</strong> or <strong>Barehanded</strong> button directly, <strong>press &amp; hold any card</strong> to inspect its Compendium lore &amp; Boss ability, and drag <strong>Slide to Flee</strong> (or switch to Tap-to-Flee in Settings).</li>
          <li><strong>PC Keyboard:</strong> <code>1–4</code> play cards (<code>Shift+1–4</code> fight barehanded), <strong>right-click or hold</strong> any card to inspect lore, <code>Z</code> Undo, <code>F</code> Flee, <code>M</code> Map, <code>Esc</code> Menu.</li>
          <li><strong>1-Step Undo &amp; Draw Pile Tracker:</strong> Rewind your last move in Campaign runs (toggleable in <strong>Settings</strong>; automatically locked off in ranked <strong>Daily Deals</strong> and <strong>The Unbound Rift</strong> for fair leaderboards). Tap the Draw Pile chip or Buffs button anytime to inspect unseen cards and active rules.</li>
        </ul>
      `,
    },
    {
      tab: 'combat',
      title: 'Weapon DEF/ATK vs. MAX Durability',
      keywords: 'weapon combat attack defense max durability degrade safe kill styles',
      html: `
        <ul>
          <li><strong>Safe Kills:</strong> If your weapon’s <strong>DEF/ATK</strong> ≥ monster power, you take <strong>0 damage</strong>. Otherwise you take the difference (<code>Monster − Weapon</code>).</li>
          <li><strong>Strictly Descending MAX:</strong> After slaying a monster with a weapon, that weapon’s <strong>MAX</strong> drops strictly below the slain monster’s value (e.g., slaying a 10 sets MAX to 9).</li>
          <li><strong>Replacing Weapons &amp; Styles:</strong> Equipping a new Diamond weapon discards your old one and resets MAX to <strong>ANY</strong>. Filter your preferred Weapon Styles (1H, 2H, Daggers, Bows, Crossbows, Magic, Artificer) inside <strong>Customize → Weapons</strong>.</li>
          <li><strong>Blade Combo Chain:</strong> Slaying 2+ monsters in a row with the <em>same</em> weapon awards escalating bonus points (<code>+50</code> at 2×, <code>+100</code> at 3×, <code>+175</code> at 4×, <code>+250</code> at 5×+).</li>
        </ul>
      `,
    },
    {
      tab: 'combat',
      title: 'Boss Signature Abilities',
      keywords: 'boss ability passive aura khepri warden ignis briar star eater crimson oathbreaker malakor seraph vaelen dealer croupier',
      html: `
        <p>Every Dungeon Boss projects a unique <strong>Signature Aura</strong> while on the table (disabled in Purist Mode). Tap the crimson crown chip during a Boss fight—or inspect any Boss in the Compendium—to view their passive.</p>
      `,
    },
    {
      tab: 'combat',
      title: 'Barehanded Combat',
      keywords: 'barehanded fist keep max strategy',
      html: `
        <p>Tap a monster’s <strong>Barehanded</strong> button to absorb full damage (no weapon) while keeping your weapon’s <strong>MAX</strong> untouched—essential for saving a strong fresh blade for face cards and Bosses.</p>
      `,
    },
    {
      tab: 'combat',
      title: 'Potions & Sanctuary Shrines',
      keywords: 'potion heal shrine reforge full heal waste boon shrineless gilded',
      html: `
        <ul>
          <li><strong>1 Potion Per Encounter:</strong> Only your first Potion in an encounter heals; drinking a second Potion in the same room wastes it (unless you equip the <em>Double Draught</em> or <em>Panacea Vessel</em> skill).</li>
          <li><strong>Sanctuary Shrines (Regular Mode):</strong> Choose between a <strong>Full Heal</strong>, <strong>Reforge Weapon</strong> (+2 ATK &amp; resets MAX to ANY), or a permanent <strong>Shrine Boon</strong> for the run.</li>
          <li><strong>Gilded Shrineless Vaults:</strong> After clearing a Chapter’s finale, toggle <strong>Shrineless</strong> on the Vault Entry screen to remove all Shrines and earn a permanent <strong>Gilded Star</strong> + <code>+40 G</code> first-clear bonus.</li>
        </ul>
      `,
    },
    {
      tab: 'modes',
      title: 'Regular vs. Purist Difficulty',
      keywords: 'difficulty purist regular novice adventurer veteran master legend hardest',
      html: `
        <ul>
          <li><strong>Regular Difficulty:</strong> Enables Sanctuary Shrines, Starter Blades, Knave Skills, Provisions, and Chapter 2 Campaign Relics across the 3-Chapter Campaign and Unbound Rift tiers.</li>
          <li><strong>Purist Difficulty (Hardest):</strong> Enforces strict 44-card classic Scoundrel rules everywhere—<strong>20 HP, Unarmed, No Shrines, No Relics, No Provisions, and No Skills</strong>. In The Unbound Rift, Purist awards ×1.5 Score.</li>
        </ul>
      `,
    },
    {
      tab: 'modes',
      title: 'Campaign: Chapters 1, 2 & 3',
      keywords: 'campaign story seals chapter 1 chapter 2 chapter 3 eclipse burned court croupier relics boss',
      html: `
        <ul>
          <li><strong>Chapter 1 (The Shattered Deck):</strong> Reclaim the Five Seals from the realm’s biome Guardians to unlock <strong>Obsidian Throne</strong>.</li>
          <li><strong>Chapter 2 (The Eclipse Road):</strong> March north through 3 main vaults and 2 optional Relic Vaults guarding permanent <strong>Campaign Relics</strong> (+2 Max HP &amp; +1 Starter ATK in Campaign; suppressed in Daily Deals &amp; Unbound Rift).</li>
          <li><strong>Chapter 3 (The Burned Court):</strong> Ascend through 6 gilded vaults to challenge the 3-phase <strong>Grand Croupier</strong> at The Sovereign’s Table and unlock the World Map Music Picker &amp; Sovereign Seals.</li>
        </ul>
      `,
    },
    {
      tab: 'modes',
      title: 'Sovereign Seals (Endgame I–X)',
      keywords: 'sovereign seals endgame ascension decree vesper titles trial vaults',
      html: `
        <ul>
          <li><strong>Ten Escalating Decrees:</strong> After defeating the Grand Croupier, open the <strong>Sovereign Seals</strong> scroll on the World Map (or speak with Vesper) to activate Seal modifiers—stronger monsters, thinner healing, deadlier bosses, and harsher flee taxes.</li>
          <li><strong>Mastery &amp; Titles:</strong> Clear a Seal’s 3 Trial Vaults to unlock the next Seal tier, earn permanent score multipliers, and claim prestige Knave Titles.</li>
        </ul>
      `,
    },
    {
      tab: 'modes',
      title: 'Universal Daily Deal & Weekly Bounties',
      keywords: 'daily deal pact calendar streak seed worldwide weekly bounties crown ranked',
      html: `
        <ul>
          <li><strong>Global UTC Seed &amp; Ranked Integrity:</strong> Every player worldwide gets the exact same shuffled deck and one of <strong>${DAILY_MODIFIERS.length} rotating Daily Pacts</strong> each day, with Undo locked off and Relics suppressed for 100% fair competition.</li>
          <li><strong>Streak Shields &amp; Weekly Bounties:</strong> Earn <strong>+1 Streak Shield</strong> every 7 Daily clears, and complete 3 fresh <strong>Weekly Bounties</strong> every Monday (00:00 UTC) to earn a <strong>Weekly Crown</strong>.</li>
        </ul>
      `,
    },
    {
      tab: 'modes',
      title: `All ${DAILY_MODIFIERS.length} Daily Pacts`,
      keywords: `pacts daily modifiers ${DAILY_MODIFIERS.map((m) => `${m.name} ${m.summary}`).join(' ').toLowerCase()}`,
      html: `
        <p>Each Daily Deal applies one global Pact that bends the rules for everyone that day:</p>
        <ul>
          ${DAILY_MODIFIERS.map((m) => `<li><strong>${esc(m.name)}:</strong> ${esc(m.summary)}</li>`).join('')}
        </ul>
      `,
    },
    {
      tab: 'modes',
      title: 'The Unbound Rift (Endless)',
      keywords: 'endless unbound rift wave leaderboard breather ranked',
      html: `
        <ul>
          <li><strong>Infinite Escalating Waves:</strong> Mixes monsters from every biome with Wave Bosses from Wave 1, empowered face cards from Wave 2+, and a <code>+4 HP</code> breather recovery between waves (disabled in Purist).</li>
          <li><strong>Ranked Leaderboards:</strong> 1-Step Undo is automatically locked off in The Unbound Rift so every Top-10 Leaderboard entry is 100% authentic.</li>
        </ul>
      `,
    },
    {
      tab: 'progress',
      title: 'Knave Leveling & 3-Rank Skill Tree',
      keywords: 'xp level leveling skill points rank tier dial respec unlock vesper shop',
      html: `
        <ul>
          <li><strong>Earn XP Every Run:</strong> Every slain monster grants XP equal to its value (Bosses 2×, Victory +25 XP), even on Defeat.</li>
          <li><strong>Progressive Unlocks:</strong> <strong>Lv. 2</strong> unlocks Vesper’s Shop · <strong>Lv. 3</strong> unlocks the Skill Tree &amp; Slot 1 · <strong>Lv. 5</strong> unlocks Daily Deals &amp; Weekly Bounties (+30 G &amp; +40 XP per bounty) · <strong>Lv. 6 &amp; 11</strong> unlock Slots 2 &amp; 3 for multiclassing.</li>
          <li><strong>3-Rank Trade-Off Skills:</strong> Invest Skill Points across <strong>Fighter</strong>, <strong>Healer</strong>, and <strong>Rogue</strong> branches. Clearing Chapter 2 unlocks <strong>Rank II</strong> (+1 SP) and Chapter 3 unlocks <strong>Rank III</strong> (+2 SP). Dial any unlocked skill back to a lower rank anytime to fine-tune its drawback, or buy a <strong>Scroll of Unbinding</strong> from Vesper to respec all SP.</li>
        </ul>
      `,
    },
    {
      tab: 'progress',
      title: 'Compendium, Contracts & Roleplay Curios',
      keywords: 'compendium mastery contracts unlocks cosmetics deck hud background bestiary gilded curios gear',
      html: `
        <ul>
          <li><strong>Mastery Contracts:</strong> Complete challenges across Campaign, Weapon Styles, and Rift/Daily tiers to unlock Card Decks, Table Backgrounds, and HUD Styles.</li>
          <li><strong>Gilded Compendium:</strong> Defeat monsters <strong>10× Common / 6× Rare / 4× Mythic / 3× Boss</strong> to earn permanent Gilded Mastery borders. Kills bank when you conquer a vault or clear a Rift Wave.</li>
          <li><strong>Roleplay Curios:</strong> Optional zero-stat Footwear, Amulets, Gloves, and Attire found as rare drops or in Vesper’s Shop that weave custom vignettes into your Field Journal.</li>
        </ul>
      `,
    },
    {
      tab: 'progress',
      title: 'Save Slots, Cloud Sync & Credits',
      keywords: 'save slots new game backup transfer export import cloud google play credits zach gage kurt bieg',
      html: `
        <ul>
          <li><strong>Save Slots &amp; Backup:</strong> Keep up to 3 manual campaigns, transfer progress offline with a <code>SKD1:</code> backup code in <strong>Settings → Backup &amp; Transfer</strong>, or sync conflict-free across devices when Cloud Save is active.</li>
          <li><strong>Credits:</strong> <em>Knave’s Descent</em> is a free fan-made digital adaptation inspired by the classic 2011 solo card game <strong>Scoundrel</strong> by <strong>Zach Gage &amp; Kurt Bieg</strong>.</li>
        </ul>
      `,
    },
  ];

  let activeTab = 'basics';
  let query = '';

  const render = () => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? GUIDE_SECTIONS.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.keywords.includes(q) ||
            s.html.toLowerCase().includes(q)
        )
      : GUIDE_SECTIONS.filter((s) => s.tab === activeTab);

    const tabsHtml = [
      { id: 'basics', label: 'Basics' },
      { id: 'combat', label: 'Combat' },
      { id: 'modes', label: 'Modes' },
      { id: 'progress', label: 'Progress' },
    ]
      .map(
        (t) =>
          `<button type="button" class="seg-tab ${!q && t.id === activeTab ? 'active' : ''}" data-guide-tab="${t.id}">${t.label}</button>`
      )
      .join('');

    const listHtml =
      filtered.length > 0
        ? filtered
            .map(
              (s, idx) => `
                <details class="guide-accordion" ${q || idx < 2 ? 'open' : ''}>
                  <summary>${esc(s.title)}</summary>
                  <div class="guide-accordion-body">${s.html}</div>
                </details>
              `
            )
            .join('')
        : `<div class="rule-block"><p style="margin:0; text-align:center; color:#a99b87;">No rules match “${esc(query)}”.</p></div>`;

    const existingInput = bodyEl.querySelector('#guide-search-input');
    if (existingInput) {
      bodyEl.querySelector('#guide-tabs-row').innerHTML = tabsHtml;
      bodyEl.querySelector('#guide-list').innerHTML = listHtml;
    } else {
      bodyEl.innerHTML = `
        <div class="guide-search-wrap">
          <input type="search" id="guide-search-input" class="guide-search" placeholder="Search rules, classes, purist, bounties…" autocomplete="off" />
        </div>
        <div class="seg-tabs" id="guide-tabs-row">${tabsHtml}</div>
        <div class="guide-list" id="guide-list">${listHtml}</div>
      `;
      bodyEl.querySelector('#guide-search-input').addEventListener('input', (e) => {
        query = e.target.value;
        render();
      });
    }

    bodyEl.querySelectorAll('[data-guide-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.guideTab;
        query = '';
        const inp = bodyEl.querySelector('#guide-search-input');
        if (inp) inp.value = '';
        render();
      });
    });
  };

  render();
}

export function renderTutorialPromptModal({ bodyEl, onStartTutorial, onSkip }) {
  bodyEl.innerHTML = `
    <div style="text-align:center; padding:4px 0;">
      <div style="color:var(--gold); margin-bottom:8px;">${iconSvg('book', 'result-ico')}</div>
      <h2 style="margin:0 0 6px; font-family:var(--font-display); color:#fff3da;">New to Knave’s Descent?</h2>
      <p style="margin:0 0 14px; font-size:13px; line-height:1.5; color:#d2c3ad;">
        Play a quick <strong>1-minute guided tutorial</strong> (3 short encounters) to learn Weapons, DEF/ATK vs. MAX durability, why Barehanded combat saves runs, Potions, and Fleeing.
      </p>
    </div>
    <div style="display:flex; flex-direction:column; gap:9px;">
      <button type="button" class="primary-btn" data-tut="play">Play Interactive Tutorial</button>
      <button type="button" class="metal-btn" data-tut="skip">Skip — Enter Dungeon Now</button>
    </div>
  `;

  bodyEl.querySelector('[data-tut="play"]').addEventListener('click', onStartTutorial);
  bodyEl.querySelector('[data-tut="skip"]').addEventListener('click', onSkip);
}

export function renderShrineModal({
  bodyEl,
  runState,
  boonOffers = [],
  rerollsLeft = 0,
  onChoose,
  onRerollBoons,
}) {
  const hasWeapon = Boolean(runState.weapon);
  const nextAtk = hasWeapon ? Math.min(10, runState.weapon.card.value + 2) : 6;
  const weaponTitle = hasWeapon ? getCardFlavorName(runState.weapon.card) : 'Sanctuary Blade';
  const healAmt = Math.max(0, runState.maxHp - runState.hp);
  const curBaseAtk = hasWeapon ? (runState.weapon.card.baseValue ?? runState.weapon.card.value) : 0;
  const curAtkMod = hasWeapon ? runState.weapon.card.value - curBaseAtk : 0;
  const maxTarget = hasWeapon ? getWeaponMaxTarget(runState.weapon, runState.archetypeId, runState) : null;
  const maxLabel = !hasWeapon ? '—' : maxTarget === Infinity ? 'ANY' : maxTarget >= 2 ? `≤${maxTarget}` : '0';
  const shieldVal = Math.max(0, Number(runState.overhealShield || 0));
  const hpDisplay = `${runState.hp}${shieldVal > 0 ? `+${shieldVal}` : ''} / ${runState.maxHp}`;
  const atkDisplay = hasWeapon
    ? `${curBaseAtk}${curAtkMod > 0 ? ` +${curAtkMod}` : curAtkMod < 0 ? ` ${curAtkMod}` : ''}`
    : 'Unarmed';

  const activeBoons = Array.isArray(runState.activeBoons) ? runState.activeBoons : [];
  const boonsFull = activeBoons.length >= MAX_ACTIVE_BOONS;

  const boonsHtml =
    Array.isArray(boonOffers) && boonOffers.length > 0
      ? `
        <div class="shrine-boon-section">
          <div class="shrine-boon-head">
            <span>${iconSvg('sparkle', 'inline-ico')} ${
              boonsFull
                ? `Boon Slots Full (${activeBoons.length}/${MAX_ACTIVE_BOONS}) — Tap to Swap`
                : `Or Claim a Run Boon (${activeBoons.length}/${MAX_ACTIVE_BOONS})`
            }</span>
            ${
              rerollsLeft > 0
                ? `<button type="button" class="shrine-reroll-btn" data-shrine-reroll>
                     ${iconSvg('dice', 'inline-ico')} Reroll (${rerollsLeft})
                   </button>`
                : ''
            }
          </div>
          <div class="shrine-boon-list">
            ${boonOffers
              .map(
                (b) => `
                  <button type="button" class="shrine-boon-card" data-shrine-boon="${esc(b.id)}">
                    <span class="shrine-boon-ico">${iconSvg(b.icon || 'sparkle', 'btn-ico')}</span>
                    <span class="shrine-boon-body">
                      <strong>${esc(b.name)}${boonsFull ? ' <em class="shrine-swap-tag">Swap</em>' : ''}</strong>
                      <small>${esc(b.desc)}</small>
                    </span>
                  </button>
                `
              )
              .join('')}
          </div>
          <div class="shrine-swap-box" data-shrine-swap-box hidden></div>
        </div>
      `
      : '';

  bodyEl.innerHTML = `
    <div class="shrine-status-strip" aria-label="Current Knave Status">
      <div class="shrine-stat-cell">
        <span class="shrine-stat-lbl">${iconSvg('heart', 'inline-ico')} Health</span>
        <strong class="shrine-stat-val ${runState.hp <= Math.ceil(runState.maxHp * 0.4) ? 'is-low' : ''}">${esc(hpDisplay)}</strong>
      </div>
      <div class="shrine-stat-cell">
        <span class="shrine-stat-lbl">${iconSvg('sword', 'inline-ico')} DEF/ATK</span>
        <strong class="shrine-stat-val">${esc(atkDisplay)}</strong>
      </div>
      <div class="shrine-stat-cell">
        <span class="shrine-stat-lbl">MAX</span>
        <strong class="shrine-stat-val ${maxTarget !== null && maxTarget <= 4 ? 'is-low' : ''}">${esc(maxLabel)}</strong>
      </div>
    </div>

    <div class="defeat-banner-wrap" style="border-color: rgba(234, 185, 92, 0.55);">
      <img class="defeat-banner-img" src="./assets/art/shrine-0.webp" alt="Ancient Sanctuary Shrine" />
      <div class="defeat-banner-overlay">
        <div class="defeat-kicker" style="color:#ffe28a;">ANCIENT SANCTUARY</div>
        <h2 class="defeat-title">Choose Your Blessing</h2>
        <div class="defeat-epitaph">The shrine grants one blessing before fading into the stone.</div>
      </div>
    </div>

    <div style="display:flex; flex-direction:column; gap:10px;">
      <button type="button" class="primary-btn shrine-choice-btn" data-shrine="heal">
        <span style="display:inline-flex;align-items:center;gap:7px;">${iconSvg('heart', 'btn-ico')} Restore Full HP (${runState.maxHp}/${runState.maxHp})</span>
        <small style="display:block;font-family:var(--font-ui);font-size:11px;font-weight:600;opacity:0.9;margin-top:2px;">
          ${healAmt > 0 ? `Heals +${healAmt} HP immediately (ignores 1-potion limit)` : 'Already at full health'}
        </small>
      </button>

      <button type="button" class="metal-btn shrine-choice-btn" data-shrine="reforge" style="flex-direction:column;gap:2px;padding:12px 14px;">
        <span style="display:inline-flex;align-items:center;gap:7px;">${iconSvg(
          (runState.activeSkills || []).includes('iron-knuckles') ? 'fist' : 'sword',
          'btn-ico'
        )} ${
          (runState.activeSkills || []).includes('iron-knuckles')
            ? 'Shatter Sanctuary Blade'
            : hasWeapon
            ? `Reforge ${esc(weaponTitle)}`
            : 'Forge Sanctuary Blade'
        }</span>
        <small style="display:block;font-family:var(--font-ui);font-size:11px;font-weight:600;color:#ffe28a;">
          ${
            (runState.activeSkills || []).includes('iron-knuckles')
              ? 'Iron Knuckles: Restores +4 HP & grants +2 Shield'
              : hasWeapon
              ? `Resets MAX to ANY and sharpens to DEF/ATK ${nextAtk}`
              : 'Equips a fresh DEF/ATK 6 blade (MAX ANY)'
          }
        </small>
      </button>

      ${boonsHtml}
    </div>
  `;

  bodyEl.querySelectorAll('[data-shrine]').forEach((btn) => {
    btn.addEventListener('click', () => onChoose(btn.dataset.shrine, null, null));
  });
  const swapBox = bodyEl.querySelector('[data-shrine-swap-box]');
  bodyEl.querySelectorAll('[data-shrine-boon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextBoonId = btn.dataset.shrineBoon;
      if (!boonsFull) {
        onChoose('boon', nextBoonId, null);
        return;
      }
      if (!swapBox) return;
      const incoming = getBoonById(nextBoonId);
      swapBox.hidden = false;
      swapBox.innerHTML = `
        <div class="shrine-swap-head">
          <span>Replace one active Boon with <strong>${esc(incoming?.name || 'New Boon')}</strong>:</span>
          <button type="button" class="shrine-reroll-btn" data-swap-cancel>Cancel</button>
        </div>
        <div class="shrine-swap-list">
          ${activeBoons
            .map((oldId) => {
              const oldB = getBoonById(oldId);
              if (!oldB) return '';
              return `
                <button type="button" class="shrine-boon-card is-swap-target" data-replace-boon="${esc(oldB.id)}">
                  <span class="shrine-boon-ico">${iconSvg(oldB.icon || 'sparkle', 'btn-ico')}</span>
                  <span class="shrine-boon-body">
                    <strong>Replace: ${esc(oldB.name)}</strong>
                    <small>${esc(oldB.desc)}</small>
                  </span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
      swapBox.querySelector('[data-swap-cancel]')?.addEventListener('click', () => {
        swapBox.hidden = true;
      });
      swapBox.querySelectorAll('[data-replace-boon]').forEach((repBtn) => {
        repBtn.addEventListener('click', () => {
          onChoose('boon', nextBoonId, repBtn.dataset.replaceBoon);
        });
      });
      swapBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
  bodyEl.querySelector('[data-shrine-reroll]')?.addEventListener('click', () => {
    if (onRerollBoons) onRerollBoons();
  });
}

export function renderResultModal({
  bodyEl,
  runState,
  goldEarned = 0,
  xpEarned = 0,
  leveledUpTo = null,
  xpProgress = null,
  levelUnlockNotes = [],
  newUnlocks,
  newContracts = [],
  weeklyResult = null,
  bankedMastery = null,
  sealTrialInfo = null,
  newlyGildedDungeon = false,
  gearDrop = null,
  defeatProgressLines = [],
  endlessBoard = null,
  endlessEntryId = null,
  isNewEndlessRecord = false,
  onPlayAgain,
  onRetrySameSeed,
  onReturnMap,
  onShareResult,
  onOpenJournal,
  onInspectContract,
}) {
  const won = runState.status === 'won';
  const killerName =
    !won && runState.lastCardResolved ? getCardFlavorName(runState.lastCardResolved) : null;
  const seed = runState.seed || 'RANDOM';

  const contractsHtml =
    Array.isArray(newContracts) && newContracts.length > 0
      ? `
        <div class="result-contracts-box">
          <div class="result-contracts-head">${iconSvg('trophy', 'inline-ico')} Mastery Contract${
            newContracts.length === 1 ? '' : 's'
          } Completed!</div>
          ${newContracts
            .map(
              (c) => `
                <div class="result-contract-accordion" data-contract-accordion="${esc(c.id)}">
                  <button type="button" class="result-contract-line is-clickable" data-toggle-contract="${esc(c.id)}" aria-expanded="false">
                    <span><strong>${esc(c.name)}</strong>${
                      c.reward ? ` <span class="result-contract-reward">→ ${esc(c.reward)}</span>` : ''
                    }</span>
                    <span class="result-contract-chevron" aria-hidden="true">▸</span>
                  </button>
                  <div class="result-contract-detail" hidden>
                    <div class="result-contract-detail-head">
                      <span class="result-contract-detail-label">Challenge</span>
                      ${c.tier ? `<span class="contract-tier-tag">${esc(c.tier)}</span>` : ''}
                    </div>
                    <p class="result-contract-detail-desc">${esc(c.desc || 'Mastery challenge completed.')}</p>
                    ${
                      c.reward
                        ? `<div class="result-contract-detail-reward">${iconSvg('gift', 'inline-ico')} Unlocked: ${esc(c.reward)}</div>`
                        : ''
                    }
                  </div>
                </div>
              `
            )
            .join('')}
        </div>
      `
      : '';

  const bountiesHtml =
    weeklyResult && (weeklyResult.newlyCompleted?.length > 0 || weeklyResult.earnedCrown)
      ? `
        <div class="result-contracts-box is-bounty">
          <div class="result-contracts-head">${iconSvg('crown', 'inline-ico')} ${
            weeklyResult.earnedCrown ? 'All 3 Weekly Bounties Cleared! (+1 Crown)' : 'Weekly Bounty Completed!'
          }</div>
          ${weeklyResult.newlyCompleted
            .map((b) => `<div class="result-contract-line"><strong>${esc(b.name)}</strong> <span class="result-contract-reward">(${esc(b.desc)})</span></div>`)
            .join('')}
        </div>
      `
      : '';

  const masteryBankHtml =
    won && bankedMastery && (bankedMastery.count > 0 || bankedMastery.newlyGilded?.length > 0)
      ? `
        <div class="defeat-progress-box" style="border-color:rgba(234,185,92,0.45);">
          <div class="defeat-progress-head" style="color:#ffe28a;">${iconSvg('crown', 'inline-ico')} Bestiary Mastery Banked</div>
          <div class="defeat-progress-line">+${bankedMastery.count} kills banked toward Gilded Mastery!</div>
          ${
            bankedMastery.newlyGilded?.length > 0
              ? `<div class="defeat-progress-line" style="color:#ffe28a; font-weight:700;">Newly Gilded: ${esc(bankedMastery.newlyGilded.join(', '))}</div>`
              : ''
          }
        </div>
      `
      : '';

  const defeatProgressHtml =
    !won && Array.isArray(defeatProgressLines) && defeatProgressLines.length > 0
      ? `
        <div class="defeat-progress-box">
          <div class="defeat-progress-head">${iconSvg('sparkle', 'inline-ico')} Progress Saved</div>
          ${defeatProgressLines.map((line) => `<div class="defeat-progress-line">${esc(line)}</div>`).join('')}
        </div>
      `
      : '';

  const contractRewardLabels = new Set(
    (Array.isArray(newContracts) ? newContracts : [])
      .map((c) => (c?.reward || '').toLowerCase().replace(/\b(deck|table|hud|background)\b/g, '').trim())
      .filter(Boolean)
  );
  const filteredUnlocks = (Array.isArray(newUnlocks) ? newUnlocks : []).filter((u) => {
    const norm = String(u)
      .toLowerCase()
      .replace(/^(deck|background|hud|table):\s*/i, '')
      .trim();
    return !contractRewardLabels.has(norm);
  });

  const unlockHtml =
    filteredUnlocks.length > 0
      ? `
        <div class="unlock-list">
          <div style="font-size:12px; font-weight:800; text-transform:uppercase; color:#a7f3d0;">New Unlocks</div>
          ${filteredUnlocks.map((u) => `<div class="unlock-item">${iconSvg('sparkle', 'inline-ico')} ${esc(u)}</div>`).join('')}
        </div>
      `
      : '';

  const thirdStatVal = runState.isEndless
    ? `Wave ${runState.waveNumber || 1}`
    : `${runState.cardsCleared || 0}/44`;
  const thirdStatLbl = runState.isEndless ? 'Depth' : 'Cleared';

  const showGoldCell = !runState.isTutorial;
  const statsGridHtml = `
    <div class="result-stats-grid ${showGoldCell ? 'is-four-col' : ''}">
      <div class="result-stat-cell">
        <span class="rstat-val ${won || isNewEndlessRecord ? 'rstat-win' : 'rstat-score'}">${runState.score.toLocaleString()}</span>
        <span class="rstat-lbl">${isNewEndlessRecord ? 'New Record!' : 'Score'}</span>
      </div>
      <div class="result-stat-cell">
        <span class="rstat-val">${runState.monstersSlain || 0}</span>
        <span class="rstat-lbl">Slain</span>
      </div>
      <div class="result-stat-cell">
        <span class="rstat-val">${thirdStatVal}</span>
        <span class="rstat-lbl">${thirdStatLbl}</span>
      </div>
      ${
        showGoldCell
          ? `<div class="result-stat-cell">
               <span class="rstat-val rstat-gold">+${Number(goldEarned || 0).toLocaleString()}</span>
               <span class="rstat-lbl">Gold</span>
             </div>`
          : ''
      }
    </div>
    ${
      xpEarned > 0 && xpProgress
        ? `<div class="result-xp-strip ${leveledUpTo ? 'is-levelup' : ''}">
             <div class="result-xp-top">
               <span>${leveledUpTo ? `<strong>Level Up! Lv. ${leveledUpTo}</strong>` : `Knave Lv. ${xpProgress.level}`}</span>
               <span class="result-xp-gain">+${Number(xpEarned).toLocaleString()} XP</span>
             </div>
             <div class="knave-xp-track">
               <div class="knave-xp-fill" style="width:${xpProgress.pct}%"></div>
             </div>
             ${
               Array.isArray(levelUnlockNotes) && levelUnlockNotes.length > 0
                 ? `<div class="result-xp-unlocks">${levelUnlockNotes.map((n) => `<span>★ ${esc(n)}</span>`).join('')}</div>`
                 : ''
             }
           </div>`
        : ''
    }
    <div class="result-seed-strip">
      <span>Seed: <strong>${esc(seed)}</strong></span>
      <div style="display:flex; align-items:center; gap:6px;">
        ${
          onOpenJournal
            ? `<button type="button" class="metal-btn result-journal-btn" data-action="open-journal">
                 ${iconSvg('book', 'inline-ico')} Journal
               </button>`
            : ''
        }
        <button type="button" class="share-btn" data-action="share-result">
          ${iconSvg('share', 'inline-ico')} Share
        </button>
      </div>
    </div>
  `;

  const diffName = runState.puristMode || runState.endlessDifficulty === 'legend'
    ? 'Purist'
    : (runState.endlessDifficulty || 'adventurer').replace(/^\w/, (c) => c.toUpperCase());

  const leaderboardHtml =
    runState.isEndless && Array.isArray(endlessBoard) && endlessBoard.length > 0
      ? `
        <div class="endless-board">
          <div class="endless-board-head">
            <span>${iconSvg('trophy', 'inline-ico')} Endless Leaderboard · ${esc(diffName)}</span>
            <span class="endless-board-sub">Top ${endlessBoard.length}</span>
          </div>
          <div class="endless-board-rows">
            ${endlessBoard
              .map(
                (row, i) => `
                  <div class="endless-row ${row.id === endlessEntryId ? 'is-current' : ''}">
                    <span class="endless-rank">#${i + 1}</span>
                    <span class="endless-score">${Number(row.score || 0).toLocaleString()}</span>
                    <span class="endless-meta">W${row.wave || 1} · ${row.slain || 0} slain</span>
                    <span class="endless-seed">${esc(row.seed || '')}</span>
                  </div>
                `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

  const gearDropBannerHtml =
    won && gearDrop
      ? `<div class="defeat-progress-box" style="border-color:rgba(196,148,255,0.7); background:linear-gradient(135deg, rgba(64,34,98,0.45), rgba(18,12,28,0.95));">
           <div class="defeat-progress-head" style="color:#e9d5ff;">✦ Roleplay Curio Found: ${esc(gearDrop.name)}!</div>
           <div class="defeat-progress-line">${esc(gearDrop.lore)} (Equip in Customize → Gear)</div>
         </div>`
      : '';

  const gildedDungeonBannerHtml =
    won && newlyGildedDungeon
      ? `<div class="defeat-progress-box" style="border-color:rgba(244,206,114,0.75); background:linear-gradient(135deg, rgba(124,84,22,0.42), rgba(20,14,28,0.94));">
           <div class="defeat-progress-head" style="color:#ffe8a6;">★ Dungeon Gilded · Shrineless Victory!</div>
           <div class="defeat-progress-line">Conquered ${esc(runState.dungeonName)} without touching a single Sanctuary Shrine!</div>
         </div>`
      : '';

  const sealTrialHtml =
    sealTrialInfo && sealTrialInfo.sealObj
      ? (() => {
          const s = sealTrialInfo.sealObj;
          const remaining = sealTrialInfo.remainingNames || [];
          const statusTitle = sealTrialInfo.sealCompleted
            ? `Sovereign Seal ${s.roman} Conquered!`
            : sealTrialInfo.trialCleared
            ? `Seal ${s.roman} Trial Completed!`
            : won
            ? `Seal ${s.roman} Active (Non-Trial Vault)`
            : `Seal ${s.roman} Trial Incomplete`;
          const statusSub = sealTrialInfo.sealCompleted
            ? `All 3 Trial Vaults cleared — Seal ${s.level < 10 ? s.level + 1 : 'X'} unlocked!`
            : remaining.length > 0
            ? `Remaining for Seal ${s.roman}: ${remaining.join(' · ')}`
            : `Trial of Three progress saved.`;
          return `
            <div class="defeat-progress-box" style="border-color:rgba(244,114,134,0.52);">
              <div class="defeat-progress-head" style="color:${sealTrialInfo.trialCleared || sealTrialInfo.sealCompleted ? '#ffe28a' : '#fda4af'};">
                ${iconSvg('crown', 'inline-ico')} ${esc(statusTitle)}
              </div>
              <div class="defeat-progress-line">${esc(statusSub)}</div>
            </div>
          `;
        })()
      : '';

  if (!won) {
    bodyEl.innerHTML = `
      <div class="defeat-banner-wrap">
        <img class="defeat-banner-img" src="./assets/art/defeat-banner.webp" alt="Fallen in the dungeon" />
        <div class="defeat-banner-overlay">
          <div class="defeat-kicker">${
            isNewEndlessRecord
              ? 'NEW ENDLESS RECORD'
              : runState.isEndless
              ? 'ENDLESS DESCENT ENDED'
              : 'YOU HAVE FALLEN'
          }</div>
          <h2 class="defeat-title">${esc(runState.dungeonName)}</h2>
          ${
            killerName
              ? `<div class="defeat-epitaph">Slain by <strong>${esc(killerName)}</strong> on Encounter ${runState.roomNumber}</div>`
              : `<div class="defeat-epitaph">Claimed by the dark on Encounter ${runState.roomNumber}</div>`
          }
          <div class="defeat-lore-line">The wax seal burned cold—and the Sovereign Deck dealt you back to the Crossroads.</div>
        </div>
      </div>

      ${statsGridHtml}
      ${gearDropBannerHtml}
      ${gildedDungeonBannerHtml}
      ${sealTrialHtml}
      ${bountiesHtml}
      ${contractsHtml}
      ${unlockHtml}
      ${defeatProgressHtml}
      ${leaderboardHtml}

      ${
        !runState.isDailyDeal && !runState.isTutorial && onRetrySameSeed
          ? `<div style="display:grid; grid-template-columns:0.85fr 1fr 1fr; gap:8px; margin-top:2px;">
               <button type="button" class="metal-btn" data-action="back-map">${iconSvg('map', 'btn-ico')} Map</button>
               <button type="button" class="metal-btn" data-action="retry-same-seed">Retry Seed</button>
               <button type="button" class="primary-btn" data-action="retry-run">New Seed</button>
             </div>`
          : `<div style="display:grid; grid-template-columns:1fr 1.3fr; gap:10px; margin-top:2px;">
               <button type="button" class="metal-btn" data-action="back-map">${iconSvg('map', 'btn-ico')} World Map</button>
               <button type="button" class="primary-btn" data-action="retry-run">${
                 runState.isDailyDeal ? 'Retry Daily Deal' : 'Rise Again'
               }</button>
             </div>`
      }
    `;
  } else {
    const dungeon = getDungeonById(runState.dungeonId);
    const victorySrc = dungeon?.victoryImg || './assets/art/victory-crypt.webp';
    const victoryKicker = runState.isTutorial
      ? 'TRAINING COMPLETE'
      : runState.bossDefeated && runState.boss
      ? `${runState.boss.name.toUpperCase()} SLAIN`
      : 'DUNGEON CONQUERED';
    const sealReclaimed = runState.bossDefeated
      ? STORY_SEALS.find((s) => s.dungeonId === runState.dungeonId)
      : null;
    const relicClaimed = runState.bossDefeated
      ? CHAPTER2_RELICS.find((r) => r.dungeonId === runState.dungeonId)
      : null;
    const isEndgameWin = runState.bossDefeated && runState.dungeonId === 'obsidian-throne';
    const isCh2EndgameWin = runState.bossDefeated && runState.dungeonId === 'citadel-first-deal';
    const storyEpilogueHtml = isCh2EndgameWin
      ? `<div class="victory-epilogue-box is-endgame">
           <div class="epilogue-head">${iconSvg('crown', 'inline-ico')} ${esc(CHAPTER2_EPILOGUE.title)}</div>
           <p>${esc(CHAPTER2_EPILOGUE.text)}</p>
         </div>`
      : isEndgameWin
      ? `<div class="victory-epilogue-box is-endgame">
           <div class="epilogue-head">${iconSvg('crown', 'inline-ico')} ${esc(ENDGAME_EPILOGUE.title)}</div>
           <p>${esc(ENDGAME_EPILOGUE.text)}</p>
         </div>`
      : relicClaimed
      ? `<div class="victory-epilogue-box is-endgame">
           <div class="epilogue-head">${iconSvg(relicClaimed.icon, 'inline-ico')} Relic Claimed: ${esc(relicClaimed.name)}!</div>
           <p>${esc(relicClaimed.lore)}</p>
         </div>`
      : sealReclaimed
      ? `<div class="victory-epilogue-box">
           <div class="epilogue-head">${iconSvg(sealReclaimed.icon, 'inline-ico')} ${esc(sealReclaimed.name)} Reclaimed!</div>
           <p>${esc(sealReclaimed.epilogue)}</p>
         </div>`
      : '';
    bodyEl.innerHTML = `
      <div class="defeat-banner-wrap victory-banner-wrap">
        <img class="defeat-banner-img" src="${esc(victorySrc)}" alt="Victory in ${esc(runState.dungeonName)}" />
        <div class="defeat-banner-overlay victory-banner-overlay">
          <div class="defeat-kicker victory-kicker">${esc(victoryKicker)}</div>
          <h2 class="defeat-title">${esc(runState.dungeonName)}</h2>
          <div class="defeat-epitaph">
            Cleared on Encounter ${runState.roomNumber} with <strong>${runState.hp}/${runState.maxHp} HP</strong> remaining
          </div>
        </div>
      </div>
      ${storyEpilogueHtml}
      ${statsGridHtml}
      ${gearDropBannerHtml}
      ${gildedDungeonBannerHtml}
      ${sealTrialHtml}
      ${masteryBankHtml}
      ${bountiesHtml}
      ${contractsHtml}
      ${unlockHtml}
      <div style="display:grid; grid-template-columns:1fr 1.3fr; gap:10px; margin-top:4px;">
        <button type="button" class="metal-btn" data-action="back-map">${iconSvg('map', 'btn-ico')} World Map</button>
        <button type="button" class="primary-btn" data-action="retry-run">${
          runState.isTutorial ? 'Replay Tutorial' : runState.isDailyDeal ? 'Replay Daily Deal' : 'Play Again'
        }</button>
      </div>
    `;
  }

  bodyEl.querySelector('[data-action="retry-run"]').addEventListener('click', onPlayAgain);
  const retrySameBtn = bodyEl.querySelector('[data-action="retry-same-seed"]');
  if (retrySameBtn && onRetrySameSeed) {
    retrySameBtn.addEventListener('click', onRetrySameSeed);
  }
  bodyEl.querySelector('[data-action="back-map"]').addEventListener('click', onReturnMap);
  const shareBtn = bodyEl.querySelector('[data-action="share-result"]');
  if (shareBtn && onShareResult) {
    shareBtn.addEventListener('click', () => onShareResult(shareBtn));
  }
  const journalBtn = bodyEl.querySelector('[data-action="open-journal"]');
  if (journalBtn && onOpenJournal) {
    journalBtn.addEventListener('click', () => onOpenJournal());
  }
  bodyEl.querySelectorAll('[data-toggle-contract]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wrap = btn.closest('.result-contract-accordion');
      const detail = wrap?.querySelector('.result-contract-detail');
      if (!wrap || !detail) return;
      const opening = detail.hidden;
      detail.hidden = !opening;
      wrap.classList.toggle('is-open', opening);
      btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      if (typeof bodyEl._syncResultScrollFade === 'function') {
        requestAnimationFrame(() => bodyEl._syncResultScrollFade());
      }
    });
  });

  // Subtle bottom fade-out mask whenever the Result modal has more content below
  if (typeof bodyEl._resultScrollCleanup === 'function') {
    bodyEl._resultScrollCleanup();
    bodyEl._resultScrollCleanup = null;
  }
  bodyEl.classList.remove('has-scroll-fade');
  const syncFade = () => {
    if (bodyEl.scrollHeight <= bodyEl.clientHeight + 16) {
      bodyEl.classList.remove('has-scroll-fade');
      return;
    }
    const nearBottom = bodyEl.scrollTop + bodyEl.clientHeight >= bodyEl.scrollHeight - 20;
    bodyEl.classList.toggle('has-scroll-fade', !nearBottom);
  };
  bodyEl._syncResultScrollFade = syncFade;
  requestAnimationFrame(() => {
    if (bodyEl.scrollHeight <= bodyEl.clientHeight + 16) return;
    bodyEl.addEventListener('scroll', syncFade, { passive: true });
    bodyEl._resultScrollCleanup = () => {
      bodyEl.removeEventListener('scroll', syncFade);
      bodyEl.classList.remove('has-scroll-fade');
    };
    syncFade();
  });
}

export function renderDungeonJournalModal({
  bodyEl,
  runState,
  playerName = '',
  isPinned = false,
  onTogglePin = null,
  onBack,
  onShareJournal,
}) {
  const entries = Array.isArray(runState?.journal) ? runState.journal : [];
  const roomHands = runState?.roomHands && typeof runState.roomHands === 'object' ? runState.roomHands : {};
  const grouped = new Map();
  for (const item of entries) {
    const enc = item.enc || 1;
    if (!grouped.has(enc)) grouped.set(enc, []);
    grouped.get(enc).push(item);
  }

  const formatHandHtml = (enc) => {
    const hand = roomHands[enc];
    if (!Array.isArray(hand) || hand.length === 0) return '';
    return `<span class="journal-hand-tags">${hand
      .map((c) => {
        const txt = typeof c === 'string' ? c : c.text;
        const kind = typeof c === 'object' && c.kind ? c.kind : 'black';
        return `<span class="journal-card-tag is-${esc(kind)}">${esc(txt)}</span>`;
      })
      .join('')}</span>`;
  };

  const formatHandText = (enc) => {
    const hand = roomHands[enc];
    if (!Array.isArray(hand) || hand.length === 0) return '';
    return ` [${hand.map((c) => (typeof c === 'string' ? c : c.text)).join(' · ')}]`;
  };

  const JOURNAL_GLYPHS = {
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
    start: '✧',
  };

  const formatJournalInkHtml = (rawText) => {
    let s = esc(rawText || '');
    // Tasteful, clean parchment readability: only subtly accent damage/heal numbers & chain tags (zero rainbow clutter!)
    s = s.replace(/(\(-\d+\s*HP\))/g, '<span class="j-dmg-num">$1</span>');
    s = s.replace(/(\(\+\d+\s*HP[^)]*\))/g, '<span class="j-heal-num">$1</span>');
    s = s.replace(/(\[\d+×\s*Blade Chain[^\]]*\])/g, '<span class="j-gold">$1</span>');
    return s;
  };

  const chaptersHtml =
    grouped.size > 0
      ? [...grouped.entries()]
          .map(
            ([enc, list]) => `
              <div class="journal-enc-group">
                <div class="journal-enc-head">
                  <span>Encounter ${enc}</span>
                  ${formatHandHtml(enc)}
                </div>
                ${list
                  .map((it) => {
                    if (it.type === 'boss-dialogue' || it.type === 'boss-defeat') {
                      const sideCls = it.side === 'player' ? 'is-player-quote' : 'is-boss-quote';
                      return `
                        <div class="journal-entry is-${esc(it.type)} ${sideCls}">
                          <div class="journal-quote-block">
                            ${it.speaker ? `<span class="journal-quote-speaker">${esc(it.speaker)}</span>` : ''}
                            <span class="journal-quote-text">“${esc(it.quote || it.text)}”</span>
                          </div>
                        </div>
                      `;
                    }
                    const glyph = JOURNAL_GLYPHS[it.type] || '•';
                    return `
                      <div class="journal-entry is-${esc(it.type || 'note')}">
                        <span class="journal-glyph" aria-hidden="true">${glyph}</span>
                        <span class="journal-ink-text">${formatJournalInkHtml(it.text)}</span>
                        <span class="journal-hp-mark">${it.hp} HP</span>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            `
          )
          .join('')
      : '<p class="journal-empty">No chronicle entries recorded yet for this descent.</p>';

  const knaveTitle = (playerName || '').trim()
    ? `Field Chronicle of ${(playerName || '').trim()}`
    : 'Field Chronicle of the Knave';

  const outcomeLine =
    runState.status === 'won'
      ? `Conquered · ${runState.score.toLocaleString()} pts`
      : runState.status === 'lost'
      ? `Fallen on Encounter ${runState.roomNumber} · ${runState.score.toLocaleString()} pts`
      : `In Progress · Encounter ${runState.roomNumber}`;

  const pinBtnHtml = onTogglePin
    ? `<button type="button" class="metal-btn ${isPinned ? 'is-pinned-btn' : ''}" data-action="journal-pin">
         ${iconSvg(isPinned ? 'check' : 'book', 'btn-ico')} ${isPinned ? 'Pinned' : 'Pin to Ledger'}
       </button>`
    : '';

  const topActionsHtml = `
    <div class="journal-top-actions">
      ${onBack ? `<button type="button" class="metal-btn" data-action="journal-back">${iconSvg('undo', 'btn-ico')} Back</button>` : ''}
      ${pinBtnHtml}
      <button type="button" class="primary-btn" data-action="journal-share">
        ${iconSvg('share', 'btn-ico')} Share
      </button>
    </div>
  `;

  const buildParts = [];
  if (runState?.puristMode) {
    buildParts.push('Purist Mode');
  } else {
    const skillNames = (Array.isArray(runState?.activeSkills) ? runState.activeSkills : [])
      .map((id) => {
        const sk = getSkillById(id);
        if (!sk) return null;
        const rk = Number(runState?.skillRanks?.[id] || 1);
        return rk >= 2 ? `${sk.name} ${getSkillRankRoman(rk)}` : sk.name;
      })
      .filter(Boolean);
    if (skillNames.length > 0) buildParts.push(`Skills: ${skillNames.join(' · ')}`);
    const relicNames = [];
    if (runState?.activeRelics?.hasSilentBell) relicNames.push('The Silent Bell');
    if (runState?.activeRelics?.hasFirstWhetstone) relicNames.push('The First Whetstone');
    if (relicNames.length > 0) buildParts.push(`Relics: ${relicNames.join(' · ')}`);
    if (runState?.sovereignSeal > 0) {
      const sObj = getSovereignSealByLevel(runState.sovereignSeal);
      if (sObj) buildParts.push(`Sovereign Seal ${sObj.roman}`);
    }
    if (runState?.shrinelessChallenge) {
      buildParts.push('Shrineless (0 Shrines)');
    }
  }
  const buildLine = buildParts.join(' | ');

  bodyEl.innerHTML = `
    ${topActionsHtml}
    <div class="journal-sheet">
      <div class="journal-header">
        <div class="journal-kicker">${esc(knaveTitle)}</div>
        <h3 class="journal-title">${esc(runState.dungeonName || 'Dungeon Descent')}</h3>
        <div class="journal-meta">Seed ${esc(runState.seed || 'RANDOM')} · ${esc(outcomeLine)}</div>
        ${buildLine ? `<div class="journal-build-line">${esc(buildLine)}</div>` : ''}
      </div>
      <div class="journal-entries">${chaptersHtml}</div>
    </div>
  `;

  const backBtn = bodyEl.querySelector('[data-action="journal-back"]');
  if (backBtn && onBack) {
    backBtn.addEventListener('click', onBack);
  }
  const pinBtn = bodyEl.querySelector('[data-action="journal-pin"]');
  if (pinBtn && onTogglePin) {
    pinBtn.addEventListener('click', () => onTogglePin());
  }
  const shareBtn = bodyEl.querySelector('[data-action="journal-share"]');
  if (shareBtn && onShareJournal) {
    shareBtn.addEventListener('click', () => {
      const lines = [
        `Knave's Descent — ${knaveTitle}`,
        `${runState.dungeonName || 'Dungeon Descent'} (Seed: ${runState.seed || 'RANDOM'})`,
        outcomeLine,
        ...(buildLine ? [buildLine] : []),
        '',
      ];
      for (const [enc, list] of grouped.entries()) {
        lines.push(`— Encounter ${enc}${formatHandText(enc)} —`);
        for (const it of list) {
          if (it.type === 'boss-dialogue' || it.type === 'boss-defeat') {
            lines.push(`  ${it.text}`);
          } else {
            lines.push(`• ${it.text} [${it.hp} HP]`);
          }
        }
      }
      onShareJournal(lines.join('\n'));
    });
  }
}

export function renderStoryModal({ bodyEl, profile, onWatchCinematic, onWatchCh2Cinematic, onWatchCh3Cinematic, onWatchEpilogue, onWatchFullStory, onReadShortStory }) {
  const defeatedBossSet = new Set(profile.bossesDefeated || []);
  const claimedCount = STORY_SEALS.filter((s) => defeatedBossSet.has(s.bossId)).length;
  const endgameWon = defeatedBossSet.has('crimson-scoundrel');
  const ch2Won = defeatedBossSet.has('dealer-of-fates');
  const ch3Won = defeatedBossSet.has('grand-croupier');

  const loreHtml = WORLD_LORE_CHAPTERS.map(
    (ch) => `
      <div class="rule-block">
        <h3>${esc(ch.title)}</h3>
        <p>${esc(ch.text)}</p>
      </div>
    `
  ).join('');

  const sealsHtml = STORY_SEALS.map((s) => {
    const claimed = defeatedBossSet.has(s.bossId);
    return `
      <div class="story-seal-card ${claimed ? 'is-claimed' : ''}">
        <div class="story-seal-ico" style="--seal-color:${s.color}">
          ${iconSvg(claimed ? 'check' : s.icon, 'btn-ico')}
        </div>
        <div class="story-seal-body">
          <div class="story-seal-head">
            <strong>${esc(s.name)}</strong>
            <span class="story-seal-status ${claimed ? 'is-claimed' : ''}">${claimed ? 'Reclaimed' : 'Guarded'}</span>
          </div>
          <div class="story-seal-sub">${esc(s.dungeonName)} · ${esc(s.bossName)}</div>
          <p class="story-seal-text">${
            claimed
              ? esc(s.epilogue)
              : `Defeat ${esc(s.bossName)} in ${esc(s.dungeonName)} to reclaim this Seal.`
          }</p>
        </div>
      </div>
    `;
  }).join('');

  const ch2RelicsHtml = endgameWon
    ? `
      <div class="story-section-title">${iconSvg('sparkle', 'inline-ico')} Chapter 2 · The Eclipse Road &amp; Ancient Relics</div>
      <div class="story-seals-list">
        ${CHAPTER2_RELICS.map((r) => {
          const claimed = defeatedBossSet.has(r.bossId);
          return `
            <div class="story-seal-card ${claimed ? 'is-claimed' : ''}">
              <div class="story-seal-ico" style="--seal-color:${r.color}">
                ${iconSvg(claimed ? 'check' : r.icon, 'btn-ico')}
              </div>
              <div class="story-seal-body">
                <div class="story-seal-head">
                  <strong>${esc(r.name)}</strong>
                  <span class="story-seal-status ${claimed ? 'is-claimed' : ''}">${claimed ? 'Active' : 'Optional Boss'}</span>
                </div>
                <div class="story-seal-sub">${esc(r.dungeonName)} · ${esc(r.bossName)}</div>
                <p class="story-seal-text">${
                  claimed ? esc(r.lore) : `Optional Special Vault: Defeat ${esc(r.bossName)} to gain ${esc(r.bonusText)}.`
                }</p>
              </div>
            </div>
          `;
        }).join('')}
        <div class="story-seal-card is-endgame ${ch2Won ? 'is-claimed' : ''}">
          <div class="story-seal-ico" style="--seal-color:#c89bff">
            ${iconSvg('crown', 'btn-ico')}
          </div>
          <div class="story-seal-body">
            <div class="story-seal-head">
              <strong>Chapter 2 Finale: Citadel of the First Deal</strong>
              <span class="story-seal-status ${ch2Won ? 'is-claimed' : ''}">${ch2Won ? 'Conquered' : 'Unlocked'}</span>
            </div>
            <div class="story-seal-sub">The Dealer of Fates · Architect of the Deck</div>
            <p class="story-seal-text">${
              ch2Won
                ? esc(CHAPTER2_EPILOGUE.text)
                : 'March north along the Eclipse Road and confront the Dealer of Fates to break the cycle forever.'
            }</p>
          </div>
        </div>
      </div>
    `
    : '';

  bodyEl.innerHTML = `
    <div class="story-hero-banner">
      <img class="story-hero-img" src="./assets/art/${endgameWon ? 'story-ch2-0.webp' : 'story-scene-0.webp'}" alt="Chronicle" />
      <div class="story-hero-overlay">
        <div class="story-hero-kicker">CHRONICLE · ${claimedCount} / ${STORY_SEALS.length} SEALS${endgameWon ? ' · CHAPTER 2 UNLOCKED' : ''}</div>
        <div class="story-hero-actions">
          <button type="button" class="primary-btn story-watch-btn" data-action="watch-cinematic">
            ${iconSvg('play', 'inline-ico')} Intro Cinematic
          </button>
          ${
            endgameWon
              ? `<button type="button" class="metal-btn story-watch-btn" data-action="watch-ch2-cinematic">
                   ${iconSvg('play', 'inline-ico')} Chapter 2
                 </button>`
              : ''
          }
          ${
            ch2Won
              ? `<button type="button" class="metal-btn story-watch-btn" data-action="watch-ch3-cinematic">
                   ${iconSvg('play', 'inline-ico')} Chapter 3
                 </button>`
              : ''
          }
          ${
            ch3Won
              ? `<button type="button" class="metal-btn story-watch-btn" data-action="watch-epilogue">
                   ${iconSvg('crown', 'inline-ico')} Finale Epilogue
                 </button>
                 <button type="button" class="primary-btn story-watch-btn" data-action="watch-full-story">
                   ${iconSvg('sparkle', 'inline-ico')} Watch Full Story
                 </button>`
              : ''
          }
        </div>
      </div>
    </div>

    <div class="story-tale-banner">
      <div class="story-tale-text">
        <div class="story-tale-kicker">${iconSvg('book', 'inline-ico')} Short Story · 4 Chapters</div>
        <strong>${esc(SHORT_STORY.title)}</strong>
        <span>${esc(SHORT_STORY.subtitle)}</span>
      </div>
      <button type="button" class="primary-btn story-tale-btn" data-action="read-short-story">
        Read Tale
      </button>
    </div>

    ${loreHtml}

    <div class="story-section-title">${iconSvg('crown', 'inline-ico')} The Five Seals of the Sovereign Deck</div>
    <div class="story-seals-list">
      ${sealsHtml}
      <div class="story-seal-card is-endgame ${endgameWon ? 'is-claimed' : ''}">
        <div class="story-seal-ico" style="--seal-color:#e6455d">
          ${iconSvg('crown', 'btn-ico')}
        </div>
        <div class="story-seal-body">
          <div class="story-seal-head">
            <strong>Endgame: Obsidian Throne</strong>
            <span class="story-seal-status ${endgameWon ? 'is-claimed' : ''}">${
              endgameWon ? 'Conquered' : `${claimedCount}/5 Seals`
            }</span>
          </div>
          <div class="story-seal-sub">The Crimson Scoundrel · Sovereign of the Deck</div>
          <p class="story-seal-text">${
            endgameWon
              ? esc(ENDGAME_EPILOGUE.text)
              : 'Reclaim all Five Seals from the Guardians to shatter the throne wards and face the Crimson Scoundrel.'
          }</p>
        </div>
      </div>
    </div>
    ${ch2RelicsHtml}
  `;

  bodyEl.querySelector('[data-action="watch-cinematic"]').addEventListener('click', () => {
    if (onWatchCinematic) onWatchCinematic();
  });
  const ch2Btn = bodyEl.querySelector('[data-action="watch-ch2-cinematic"]');
  if (ch2Btn && onWatchCh2Cinematic) {
    ch2Btn.addEventListener('click', () => onWatchCh2Cinematic());
  }
  const ch3Btn = bodyEl.querySelector('[data-action="watch-ch3-cinematic"]');
  if (ch3Btn && onWatchCh3Cinematic) {
    ch3Btn.addEventListener('click', () => onWatchCh3Cinematic());
  }
  const epiBtn = bodyEl.querySelector('[data-action="watch-epilogue"]');
  if (epiBtn && onWatchEpilogue) {
    epiBtn.addEventListener('click', () => onWatchEpilogue());
  }
  const fullStoryBtn = bodyEl.querySelector('[data-action="watch-full-story"]');
  if (fullStoryBtn && onWatchFullStory) {
    fullStoryBtn.addEventListener('click', () => onWatchFullStory());
  }
  const taleBtn = bodyEl.querySelector('[data-action="read-short-story"]');
  if (taleBtn && onReadShortStory) {
    taleBtn.addEventListener('click', () => onReadShortStory());
  }
}

export function renderShortStoryModal({ bodyEl, profile, onBack }) {
  const ch2Unlocked = (profile.bossesDefeated || []).includes('crimson-scoundrel');
  const chaptersHtml = SHORT_STORY.chapters
    .map((ch) => {
      const locked = Boolean(ch.requiresCh2 && !ch2Unlocked);
      if (locked) {
        return `
          <section class="tale-chapter is-locked">
            <div class="tale-ch-num">Chapter ${esc(ch.num)}</div>
            <h4 class="tale-ch-title">${esc(ch.title)}</h4>
            <p class="tale-locked-note">${iconSvg('lock', 'inline-ico')} ${esc(ch.teaser)}</p>
          </section>
        `;
      }
      return `
        <section class="tale-chapter" id="tale-ch-${esc(ch.num)}">
          <div class="tale-ch-num">Chapter ${esc(ch.num)}</div>
          <h4 class="tale-ch-title">${esc(ch.title)}</h4>
          ${ch.paragraphs.map((p, idx) => `<p class="${idx === 0 ? 'tale-dropcap' : ''}">${esc(p)}</p>`).join('')}
        </section>
      `;
    })
    .join('');

  bodyEl.innerHTML = `
    <button type="button" class="metal-btn" data-action="tale-back" style="width:100%;">
      ${iconSvg('undo', 'btn-ico')} Back to Story &amp; Lore
    </button>
    <article class="journal-sheet tale-sheet">
      <div class="journal-header">
        <div class="journal-kicker">Chronicle of the Sovereign Deck</div>
        <h3 class="journal-title">${esc(SHORT_STORY.title)}</h3>
        <div class="journal-meta">${esc(SHORT_STORY.subtitle)}</div>
      </div>
      <div class="tale-chapters">${chaptersHtml}</div>
    </article>
  `;

  bodyEl.querySelector('[data-action="tale-back"]')?.addEventListener('click', () => {
    if (onBack) onBack();
  });
}

export function renderBackupModal({
  bodyEl,
  backupCode,
  onCopyCode,
  onDownloadFile,
  onImportCode,
  onImportFile,
}) {
  const charCount = (backupCode || '').length;
  bodyEl.innerHTML = `
    <div class="rule-block">
      <h3>${iconSvg('save', 'inline-ico')} Export Compact Transfer Code</h3>
      <p>Compressed profile code (<strong>${charCount.toLocaleString()} chars</strong>) carrying your XP, Skills, Gold, Codex, Seals, Titles & Contracts—or download a full backup file (includes Save Slots & Journals) to send between phones.</p>
      <textarea class="backup-textarea" id="backup-export-area" readonly rows="3">${esc(backupCode)}</textarea>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:8px;">
        <button type="button" class="primary-btn" data-action="copy-backup">
          ${iconSvg('copy', 'btn-ico')} Copy Code
        </button>
        <button type="button" class="metal-btn" data-action="download-backup">
          ${iconSvg('save', 'btn-ico')} Save File
        </button>
      </div>
    </div>

    <div class="rule-block">
      <h3>${iconSvg('play', 'inline-ico')} Restore Backup</h3>
      <p>Paste a compact <code>SKD2:</code> / <code>SKD1:</code> code below, or import a saved <code>.json</code> backup file.</p>
      <textarea class="backup-textarea" id="backup-import-area" rows="3" placeholder="Paste SKD2:... or SKD1:... backup code here"></textarea>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:8px;">
        <button type="button" class="primary-btn" data-action="import-backup">
          Restore Code
        </button>
        <button type="button" class="metal-btn" data-action="import-backup-file">
          Import File
        </button>
      </div>
      <input type="file" id="backup-file-input" accept=".json,application/json" style="display:none;" />
    </div>
  `;

  bodyEl.querySelector('[data-action="copy-backup"]').addEventListener('click', () => {
    const area = bodyEl.querySelector('#backup-export-area');
    if (onCopyCode) onCopyCode(backupCode, area);
  });
  bodyEl.querySelector('[data-action="download-backup"]').addEventListener('click', () => {
    if (onDownloadFile) onDownloadFile();
  });
  bodyEl.querySelector('[data-action="import-backup"]').addEventListener('click', () => {
    const val = bodyEl.querySelector('#backup-import-area')?.value || '';
    if (onImportCode) onImportCode(val);
  });
  const fileInput = bodyEl.querySelector('#backup-file-input');
  bodyEl.querySelector('[data-action="import-backup-file"]').addEventListener('click', () => {
    fileInput?.click();
  });
  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > 262144) {
      if (onImportFile) onImportFile(null, 'Backup file is too large (max 256 KB).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (onImportFile) onImportFile(String(reader.result || ''), null);
    };
    reader.onerror = () => {
      if (onImportFile) onImportFile(null, 'Could not read backup file.');
    };
    reader.readAsText(file);
  });
}

export function renderVesperModal({
  bodyEl,
  profile,
  lastRun = null,
  visitSeed = 0,
  isFirstGreeting = false,
  showNameEditor = false,
  onSaveName,
  onStartTutorial,
  onOpenBoonVault,
  onOpenPinnedJournals,
  onOpenCodex,
  onOpenStory,
  onOpenSovereignSeals,
  onToggleNameEditor,
  onClose,
}) {
  const stage = getVesperQuestStage(profile);
  const currentName = (profile?.playerName || '').trim();
  const speakerLabel = currentName || 'Knave';
  const currentPortrait = getKnavePortrait(profile?.selectedPortrait);
  let chosenPortraitId = currentPortrait.id;
  const unlockedTitles = getUnlockedTitles(profile);
  const currentTitleObj = getEquippedTitle(profile);
  let chosenTitleId = currentTitleObj ? currentTitleObj.id : 'none';
  const formatTitleOpt = (t) => {
    if (!t || t.id === 'none') return 'No Title';
    if (t.styleId && t.tier) {
      const styleObj = WEAPON_STYLES.find((s) => s.id === t.styleId);
      const styleLabel = styleObj ? styleObj.name : t.styleId;
      const tierRoman = t.tier === 3 ? 'III' : t.tier === 2 ? 'II' : 'I';
      return `${t.name} (${styleLabel} · Tier ${tierRoman})`;
    }
    if (t.id.startsWith('title-seal-')) {
      return `${t.name} (Sovereign Seal ${t.id.replace('title-seal-', '')})`;
    }
    return t.name;
  };
  const titlePickerHtml =
    unlockedTitles.length > 1
      ? `
        <div class="vesper-title-section">
          <label class="vesper-label" for="vesper-title-select">Prestige Title (${unlockedTitles.length - 1} Unlocked)</label>
          <select id="vesper-title-select" class="vesper-title-select" data-vesper-title>
            ${unlockedTitles
              .map(
                (t) => `<option value="${esc(t.id)}" ${t.id === chosenTitleId ? 'selected' : ''}>${esc(formatTitleOpt(t))}</option>`
              )
              .join('')}
          </select>
        </div>
      `
      : '';
  const offerTutorial =
    isFirstGreeting && !profile?.tutorialCompleted && (profile?.dungeonsCleared || 0) === 0;
  const pinnedCount = Array.isArray(profile?.pinnedJournals) ? profile.pinnedJournals.length : 0;
  const goldBalance = Math.max(0, Number(profile?.gold || 0));
  const showInput = isFirstGreeting || showNameEditor;
  const speechText = offerTutorial
    ? 'Easy now… another wakes at the Crossroads with Death’s crimson seal warm in their palm. The Sovereign Deck won’t let you stay dead—it drags fallen delvers back here and tries to erase who they were. Give me your name and likeness before the ink dries, so my Ledger anchors your memory—then let me guide your hand in the Proving Grounds, or descend straight into the Whispering Crypt.'
    : isFirstGreeting
    ? 'Easy now… another wakes at the Crossroads with Death’s crimson seal warm in their palm. The Sovereign Deck won’t let you stay dead—it drags fallen delvers back here and tries to erase who they were. Give me your name and likeness before the ink dries, so my Ledger remembers you.'
    : showNameEditor
    ? 'A scoundrel wears many faces in the dark. Choose your likeness and tell me the name you want inked in the Sovereign Ledger.'
    : getVesperDynamicSpeech(profile, lastRun, visitSeed);

  const nameBlockHtml = showInput
    ? `
      <div class="vesper-name-block">
        <label class="vesper-label" for="vesper-name-input">Your Name in the Sovereign Ledger</label>
        <div class="vesper-input-row">
          <input
            type="text"
            id="vesper-name-input"
            class="vesper-name-input"
            maxlength="20"
            placeholder="Enter your Knave name..."
            value="${esc(currentName)}"
            autocomplete="off"
          />
          <button type="button" class="metal-btn vesper-roll-btn" data-vesper="roll" title="Random Name">
            ${iconSvg('dice', 'btn-ico')}
          </button>
        </div>
        <div class="vesper-portrait-section">
          <div class="vesper-portrait-header">
            <span class="vesper-label">Your Likeness (Portrait)</span>
            <span class="vesper-portrait-selected" data-vesper-portrait-name>${esc(currentPortrait.name)}</span>
          </div>
          <div class="vesper-gender-tabs" role="tablist" aria-label="Filter portraits by gender">
            <button type="button" class="vesper-gender-tab is-active" data-portrait-gender="all">All (12)</button>
            <button type="button" class="vesper-gender-tab" data-portrait-gender="male">Male (6)</button>
            <button type="button" class="vesper-gender-tab" data-portrait-gender="female">Female (6)</button>
          </div>
          <div class="vesper-portrait-grid" role="radiogroup" aria-label="Choose your Knave portrait">
            ${KNAVE_PORTRAITS.map(
              (p) => `
              <button
                type="button"
                class="vesper-portrait-opt ${p.id === chosenPortraitId ? 'is-selected' : ''}"
                data-vesper-portrait="${esc(p.id)}"
                data-portrait-sex="${esc(p.gender || 'male')}"
                title="${esc(p.name)}"
                aria-label="${esc(p.name)}"
                aria-checked="${p.id === chosenPortraitId ? 'true' : 'false'}"
                role="radio"
              >
                <img src="${esc(p.src)}" alt="${esc(p.name)}" loading="lazy" />
              </button>
            `
            ).join('')}
          </div>
        </div>
        <div class="vesper-name-hint">Used on your Character Medallion, Boss Dialogues, and Field Journal.</div>
        ${titlePickerHtml}
      </div>
    `
    : '';

  let choicesHtml = '';
  if (offerTutorial) {
    choicesHtml = `
      <button type="button" class="boss-dialogue-choice" data-vesper="tutorial">
        <span class="boss-choice-num">1.</span>
        <span class="boss-choice-body">
          <span class="boss-choice-speaker" data-vesper-speaker>${esc(speakerLabel)}:</span>
          <span class="vesper-choice-tag">[Tutorial]</span>
          <span class="boss-choice-text">“Ink my name and likeness, Vesper—and show me the Proving Grounds first.”</span>
        </span>
      </button>
      <button type="button" class="boss-dialogue-choice" data-vesper="save">
        <span class="boss-choice-num">2.</span>
        <span class="boss-choice-body">
          <span class="boss-choice-speaker" data-vesper-speaker>${esc(speakerLabel)}:</span>
          <span class="vesper-choice-tag">[Crypt]</span>
          <span class="boss-choice-text">“I know how to hold a blade. Point me straight to the Whispering Crypt.”</span>
        </span>
      </button>
      <button type="button" class="boss-dialogue-choice" data-vesper="skip">
        <span class="boss-choice-num">3.</span>
        <span class="boss-choice-body">
          <span class="boss-choice-speaker">Knave:</span>
          <span class="vesper-choice-tag">[Skip]</span>
          <span class="boss-choice-text">“Keep your ink, old man—a scoundrel works better nameless.”</span>
        </span>
      </button>
    `;
  } else if (isFirstGreeting || showNameEditor) {
    choicesHtml = `
      <button type="button" class="boss-dialogue-choice" data-vesper="save">
        <span class="boss-choice-num">1.</span>
        <span class="boss-choice-body">
          <span class="boss-choice-speaker" data-vesper-speaker>${esc(speakerLabel)}:</span>
          <span class="boss-choice-text">“${
            isFirstGreeting
              ? 'Ink my name and likeness in the Ledger, Vesper. I’ll reclaim the Five Seals.'
              : 'That’s my name and face—ink them cleanly in the Ledger.'
          }”</span>
        </span>
      </button>
      <button type="button" class="boss-dialogue-choice" data-vesper="${showNameEditor ? 'cancel-rename' : 'skip'}">
        <span class="boss-choice-num">2.</span>
        <span class="boss-choice-body">
          <span class="boss-choice-speaker">${isFirstGreeting ? 'Knave:' : `${esc(speakerLabel)}:`}</span>
          <span class="boss-choice-text">“${
            isFirstGreeting
              ? 'Keep your ink, old man—a scoundrel works better nameless.'
              : 'Never mind—leave my name and portrait as they stand.'
          }”</span>
        </span>
      </button>
    `;
  } else {
    const shopLines = [
      `Show me what you have for sale (${goldBalance.toLocaleString()} Gold).`,
      `Got any wares for a weary scoundrel? (${goldBalance.toLocaleString()} Gold)`,
      `Let’s see what’s in your satchel today (${goldBalance.toLocaleString()} Gold).`,
      `I’ve got coin to burn—open the shop (${goldBalance.toLocaleString()} Gold).`,
    ];
    const journalLines = [
      `Show me our Pinned Chronicles (${pinnedCount}/10).`,
      `Let me read back our Pinned Chronicles (${pinnedCount}/10).`,
      `Pull out the red-thread Chronicles (${pinnedCount}/10).`,
    ];
    const codexLines = [
      'Let me study the Compendium.',
      'Open the Compendium—I want to review monsters, weapons & realms.',
      'Show me what we’ve catalogued in the Compendium.',
    ];
    const farewellLines = [
      'I’m heading back into the vaults.',
      'Keep the ink warm—I’ve got dungeons to clear.',
      'Back to the cards. Watch the crossroads, Vesper.',
    ];
    const vIdx = Math.abs(Number(visitSeed || 0));
    const shopOpen = isShopUnlocked(profile);
    const sealsOpen = isSovereignSealsUnlocked(profile) && !profile?.puristMode;
    const highestSeal = getHighestClearedSeal(profile);
    let cNum = 1;
    choicesHtml = `
      ${
        shopOpen
          ? `<button type="button" class="boss-dialogue-choice" data-vesper="boon-vault">
               <span class="boss-choice-num">${cNum++}.</span>
               <span class="boss-choice-body">
                 <span class="boss-choice-speaker">${esc(speakerLabel)}:</span>
                 <span class="vesper-choice-tag">[Shop]</span>
                 <span class="boss-choice-text">“${esc(shopLines[vIdx % shopLines.length])}”</span>
               </span>
             </button>`
          : `<button type="button" class="boss-dialogue-choice" disabled style="opacity:0.55;">
               <span class="boss-choice-num">${cNum++}.</span>
               <span class="boss-choice-body">
                 <span class="vesper-choice-tag">[Shop]</span>
                 <span class="boss-choice-text">Unlocks at Level 2 (clear your first vault).</span>
               </span>
             </button>`
      }
      ${
        sealsOpen
          ? `<button type="button" class="boss-dialogue-choice" data-vesper="sovereign-seals">
               <span class="boss-choice-num">${cNum++}.</span>
               <span class="boss-choice-body">
                 <span class="boss-choice-speaker">${esc(speakerLabel)}:</span>
                 <span class="vesper-choice-tag">[Sovereign Seals · ${highestSeal}/10]</span>
                 <span class="boss-choice-text">“Show me the Sovereign Seals Decree — I’ll cleanse the realm’s cursed vaults.”</span>
               </span>
             </button>`
          : ''
      }
      <button type="button" class="boss-dialogue-choice" data-vesper="pinned-journals">
        <span class="boss-choice-num">${cNum++}.</span>
        <span class="boss-choice-body">
          <span class="boss-choice-speaker">${esc(speakerLabel)}:</span>
          <span class="vesper-choice-tag">[Chronicles]</span>
          <span class="boss-choice-text">“${esc(journalLines[vIdx % journalLines.length])}”</span>
        </span>
      </button>
      <button type="button" class="boss-dialogue-choice" data-vesper="codex">
        <span class="boss-choice-num">${cNum++}.</span>
        <span class="boss-choice-body">
          <span class="boss-choice-speaker">${esc(speakerLabel)}:</span>
          <span class="vesper-choice-tag">[Compendium]</span>
          <span class="boss-choice-text">“${esc(codexLines[vIdx % codexLines.length])}”</span>
        </span>
      </button>
      <button type="button" class="boss-dialogue-choice" data-vesper="story">
        <span class="boss-choice-num">${cNum++}.</span>
        <span class="boss-choice-body">
          <span class="boss-choice-speaker">${esc(speakerLabel)}:</span>
          <span class="vesper-choice-tag">[Lore]</span>
          <span class="boss-choice-text">“Read me the Realm Chronicle &amp; Short Story.”</span>
        </span>
      </button>
      <button type="button" class="boss-dialogue-choice" data-vesper="rename">
        <span class="boss-choice-num">${cNum++}.</span>
        <span class="boss-choice-body">
          <span class="boss-choice-speaker">${esc(speakerLabel)}:</span>
          <span class="vesper-choice-tag">[Identity]</span>
          <span class="boss-choice-text">“Update my name and portrait in the Ledger.”</span>
        </span>
      </button>
      <button type="button" class="boss-dialogue-choice" data-vesper="skip">
        <span class="boss-choice-num">${cNum++}.</span>
        <span class="boss-choice-body">
          <span class="boss-choice-speaker">${esc(speakerLabel)}:</span>
          <span class="vesper-choice-tag">[Leave]</span>
          <span class="boss-choice-text">“${esc(farewellLines[vIdx % farewellLines.length])}”</span>
        </span>
      </button>
    `;
  }

  const activeHeroPortrait = getKnavePortrait(chosenPortraitId);
  const heroArtSrc = showNameEditor ? activeHeroPortrait.src : './assets/art/vesper-portrait.webp';
  const heroKicker = showNameEditor ? 'KNAVE IDENTITY · SOVEREIGN LEDGER' : 'CROSSROADS KEEPER OF THE LEDGER';
  const heroTitle = showNameEditor ? (currentName || 'Nameless Knave') : 'Vesper the Scribe';
  const heroSub = showNameEditor ? activeHeroPortrait.name : 'Last Witness of the Shattered Deck';

  bodyEl.innerHTML = `
    <div class="vesper-modal">
      <div class="entry-hero-banner vesper-hero-banner">
        <img class="entry-hero-img vesper-hero-img" data-vesper-hero-img src="${esc(heroArtSrc)}" alt="${esc(heroTitle)}" />
        <div class="entry-hero-scrim"></div>
        <div class="entry-hero-content">
          <div class="entry-hero-kicker">${esc(heroKicker)}</div>
          <h3 class="entry-hero-title" data-vesper-hero-title>${esc(heroTitle)}</h3>
          <span class="vesper-hero-role" data-vesper-hero-sub>${esc(heroSub)}</span>
        </div>
      </div>

      <div class="vesper-quest-collapse">
        <button type="button" class="vesper-quest-toggle" data-vesper-quest-toggle aria-expanded="false">
          <span>${iconSvg('crown', 'inline-ico')} Current Objective · ${esc(stage.goalTitle)}</span>
          <span class="vesper-quest-caret">▾</span>
        </button>
        <div class="vesper-quest-strip" data-vesper-quest-body hidden>
          <div class="vesper-quest-kicker">${iconSvg('crown', 'inline-ico')} ${esc(stage.kicker)}</div>
          <div class="vesper-quest-title">${esc(stage.goalTitle)}</div>
          <div class="vesper-quest-obj">${esc(stage.objective)}</div>
        </div>
      </div>

      <div class="boss-convo-speech">
        <div class="boss-convo-speaker">Vesper the Scribe</div>
        <p class="boss-convo-line">“${esc(speechText)}”</p>
      </div>

      ${nameBlockHtml}

      <div class="boss-convo-divider" aria-hidden="true"><span>Your Reply</span></div>

      <div class="boss-cine-choices" role="group" aria-label="Reply to Vesper">
        ${choicesHtml}
      </div>
    </div>
  `;

  bodyEl.querySelector('[data-vesper-quest-toggle]')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const panel = bodyEl.querySelector('[data-vesper-quest-body]');
    if (!panel) return;
    const willOpen = panel.hidden;
    panel.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
    btn.classList.toggle('is-open', willOpen);
  });

  const input = bodyEl.querySelector('#vesper-name-input');
  const speakerEls = bodyEl.querySelectorAll('[data-vesper-speaker]');
  const heroTitleEl = bodyEl.querySelector('[data-vesper-hero-title]');
  const heroImgEl = bodyEl.querySelector('[data-vesper-hero-img]');
  const heroSubEl = bodyEl.querySelector('[data-vesper-hero-sub]');
  const syncSpeaker = () => {
    const val = (input?.value || '').trim();
    const label = `${val || 'Knave'}:`;
    speakerEls.forEach((el) => {
      el.textContent = label;
    });
    if (showNameEditor && heroTitleEl) {
      heroTitleEl.textContent = val || 'Nameless Knave';
    }
  };
  input?.addEventListener('input', syncSpeaker);

  const cleanName = (raw) => String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 20);
  const portraitNameEl = bodyEl.querySelector('[data-vesper-portrait-name]');
  bodyEl.querySelectorAll('[data-vesper-portrait]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-vesper-portrait');
      if (!pid) return;
      chosenPortraitId = pid;
      const pObj = getKnavePortrait(pid);
      if (portraitNameEl) portraitNameEl.textContent = pObj.name;
      if (showNameEditor && heroImgEl) heroImgEl.src = pObj.src;
      if (showNameEditor && heroSubEl) heroSubEl.textContent = pObj.name;
      bodyEl.querySelectorAll('[data-vesper-portrait]').forEach((el) => {
        const active = el.getAttribute('data-vesper-portrait') === pid;
        el.classList.toggle('is-selected', active);
        el.setAttribute('aria-checked', active ? 'true' : 'false');
      });
    });
  });

  bodyEl.querySelectorAll('[data-portrait-gender]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const filter = tabBtn.getAttribute('data-portrait-gender') || 'all';
      bodyEl.querySelectorAll('[data-portrait-gender]').forEach((b) => {
        b.classList.toggle('is-active', b === tabBtn);
      });
      bodyEl.querySelectorAll('[data-vesper-portrait]').forEach((opt) => {
        const sex = opt.getAttribute('data-portrait-sex') || 'male';
        opt.hidden = filter !== 'all' && sex !== filter;
      });
    });
  });

  bodyEl.querySelector('[data-vesper="roll"]')?.addEventListener('click', () => {
    const pool = RANDOM_KNAVE_NAMES.filter((n) => n.toLowerCase() !== (input?.value || '').trim().toLowerCase());
    const pick = pool[Math.floor(Math.random() * pool.length)] || RANDOM_KNAVE_NAMES[0];
    if (input) {
      input.value = pick;
      syncSpeaker();
      input.focus();
    }
  });

  bodyEl.querySelector('[data-vesper-title]')?.addEventListener('change', (e) => {
    chosenTitleId = e.currentTarget.value || 'none';
  });

  bodyEl.querySelector('[data-vesper="tutorial"]')?.addEventListener('click', () => {
    if (onStartTutorial) onStartTutorial(cleanName(input?.value || ''), chosenPortraitId, chosenTitleId);
  });
  bodyEl.querySelector('[data-vesper="save"]')?.addEventListener('click', () => {
    if (onSaveName) onSaveName(cleanName(input?.value || ''), chosenPortraitId, chosenTitleId);
  });
  bodyEl.querySelector('[data-vesper="boon-vault"]')?.addEventListener('click', () => {
    if (onOpenBoonVault) onOpenBoonVault();
  });
  bodyEl.querySelector('[data-vesper="pinned-journals"]')?.addEventListener('click', () => {
    if (onOpenPinnedJournals) onOpenPinnedJournals();
  });
  bodyEl.querySelector('[data-vesper="codex"]')?.addEventListener('click', () => {
    if (onOpenCodex) onOpenCodex();
  });
  bodyEl.querySelector('[data-vesper="story"]')?.addEventListener('click', () => {
    if (onOpenStory) onOpenStory();
  });
  bodyEl.querySelector('[data-vesper="sovereign-seals"]')?.addEventListener('click', () => {
    if (onOpenSovereignSeals) onOpenSovereignSeals();
  });
  bodyEl.querySelector('[data-vesper="rename"]')?.addEventListener('click', () => {
    if (onToggleNameEditor) onToggleNameEditor(true);
  });
  bodyEl.querySelector('[data-vesper="cancel-rename"]')?.addEventListener('click', () => {
    if (onToggleNameEditor) onToggleNameEditor(false);
  });
  bodyEl.querySelector('[data-vesper="skip"]')?.addEventListener('click', () => {
    if (onClose) onClose();
  });

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (onSaveName) onSaveName(cleanName(input.value), chosenPortraitId);
    }
  });
}

export function renderPinnedJournalsModal({ bodyEl, pinnedJournals = [], onOpenJournal, onDeletePinned, onBack }) {
  const list = Array.isArray(pinnedJournals) ? pinnedJournals : [];
  const cardsHtml =
    list.length > 0
      ? list
          .map(
            (entry) => `
              <div class="pinned-journal-card">
                <button type="button" class="pinned-journal-open" data-open-pin="${esc(entry.id)}">
                  <div class="pinned-j-top">
                    <strong>${esc(entry.dungeonName || 'Dungeon Descent')}</strong>
                    <span class="pinned-j-badge ${entry.status === 'won' ? 'is-won' : 'is-lost'}">
                      ${entry.status === 'won' ? 'Victory' : 'Fallen'}
                    </span>
                  </div>
                  <div class="pinned-j-meta">
                    ${(entry.score || 0).toLocaleString()} pts · Enc ${entry.roomNumber || 1} · Seed ${esc(entry.seed || 'RANDOM')} · ${formatTime(entry.savedAt)}
                  </div>
                </button>
                <button type="button" class="icon-danger-btn" data-del-pin="${esc(entry.id)}" title="Remove from Ledger" aria-label="Remove Chronicle">
                  ${iconSvg('close', 'inline-ico')}
                </button>
              </div>
            `
          )
          .join('')
      : `<div class="rule-block" style="text-align:center;">
           <h3>No Pinned Chronicles Yet</h3>
           <p>Open any <strong>Field Journal</strong> during or after a run and tap <strong>Pin to Ledger</strong> to preserve up to 10 favorite adventures here.</p>
         </div>`;

  bodyEl.innerHTML = `
    ${
      onBack
        ? `<button type="button" class="metal-btn" data-pin-back style="width:100%; margin-bottom:8px;">
             ${iconSvg('undo', 'btn-ico')} Back to Vesper
           </button>`
        : ''
    }
    <div class="codex-summary">
      <span>Saved in Vesper’s Ledger</span>
      <span class="codex-total">${list.length} / 10</span>
    </div>
    <div class="pinned-journals-list">${cardsHtml}</div>
  `;

  bodyEl.querySelector('[data-pin-back]')?.addEventListener('click', () => onBack && onBack());
  bodyEl.querySelectorAll('[data-open-pin]').forEach((btn) => {
    btn.addEventListener('click', () => onOpenJournal && onOpenJournal(btn.dataset.openPin));
  });
  bodyEl.querySelectorAll('[data-del-pin]').forEach((btn) => {
    btn.addEventListener('click', () => onDeletePinned && onDeletePinned(btn.dataset.delPin));
  });
}

export function renderBoonVaultModal({
  bodyEl,
  profile,
  inActiveDungeon = false,
  onBuyBoon,
  onBuyUpgrade,
  onBuyProvision,
  onBuyWeapon,
  onBuyGear,
  onBuyTithe,
  onRespecSkills,
  onBack,
}) {
  const RESPEC_COST = 100;
  const gold = Math.max(0, Number(profile?.gold || 0));
  const unlockedSkillsCount = Array.isArray(profile?.unlockedSkills) ? profile.unlockedSkills.length : 0;
  const knaveLevel = getLevelProgress(profile?.xp || 0).level;
  const unlockedSet = new Set(Array.isArray(profile?.unlockedBoons) ? profile.unlockedBoons : []);
  const upgradeSet = new Set(Array.isArray(profile?.vaultUpgrades) ? profile.vaultUpgrades : []);
  const weaponSet = new Set(Array.isArray(profile?.unlockedWeapons) ? profile.unlockedWeapons : []);
  const gearOwnedIds = Array.isArray(profile?.ownedGear) ? profile.ownedGear : [];
  const gearOwnedSet = new Set(gearOwnedIds);
  const bag =
    profile?.provisionBag && typeof profile.provisionBag === 'object' ? profile.provisionBag : {};
  const patron = getPatronRank(profile?.patronTithes || 0);

  const SHOP_ART_MAP = {
    'prov-whetstone': './assets/art/prov-whetstone.webp',
    'prov-tonic': './assets/art/prov-ration.webp',
    'prov-coin': './assets/art/prov-lantern.webp',
    'vault-3-choices': './assets/art/prov-ward.webp',
    'vault-reroll': './assets/art/scroll-sovereign.webp',
    'boon-first-strike': './assets/art/scroll-forge.webp',
    'boon-iron-knuckles': './assets/art/scroll-forge.webp',
    'boon-honed-floor': './assets/art/scroll-forge.webp',
    'boon-boss-bane': './assets/art/scroll-forge.webp',
    'boon-vampiric-fang': './assets/art/scroll-apothecary.webp',
    'boon-alchemist-residue': './assets/art/scroll-apothecary.webp',
    'boon-sovereign-chalice': './assets/art/scroll-apothecary.webp',
    'boon-blood-pact': './assets/art/scroll-apothecary.webp',
    'boon-shadowstep': './assets/art/scroll-shadow.webp',
    'boon-gilded-combo': './assets/art/scroll-shadow.webp',
    'patron-tithe': './assets/art/scroll-sovereign.webp',
  };
  const renderShopThumb = (id, fallbackIcon) => {
    const src = SHOP_ART_MAP[id];
    if (src) {
      return `<span class="shrine-boon-ico has-art"><img class="shop-item-thumb" src="${src}" alt="" loading="lazy" /></span>`;
    }
    return `<span class="shrine-boon-ico">${iconSvg(fallbackIcon || 'sparkle', 'btn-ico')}</span>`;
  };

  const provisionRowsHtml = RUN_PROVISIONS.map((p) => {
    const ownedQty = Math.max(0, Math.min(MAX_PROVISION_STACK, Number(bag[p.id] || 0)));
    const isFull = ownedQty >= MAX_PROVISION_STACK;
    const scaledCost = getProvisionCost(p, knaveLevel);
    const canAfford = gold >= scaledCost;
    return `
      <div class="vault-item-card ${ownedQty > 0 ? 'is-owned' : ''}">
        ${renderShopThumb(p.id, p.icon)}
        <div class="shrine-boon-body">
          <strong>${esc(p.name)} <span class="satchel-qty-tag">${ownedQty}/${MAX_PROVISION_STACK}</span></strong>
          <small>${esc(p.desc)}</small>
        </div>
        ${
          isFull
            ? `<span class="cosmetic-status status-equipped">Full (${MAX_PROVISION_STACK}/${MAX_PROVISION_STACK})</span>`
            : `<button type="button" class="metal-btn vault-buy-btn" data-buy-prov="${esc(p.id)}" ${canAfford ? '' : 'disabled'}>
                 ${scaledCost} G
               </button>`
        }
      </div>
    `;
  }).join('');

  const renderBoonCard = (b, owned) => {
    const canAfford = gold >= b.cost;
    return `
      <div class="vault-item-card ${owned ? 'is-owned' : ''}">
        ${renderShopThumb(b.id, b.icon)}
        <div class="shrine-boon-body">
          <strong>${esc(b.name)}</strong>
          <small>${esc(b.desc)}</small>
        </div>
        ${
          owned
            ? `<span class="cosmetic-status status-equipped">${b.starter ? 'Starter' : 'In Pool'}</span>`
            : `<button type="button" class="metal-btn vault-buy-btn" data-buy-boon="${esc(b.id)}" ${canAfford ? '' : 'disabled'}>
                 ${b.cost} G
               </button>`
        }
      </div>
    `;
  };

  const renderUpgradeCard = (u, owned) => {
    const canAfford = gold >= u.cost;
    return `
      <div class="vault-item-card ${owned ? 'is-owned' : ''}">
        ${renderShopThumb(u.id, u.icon)}
        <div class="shrine-boon-body">
          <strong>${esc(u.name)}</strong>
          <small>${esc(u.desc)}</small>
        </div>
        ${
          owned
            ? `<span class="cosmetic-status status-equipped">Active</span>`
            : `<button type="button" class="metal-btn vault-buy-btn" data-buy-upgrade="${esc(u.id)}" ${canAfford ? '' : 'disabled'}>
                 ${u.cost} G
               </button>`
        }
      </div>
    `;
  };

  const renderWeaponCard = (w, owned) => {
    const canAfford = gold >= w.cost;
    const styleObj = WEAPON_STYLES.find((s) => s.id === w.style);
    const styleName = styleObj ? styleObj.name : w.style;
    return `
      <div class="vault-item-card ${owned ? 'is-owned' : ''}">
        <span class="shrine-boon-ico has-art"><img class="shop-item-thumb" src="./assets/art/${esc(w.id)}" alt="" loading="lazy" /></span>
        <div class="shrine-boon-body">
          <strong>${esc(w.name)}</strong>
          <small>${esc(styleName)} · ${esc(w.rankLabel)} Masterwork</small>
        </div>
        ${
          owned
            ? `<span class="cosmetic-status status-equipped">Owned</span>`
            : `<button type="button" class="metal-btn vault-buy-btn" data-buy-weapon="${esc(w.id)}" ${canAfford ? '' : 'disabled'}>
                 ${w.cost} G
               </button>`
        }
      </div>
    `;
  };

  const renderGearCard = (g, owned) => {
    const canAfford = gold >= g.cost;
    const slotObj = GEAR_SLOTS.find((s) => s.id === g.slot);
    const isComedy = g.tone === 'comedy';
    return `
      <div class="vault-item-card ${owned ? 'is-owned' : ''}">
        <span class="shrine-boon-ico">${iconSvg(g.icon || 'sparkle', 'btn-ico')}</span>
        <div class="shrine-boon-body">
          <strong>${esc(g.name)} <span class="gear-tone-tag ${isComedy ? 'is-comedy' : 'is-fantasy'}">${isComedy ? 'Comedy' : 'Fantasy'}</span></strong>
          <small>${esc(slotObj ? slotObj.name : g.slot)} · Zero-Stat Roleplay — ${esc(g.lore)}</small>
        </div>
        ${
          owned
            ? `<span class="cosmetic-status status-equipped">Owned</span>`
            : `<button type="button" class="metal-btn vault-buy-btn" data-buy-gear="${esc(g.id)}" ${canAfford ? '' : 'disabled'}>
                 ${g.cost} G
               </button>`
        }
      </div>
    `;
  };

  const availableUpgrades = VAULT_UPGRADES.filter((u) => !upgradeSet.has(u.id));
  const purchasedUpgrades = VAULT_UPGRADES.filter((u) => upgradeSet.has(u.id));
  const availableBoons = SHRINE_BOONS.filter((b) => !b.starter && !unlockedSet.has(b.id));
  const purchasedBoons = SHRINE_BOONS.filter((b) => b.starter || unlockedSet.has(b.id));
  const rotatingGearStock = getVesperRotatingGearStock(knaveLevel, gearOwnedIds);
  const purchasedGear = ROLEPLAY_GEAR.filter((g) => gearOwnedSet.has(g.id));
  const purchasedTotal = purchasedUpgrades.length + purchasedBoons.length + purchasedGear.length;

  const provPaneHtml = `
    <div class="vault-section-title">Traveler’s Satchel Provisions (Hold up to ${MAX_PROVISION_STACK}× each · Pack before Descent)</div>
    <div class="shrine-boon-list">${provisionRowsHtml}</div>
  `;

  const boonsPaneHtml = `
    ${
      availableUpgrades.length > 0
        ? `<div class="vault-section-title">Sanctuary Shrine Upgrades</div>
           <div class="shrine-boon-list">${availableUpgrades.map((u) => renderUpgradeCard(u, false)).join('')}</div>`
        : ''
    }
    ${
      availableBoons.length > 0
        ? `<div class="vault-section-title" style="margin-top:8px;">Sanctuary Shrine Buff Unlocks (${availableBoons.length} left)</div>
           <p class="vault-intro-note">Unlocks add these buffs permanently to the choices offered at Sanctuary Shrines inside realms.</p>
           <div class="shrine-boon-list">${availableBoons.map((b) => renderBoonCard(b, false)).join('')}</div>`
        : `<p class="vault-intro-note">All Sanctuary Shrine Upgrades &amp; Buffs unlocked! View them in the Owned tab.</p>`
    }
  `;

  const curiosPaneHtml =
    rotatingGearStock.length > 0
      ? `<div class="vault-section-title">Roleplay Equipment · Lv. ${knaveLevel} Rotating Stock</div>
         <p class="vault-intro-note">Zero-stat Fantasy RPG &amp; Comedy gear (Footwear, Amulet, Gloves, Attire) that weaves custom combat &amp; travel lines into your Field Journal. Stock rotates as you level up!</p>
         <div class="shrine-boon-list">${rotatingGearStock.map((g) => renderGearCard(g, false)).join('')}</div>`
      : `<p class="vault-intro-note">You’ve collected all ${ROLEPLAY_GEAR.length} Roleplay Equipment pieces! Equip them in Customize → Gear.</p>`;

  const ledgerPaneHtml = `
    <div class="vault-section-title">Ledger Respec (Skill Tree)</div>
    <div class="vault-item-card">
      ${renderShopThumb('vault-reroll', 'sparkle')}
      <div class="shrine-boon-body">
        <strong>Scroll of Unbinding</strong>
        <small>Reset all unlocked skills &amp; rank upgrades and refund 100% of your Skill Points to rebuild your tree.</small>
      </div>
      ${
        inActiveDungeon
          ? `<span class="cosmetic-status">In Vault</span>`
          : unlockedSkillsCount === 0
          ? `<span class="cosmetic-status">No Skills</span>`
          : `<button type="button" class="metal-btn vault-buy-btn" data-respec-skills ${gold >= RESPEC_COST ? '' : 'disabled'}>
               ${RESPEC_COST} G
             </button>`
      }
    </div>
    <div class="vault-section-title" style="margin-top:8px;">Gilded Treasury (Prestige Rank &amp; Satchel Bonus)</div>
    <div class="vault-item-card">
      ${renderShopThumb('patron-tithe', 'crown')}
      <div class="shrine-boon-body">
        <strong>${esc(patron.title)} (Rank ${patron.level})</strong>
        <small>Donate Gold for eternal prestige + <strong>1 bonus Satchel Provision</strong>.${
          patron.level < 3
            ? ' Rank 3 unlocks Title: <em>Gilded Patron</em>.'
            : patron.level < 5
            ? ' Rank 5 unlocks Title: <em>Vault Benefactor</em>.'
            : patron.level < 10
            ? ' Rank 10 unlocks Title: <em>Sovereign Benefactor</em>.'
            : ' All Patron Prestige Titles unlocked!'
        }</small>
      </div>
      <button type="button" class="metal-btn vault-buy-btn" data-buy-tithe ${gold >= PATRON_TITHE_COST ? '' : 'disabled'}>
        ${PATRON_TITHE_COST} G
      </button>
    </div>
  `;

  const purchasedPaneHtml = `
    ${
      purchasedGear.length > 0
        ? `<div class="vault-section-title">Owned Roleplay Curios (${purchasedGear.length}/${ROLEPLAY_GEAR.length})</div>
           <div class="shrine-boon-list">${purchasedGear.map((g) => renderGearCard(g, true)).join('')}</div>`
        : ''
    }
    ${
      purchasedUpgrades.length > 0
        ? `<div class="vault-section-title" style="margin-top:8px;">Owned Shrine Upgrades (${purchasedUpgrades.length})</div>
           <div class="shrine-boon-list">${purchasedUpgrades.map((u) => renderUpgradeCard(u, true)).join('')}</div>`
        : ''
    }
    <div class="vault-section-title" style="margin-top:8px;">Owned Shrine Buffs (${purchasedBoons.length}/${SHRINE_BOONS.length})</div>
    <div class="shrine-boon-list">${purchasedBoons.map((b) => renderBoonCard(b, true)).join('')}</div>
  `;

  const activeShopTab = bodyEl.dataset.activeShopTab || 'provisions';

  bodyEl.innerHTML = `
    ${
      onBack
        ? `<button type="button" class="metal-btn" data-vault-back style="width:100%; margin-bottom:6px;">
             ${iconSvg('undo', 'btn-ico')} Back to Vesper
           </button>`
        : ''
    }
    <div class="seg-tabs" style="margin-bottom:8px;">
      <button type="button" class="seg-tab ${activeShopTab === 'provisions' ? 'active' : ''}" data-shop-tab="provisions">Satchel</button>
      <button type="button" class="seg-tab ${activeShopTab === 'boons' ? 'active' : ''}" data-shop-tab="boons">Boons</button>
      <button type="button" class="seg-tab ${activeShopTab === 'curios' ? 'active' : ''}" data-shop-tab="curios">Curios</button>
      <button type="button" class="seg-tab ${activeShopTab === 'ledger' ? 'active' : ''}" data-shop-tab="ledger">Ledger</button>
      <button type="button" class="seg-tab ${activeShopTab === 'purchased' ? 'active' : ''}" data-shop-tab="purchased">Owned (${purchasedTotal})</button>
    </div>
    <div data-shop-pane="provisions" ${activeShopTab === 'provisions' ? '' : 'hidden'}>${provPaneHtml}</div>
    <div data-shop-pane="boons" ${activeShopTab === 'boons' ? '' : 'hidden'}>${boonsPaneHtml}</div>
    <div data-shop-pane="curios" ${activeShopTab === 'curios' ? '' : 'hidden'}>${curiosPaneHtml}</div>
    <div data-shop-pane="ledger" ${activeShopTab === 'ledger' ? '' : 'hidden'}>${ledgerPaneHtml}</div>
    <div data-shop-pane="purchased" ${activeShopTab === 'purchased' ? '' : 'hidden'}>${purchasedPaneHtml}</div>
  `;

  bodyEl.querySelectorAll('[data-shop-tab]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const target = tabBtn.dataset.shopTab;
      bodyEl.dataset.activeShopTab = target;
      bodyEl.querySelectorAll('[data-shop-tab]').forEach((b) => b.classList.toggle('active', b.dataset.shopTab === target));
      bodyEl.querySelectorAll('[data-shop-pane]').forEach((p) => { p.hidden = p.dataset.shopPane !== target; });
    });
  });

  bodyEl.querySelector('[data-vault-back]')?.addEventListener('click', () => onBack && onBack());
  bodyEl.querySelectorAll('[data-buy-prov]').forEach((btn) => {
    btn.addEventListener('click', () => !btn.disabled && onBuyProvision && onBuyProvision(btn.dataset.buyProv));
  });
  bodyEl.querySelectorAll('[data-buy-boon]').forEach((btn) => {
    btn.addEventListener('click', () => !btn.disabled && onBuyBoon && onBuyBoon(btn.dataset.buyBoon));
  });
  bodyEl.querySelectorAll('[data-buy-upgrade]').forEach((btn) => {
    btn.addEventListener('click', () => !btn.disabled && onBuyUpgrade && onBuyUpgrade(btn.dataset.buyUpgrade));
  });
  bodyEl.querySelectorAll('[data-buy-weapon]').forEach((btn) => {
    btn.addEventListener('click', () => !btn.disabled && onBuyWeapon && onBuyWeapon(btn.dataset.buyWeapon));
  });
  bodyEl.querySelectorAll('[data-buy-gear]').forEach((btn) => {
    btn.addEventListener('click', () => !btn.disabled && onBuyGear && onBuyGear(btn.dataset.buyGear));
  });
  bodyEl.querySelector('[data-buy-tithe]')?.addEventListener('click', (e) => {
    if (!e.currentTarget.disabled && onBuyTithe) onBuyTithe();
  });
  bodyEl.querySelector('[data-respec-skills]')?.addEventListener('click', (e) => {
    if (!e.currentTarget.disabled && onRespecSkills) onRespecSkills();
  });
}

const DUNGEON_BANNER_ART = {
  'tutorial-grounds': './assets/art/place-proving-grounds.webp',
  'whispering-crypt': './assets/art/place-crypt.webp',
  'sunken-catacombs': './assets/art/place-catacombs.webp',
  'sunken-reliquary': './assets/art/place-catacombs.webp',
  'sunscorched-tomb': './assets/art/place-sunscorched.webp',
  'sunscorched-necropolis': './assets/art/place-sunscorched.webp',
  'ash-foundry': './assets/art/place-foundry.webp',
  'ashen-foundry': './assets/art/place-foundry.webp',
  'thorned-belfry': './assets/art/place-belfry.webp',
  'verdant-ossuary': './assets/art/place-belfry.webp',
  'shattered-spire': './assets/art/place-spire.webp',
  'astral-observatory': './assets/art/place-spire.webp',
  'obsidian-throne': './assets/art/place-throne.webp',
  'infinite-abyss': './assets/art/story-scene-3.webp',
  'gate-of-oaths': './assets/art/place-gate-of-oaths.webp',
  'hollowed-causeway': './assets/art/place-hollowed-causeway.webp',
  'bell-reliquary': './assets/art/place-weeping-belfry.webp',
  'weeping-belfry': './assets/art/place-weeping-belfry.webp',
  'ashen-ossuary': './assets/art/place-forged-vault.webp',
  'forged-vault': './assets/art/place-forged-vault.webp',
  'eclipse-citadel': './assets/art/place-citadel-first-deal.webp',
  'citadel-first-deal': './assets/art/place-citadel-first-deal.webp',
  'gilded-opera': './assets/art/place-opera.webp',
  'ashen-mint': './assets/art/place-ashen-mint.webp',
  'hall-of-mirrors': './assets/art/place-hall-of-mirrors.webp',
  'amber-menagerie': './assets/art/place-amber-menagerie.webp',
  'sanguine-conservatory': './assets/art/place-sanguine-conservatory.webp',
  'cinder-cathedral': './assets/art/place-cinder-cathedral.webp',
  'croupier-table': './assets/art/place-croupier.webp',
};

export function renderDungeonEntryModal({
  bodyEl,
  dungeon,
  profile,
  endlessDifficulty = 'adventurer',
  seedValue = '',
  packedProvisions = [],
  sovereignSeal = 0,
  shrinelessChallenge = false,
  onSelectEndlessDiff,
  onSelectSeal,
  onToggleShrineless,
  onJumpToDungeon,
  onToggleProvision,
  onChangeSeed,
  onCopySeed,
  onRerollSeed,
  onStartDungeon,
  onInspectDetails,
  onOpenEndlessBoard,
  onOpenSkills,
  onOpenShop,
  onOpenSovereignSeals,
}) {
  if (!dungeon) return;
  const clearedSet = new Set(profile.clearedDungeonIds || []);
  const defeatedBossSet = new Set(profile.bossesDefeated || []);
  const unlocked = isUnlocked(dungeon.unlock, profile);
  const cleared = clearedSet.has(dungeon.id);
  const isRiftPurist = dungeon.isEndless && endlessDifficulty === 'legend';
  const isPurist = Boolean(profile.puristMode || isRiftPurist);
  const relics = getActiveLoreRelics(profile);
  const lvProg = getLevelProgress(profile.xp || 0);
  const unspentSp = getUnspentSkillPoints(profile);
  const skillsUnlocked = isSkillsUnlocked(profile);
  const equippedSkills = (Array.isArray(profile.equippedSkills) ? profile.equippedSkills : []).slice(
    0,
    lvProg.maxActiveSlots
  );
  const hasIronKnuckles = equippedSkills.includes('iron-knuckles');

  const bannerArt = DUNGEON_BANNER_ART[dungeon.id] || './assets/art/story-scene-0.webp';
  const seal = STORY_SEALS.find((s) => s.dungeonId === dungeon.id);
  const sealClaimed = Boolean(seal && defeatedBossSet.has(seal.bossId));
  const relic = dungeon.relicRewardId ? CHAPTER2_RELICS.find((r) => r.id === dungeon.relicRewardId) : null;
  const relicClaimed = Boolean(relic && defeatedBossSet.has(relic.bossId));
  const bossPassive = dungeon.boss ? getBossPassive(dungeon.boss.id) : null;

  const accordions = [];
  if (bossPassive) {
    const bossSummary = bossPassive.summary || bossPassive.desc || '';
    const bossQuote = dungeon.boss?.quote ? `<p class="entry-boss-quote">“${esc(dungeon.boss.quote)}”</p>` : '';
    accordions.push(`
      <details class="entry-accordion is-boss">
        <summary class="entry-acc-head">
          <span class="entry-acc-title">${iconSvg('crown', 'inline-ico')} <strong>Boss:</strong> ${esc(dungeon.boss.name)}</span>
          <span class="entry-acc-badge">${esc(bossPassive.name)} ▸</span>
        </summary>
        <div class="entry-acc-body">
          <p><strong>${esc(bossPassive.name)}:</strong> ${esc(bossSummary)}</p>
          ${bossQuote}
        </div>
      </details>
    `);
  }

  if (seal) {
    accordions.push(`
      <details class="entry-accordion ${sealClaimed ? 'is-done' : 'is-gold'}">
        <summary class="entry-acc-head">
          <span class="entry-acc-title">${iconSvg(sealClaimed ? 'check' : seal.icon, 'inline-ico')} <strong>${esc(seal.name)}</strong></span>
          <span class="entry-acc-badge">${sealClaimed ? 'Claimed ✓' : 'Story Seal ▸'}</span>
        </summary>
        <div class="entry-acc-body">
          <p>${esc(seal.summary || seal.lore || `Defeat ${dungeon.boss?.name || 'the guardian'} to reclaim this Seal of the Vault.`)}</p>
        </div>
      </details>
    `);
  } else if (relic) {
    accordions.push(`
      <details class="entry-accordion ${relicClaimed ? 'is-done' : 'is-relic'}">
        <summary class="entry-acc-head">
          <span class="entry-acc-title">${iconSvg(relicClaimed ? 'check' : relic.icon, 'inline-ico')} <strong>${esc(relic.name)}</strong></span>
          <span class="entry-acc-badge">${relicClaimed ? 'Active ✓' : 'Chapter 2 Relic ▸'}</span>
        </summary>
        <div class="entry-acc-body">
          <p>${esc(relic.benefit || relic.effect || relic.desc || 'Permanent passive blessing across Campaign dungeons.')}</p>
        </div>
      </details>
    `);
  }

  if (!dungeon.isEndless && dungeon.hasReward) {
    const matchReward = (item) =>
      item?.unlock &&
      ((item.unlock.type === 'clear' && item.unlock.dungeonId === dungeon.id) ||
        (item.unlock.type === 'boss' && dungeon.boss?.id && item.unlock.bossId === dungeon.boss.id));
    const rewardItems = [
      ...CARD_DECKS.filter(matchReward).map((x) => `Card Deck: ${x.name}`),
      ...BACKGROUNDS.filter(matchReward).map((x) => `Table Background: ${x.name}`),
      ...HUD_THEMES.filter(matchReward).map((x) => `HUD Theme: ${x.name}`),
    ];
    const primaryLabel = dungeon.rewardLabel || dungeon.rewardText || '';
    const rewardBodyHtml = [
      primaryLabel ? `<p><strong>${esc(primaryLabel)}</strong></p>` : '',
      rewardItems.length > 0
        ? `<ul class="entry-acc-list">${rewardItems.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`
        : !primaryLabel
        ? `<p>Unlocks progression and dungeon mastery rewards.</p>`
        : '',
    ].join('');
    accordions.push(`
      <details class="entry-accordion ${cleared ? 'is-done' : 'is-gold'}">
        <summary class="entry-acc-head">
          <span class="entry-acc-title">${iconSvg(cleared ? 'check' : 'gift', 'inline-ico')} <strong>Completion Reward</strong></span>
          <span class="entry-acc-badge">${cleared ? 'Claimed ✓' : 'Unclaimed ▸'}</span>
        </summary>
        <div class="entry-acc-body">
          ${rewardBodyHtml}
        </div>
      </details>
    `);
  }

  const blessingItems = [];
  if (!isPurist && !dungeon.isTutorial) {
    if (relics.hasSilentBell) blessingItems.push('Silent Bell: +2 Max HP in Campaign dungeons.');
    if (relics.hasFirstWhetstone) blessingItems.push('First Whetstone: +1 Starter Weapon ATK in Campaign dungeons.');
  }
  if (blessingItems.length > 0) {
    accordions.push(`
      <details class="entry-accordion ${dungeon.isEndless ? 'is-rift' : 'is-relic'}">
        <summary class="entry-acc-head">
          <span class="entry-acc-title">${iconSvg('sparkle', 'inline-ico')} <strong>${dungeon.isEndless ? 'Rift Field Interference' : `Active Blessings (${blessingItems.length})`}</strong></span>
          <span class="entry-acc-badge">${dungeon.isEndless ? 'Suppressed ▸' : 'Details ▸'}</span>
        </summary>
        <div class="entry-acc-body">
          ${
            dungeon.isEndless
              ? `<p>The Unbound Rift suppresses permanent Chapter 2 Relics so every endless wave stays fair and competitive.</p>`
              : `<ul class="entry-acc-list">${blessingItems.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
          }
        </div>
      </details>
    `);
  }

  const quickActions = [];
  if (!isPurist && !dungeon.isTutorial && skillsUnlocked) {
    quickActions.push(`
      <button type="button" class="entry-quick-btn" data-entry-action="skills">
        ${iconSvg('sparkle', 'inline-ico')}
        <span>Skills (${equippedSkills.length}/${lvProg.maxActiveSlots})</span>
        ${unspentSp > 0 ? `<span class="skill-sp-dot">${unspentSp}</span>` : ''}
      </button>
    `);
  }
  if (dungeon.isEndless) {
    const normDiff = (d) => (d === 'legend' ? 'purist' : d || 'adventurer');
    const activeDiff = normDiff(profile.puristMode ? 'purist' : endlessDifficulty || 'adventurer');
    const board = (Array.isArray(profile.endlessLeaderboard) ? profile.endlessLeaderboard : [])
      .filter((row) => normDiff(row.difficulty) === activeDiff)
      .sort((a, b) => (b.score || 0) - (a.score || 0));
    const topScore = board.length > 0 ? Number(board[0].score || 0).toLocaleString() : null;
    quickActions.push(`
      <button type="button" class="entry-quick-btn is-gold" data-entry-action="endless-board">
        ${iconSvg('trophy', 'inline-ico')}
        <span>${topScore ? `Leaderboard · ${topScore}` : 'Leaderboard'}</span>
      </button>
    `);
  }

  // Traveler's Satchel Provisions Toggle Strip (hidden on Purist / Tutorial)
  const bag = profile?.provisionBag && typeof profile.provisionBag === 'object' ? profile.provisionBag : {};
  const packedSet = new Set(Array.isArray(packedProvisions) ? packedProvisions : []);
  const totalInBag = RUN_PROVISIONS.reduce((sum, p) => sum + Math.max(0, Number(bag[p.id] || 0)), 0);
  let satchelHtml = '';
  if (!isPurist && !dungeon.isTutorial && isShopUnlocked(profile)) {
    const provChips = RUN_PROVISIONS.map((p) => {
      const qty = Math.max(0, Math.min(MAX_PROVISION_STACK, Number(bag[p.id] || 0)));
      const blockedByBrawler = p.id === 'prov-whetstone' && hasIronKnuckles;
      const isPacked = packedSet.has(p.id) && qty > 0 && !blockedByBrawler;
      const shortName = p.id === 'prov-tonic' ? 'Tonic' : p.id === 'prov-whetstone' ? 'Whetstone' : 'Fate’s Coin';
      const bonusTag = p.id === 'prov-tonic' ? '+2 HP' : p.id === 'prov-whetstone' ? '+1 ATK' : '+1 Reroll';
      return `
        <button
          type="button"
          class="satchel-chip ${isPacked ? 'is-packed' : ''} ${qty === 0 || blockedByBrawler ? 'is-empty' : ''}"
          data-toggle-prov="${esc(p.id)}"
          ${qty === 0 || blockedByBrawler ? 'disabled' : ''}
          title="${blockedByBrawler ? 'Disabled while Iron Knuckles is equipped' : `${p.name} (${bonusTag}) — ${qty} in Satchel`}"
        >
          ${iconSvg(p.icon || 'sparkle', 'inline-ico')}
          <span class="satchel-chip-main">
            <span class="satchel-chip-name">${esc(shortName)} <span class="satchel-chip-qty">×${qty}</span></span>
            <span class="satchel-chip-desc">${esc(bonusTag)}</span>
          </span>
        </button>
      `;
    }).join('');
    satchelHtml = `
      <div class="entry-satchel-box">
        <div class="entry-satchel-head">
          <span>${iconSvg('potion', 'inline-ico')} Satchel Provisions${totalInBag > 0 ? ' (Tap to Pack)' : ''}</span>
          <button type="button" class="entry-shop-link" data-entry-action="shop">${totalInBag > 0 ? 'Vesper’s Shop ▸' : 'Buy in Shop ▸'}</button>
        </div>
        <div class="satchel-chip-row">${provChips}</div>
      </div>
    `;
  }

  // Sovereign Seals I-X: Relocated to World Map Decree Scroll & Vesper Dialogue (never shown in Unbound Rift!)
  let sovereignSealHtml = '';
  if (isSovereignSealsUnlocked(profile) && !isPurist && !dungeon.isTutorial && !dungeon.isEndless) {
    const maxPlayable = getMaxPlayableSeal(profile);
    const activeSealLv = Math.max(0, Math.min(maxPlayable, Math.floor(Number(sovereignSeal) || 0)));
    const activeSealObj = getSovereignSealByLevel(activeSealLv);
    const isTrialHere = activeSealObj && (activeSealObj.trialDungeons || []).includes(dungeon.id);
    const trialCleared = activeSealObj
      ? new Set(getSealTrialClearedIds(profile, activeSealObj.level))
      : new Set();
    const trialStatus = isTrialHere
      ? trialCleared.has(dungeon.id)
        ? ' · Trial Cleared ✓'
        : ' · Seal Trial Vault'
      : '';
    sovereignSealHtml = `
      <div class="entry-seal-compact ${activeSealObj ? 'is-active' : ''}">
        <div class="entry-seal-compact-info">
          <div class="entry-seal-compact-title">
            ${iconSvg('crown', 'inline-ico')}
            <strong>${activeSealObj ? `Seal ${activeSealObj.roman} · ${esc(activeSealObj.name)}` : 'Sovereign Seal: Off'}</strong>
          </div>
          <small>${
            activeSealObj
              ? `${esc(activeSealObj.rule)}${esc(trialStatus)}`
              : 'Standard descent · Activate a Seal in the Decree scroll for Trial of Three rewards.'
          }</small>
        </div>
        <button type="button" class="metal-btn entry-seal-change-btn" data-entry-action="open-seals">
          ${activeSealObj ? 'Change' : 'Decree'}
        </button>
      </div>
    `;
  }

  // Gilded Shrineless Dungeon Challenge Badge (unlocks per chapter once that chapter's final boss is defeated!)
  let gildedBadgeHtml = '';
  if (!dungeon.isTutorial && !dungeon.isEndless && !isPurist) {
    const ch = dungeon.chapter || 1;
    const bosses = Array.isArray(profile?.bossesDefeated) ? profile.bossesDefeated : [];
    const chGildedUnlocked =
      (ch === 1 && bosses.includes('crimson-scoundrel')) ||
      (ch === 2 && bosses.includes('dealer-of-fates')) ||
      (ch === 3 && bosses.includes('grand-croupier'));
    if (chGildedUnlocked) {
      const isGilded = Array.isArray(profile?.gildedDungeonIds) && profile.gildedDungeonIds.includes(dungeon.id);
      gildedBadgeHtml = `
        <button
          type="button"
          class="entry-gilded-badge ${isGilded ? 'is-gilded' : 'is-pending'} ${shrinelessChallenge ? 'is-armed' : ''}"
          data-toggle-shrineless
          aria-pressed="${shrinelessChallenge ? 'true' : 'false'}"
        >
          <span class="egb-crest" aria-hidden="true">★</span>
          <div class="egb-copy">
            <strong>${
              shrinelessChallenge
                ? 'Shrineless Challenge · ARMED (0 Shrines)'
                : isGilded
                ? 'Gilded Vault · Shrineless Mastered'
                : 'Gilded Challenge · Shrineless'
            }</strong>
            <small>${
              shrinelessChallenge
                ? 'All Sanctuary Shrines removed from this run — tap again to disable.'
                : isGilded
                ? 'Conquered without Sanctuary Shrines. Tap to run Shrineless again.'
                : 'Tap to remove all Sanctuary Shrines & gild this vault on victory.'
            }</small>
          </div>
          <span class="egb-pill">${shrinelessChallenge ? 'ON' : 'OFF'}</span>
        </button>
      `;
    }
  }

  const diffReward = getDifficultyRewardBonus(dungeon, endlessDifficulty);
  const baseRuleText = profile.puristMode
    ? 'Purist Mode: Classic 44-card deck · 20 HP · Unarmed · No Skills or Shrines'
    : dungeon.isEndless
    ? `${getEndlessDifficulty(endlessDifficulty).rule} · Campaign Relics suppressed`
    : dungeon.difficultyRule || 'Classic 44-card deck · 20 HP';
  const ruleText = diffReward.label ? `${baseRuleText} · ${diffReward.label}` : baseRuleText;

  bodyEl.innerHTML = `
    <div class="entry-modal-wrap">
      <div class="entry-hero-banner">
        <img class="entry-hero-img" src="${esc(bannerArt)}" alt="" />
        <div class="entry-hero-scrim"></div>
        <div class="entry-hero-content">
          <div class="entry-hero-kicker">${esc(dungeon.subtitle)}</div>
          <h3 class="entry-hero-title">${esc(dungeon.name)}</h3>
          <span class="difficulty-badge">${esc(dungeon.difficultyLabel)}</span>
        </div>
      </div>

      <p class="entry-desc">${esc(dungeon.description)}</p>
      <div class="entry-rule-bar">${esc(ruleText)}</div>

      ${
        !unlocked
          ? `<div class="entry-locked-bar">${iconSvg('lock', 'inline-ico')} <span>Unlock Requirement: ${esc(getUnlockProgressText(dungeon.unlock, profile))}</span></div>`
          : ''
      }

      ${
        dungeon.isEndless && !profile.puristMode
          ? `<div class="endless-diff-row" role="group" aria-label="Endless Difficulty">
              ${ENDLESS_DIFFICULTIES.map(
                (d) => `
                  <button
                    type="button"
                    class="endless-diff-btn ${d.id === endlessDifficulty ? 'active' : ''}"
                    data-entry-endless-diff="${d.id}"
                  >${esc(d.label)}</button>
                `
              ).join('')}
            </div>`
          : ''
      }

      ${accordions.length > 0 ? `<div class="entry-accordions-list">${accordions.join('')}</div>` : ''}
      ${gildedBadgeHtml}
      ${sovereignSealHtml}
      ${quickActions.length > 0 ? `<div class="entry-quick-row">${quickActions.join('')}</div>` : ''}
      ${satchelHtml}

      <div class="dungeon-detail-foot entry-modal-foot">
        <div class="seed-box" title="Share this seed with a friend to play the exact same dungeon">
          <span class="seed-lbl">SEED</span>
          <input
            type="text"
            class="seed-input"
            id="entry-seed-input"
            maxlength="10"
            value="${esc(seedValue || '')}"
            placeholder="RANDOM"
            aria-label="Dungeon Seed"
          />
          <button type="button" class="seed-reroll-btn" data-entry-action="copy-seed" aria-label="Copy Seed" title="Copy Seed">
            ${iconSvg('copy', 'inline-ico')}
          </button>
          <button type="button" class="seed-reroll-btn" data-entry-action="reroll-seed" aria-label="Randomize Seed" title="New Random Seed">
            ${iconSvg('dice', 'inline-ico')}
          </button>
        </div>
        <button
          type="button"
          class="primary-btn"
          data-entry-action="enter"
          ${unlocked ? '' : 'disabled'}
        >
          ${unlocked ? (shrinelessChallenge ? 'Begin Shrineless Descent' : 'Begin Descent') : 'Locked'}
        </button>
      </div>
    </div>
  `;

  bodyEl.querySelectorAll('[data-entry-endless-diff]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectEndlessDiff && onSelectEndlessDiff(btn.dataset.entryEndlessDiff));
  });
  bodyEl.querySelectorAll('[data-entry-seal]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectSeal && onSelectSeal(Number(btn.dataset.entrySeal || 0)));
  });
  bodyEl.querySelectorAll('[data-jump-dungeon]').forEach((btn) => {
    btn.addEventListener('click', () => onJumpToDungeon && onJumpToDungeon(btn.dataset.jumpDungeon));
  });
  bodyEl.querySelectorAll('[data-toggle-prov]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      onToggleProvision && onToggleProvision(btn.dataset.toggleProv);
    });
  });
  const seedInput = bodyEl.querySelector('#entry-seed-input');
  if (seedInput && onChangeSeed) {
    seedInput.addEventListener('input', () => {
      const cleaned = seedInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      seedInput.value = cleaned;
      onChangeSeed(cleaned);
    });
  }
  bodyEl.querySelector('[data-entry-action="copy-seed"]')?.addEventListener('click', () => {
    onCopySeed && onCopySeed(seedInput?.value || seedValue || '');
  });
  bodyEl.querySelector('[data-entry-action="reroll-seed"]')?.addEventListener('click', () => {
    onRerollSeed && onRerollSeed();
  });
  bodyEl.querySelector('[data-entry-action="enter"]')?.addEventListener('click', () => {
    if (!unlocked) return;
    onStartDungeon && onStartDungeon(dungeon.id, seedInput?.value || '');
  });
  bodyEl.querySelectorAll('[data-entry-action="details"]').forEach((btn) => {
    btn.addEventListener('click', () => onInspectDetails && onInspectDetails(dungeon));
  });
  bodyEl.querySelector('[data-entry-action="endless-board"]')?.addEventListener('click', () => {
    onOpenEndlessBoard && onOpenEndlessBoard();
  });
  bodyEl.querySelector('[data-entry-action="skills"]')?.addEventListener('click', () => {
    onOpenSkills && onOpenSkills();
  });
  bodyEl.querySelector('[data-entry-action="shop"]')?.addEventListener('click', () => {
    onOpenShop && onOpenShop();
  });
  bodyEl.querySelector('[data-entry-action="open-seals"]')?.addEventListener('click', () => {
    onOpenSovereignSeals && onOpenSovereignSeals();
  });
  bodyEl.querySelector('[data-toggle-shrineless]')?.addEventListener('click', () => {
    onToggleShrineless && onToggleShrineless();
  });
}

export function renderSovereignSealsModal({
  bodyEl,
  profile,
  activeSealLevel = 0,
  onSelectSeal,
  onJumpToDungeon,
}) {
  const maxPlayable = getMaxPlayableSeal(profile);
  const highestCleared = getHighestClearedSeal(profile);
  const activeLv = Math.max(0, Math.min(maxPlayable, Math.floor(Number(activeSealLevel) || 0)));
  const activeObj = getSovereignSealByLevel(activeLv);
  const displaySeal = activeObj || getActiveTrialSeal(profile) || SOVEREIGN_SEALS[0];
  const trialCleared = displaySeal ? new Set(getSealTrialClearedIds(profile, displaySeal.level)) : new Set();

  const sealBtns = [
    `<button type="button" class="seal-lvl-btn ${activeLv === 0 ? 'is-active' : ''}" data-decree-seal="0">Off</button>`,
    ...SOVEREIGN_SEALS.map((s) => {
      const locked = s.level > maxPlayable;
      const done = s.level <= highestCleared;
      return `<button type="button" class="seal-lvl-btn ${activeLv === s.level ? 'is-active' : ''} ${done ? 'is-done' : ''}" data-decree-seal="${s.level}" ${locked ? 'disabled' : ''}>${s.roman}${done ? '✓' : ''}</button>`;
    }),
  ].join('');

  bodyEl.innerHTML = `
    <div class="seals-decree-modal">
      <div class="rule-block">
        <h3>${iconSvg('crown', 'inline-ico')} The Sovereign’s Cleanup Decree</h3>
        <p>Even with the Grand Croupier fallen, lingering curses bind the realm’s vaults. Activate a <strong>Sovereign Seal</strong> and conquer its <strong>Trial of Three</strong> dungeons to cleanse the realm and unlock the next Seal (up to Seal X).</p>
      </div>

      <div class="entry-seal-box">
        <div class="entry-seal-head">
          <span>${iconSvg('crown', 'inline-ico')} Active Seal (${highestCleared}/10 Cleared)</span>
          <span class="entry-seal-tag">${activeObj ? `Seal ${activeObj.roman} · ${esc(activeObj.name)}` : 'Standard Descent'}</span>
        </div>
        <div class="seal-lvl-row">${sealBtns}</div>
        ${
          activeObj
            ? `<div class="entry-seal-rule">${esc(activeObj.rule)}</div>`
            : `<div class="entry-seal-rule">No Seal active — select Seal I${maxPlayable > 1 ? `–${SOVEREIGN_SEALS[maxPlayable - 1]?.roman}` : ''} above to embark on a Trial of Three.</div>`
        }
      </div>

      ${
        displaySeal
          ? `<div class="rule-block">
               <h3>Seal ${displaySeal.roman} · ${esc(displaySeal.name)} — Trial of Three</h3>
               <p style="margin-bottom:8px;">Clear all 3 listed vaults with <strong>Seal ${displaySeal.roman}</strong> active to master this Seal:</p>
               <div class="seal-trial-list">
                 ${displaySeal.trialDungeons
                   .map((tid) => {
                     const td = getDungeonById(tid);
                     const done = trialCleared.has(tid);
                     const chLbl = td ? `Ch. ${td.chapter || 1}` : '';
                     return `<button type="button" class="seal-trial-big-btn ${done ? 'is-done' : ''}" data-decree-jump="${esc(tid)}">
                       <span class="stb-status">${done ? '✓' : '○'}</span>
                       <span class="stb-info">
                         <strong>${esc(td ? td.name : tid)}</strong>
                         <small>${esc(chLbl)}${done ? ' · Completed' : ' · Trial Vault'}</small>
                       </span>
                       <span class="stb-go">${done ? 'Replay →' : 'Enter →'}</span>
                     </button>`;
                   })
                   .join('')}
               </div>
             </div>`
          : ''
      }
    </div>
  `;

  bodyEl.querySelectorAll('[data-decree-seal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      onSelectSeal && onSelectSeal(Number(btn.dataset.decreeSeal || 0));
    });
  });
  bodyEl.querySelectorAll('[data-decree-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.dataset.decreeJump;
      if (tid && onJumpToDungeon) onJumpToDungeon(tid);
    });
  });
}

// Re-export domain-specific modals for backwards-compatible imports
export { renderCodexModal } from './codexModal.js';
export {
  renderDailyDealModal,
  renderWeeklyBountiesModal,
  renderArchetypesModal,
  renderContractsModal,
  renderCareerStatsModal,
} from './endgameModals.js';
