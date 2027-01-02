// Panoramic Painted HUD Renderer: Clean Two-Column Health & Weapon Status (No Redundant Stance Switch)
import { getWeaponMaxTarget, isMulticlassState } from '../game/engine.js';
import { getCardFlavorName } from './cardArt.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

export function renderHud(container, runState, { numericFaceCards = false, onReforge, onInspectChain, onInspectWeaponMods, onInspectAllMods } = {}) {
  const hpPct = Math.max(0, Math.min(100, (runState.hp / runState.maxHp) * 100));

  const hasWeapon = Boolean(runState.weapon);
  const weaponName = hasWeapon ? getCardFlavorName(runState.weapon.card) : 'Unarmed';
  const weaponAtk = hasWeapon ? runState.weapon.card.value : 0;
  const weaponBaseAtk = hasWeapon ? (runState.weapon.card.baseValue ?? runState.weapon.card.value) : 0;
  const runSkills = !runState.puristMode && (!runState.isDailyDeal || runState.dailyFeaturedSkill) ? runState.activeSkills || [] : [];
  const isMulti = isMulticlassState(runState);
  const isFreshWeapon = hasWeapon && (!runState.weapon.slain || runState.weapon.slain.length === 0);
  const ambushReady = hasWeapon && runSkills.includes('ambush-blade') && (runState.weaponStrikesThisRoom || 0) === 0;
  const salvePen = hasWeapon && runSkills.includes('soothing-salve') ? -1 : 0;
  const flatMod =
    (weaponAtk - weaponBaseAtk) +
    (isFreshWeapon && !runState.puristMode && (runState.activeBoons || []).includes('boon-first-strike') ? 2 : 0) +
    (ambushReady ? (isMulti ? 1 : 2) : 0) +
    salvePen;
  const hasConditionalMod = hasWeapon && runSkills.includes('heavy-hand');
  const showModChip = hasWeapon && (flatMod !== 0 || hasConditionalMod);
  const heavyTag = isMulti ? '+1*' : '+2*';
  const modLabel = flatMod > 0 ? `+${flatMod}` : flatMod < 0 ? `${flatMod}` : heavyTag;
  const modToneCls = flatMod < 0 ? 'is-neg' : 'is-pos';
  const relicCount =
    !runState.puristMode && !runState.isEndless && !runState.isDailyDeal && !runState.isTutorial && runState.activeRelics
      ? (runState.activeRelics.hasSilentBell ? 1 : 0) + (runState.activeRelics.hasFirstWhetstone ? 1 : 0)
      : 0;
  const totalModSources =
    runSkills.length +
    relicCount +
    (!runState.puristMode && Array.isArray(runState.activeBoons) ? runState.activeBoons.length : 0) +
    (hasWeapon && (runState.weapon.card.shrineReforgeBonus || 0) > 0 ? 1 : 0) +
    (runState.isDailyDeal && runState.dailyModifier ? 1 : 0);
  const maxTarget = hasWeapon ? getWeaponMaxTarget(runState.weapon, runState.archetypeId, runState) : null;
  const capNum = !hasWeapon
    ? '—'
    : maxTarget === Infinity
    ? 'ANY'
    : maxTarget >= 2
    ? `≤${maxTarget}`
    : '0';
  const capState = !hasWeapon
    ? ''
    : maxTarget === Infinity
    ? 'cap-fresh'
    : maxTarget <= 4
    ? 'cap-low'
    : 'cap-active';

  let slainHtml = '<span class="slain-chip muted">Equip ♦ to arm</span>';
  const hasReforgeAccess =
    runState.archetypeId === 'runesmith' ||
    (!runState.puristMode && !runState.isDailyDeal && (runState.activeSkills || []).includes('runesmith-reforge'));
  const canReforge =
    hasReforgeAccess &&
    !runState.reforgeUsed &&
    hasWeapon &&
    runState.weapon.slain.length > 0;

  const reforgeReadyBadge =
    hasReforgeAccess &&
    !runState.reforgeUsed &&
    hasWeapon &&
    runState.weapon.slain.length === 0;

  if (hasWeapon) {
    if (runState.weapon.slain.length > 0) {
      if ((runState.weaponChain || 0) >= 2) {
        slainHtml = `<button type="button" class="slain-chip is-chain is-chain-btn" data-action="inspect-chain" title="Tap to view cards slain by this blade">${runState.weaponChain}× Chain · ${runState.weapon.slain.length} slain ▸</button>`;
      } else {
        slainHtml = runState.weapon.slain
          .slice(-4)
          .map((m) => {
            const sym = m.suit === 'spades' ? '♠' : '♣';
            const lbl = numericFaceCards ? String(m.value) : m.rank;
            return `<span class="slain-chip">${esc(lbl)}${sym}</span>`;
          })
          .join('');
      }
    } else if (reforgeReadyBadge) {
      slainHtml = '<span class="slain-chip is-chain">Reforge Ready</span>';
    } else {
      slainHtml = '<span class="slain-chip muted">Fresh edge · Hits any foe</span>';
    }
  }

  const hasDoublePotion =
    runState.archetypeId === 'alchemist' ||
    (!runState.puristMode && !runState.isDailyDeal && (runState.activeSkills || []).includes('double-draught'));
  const potionStatusText = hasDoublePotion
    ? `Potions: ${Math.max(0, 2 - (runState.potionsUsedThisRoom || 0))}/2`
    : runState.potionUsedThisRoom
    ? 'Potion used'
    : 'Potion ready';
  const shieldVal = Math.max(0, Number(runState.overhealShield || 0));

  // Primed one-shot / per-room skill cues so players never lose track of live buffs
  const primedPips = [];
  if (!runState.puristMode && (runState.salveNextStrikeBonus || 0) > 0) {
    primedPips.push(`<span class="hud-primed-pip is-salve" title="Soothing Salve empowers your next weapon strike">Salve +${runState.salveNextStrikeBonus}</span>`);
  }
  if (ambushReady) {
    primedPips.push(`<span class="hud-primed-pip is-ambush" title="Ambush Blade primed for your first weapon strike this encounter">Ambush</span>`);
  }
  if (runSkills.includes('warlord-bulwark') && (runState.monsterHitsThisRoom || 0) === 0) {
    primedPips.push(`<span class="hud-primed-pip is-bulwark" title="Warlord’s Bulwark reduces the first hit this encounter">Bulwark</span>`);
  }
  if (runSkills.includes('shadow-gambit') && !runState.shadowGambitUsed) {
    primedPips.push(`<span class="hud-primed-pip is-grit" title="Shadow Gambit will dodge 1 lethal hit this run">Grit</span>`);
  }
  const primedRowHtml = primedPips.length > 0 ? `<div class="hud-primed-pips">${primedPips.join('')}</div>` : '';

  container.innerHTML = `
    <div class="hud-split">
      <!-- Left Column: Health -->
      <div class="hud-col hud-col-hp">
        <div class="hud-label-row">
          <span class="ico-label">${iconSvg('heart', 'inline-ico heart-ico')} Health</span>
          <span class="hud-hp-value">${runState.hp}${shieldVal > 0 ? `<em class="hud-shield-tag" title="Overheal Shield">+${shieldVal}</em>` : ''} <small>/ ${runState.maxHp}</small></span>
        </div>
        <div class="hp-bar-track" role="progressbar" aria-valuenow="${runState.hp}" aria-valuemin="0" aria-valuemax="${runState.maxHp}">
          <div class="hp-bar-fill" style="width:${hpPct}%"></div>
        </div>
        <div class="hud-sub-row">
          <span>${potionStatusText}</span>
          <span>Slain: ${runState.monstersSlain}</span>
        </div>
        ${primedRowHtml}
      </div>

      <div class="hud-divider" aria-hidden="true"></div>

      <!-- Right Column: Equipped Weapon with Equal Twin DEF/ATK & MAX Crests -->
      <div class="hud-col hud-col-weapon">
        <div class="weapon-header-row">
          <div class="weapon-name-full" title="${esc(weaponName)}"><span class="weapon-name-inner">${esc(weaponName)}</span></div>
          <div class="weapon-header-btns">
            ${
              canReforge
                ? `<button type="button" class="hud-reforge-btn" data-action="reforge-weapon" title="Runesmith: Reset MAX to ANY (once per run)">${iconSvg('flame', 'inline-ico')} Reforge</button>`
                : ''
            }
            <button type="button" class="hud-mods-btn ${totalModSources > 0 ? 'has-mods' : ''}" data-action="inspect-all-mods" title="View all active buffs, skills & shrine boons">
              ${iconSvg('sparkle', 'inline-ico')}<span>${totalModSources > 0 ? `Buffs · ${totalModSources}` : 'Buffs'}</span>
            </button>
          </div>
        </div>
        <div class="weapon-twin-row">
          <button
            type="button"
            class="atk-crest ${hasWeapon ? 'active is-clickable' : ''}"
            data-action="inspect-weapon-mods"
            ${hasWeapon ? '' : 'disabled'}
            title="Tap to inspect weapon modifiers"
          >
            <span class="atk-label">DEF/ATK</span>
            <span class="atk-num">
              ${hasWeapon ? weaponBaseAtk : 0}${
                showModChip
                  ? `<span class="mod-chip ${modToneCls}">${esc(modLabel)}</span>`
                  : ''
              }
            </span>
          </button>
          <div class="cap-crest ${capState}" title="Max monster strength this weapon can still strike">
            <span class="atk-label">MAX</span>
            <span class="cap-num">${esc(capNum)}</span>
          </div>
        </div>
        <div class="slain-chips">${slainHtml}</div>
      </div>
    </div>
  `;

  const reforgeBtn = container.querySelector('[data-action="reforge-weapon"]');
  if (reforgeBtn && onReforge) {
    reforgeBtn.addEventListener('click', () => onReforge());
  }

  const modBtn = container.querySelector('[data-action="inspect-weapon-mods"]');
  if (modBtn && onInspectWeaponMods) {
    modBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      onInspectWeaponMods();
    });
  }

  const allModsBtn = container.querySelector('[data-action="inspect-all-mods"]');
  if (allModsBtn && onInspectAllMods) {
    allModsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      onInspectAllMods();
    });
  }
  const chainBtn = container.querySelector('[data-action="inspect-chain"]');
  if (chainBtn && onInspectChain) {
    chainBtn.addEventListener('click', () => onInspectChain());
  }

  // Auto-scroll long weapon names smoothly like the journal/event bar when they overflow
  const wNameWrap = container.querySelector('.weapon-name-full');
  const wNameInner = wNameWrap?.querySelector('.weapon-name-inner');
  if (wNameWrap && wNameInner) {
    wNameWrap.classList.remove('is-scrolling');
    requestAnimationFrame(() => {
      const overflow = wNameInner.scrollWidth - wNameWrap.clientWidth;
      if (overflow > 3) {
        wNameWrap.style.setProperty('--ticker-dist', `-${overflow + 8}px`);
        wNameWrap.style.setProperty('--ticker-dur', `${Math.max(4.8, Math.min(10, 3.0 + overflow / 28)).toFixed(2)}s`);
        wNameWrap.classList.add('is-scrolling');
      }
    });
  }
}
