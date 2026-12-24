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

export function renderHud(container, runState, { numericFaceCards = false } = {}) {
  const hpPct = Math.max(0, Math.min(100, (runState.hp / runState.maxHp) * 100));

  const hasWeapon = Boolean(runState.weapon);
  const weaponName = hasWeapon ? getCardFlavorName(runState.weapon.card) : 'Unarmed';
  const weaponAtk = hasWeapon ? runState.weapon.card.value : 0;
  const maxTarget = hasWeapon ? getWeaponMaxTarget(runState.weapon) : null;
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
  if (hasWeapon) {
    if (runState.weapon.slain.length > 0) {
      slainHtml = runState.weapon.slain
        .slice(-5)
        .map((m) => {
          const sym = m.suit === 'spades' ? '♠' : '♣';
          const lbl = numericFaceCards ? String(m.value) : m.rank;
          return `<span class="slain-chip">${esc(lbl)}${sym}</span>`;
        })
        .join('');
    } else {
      slainHtml = '<span class="slain-chip muted">Fresh edge · Hits any foe</span>';
    }
  }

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
          <span>${runState.potionUsedThisRoom ? 'Potion used' : 'Potion ready'}</span>
          <span>Slain: ${runState.monstersSlain}</span>
        </div>
      </div>

      <div class="hud-divider" aria-hidden="true"></div>

      <!-- Right Column: Equipped Weapon with Equal Twin DEF/ATK & MAX Crests -->
      <div class="hud-col hud-col-weapon">
        <div class="weapon-header-row">
          <div class="weapon-name-full" title="${esc(weaponName)}">${esc(weaponName)}</div>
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
}
