// Panoramic Painted HUD Renderer: Clean Two-Column Health & Weapon Status (No Redundant Stance Switch)
import { getWeaponMaxTarget } from '../game/engine.js';
import { getCardFlavorName } from './cardArt.js';
import { iconSvg } from './icons.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderHud(container, runState, { numericFaceCards = false, onReforge } = {}) {
  const hpPct = Math.max(0, Math.min(100, (runState.hp / runState.maxHp) * 100));

  const hasWeapon = Boolean(runState.weapon);
  const weaponName = hasWeapon ? getCardFlavorName(runState.weapon.card) : 'Unarmed';
  const weaponAtk = hasWeapon ? runState.weapon.card.value : 0;
  const maxTarget = hasWeapon ? getWeaponMaxTarget(runState.weapon, runState.archetypeId) : null;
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
  const canReforge =
    runState.archetypeId === 'runesmith' &&
    !runState.reforgeUsed &&
    hasWeapon &&
    runState.weapon.slain.length > 0;

  const reforgeReadyBadge =
    runState.archetypeId === 'runesmith' &&
    !runState.reforgeUsed &&
    hasWeapon &&
    runState.weapon.slain.length === 0;

  if (hasWeapon) {
    if (runState.weapon.slain.length > 0) {
      const chainChip =
        (runState.weaponChain || 0) >= 2
          ? `<span class="slain-chip is-chain">${runState.weaponChain}× Chain</span>`
          : '';
      slainHtml =
        chainChip +
        runState.weapon.slain
          .slice(-4)
          .map((m) => {
            const sym = m.suit === 'spades' ? '♠' : '♣';
            const lbl = numericFaceCards ? String(m.value) : m.rank;
            return `<span class="slain-chip">${esc(lbl)}${sym}</span>`;
          })
          .join('');
    } else if (reforgeReadyBadge) {
      slainHtml = '<span class="slain-chip is-chain">Reforge Ready</span><span class="slain-chip muted">Fresh edge</span>';
    } else {
      slainHtml = '<span class="slain-chip muted">Fresh edge · Hits any foe</span>';
    }
  }

  const potionStatusText =
    runState.archetypeId === 'alchemist'
      ? `Potions: ${Math.max(0, 2 - (runState.potionsUsedThisRoom || 0))}/2`
      : runState.potionUsedThisRoom
      ? 'Potion used'
      : 'Potion ready';

  container.innerHTML = `
    <div class="hud-split">
      <!-- Left Column: Health -->
      <div class="hud-col hud-col-hp">
        <div class="hud-label-row">
          <span class="ico-label">${iconSvg('heart', 'inline-ico heart-ico')} Health</span>
          <span class="hud-hp-value">${runState.hp} <small>/ ${runState.maxHp}</small></span>
        </div>
        <div class="hp-bar-track" role="progressbar" aria-valuenow="${runState.hp}" aria-valuemin="0" aria-valuemax="${runState.maxHp}">
          <div class="hp-bar-fill" style="width:${hpPct}%"></div>
        </div>
        <div class="hud-sub-row">
          <span>${potionStatusText}</span>
          <span>Slain: ${runState.monstersSlain}</span>
        </div>
      </div>

      <div class="hud-divider" aria-hidden="true"></div>

      <!-- Right Column: Equipped Weapon with Equal Twin DEF/ATK & MAX Crests -->
      <div class="hud-col hud-col-weapon">
        <div class="weapon-header-row">
          <div class="weapon-name-full" title="${esc(weaponName)}">${esc(weaponName)}</div>
          ${
            canReforge
              ? `<button type="button" class="hud-reforge-btn" data-action="reforge-weapon" title="Runesmith: Reset MAX to ANY (once per run)">${iconSvg('flame', 'inline-ico')} Reforge</button>`
              : ''
          }
        </div>
        <div class="weapon-twin-row">
          <div class="atk-crest ${hasWeapon ? 'active' : ''}" title="Weapon attack & damage blocked">
            <span class="atk-label">DEF/ATK</span>
            <span class="atk-num">${hasWeapon ? weaponAtk : 0}</span>
          </div>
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
}
