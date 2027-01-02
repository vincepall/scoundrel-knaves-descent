// Run Inspection & Overlay Helpers: Card Lore, Blade Chain, Field Journal, Draw Pile & Active Rules
import { getActiveLoreRelics } from '../data/catalog.js';
import { CODEX_ENTRIES, getCodexRarity } from '../data/codexLore.js';
import { getBossPassive, getMasteryTarget } from '../data/endgame.js';
import { getBoonById } from '../data/boons.js';
import { getSkillById, getSkillRankSpec, getSkillRankRoman } from '../data/skills.js';
import { WEAPON_STYLES } from '../data/weaponStyles.js';
import {
  getActiveRoomBossPassive,
  getDeckBreakdown,
  isMulticlassState,
} from '../game/engine.js';
import { saveProfile } from '../game/storage.js';
import { playSfx } from '../game/audio.js';
import { getCardArtPath, getCardFlavorName, getWeaponCardStyle } from './cardArt.js';
import { renderDungeonJournalModal, renderPinnedJournalsModal } from './modals.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

export function openCardInspectOverlay(card, run, { dom, appState, openModal }) {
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

export function openWeaponChainOverlay(run, { dom, openModal }) {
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

export function getJournalPinId(runState) {
  return runState?.pinId || `${runState?.dungeonId || 'run'}:${runState?.startedAt || runState?.seed || '0'}`;
}

export function openDungeonJournalOverlay(runState, onBack = null, { dom, appState, openModal, showToast }) {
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

export function openPinnedJournalsOverlay(onBackToVesper = null, ctx) {
  const { dom, appState, openModal, showToast } = ctx;
  const render = () => {
    renderPinnedJournalsModal({
      bodyEl: dom.modalBody,
      pinnedJournals: appState.profile.pinnedJournals || [],
      onBack: onBackToVesper,
      onOpenJournal: (pinId) => {
        const entry = (appState.profile.pinnedJournals || []).find((p) => p.id === pinId);
        if (!entry) return;
        openDungeonJournalOverlay(entry, () => openPinnedJournalsOverlay(onBackToVesper, ctx), ctx);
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

export function buildDeckBreakdownHtml(run) {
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

export function buildRunModifiersHtml(run, profile) {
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
      ? run.activeRelics || getActiveLoreRelics(profile)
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
