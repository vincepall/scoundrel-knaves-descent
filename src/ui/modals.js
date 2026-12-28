// Modals: Customize Gallery, Save Slots Manager, Rules Guide, and Run Result Summary (Zero Emojis)
import {
  CARD_DECKS,
  BACKGROUNDS,
  HUD_THEMES,
  getDungeonById,
  isUnlocked,
  getUnlockProgressText,
  isSoundtrackUnlocked,
  getSoundtrackUnlockText,
} from '../data/catalog.js';
import { getCardsRemainingCount } from '../game/engine.js';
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
  ARCHETYPES,
  isArchetypeUnlocked,
  MASTERY_CONTRACTS,
  DAILY_MODIFIERS,
  getBossPassive,
  getMasteryTarget,
  getIsoWeekKey,
  getWeeklyBounties,
  ensureWeeklyBountiesState,
} from '../data/endgame.js';
import { iconSvg } from './icons.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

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
  onInspectLocked,
  onEnableMusic,
}) {
  const tabs = [
    { id: 'decks', label: 'Decks' },
    { id: 'backgrounds', label: 'Table' },
    { id: 'huds', label: 'HUDs' },
    { id: 'music', label: 'Music' },
  ];

  const tabsHtml = tabs
    .map(
      (t) =>
        `<button type="button" class="seg-tab ${t.id === activeTab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
    )
    .join('');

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

    bodyEl.innerHTML = `
      <div class="seg-tabs">${tabsHtml}</div>
      ${mutedBannerHtml}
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
      const preview = thumbImg
        ? `<img src="${esc(thumbImg)}" alt="" class="cosmetic-thumb" />`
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
      <div class="clp-hud-full" style="background-image:url('${esc(curHud.hudImg)}');">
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
        <div class="clp-card ${curDeck.id === 'borderless-canvas' ? 'is-bare' : ''}">
          <img class="clp-art" src="./assets/art/monster-14-0.webp" alt="" />
          ${curDeck.frameImg && curDeck.id !== 'borderless-canvas' ? `<img class="clp-frame" src="${esc(curDeck.frameImg)}" alt="" />` : ''}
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
      const ch = bosses.has('crimson-scoundrel') ? 'Ch. 2' : 'Ch. 1';
      parts.push(`${ch} • ${entry.profile.dungeonsCleared || 0} cleared • ${seals}/5 Seals`);
    }
    if (entry.state) {
      parts.push(summarizeRun(entry.state));
    } else if (entry.profile) {
      parts.push('Realm Map');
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
        <p>Scoundrel uses a standard deck with all red face cards &amp; red Aces removed (44 cards total).</p>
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
      keywords: 'controls keyboard pc desktop mobile undo touch shortcuts',
      html: `
        <ul>
          <li><strong>Mobile:</strong> Tap a Weapon/Potion to use it, tap a Monster’s <strong>Weapon</strong> or <strong>Barehanded</strong> button directly, <strong>press &amp; hold any card</strong> to inspect its Bestiary lore &amp; Boss ability, and drag <strong>Slide to Flee</strong>.</li>
          <li><strong>PC Keyboard:</strong> <code>1–4</code> play cards (<code>Shift+1–4</code> fight barehanded), <strong>right-click or hold</strong> any card to inspect lore, <code>Z</code> Undo, <code>F</code> Flee, <code>M</code> Map, <code>Esc</code> Menu.</li>
          <li><strong>1-Step Undo &amp; Draw Pile Tracker:</strong> Rewind your last move anytime, and tap the remaining deck count chip to view unseen Monsters, Weapons, Potions, and Shrines (both can be toggled off in <strong>Settings</strong>).</li>
        </ul>
      `,
    },
    {
      tab: 'combat',
      title: 'Weapon DEF/ATK vs. MAX Durability',
      keywords: 'weapon combat attack defense max durability degrade safe kill',
      html: `
        <ul>
          <li><strong>Safe Kills:</strong> If your weapon’s <strong>DEF/ATK</strong> ≥ monster power, you take <strong>0 damage</strong>. Otherwise you take the difference (<code>Monster − Weapon</code>).</li>
          <li><strong>Strictly Descending MAX:</strong> After slaying a monster with a weapon, that weapon’s <strong>MAX</strong> drops strictly below the slain monster’s value (e.g., slaying a 10 sets MAX to 9).</li>
          <li><strong>Replacing Weapons:</strong> Equipping a new Diamond weapon discards your old one and resets MAX to <strong>ANY</strong>.</li>
          <li><strong>Blade Combo Chain:</strong> Slaying 2+ monsters in a row with the <em>same</em> weapon awards escalating bonus points (<code>+50</code> at 2×, <code>+100</code> at 3×, <code>+175</code> at 4×, <code>+250</code> at 5×+).</li>
        </ul>
      `,
    },
    {
      tab: 'combat',
      title: 'Boss Signature Abilities',
      keywords: 'boss ability passive aura khepri warden ignis briar star eater crimson oathbreaker malakor seraph vaelen dealer',
      html: `
        <p>Every Dungeon Boss projects a unique <strong>Signature Aura</strong> while on the table (disabled in Purist Mode). Tap the crimson crown chip during a Boss fight—or inspect any Boss in the Bestiary—to view their passive.</p>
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
      keywords: 'potion heal shrine reforge full heal waste',
      html: `
        <ul>
          <li><strong>1 Potion Per Encounter:</strong> Only your first Potion in an encounter heals; drinking a second Potion in the same room wastes it (except as <em>The Alchemist</em>).</li>
          <li><strong>Sanctuary Shrines (Regular Mode):</strong> Choose between a <strong>Full Heal</strong> or <strong>Reforge Weapon</strong> (+2 ATK &amp; resets MAX to ANY).</li>
        </ul>
      `,
    },
    {
      tab: 'modes',
      title: 'Regular vs. Purist Difficulty',
      keywords: 'difficulty purist regular novice adventurer veteran master legend hardest',
      html: `
        <ul>
          <li><strong>Regular Difficulty:</strong> Enables Sanctuary Shrines, Starter Blades, Knave Classes, and Chapter 2 Campaign Relics across Novice, Adventurer, Veteran, Master, and Legend tiers.</li>
          <li><strong>Purist Difficulty (Hardest):</strong> Enforces strict 44-card classic Scoundrel rules everywhere—<strong>20 HP, Unarmed, No Shrines, No Relics, and No Class abilities</strong>. In The Unbound Rift, Purist awards ×1.5 Score.</li>
        </ul>
      `,
    },
    {
      tab: 'modes',
      title: 'Campaign: Chapter 1 & Chapter 2',
      keywords: 'campaign story seals chapter 1 chapter 2 eclipse relics boss',
      html: `
        <ul>
          <li><strong>Chapter 1 (Five Seals):</strong> Defeat the 5 biome Guardians to reclaim all Five Seals and unlock <strong>Obsidian Throne</strong>.</li>
          <li><strong>Chapter 2 (The Eclipse Road):</strong> Defeating the Crimson Scoundrel opens the northern road with 3 main vaults and 2 optional Boss Vaults guarding permanent <strong>Campaign Relics</strong> (suppressed inside The Unbound Rift &amp; Daily Deals).</li>
        </ul>
      `,
    },
    {
      tab: 'modes',
      title: 'Universal Daily Deal & Sunday Showcase',
      keywords: 'daily deal pact sunday showcase calendar streak seed worldwide',
      html: `
        <ul>
          <li><strong>Global UTC Seed &amp; Streak Shields:</strong> Every player worldwide gets the exact same shuffled deck and one of <strong>${DAILY_MODIFIERS.length} rotating Daily Pacts</strong> each day, tracked on your Monthly Calendar &amp; Streak. Earn <strong>+1 Streak Shield</strong> every 7 clears (auto-protects your streak if you miss 1 day).</li>
          <li><strong>Mon–Sat (Classic Scoundrel):</strong> Strictly Classic Scoundrel with Campaign Relics suppressed for 100% fair competition.</li>
          <li><strong>Sunday Class Showcase:</strong> Every Sunday, all players worldwide play the same seed locked to a rotating featured Class (even if you haven’t unlocked it yet!).</li>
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
      title: 'Weekly Bounties & The Unbound Rift',
      keywords: 'weekly bounties crown endless unbound rift wave leaderboard',
      html: `
        <ul>
          <li><strong>Weekly Bounties:</strong> Three fresh Bounties rotate every Monday (00:00 UTC) from a pool of 24 challenges. Clear all 3 in a week to earn a <strong>Weekly Crown</strong>.</li>
          <li><strong>The Unbound Rift (Endless):</strong> Infinite waves mixing every monster across all biomes, escalating Wave Bosses from Wave 1, empowered face cards from Wave 2+, and per-difficulty Top-10 Leaderboards.</li>
        </ul>
      `,
    },
    {
      tab: 'progress',
      title: '5 Knave Archetypes (Classes)',
      keywords: 'class archetype scoundrel alchemist brawler runesmith gambler reforge sight',
      html: `
        <ul>
          <li><strong>The Scoundrel:</strong> Pure balanced rules with no penalties.</li>
          <li><strong>The Alchemist:</strong> Drink 2 Potions per encounter; Potions heal −2 HP (min 1) &amp; −2 Max HP.</li>
          <li><strong>The Brawler:</strong> Barehanded blocks 3 dmg; starts Unarmed &amp; weapon MAX drops 2× faster.</li>
          <li><strong>The Runesmith:</strong> 1× Reforge per run (resets weapon MAX to ANY); Cannot Flee.</li>
          <li><strong>The Gambler:</strong> Deck Sight reveals the next 2 cards (+15% Score); starts with −4 Max HP.</li>
        </ul>
      `,
    },
    {
      tab: 'progress',
      title: 'Mastery Contracts & Gilded Bestiary',
      keywords: 'mastery contracts unlocks cosmetics deck hud background bestiary gilded',
      html: `
        <ul>
          <li><strong>60 Mastery Contracts:</strong> Complete challenges across Novice, Adventurer, Veteran, Master, and Rift/Daily tiers to unlock Card Decks, Table Backgrounds, and HUD Styles. Tap any locked cosmetic to view its required Contract.</li>
          <li><strong>Gilded Bestiary:</strong> Defeat monsters <strong>10× Common / 6× Rare / 4× Mythic / 3× Boss</strong> to earn permanent Gilded Mastery borders. Kills bank when you conquer a dungeon or clear a Wave in The Unbound Rift.</li>
        </ul>
      `,
    },
    {
      tab: 'progress',
      title: 'Save Slots, Backup & Credits',
      keywords: 'save slots new game backup transfer export import credits zach gage kurt bieg',
      html: `
        <ul>
          <li><strong>Campaign Save Slots &amp; Backup:</strong> Save up to 3 full campaigns anytime, or use <strong>Settings → Backup &amp; Transfer</strong> to move your progress between phone and PC with an offline <code>SKD1:</code> code.</li>
          <li><strong>Credits:</strong> <em>Scoundrel: Knave’s Descent</em> is a free fan-made digital adaptation heavily inspired by the classic 2011 solo card game <strong>Scoundrel</strong> by <strong>Zach Gage &amp; Kurt Bieg</strong>.</li>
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
      <h2 style="margin:0 0 6px; font-family:var(--font-display); color:#fff3da;">New to Scoundrel?</h2>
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

export function renderShrineModal({ bodyEl, runState, onChoose }) {
  const hasWeapon = Boolean(runState.weapon);
  const nextAtk = hasWeapon ? Math.min(10, runState.weapon.card.value + 2) : 6;
  const weaponTitle = hasWeapon ? getCardFlavorName(runState.weapon.card) : 'Sanctuary Blade';
  const healAmt = Math.max(0, runState.maxHp - runState.hp);

  bodyEl.innerHTML = `
    <div class="defeat-banner-wrap" style="border-color: rgba(234, 185, 92, 0.55);">
      <img class="defeat-banner-img" src="./assets/art/shrine-0.webp" alt="Ancient Sanctuary Shrine" />
      <div class="defeat-banner-overlay">
        <div class="defeat-kicker" style="color:#ffe28a;">ANCIENT SANCTUARY</div>
        <h2 class="defeat-title">Choose Your Blessing</h2>
        <div class="defeat-epitaph">The shrine grants one boon before fading into the stone.</div>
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
        <span style="display:inline-flex;align-items:center;gap:7px;">${iconSvg('sword', 'btn-ico')} ${
          hasWeapon ? `Reforge ${esc(weaponTitle)}` : 'Forge Sanctuary Blade'
        }</span>
        <small style="display:block;font-family:var(--font-ui);font-size:11px;font-weight:600;color:#ffe28a;">
          ${
            hasWeapon
              ? `Resets MAX to ANY and sharpens to DEF/ATK ${nextAtk}`
              : 'Equips a fresh DEF/ATK 6 blade (MAX ANY)'
          }
        </small>
      </button>
    </div>
  `;

  bodyEl.querySelectorAll('[data-shrine]').forEach((btn) => {
    btn.addEventListener('click', () => onChoose(btn.dataset.shrine));
  });
}

export function renderResultModal({
  bodyEl,
  runState,
  newUnlocks,
  newContracts = [],
  weeklyResult = null,
  bankedMastery = null,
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
                <button type="button" class="result-contract-line is-clickable" data-inspect-contract="${esc(c.id)}" title="Tap to view Mastery Contract details">
                  <span><strong>${esc(c.name)}</strong>${
                    c.reward ? ` <span class="result-contract-reward">→ ${esc(c.reward)}</span>` : ''
                  }</span>
                  <span class="result-contract-chevron" aria-hidden="true">▸</span>
                </button>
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

  const statsGridHtml = `
    <div class="result-stats-grid">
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
    </div>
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
        </div>
      </div>

      ${statsGridHtml}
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
               <button type="button" class="metal-btn" data-action="back-map">${iconSvg('map', 'btn-ico')} Dungeon Map</button>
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
      ${masteryBankHtml}
      ${bountiesHtml}
      ${contractsHtml}
      ${unlockHtml}
      <div style="display:grid; grid-template-columns:1fr 1.3fr; gap:10px; margin-top:4px;">
        <button type="button" class="metal-btn" data-action="back-map">${iconSvg('map', 'btn-ico')} Dungeon Map</button>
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
  if (onInspectContract) {
    bodyEl.querySelectorAll('[data-inspect-contract]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = newContracts.find((item) => item.id === btn.dataset.inspectContract);
        if (c) onInspectContract(c);
      });
    });
  }

  // Show a clear scroll cue if the Result modal overflows vertically
  if (typeof bodyEl._resultScrollCleanup === 'function') {
    bodyEl._resultScrollCleanup();
    bodyEl._resultScrollCleanup = null;
  }
  requestAnimationFrame(() => {
    if (bodyEl.scrollHeight <= bodyEl.clientHeight + 20) return;
    const cue = document.createElement('button');
    cue.type = 'button';
    cue.className = 'result-scroll-cue';
    cue.textContent = '↓ Scroll for more';
    cue.addEventListener('click', () => {
      bodyEl.scrollTo({ top: bodyEl.scrollHeight, behavior: 'smooth' });
    });
    bodyEl.appendChild(cue);
    const syncCue = () => {
      if (!cue.isConnected) {
        bodyEl.removeEventListener('scroll', syncCue);
        return;
      }
      const nearBottom = bodyEl.scrollTop + bodyEl.clientHeight >= bodyEl.scrollHeight - 24;
      cue.classList.toggle('is-hidden', nearBottom);
    };
    bodyEl.addEventListener('scroll', syncCue, { passive: true });
    bodyEl._resultScrollCleanup = () => bodyEl.removeEventListener('scroll', syncCue);
    syncCue();
  });
}

export function renderDungeonJournalModal({ bodyEl, runState, onBack, onShareJournal }) {
  const entries = Array.isArray(runState?.journal) ? runState.journal : [];
  const grouped = new Map();
  for (const item of entries) {
    const enc = item.enc || 1;
    if (!grouped.has(enc)) grouped.set(enc, []);
    grouped.get(enc).push(item);
  }

  const chaptersHtml =
    grouped.size > 0
      ? [...grouped.entries()]
          .map(
            ([enc, list]) => `
              <div class="journal-enc-group">
                <div class="journal-enc-head">Encounter ${enc}</div>
                ${list
                  .map(
                    (it) => `
                      <div class="journal-entry is-${esc(it.type || 'note')}">
                        <span class="journal-ink-text">${esc(it.text)}</span>
                        <span class="journal-hp-mark">${it.hp} HP</span>
                      </div>
                    `
                  )
                  .join('')}
              </div>
            `
          )
          .join('')
      : '<p class="journal-empty">No chronicle entries recorded yet for this descent.</p>';

  const outcomeLine =
    runState.status === 'won'
      ? `Conquered · ${runState.score.toLocaleString()} pts`
      : runState.status === 'lost'
      ? `Fallen on Encounter ${runState.roomNumber} · ${runState.score.toLocaleString()} pts`
      : `In Progress · Encounter ${runState.roomNumber}`;

  const topActionsHtml = onBack
    ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:2px;">
         <button type="button" class="metal-btn" data-action="journal-back">
           ${iconSvg('undo', 'btn-ico')} Summary
         </button>
         <button type="button" class="primary-btn" data-action="journal-share">
           ${iconSvg('share', 'btn-ico')} Share Chronicle
         </button>
       </div>`
    : `<button type="button" class="primary-btn" data-action="journal-share" style="width:100%; margin-bottom:2px;">
         ${iconSvg('share', 'btn-ico')} Share Chronicle
       </button>`;

  bodyEl.innerHTML = `
    ${topActionsHtml}
    <div class="journal-sheet">
      <div class="journal-header">
        <div class="journal-kicker">Field Chronicle of the Knave</div>
        <h3 class="journal-title">${esc(runState.dungeonName || 'Dungeon Descent')}</h3>
        <div class="journal-meta">Seed ${esc(runState.seed || 'RANDOM')} · ${esc(outcomeLine)}</div>
      </div>
      <div class="journal-entries">${chaptersHtml}</div>
    </div>
  `;

  const backBtn = bodyEl.querySelector('[data-action="journal-back"]');
  if (backBtn && onBack) {
    backBtn.addEventListener('click', onBack);
  }
  const shareBtn = bodyEl.querySelector('[data-action="journal-share"]');
  if (shareBtn && onShareJournal) {
    shareBtn.addEventListener('click', () => {
      const lines = [
        `Scoundrel: Knave's Descent — Dungeon Journal`,
        `${runState.dungeonName || 'Dungeon Descent'} (Seed: ${runState.seed || 'RANDOM'})`,
        outcomeLine,
        '',
      ];
      for (const [enc, list] of grouped.entries()) {
        lines.push(`— Encounter ${enc} —`);
        for (const it of list) {
          lines.push(`• ${it.text} [${it.hp} HP]`);
        }
      }
      onShareJournal(lines.join('\n'));
    });
  }
}

export function renderCodexModal({
  bodyEl,
  profile,
  activeTab = 'monsters',
  rarityFilter = 'all',
  sortBy = 'default',
  selectedId = null,
  onSwitchTab,
  onSwitchRarity,
  onChangeSort,
  onSelectEntry,
}) {
  const tabs = [
    { id: 'monsters', label: 'Monsters' },
    { id: 'weapons', label: 'Weapons' },
    { id: 'relics', label: 'Potions & Relics' },
  ];

  const discoveredSet = new Set(profile.discoveredArt || []);
  const defeatedMap = profile.defeatedMonsters || {};
  const defeatedBossSet = new Set(profile.bossesDefeated || []);
  const getKills = (entry) => {
    const direct = defeatedMap[entry.id] || 0;
    if (entry.bossId && defeatedBossSet.has(entry.bossId)) return Math.max(1, direct);
    return direct;
  };
  const isSeen = (entry) =>
    Boolean(discoveredSet.has(entry.id) || (entry.bossId && defeatedBossSet.has(entry.bossId)));
  const isMastered = (entry) =>
    entry.category === 'monsters' && getKills(entry) >= getMasteryTarget(getCodexRarity(entry));
  const tabItems = CODEX_ENTRIES.filter((e) => e.category === activeTab);
  const filteredItems =
    activeTab === 'monsters' && rarityFilter === 'mastered'
      ? tabItems.filter(isMastered)
      : activeTab === 'monsters' && rarityFilter !== 'all'
      ? tabItems.filter((e) => getCodexRarity(e) === rarityFilter)
      : tabItems;
  const effectiveSort = sortBy === 'kills' && activeTab !== 'monsters' ? 'default' : sortBy;
  const items = [...filteredItems];
  if (effectiveSort === 'status') {
    items.sort((a, b) => Number(isSeen(b)) - Number(isSeen(a)));
  } else if (effectiveSort === 'undiscovered') {
    items.sort((a, b) => Number(isSeen(a)) - Number(isSeen(b)));
  } else if (effectiveSort === 'name') {
    items.sort((a, b) => {
      const sa = isSeen(a);
      const sb = isSeen(b);
      if (sa !== sb) return Number(sb) - Number(sa);
      return sa ? a.name.localeCompare(b.name) : 0;
    });
  } else if (effectiveSort === 'kills') {
    items.sort((a, b) => {
      const ka = getKills(a);
      const kb = getKills(b);
      if (kb !== ka) return kb - ka;
      return Number(isSeen(b)) - Number(isSeen(a));
    });
  }
  const discoveredInTab = tabItems.filter(isSeen).length;
  const totalDiscovered = CODEX_ENTRIES.filter(isSeen).length;
  const defeatedInTab =
    activeTab === 'monsters' ? tabItems.filter((e) => getKills(e) > 0).length : 0;

  const selectedEntry = selectedId ? CODEX_ENTRIES.find((e) => e.id === selectedId) : null;

  if (selectedEntry) {
    const kills = getKills(selectedEntry);
    const rarity = getCodexRarity(selectedEntry);
    const masteryTarget = getMasteryTarget(rarity);
    const mastered = selectedEntry.category === 'monsters' && kills >= masteryTarget;
    const artFile = selectedEntry.img || selectedEntry.id;
    const rarityPillHtml =
      rarity && rarity !== 'common'
        ? `<div class="codex-rarity-pill rarity-${rarity}">${esc(rarity)}</div>`
        : '';
    const slayBadgeHtml =
      selectedEntry.category === 'monsters'
        ? mastered
          ? `<div class="codex-slain-pill is-mastered">${iconSvg('crown', 'inline-ico')} Gilded Master (×${kills})</div>`
          : kills > 0
          ? `<div class="codex-slain-pill is-slain">${iconSvg('swords', 'inline-ico')} Defeated ${kills} / ${masteryTarget}</div>`
          : `<div class="codex-slain-pill">Defeated 0 / ${masteryTarget}</div>`
        : '';
    const bossPassive = selectedEntry.bossId ? getBossPassive(selectedEntry.bossId) : null;
    const bossPassiveHtml = bossPassive
      ? `<div class="boss-codex-passive">${iconSvg('crown', 'inline-ico')} <strong>${esc(bossPassive.name)}:</strong> ${esc(bossPassive.summary)}</div>`
      : '';
    const masteryPct =
      selectedEntry.category === 'monsters'
        ? Math.min(100, Math.round((kills / masteryTarget) * 100))
        : 0;
    const masteryBarHtml =
      selectedEntry.category === 'monsters'
        ? `<div class="codex-detail-mastery ${mastered ? 'is-mastered' : ''}">
             <div class="codex-detail-mastery-top">
               <span>${mastered ? 'Gilded Mastery Complete' : 'Gilded Mastery Progress'}</span>
               <strong>${kills} / ${masteryTarget}</strong>
             </div>
             <div class="weekly-progress-track"><div class="weekly-progress-fill" style="width:${masteryPct}%;"></div></div>
           </div>`
        : '';
    bodyEl.innerHTML = `
      <div class="codex-detail">
        <button type="button" class="metal-btn codex-back-btn" data-codex-back>
          ${iconSvg('undo', 'btn-ico')} Back to ${esc(tabs.find((t) => t.id === activeTab)?.label || 'Codex')}
        </button>
        <div class="codex-hero-card is-inspect-hero ${mastered ? 'is-mastered' : ''} ${rarity ? `rarity-${rarity}` : ''}">
          <img class="codex-hero-img" src="./assets/art/${esc(artFile)}" alt="${esc(selectedEntry.name)}" />
        </div>
        <div class="codex-detail-meta">
          <div class="codex-badges-row">
            <div class="codex-tier-badge">${esc(selectedEntry.tier)}</div>
            ${rarityPillHtml}
            ${slayBadgeHtml}
          </div>
          <h3 class="codex-detail-title">${esc(selectedEntry.name)}</h3>
          ${bossPassiveHtml}
          ${masteryBarHtml}
          <p class="codex-detail-lore">${esc(selectedEntry.lore)}</p>
        </div>
      </div>
    `;
    bodyEl.querySelector('[data-codex-back]').addEventListener('click', () => onSelectEntry(null));
    return;
  }

  const tabsHtml = tabs
    .map((t) => {
      const catItems = CODEX_ENTRIES.filter((e) => e.category === t.id);
      const catSeen = catItems.filter(isSeen).length;
      const shortLabel = t.id === 'relics' ? 'Relics' : t.label;
      return `<button type="button" class="seg-tab ${t.id === activeTab ? 'active' : ''}" data-codex-tab="${t.id}">${shortLabel} <span class="codex-tab-count">${catSeen}/${catItems.length}</span></button>`;
    })
    .join('');

  const rarityFiltersHtml =
    activeTab === 'monsters'
      ? `
        <div class="codex-filter-row">
          ${[
            { id: 'all', label: 'All' },
            { id: 'mastered', label: 'Mastered' },
            { id: 'common', label: 'Common' },
            { id: 'rare', label: 'Rare' },
            { id: 'mythic', label: 'Mythic' },
            { id: 'boss', label: 'Boss' },
          ]
            .map((f) => {
              const bucket =
                f.id === 'all' || f.id === 'mastered'
                  ? tabItems
                  : tabItems.filter((e) => getCodexRarity(e) === f.id);
              const countNum =
                f.id === 'mastered' ? tabItems.filter(isMastered).length : bucket.filter(isSeen).length;
              return `<button type="button" class="codex-filter-pill ${f.id === rarityFilter ? 'active' : ''} rarity-${f.id}" data-codex-rarity="${f.id}"><span>${f.label}</span> <span class="codex-pill-count">${countNum}/${bucket.length}</span></button>`;
            })
            .join('')}
        </div>
      `
      : '';

  const gridHtml = items
    .map((entry) => {
      const seen = isSeen(entry);
      const rarity = getCodexRarity(entry);
      const mastered = isMastered(entry);
      const artFile = entry.img || entry.id;
      if (!seen) {
        return `
          <div class="codex-tile is-unknown ${rarity ? `rarity-${rarity}` : ''}" aria-label="Undiscovered entry">
            <div class="codex-tile-art codex-mystery">
              <div class="codex-mystery-sigil">${iconSvg('lock', 'btn-ico')}</div>
              <div class="codex-tile-overlay">
                <div class="codex-tile-name">Undiscovered</div>
                ${rarity && rarity !== 'common' ? `<div class="codex-tile-sub">${esc(rarity)}</div>` : ''}
              </div>
            </div>
          </div>
        `;
      }
      const kills = entry.category === 'monsters' ? getKills(entry) : 0;
      const target = entry.category === 'monsters' ? getMasteryTarget(rarity) : 0;
      const pct = target > 0 ? Math.min(100, Math.round((kills / target) * 100)) : 0;
      const slainTag = mastered
        ? `<span class="codex-slain-tag is-mastered" title="Gilded Master (${kills} defeated)">${iconSvg('crown', 'codex-tag-ico')}</span>`
        : kills > 0
        ? `<span class="codex-slain-tag" title="Defeated ${kills} / ${target}">${kills}/${target}</span>`
        : '';
      const rarityTag =
        rarity && rarity !== 'common'
          ? `<span class="codex-rarity-tag rarity-${rarity}">${
              rarity === 'boss'
                ? iconSvg('crown', 'codex-tag-ico')
                : rarity === 'mythic'
                ? '★'
                : '✦'
            }</span>`
          : '';
      const miniBarHtml =
        entry.category === 'monsters'
          ? `<div class="codex-mini-bar ${mastered ? 'is-mastered' : ''}"><span style="width:${pct}%;"></span></div>`
          : '';
      return `
        <button type="button" class="codex-tile ${mastered ? 'is-mastered' : ''} ${kills > 0 ? 'is-defeated' : ''} ${rarity ? `rarity-${rarity}` : ''}" data-codex-id="${esc(entry.id)}">
          <div class="codex-tile-art">
            <img src="./assets/art/${esc(artFile)}" alt="${esc(entry.name)}" loading="lazy" />
            ${rarityTag}
            ${slainTag}
            <div class="codex-tile-overlay">
              <div class="codex-tile-name">${esc(entry.name)}</div>
              ${miniBarHtml}
            </div>
          </div>
        </button>
      `;
    })
    .join('');

  const summaryRight =
    activeTab === 'monsters'
      ? `<span class="codex-defeated-summary">${iconSvg('swords', 'inline-ico')} Defeated: <strong>${defeatedInTab} / ${tabItems.length}</strong></span>`
      : `<span class="codex-total">Total Codex: ${totalDiscovered} / ${CODEX_ENTRIES.length}</span>`;

  const sortOptions = [
    { id: 'default', label: 'Sort: Default' },
    { id: 'status', label: 'Sort: Discovered First' },
    { id: 'undiscovered', label: 'Sort: Undiscovered First' },
    { id: 'name', label: 'Sort: Name (A–Z)' },
    ...(activeTab === 'monsters' ? [{ id: 'kills', label: 'Sort: Most Kills' }] : []),
  ];
  const sortSelectHtml = `
    <select class="codex-sort-select" data-codex-sort aria-label="Sort Bestiary">
      ${sortOptions
        .map((o) => `<option value="${o.id}" ${o.id === effectiveSort ? 'selected' : ''}>${o.label}</option>`)
        .join('')}
    </select>
  `;

  bodyEl.innerHTML = `
    <div class="codex-summary">
      <span>Discovered: <strong>${discoveredInTab} / ${tabItems.length}</strong></span>
      <div style="display:flex; align-items:center; gap:8px;">
        ${sortSelectHtml}
      </div>
    </div>
    <div class="seg-tabs">${tabsHtml}</div>
    ${rarityFiltersHtml}
    <div class="codex-grid">${gridHtml}</div>
  `;

  bodyEl.querySelectorAll('[data-codex-tab]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchTab(btn.dataset.codexTab));
  });
  bodyEl.querySelectorAll('[data-codex-rarity]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchRarity && onSwitchRarity(btn.dataset.codexRarity));
  });
  const sortSelect = bodyEl.querySelector('[data-codex-sort]');
  if (sortSelect && onChangeSort) {
    sortSelect.addEventListener('change', () => onChangeSort(sortSelect.value));
  }
  bodyEl.querySelectorAll('[data-codex-id]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectEntry(btn.dataset.codexId));
  });
}

export function renderStoryModal({ bodyEl, profile, onWatchCinematic, onWatchCh2Cinematic, onReadShortStory }) {
  const defeatedBossSet = new Set(profile.bossesDefeated || []);
  const claimedCount = STORY_SEALS.filter((s) => defeatedBossSet.has(s.bossId)).length;
  const endgameWon = defeatedBossSet.has('crimson-scoundrel');
  const ch2Won = defeatedBossSet.has('dealer-of-fates');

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
                   ${iconSvg('play', 'inline-ico')} Chapter 2 Cinematic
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

export function renderDailyDealModal({ bodyEl, profile, dailyConfig, onStartDaily, onShareDaily }) {
  const dungeon = getDungeonById(dailyConfig.dungeonId);
  const completedSet = new Set(profile.dailyDealsCompleted || []);
  const completedToday = completedSet.has(dailyConfig.dateKey);
  const todayBest = profile.dailyBestScores?.[dailyConfig.dateKey] || null;
  const streak = profile.dailyStreak || 0;
  const shields = profile.dailyStreakShields || 0;
  const totalDone = completedSet.size;

  // Build Monthly Daily Calendar (UTC)
  const [yStr, mStr, dStr] = dailyConfig.dateKey.split('-');
  const year = Number(yStr);
  const monthIdx = Number(mStr) - 1;
  const todayDay = Number(dStr);
  const firstDow = (new Date(Date.UTC(year, monthIdx, 1)).getUTCDay() + 6) % 7; // Mon=0..Sun=6
  const daysInMonth = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();
  const monthLabel = new Date(Date.UTC(year, monthIdx, 1)).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  let monthClears = 0;
  const calCells = [];
  for (let i = 0; i < firstDow; i++) {
    calCells.push('<span class="daily-cal-cell is-pad"></span>');
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${yStr}-${mStr}-${String(day).padStart(2, '0')}`;
    const isDone = completedSet.has(key);
    if (isDone) monthClears++;
    const isToday = day === todayDay;
    const isFuture = day > todayDay;
    const cls = ['daily-cal-cell', isDone ? 'is-done' : '', isToday ? 'is-today' : '', isFuture ? 'is-future' : '']
      .filter(Boolean)
      .join(' ');
    calCells.push(`<span class="${cls}" title="${esc(key)}${isDone ? ' · Cleared' : ''}">${day}</span>`);
  }

  const showcaseHtml = dailyConfig.isSundayShowcase && dailyConfig.archetype
    ? `
      <div class="daily-showcase-box">
        <div class="daily-mod-kicker">${iconSvg(dailyConfig.archetype.icon, 'inline-ico')} Sunday Class Showcase: ${esc(dailyConfig.archetype.name)}</div>
        <p>${esc(dailyConfig.archetype.upside)} <span style="color:#e8a4ad;">(${esc(dailyConfig.archetype.downside)})</span></p>
      </div>
    `
    : '';

  const fairNote = dailyConfig.isSundayShowcase && dailyConfig.archetype
    ? `Sunday Showcase! Every player worldwide plays today's exact seed locked to ${dailyConfig.archetype.name} (even if not yet unlocked) with Campaign Relics suppressed.`
    : 'Every player worldwide gets the exact same shuffled deck and Pact today. Played strictly as Classic Scoundrel with Campaign Relics suppressed for fair competition.';

  bodyEl.innerHTML = `
    <div class="daily-deal-card">
      <div class="daily-deal-head">
        <span class="daily-date-badge">${esc(dailyConfig.dateKey)} UTC</span>
        <div style="display:flex; align-items:center; gap:6px;">
          <span class="daily-shield-badge" title="Streak Shields auto-protect your streak if you miss 1 day. Earned every 7 Daily clears (max 2).">${iconSvg('shield', 'inline-ico')} ${shields}/2</span>
          <span class="daily-streak-badge">${iconSvg('flame', 'inline-ico')} Streak: ${streak}</span>
        </div>
      </div>
      <h3 class="daily-dungeon-name">${esc(dungeon.name)}</h3>
      <div class="daily-dungeon-sub">${esc(dungeon.subtitle)} · Seed <strong>${esc(dailyConfig.seed)}</strong></div>
      ${showcaseHtml}
      <div class="daily-mod-box">
        <div class="daily-mod-kicker">${iconSvg('sparkle', 'inline-ico')} Today’s Pact: ${esc(dailyConfig.modifier.name)}</div>
        <p>${esc(dailyConfig.modifier.summary)}</p>
      </div>
      <div class="daily-stats-row">
        <div><strong>${completedToday ? 'Cleared' : 'Pending'}</strong>Today</div>
        <div><strong>${todayBest !== null ? todayBest.toLocaleString() : '—'}</strong>Best Score</div>
        <div><strong>${totalDone}</strong>Total Cleared</div>
      </div>
      <div class="daily-calendar-box">
        <div class="daily-cal-head">
          <span>${esc(monthLabel)}</span>
          <span class="daily-cal-count">${monthClears} / ${daysInMonth} cleared</span>
        </div>
        <div class="daily-cal-dow"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
        <div class="daily-cal-grid">${calCells.join('')}</div>
      </div>
      <p class="daily-hint">${esc(fairNote)}</p>
      <div class="daily-actions-col" style="display:flex; flex-direction:column; gap:8px;">
        <button type="button" class="primary-btn" data-action="start-daily" style="width:100%;">
          ${completedToday ? 'Replay Today’s Daily Deal' : 'Enter Daily Deal'}
        </button>
        ${
          completedToday
            ? `<button type="button" class="metal-btn" data-action="share-daily" style="width:100%;">
                ${iconSvg('share', 'btn-ico')} Share Today’s Result
              </button>`
            : ''
        }
      </div>
    </div>
  `;

  bodyEl.querySelector('[data-action="start-daily"]').addEventListener('click', () => {
    if (onStartDaily) onStartDaily(dailyConfig);
  });
  const shareDailyBtn = bodyEl.querySelector('[data-action="share-daily"]');
  if (shareDailyBtn && onShareDaily) {
    shareDailyBtn.addEventListener('click', () => onShareDaily(dailyConfig, dungeon, todayBest, streak));
  }
}

export function renderWeeklyBountiesModal({ bodyEl, profile }) {
  const weekKey = getIsoWeekKey();
  const wb = ensureWeeklyBountiesState(profile, weekKey);
  const bounties = getWeeklyBounties(weekKey);
  const completedSet = new Set(wb.completed || []);
  const doneCount = bounties.filter((b) => completedSet.has(b.id)).length;
  const crowns = profile.weeklyCrowns || 0;

  const cardsHtml = bounties
    .map((b) => {
      const done = completedSet.has(b.id);
      const cur = done ? b.target : Math.min(b.target, Number(wb.progress?.[b.id] || 0));
      const pct = Math.round((cur / b.target) * 100);
      return `
        <div class="weekly-bounty-card ${done ? 'is-done' : ''}">
          <div class="weekly-bounty-top">
            <strong>${iconSvg(done ? 'check' : 'flame', 'inline-ico')} ${esc(b.name)}</strong>
            <span class="weekly-bounty-pill">${done ? 'Cleared' : `${cur} / ${b.target}`}</span>
          </div>
          <p class="weekly-bounty-desc">${esc(b.desc)}</p>
          <div class="weekly-progress-track">
            <div class="weekly-progress-fill" style="width:${pct}%;"></div>
          </div>
        </div>
      `;
    })
    .join('');

  bodyEl.innerHTML = `
    <div class="codex-summary">
      <span>Week <strong>${esc(weekKey)}</strong> · ${doneCount}/3 Done</span>
      <span class="codex-total">${iconSvg('crown', 'inline-ico')} ${crowns} Crown${crowns === 1 ? '' : 's'}</span>
    </div>
    <p class="daily-hint" style="margin:0 0 10px;">Three fresh Bounties rotate every Monday (00:00 UTC). Clear all 3 in a week to earn a Weekly Crown on your Knave’s Record.</p>
    <div class="weekly-bounties-list">${cardsHtml}</div>
  `;
}

export function renderArchetypesModal({ bodyEl, profile, onSelectArchetype }) {
  const currentId = profile.selectedArchetype || 'scoundrel';
  const puristNote = profile.puristMode
    ? `<div class="music-muted-banner" role="status"><div class="music-muted-text">${iconSvg('shield', 'inline-ico')}<span>Purist Mode is active — class abilities are disabled until you switch back to Adventure Mode.</span></div></div>`
    : '';

  const listHtml = ARCHETYPES.map((arch) => {
    const unlocked = isArchetypeUnlocked(arch, profile);
    const selected = arch.id === currentId;
    const won = (profile.archetypesWon || []).includes(arch.id);
    return `
      <button
        type="button"
        class="arch-card ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}"
        data-arch-id="${esc(arch.id)}"
        ${unlocked ? '' : 'disabled'}
      >
        <div class="arch-ico-box">${iconSvg(unlocked ? arch.icon : 'lock', 'btn-ico')}</div>
        <div class="arch-body">
          <div class="arch-head">
            <strong>${esc(arch.name)}</strong>
            <span class="arch-title">${esc(arch.title)}${won ? ' · ✓ Won' : ''}</span>
          </div>
          ${
            unlocked
              ? `<div class="arch-pro">+ ${esc(arch.upside)}</div>
                 <div class="arch-con">− ${esc(arch.downside)}</div>`
              : `<div class="arch-lock-txt">Unlock: ${esc(arch.unlock.label)}</div>`
          }
        </div>
        <span class="cosmetic-status ${selected ? 'status-equipped' : unlocked ? 'status-available' : 'status-locked'}">
          ${selected ? 'Active' : unlocked ? 'Select' : 'Locked'}
        </span>
      </button>
    `;
  }).join('');

  bodyEl.innerHTML = `
    ${puristNote}
    <div class="arch-list">${listHtml}</div>
  `;

  bodyEl.querySelectorAll('[data-arch-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      onSelectArchetype(btn.dataset.archId);
    });
  });
}

export function renderContractsModal({
  bodyEl,
  profile,
  activeTier = 'all',
  statusFilter = 'all',
  onSwitchTier,
  onSwitchStatus,
}) {
  const completed = new Set(profile.completedContracts || []);
  const tiers = [
    { id: 'all', label: 'All' },
    { id: 'novice', label: 'Nov' },
    { id: 'adventurer', label: 'Adv' },
    { id: 'veteran', label: 'Vet' },
    { id: 'master', label: 'Mst' },
    { id: 'rift', label: 'Rift' },
  ];

  const tierFiltered =
    activeTier === 'all' ? MASTERY_CONTRACTS : MASTERY_CONTRACTS.filter((c) => c.tier === activeTier);
  const doneInTier = tierFiltered.filter((c) => completed.has(c.id)).length;
  const todoInTier = tierFiltered.length - doneInTier;

  const statusTabsHtml = [
    { id: 'all', label: `All (${tierFiltered.length})` },
    { id: 'uncompleted', label: `To Do (${todoInTier})` },
    { id: 'completed', label: `Done (${doneInTier})` },
  ]
    .map(
      (s) =>
        `<button type="button" class="seg-tab ${s.id === statusFilter ? 'active' : ''}" data-contract-status="${s.id}">${s.label}</button>`
    )
    .join('');

  const tabsHtml = tiers
    .map((t) => {
      const bucket = t.id === 'all' ? MASTERY_CONTRACTS : MASTERY_CONTRACTS.filter((c) => c.tier === t.id);
      const done = bucket.filter((c) => completed.has(c.id)).length;
      return `<button type="button" class="codex-filter-pill ${t.id === activeTier ? 'active' : ''}" data-contract-tier="${t.id}"><span>${t.label}</span> <span class="codex-pill-count">${done}/${bucket.length}</span></button>`;
    })
    .join('');

  const filtered = tierFiltered.filter((c) => {
    if (statusFilter === 'completed') return completed.has(c.id);
    if (statusFilter === 'uncompleted') return !completed.has(c.id);
    return true;
  });

  const rowsHtml =
    filtered.length > 0
      ? filtered
          .map((c) => {
            const done = completed.has(c.id);
            return `
              <div class="contract-row ${done ? 'is-done' : ''}">
                <div class="contract-ico">${iconSvg(done ? 'check' : 'crown', 'inline-ico')}</div>
                <div class="contract-body">
                  <div class="contract-head">
                    <strong>${esc(c.name)}</strong>
                    <span class="contract-tier-tag">${esc(c.tier)}</span>
                  </div>
                  <p>${esc(c.desc)}</p>
                  ${
                    c.reward
                      ? `<div class="contract-reward-tag">${iconSvg(done ? 'check' : 'gift', 'inline-ico')} ${
                          done ? 'Unlocked: ' : 'Unlocks: '
                        }${esc(c.reward)}</div>`
                      : ''
                  }
                </div>
              </div>
            `;
          })
          .join('')
      : `<div class="endless-empty-note" style="text-align:center; padding:18px 8px;">${
          statusFilter === 'completed'
            ? 'No completed contracts in this tier yet.'
            : 'All contracts in this tier are complete!'
        }</div>`;

  bodyEl.innerHTML = `
    <div class="codex-summary">
      <span>Completed: <strong>${completed.size} / ${MASTERY_CONTRACTS.length}</strong></span>
      <span class="codex-total">${Math.round((completed.size / MASTERY_CONTRACTS.length) * 100)}% Mastery</span>
    </div>
    <div class="seg-tabs">${statusTabsHtml}</div>
    <div class="codex-filter-row">${tabsHtml}</div>
    <div class="contracts-list">${rowsHtml}</div>
  `;

  bodyEl.querySelectorAll('[data-contract-tier]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchTier && onSwitchTier(btn.dataset.contractTier));
  });
  bodyEl.querySelectorAll('[data-contract-status]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchStatus && onSwitchStatus(btn.dataset.contractStatus));
  });
}

export function renderCareerStatsModal({ bodyEl, profile }) {
  const wins = profile.dungeonsCleared || 0;
  const runs = Math.max(profile.gamesPlayed || 0, wins);
  const winRate = runs > 0 ? Math.min(100, Math.round((wins / runs) * 100)) : 0;
  const slainTotal =
    profile.lifetimeMonstersSlain ||
    Object.values(profile.defeatedMonsters || {}).reduce((acc, n) => acc + (Number(n) || 0), 0);
  const seals = STORY_SEALS.filter((s) => (profile.bossesDefeated || []).includes(s.bossId)).length;
  const contracts = (profile.completedContracts || []).length;
  const discoveredSet = new Set(profile.discoveredArt || []);
  const defeatedBossSet = new Set(profile.bossesDefeated || []);
  const codexFound = CODEX_ENTRIES.filter(
    (e) => discoveredSet.has(e.id) || (e.bossId && defeatedBossSet.has(e.bossId))
  ).length;
  const masteredCount = CODEX_ENTRIES.filter((e) => {
    if (e.category !== 'monsters') return false;
    const kills = (profile.defeatedMonsters || {})[e.id] || 0;
    return kills >= getMasteryTarget(getCodexRarity(e));
  }).length;

  const archCounts = profile.archetypeRuns || {};
  let favArchId = profile.selectedArchetype || 'scoundrel';
  let favMax = -1;
  for (const [k, v] of Object.entries(archCounts)) {
    if (v > favMax) {
      favMax = v;
      favArchId = k;
    }
  }
  const favArch = ARCHETYPES.find((a) => a.id === favArchId) || ARCHETYPES[0];

  bodyEl.innerHTML = `
    <div class="career-grid">
      <div class="career-stat-box"><strong>${runs}</strong><span>Runs Started</span></div>
      <div class="career-stat-box"><strong>${wins}</strong><span>Dungeons Cleared</span></div>
      <div class="career-stat-box"><strong>${winRate}%</strong><span>Win Rate</span></div>
      <div class="career-stat-box"><strong>${slainTotal.toLocaleString()}</strong><span>Monsters Slain</span></div>
      <div class="career-stat-box"><strong>${profile.bestScore !== null ? profile.bestScore.toLocaleString() : '—'}</strong><span>Best Score</span></div>
      <div class="career-stat-box"><strong>${profile.dailyStreak || 0}</strong><span>Daily Streak</span></div>
      <div class="career-stat-box"><strong>${seals} / 5</strong><span>Seals Reclaimed</span></div>
      <div class="career-stat-box"><strong>${contracts} / ${MASTERY_CONTRACTS.length}</strong><span>Contracts</span></div>
      <div class="career-stat-box"><strong>${codexFound} / ${CODEX_ENTRIES.length}</strong><span>Bestiary Found</span></div>
      <div class="career-stat-box"><strong>${masteredCount}</strong><span>Gilded Masteries</span></div>
      <div class="career-stat-box"><strong>${(profile.dailyDealsCompleted || []).length}</strong><span>Dailies Cleared</span></div>
      <div class="career-stat-box"><strong>${profile.weeklyCrowns || 0}</strong><span>Weekly Crowns</span></div>
      <div class="career-stat-box"><strong>${(profile.archetypesWon || []).length} / ${ARCHETYPES.length}</strong><span>Classes Won</span></div>
      <div class="career-stat-box"><strong>${esc(favArch.name.replace(/^The /, ''))}</strong><span>Favorite Class</span></div>
    </div>
  `;
}

export function renderBackupModal({ bodyEl, backupCode, onCopyCode, onImportCode }) {
  bodyEl.innerHTML = `
    <div class="rule-block">
      <h3>${iconSvg('save', 'inline-ico')} Export Backup Code</h3>
      <p>Copy this code to back up your Bestiary, Mastery Contracts, Seals, Chapter 2 progress, and all 3 Save Slots—or transfer them between your phone and PC.</p>
      <textarea class="backup-textarea" id="backup-export-area" readonly rows="3">${esc(backupCode)}</textarea>
      <button type="button" class="primary-btn" data-action="copy-backup" style="width:100%; margin-top:8px;">
        ${iconSvg('copy', 'btn-ico')} Copy Backup Code
      </button>
    </div>

    <div class="rule-block">
      <h3>${iconSvg('play', 'inline-ico')} Import Backup Code</h3>
      <p>Paste a saved backup code below to restore your profile and Save Slots.</p>
      <textarea class="backup-textarea" id="backup-import-area" rows="3" placeholder="Paste SKD1:... backup code here"></textarea>
      <button type="button" class="metal-btn" data-action="import-backup" style="width:100%; margin-top:8px;">
        Restore Backup
      </button>
    </div>
  `;

  bodyEl.querySelector('[data-action="copy-backup"]').addEventListener('click', () => {
    if (onCopyCode) onCopyCode(backupCode);
  });
  bodyEl.querySelector('[data-action="import-backup"]').addEventListener('click', () => {
    const val = bodyEl.querySelector('#backup-import-area')?.value || '';
    if (onImportCode) onImportCode(val);
  });
}
