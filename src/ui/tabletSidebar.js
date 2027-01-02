// Tablet Landscape 3-Column Sidebars: Always-On Draw Pile + Active Buffs & Compendium/Journal Inspector
import { getActiveLoreRelics } from '../data/catalog.js';
import { CODEX_ENTRIES, getCodexRarity } from '../data/codexLore.js';
import { getBossPassive, getMasteryTarget } from '../data/endgame.js';
import { getSovereignSealByLevel } from '../data/sovereignSeals.js';
import { RUN_PROVISIONS, getBoonById } from '../data/boons.js';
import {
  getSkillById,
  getSkillRankSpec,
  getSkillRankRoman,
  isMulticlassSkills,
} from '../data/skills.js';
import { WEAPON_STYLES } from '../data/weaponStyles.js';
import {
  getTutorialCoach,
  getWeaponMaxTarget,
  getActiveRoomBossPassive,
  getEffectiveMonsterPower,
  getDeckBreakdown,
} from '../game/engine.js';
import { playSfx } from '../game/audio.js';
import { getCardArtPath, getCardFlavorName, getWeaponCardStyle } from './cardArt.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

export function renderTabletSidebars(run, { dom, appState }) {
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

  renderTabletCodexPanel(run, { dom, appState });
}

export function renderTabletCodexPanel(run, { dom, appState }) {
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
      const baseTier =
        entry?.tier ||
        (card.type === 'shrine'
          ? 'Sanctuary Shrine'
          : card.type === 'potion'
          ? 'Healing Elixir'
          : card.type === 'weapon'
          ? 'Weapon'
          : 'Dungeon Foe');
      const tier = wepStyleName ? `${baseTier} · ${wepStyleName}` : baseTier;
      const lore =
        entry?.lore ||
        (card.type === 'shrine'
          ? 'An ancient stone altar untouched by the Sovereign’s curse. Offers a choice of Full Heal, Weapon Reforge, or a permanent Shrine Boon.'
          : 'A card drawn from the shifting Sovereign Deck.');
      const rarity = entry ? getCodexRarity(entry) : card.isBoss ? 'boss' : card.rarity || '';
      const kills = entry && entry.category === 'monsters' ? appState.profile.defeatedMonsters?.[entry.id] || 0 : 0;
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

    // Bottom-half Equipped Weapon mini-card showcase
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

  // Live Context Notices placed right above Dungeon Name footer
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
      renderTabletCodexPanel(run, { dom, appState });
    });
  });
}
