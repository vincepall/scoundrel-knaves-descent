// Center-Start Cartographic Dungeon Realm Map View (Antique Bronze Medallions, Ink Roads & Reward Seals)
import { DUNGEONS, ENDLESS_DIFFICULTIES, getEndlessDifficulty, isUnlocked, getUnlockProgressText } from '../data/catalog.js';
import { STORY_SEALS } from '../data/storyLore.js';
import { iconSvg } from './icons.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderMapView({
  container,
  profile,
  selectedDungeonId,
  endlessDifficulty = 'adventurer',
  seedValue,
  activeRun,
  onSelectDungeon,
  onSelectEndlessDiff,
  onChangeSeed,
  onCopySeed,
  onRerollSeed,
  onStartDungeon,
  onResumeRun,
  onOpenMenu,
}) {
  const clearedSet = new Set(profile.clearedDungeonIds || []);
  const defeatedBossSet = new Set(profile.bossesDefeated || []);
  const sealsReclaimed = STORY_SEALS.filter((s) => defeatedBossSet.has(s.bossId)).length;
  const selected = DUNGEONS.find((d) => d.id === selectedDungeonId) || DUNGEONS[0];
  const selectedUnlocked = isUnlocked(selected.unlock, profile);
  const selectedCleared = clearedSet.has(selected.id);

  // Hand-inked cartographic roads radiating from the center hub
  const pathsSvg = DUNGEONS.flatMap((from) =>
    from.connections.map((toId) => {
      const to = DUNGEONS.find((d) => d.id === toId);
      if (!to) return '';
      const unlocked = isUnlocked(from.unlock, profile) && isUnlocked(to.unlock, profile);
      const midX = (from.mapPos.x + to.mapPos.x) / 2;
      const midY = (from.mapPos.y + to.mapPos.y) / 2 - 3;
      const dStr = `M ${from.mapPos.x} ${from.mapPos.y} Q ${midX} ${midY} ${to.mapPos.x} ${to.mapPos.y}`;
      return `
        <path class="map-road-shadow" d="${dStr}" />
        <path class="map-road-ink ${unlocked ? 'unlocked' : ''}" d="${dStr}" />
      `;
    })
  ).join('');

  const nodesHtml = DUNGEONS.map((d) => {
    const unlocked = isUnlocked(d.unlock, profile);
    const cleared = clearedSet.has(d.id);
    const isSel = d.id === selected.id;
    const isCenter = d.id === 'whispering-crypt';
    const iconName = !unlocked ? 'lock' : d.icon || (d.boss ? 'crown' : 'swords');
    const sealInfo = STORY_SEALS.find((s) => s.dungeonId === d.id);
    const sealClaimed = Boolean(sealInfo && defeatedBossSet.has(sealInfo.bossId));

    let cornerBadge = '';
    if (sealClaimed) {
      cornerBadge = `<span class="map-cleared-seal is-story-seal" title="${esc(sealInfo.name)} Reclaimed">${iconSvg('sparkle', 'seal-ico')}</span>`;
    } else if (cleared) {
      cornerBadge = `<span class="map-cleared-seal" title="Cleared">${iconSvg('check', 'seal-ico')}</span>`;
    } else if (sealInfo && unlocked) {
      cornerBadge = `<span class="map-reward-seal" title="Guards ${esc(sealInfo.name)}">${iconSvg('crown', 'seal-ico')}</span>`;
    } else if (d.hasReward && unlocked) {
      cornerBadge = `<span class="map-reward-seal" title="Completion Reward Available">${iconSvg('gift', 'seal-ico')}</span>`;
    }

    return `
      <button
        type="button"
        class="map-node ${isCenter ? 'is-center' : ''} ${isSel ? 'selected' : ''} ${unlocked ? '' : 'locked'} ${cleared ? 'cleared' : ''}"
        style="left:${d.mapPos.x}%; top:${d.mapPos.y}%; --node-accent:${d.accent};"
        data-dungeon-id="${esc(d.id)}"
        aria-label="${esc(d.name)}"
      >
        ${iconSvg(iconName, 'map-node-svg')}
        ${cornerBadge}
        <span class="map-node-label">${esc(d.name)}</span>
      </button>
    `;
  }).join('');

  const resumeBtnHtml =
    activeRun && activeRun.status === 'playing'
      ? `<button type="button" class="resume-pill" data-action="resume">${iconSvg('play', 'inline-ico')} Resume (HP ${activeRun.hp})</button>`
      : '';

  const selectedSeal = STORY_SEALS.find((s) => s.dungeonId === selected.id);
  const selectedSealClaimed = Boolean(selectedSeal && defeatedBossSet.has(selectedSeal.bossId));
  const sealDetailHtml = selectedSeal
    ? `<div class="detail-seal-pill ${selectedSealClaimed ? 'is-claimed' : ''}">
         ${iconSvg(selectedSealClaimed ? 'check' : selectedSeal.icon, 'inline-ico')}
         <span>${selectedSealClaimed ? `Reclaimed: ${esc(selectedSeal.name)}` : `Relic Guarded: ${esc(selectedSeal.name)}`}</span>
       </div>`
    : '';

  const rewardBannerHtml = selectedUnlocked
    ? `<div class="detail-reward-bar ${selectedCleared ? 'claimed' : ''}">
         ${iconSvg(selectedCleared ? 'check' : 'gift', 'inline-ico')}
         <span>${selectedCleared ? 'Reward Claimed: ' : 'Completion Reward: '}<strong>${esc(selected.rewardLabel)}</strong></span>
       </div>`
    : `<div class="detail-reward-bar locked-bar">
         ${iconSvg('lock', 'inline-ico')}
         <span>Unlock: <strong>${esc(getUnlockProgressText(selected.unlock, profile))}</strong></span>
       </div>`;

  container.innerHTML = `
    <div class="map-banner">
      <div class="map-stats">
        <div><strong>${profile.dungeonsCleared || 0}</strong>Cleared</div>
        <div><strong>${sealsReclaimed}/${STORY_SEALS.length}</strong>Seals</div>
        <div><strong>${profile.bestScore !== null ? profile.bestScore : '—'}</strong>Best</div>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        ${resumeBtnHtml}
        <button type="button" class="metal-btn map-menu-btn" data-action="open-menu" aria-label="Open Menu">${iconSvg('menu', 'fab-ico')}</button>
      </div>
    </div>

    <div class="map-canvas-wrap">
      <img class="map-bg-img" src="./assets/art/map-realm.webp" alt="" aria-hidden="true" />
      <svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${pathsSvg}
      </svg>
      ${nodesHtml}
    </div>

    <div class="dungeon-detail-card">
      <div class="dungeon-detail-head">
        <div>
          <h2 class="dungeon-detail-title">${esc(selected.name)}</h2>
          <div class="dungeon-detail-sub">${esc(selected.subtitle)}</div>
        </div>
        <span class="difficulty-badge" title="${esc(selected.difficultyRule || '')}">${esc(selected.difficultyLabel)}</span>
      </div>
      <div class="difficulty-rule-line">${
        profile.puristMode
          ? 'Purist Mode: Classic 44-card deck · 20 HP · Unarmed · No Shrines'
          : selected.isEndless
          ? esc(getEndlessDifficulty(endlessDifficulty).rule)
          : esc(selected.difficultyRule || 'Classic 44-card deck · 20 HP')
      }</div>
      ${
        selected.isEndless && !profile.puristMode
          ? `<div class="endless-diff-row" role="group" aria-label="Endless Difficulty">
              ${ENDLESS_DIFFICULTIES.map(
                (d) => `
                  <button
                    type="button"
                    class="endless-diff-btn ${d.id === endlessDifficulty ? 'active' : ''}"
                    data-endless-diff="${d.id}"
                  >${esc(d.label)}</button>
                `
              ).join('')}
            </div>`
          : ''
      }
      <p class="dungeon-detail-desc">${esc(selected.description)}</p>
      ${sealDetailHtml}
      ${rewardBannerHtml}
      <div class="dungeon-detail-foot">
        <div class="seed-box" title="Share this seed with a friend to play the exact same dungeon">
          <span class="seed-lbl">SEED</span>
          <input
            type="text"
            class="seed-input"
            id="map-seed-input"
            maxlength="10"
            value="${esc(seedValue || '')}"
            placeholder="RANDOM"
            aria-label="Dungeon Seed"
          />
          <button type="button" class="seed-reroll-btn" data-action="copy-seed" aria-label="Copy Seed" title="Copy Seed">
            ${iconSvg('copy', 'inline-ico')}
          </button>
          <button type="button" class="seed-reroll-btn" data-action="reroll-seed" aria-label="Randomize Seed" title="New Random Seed">
            ${iconSvg('dice', 'inline-ico')}
          </button>
        </div>
        <button
          type="button"
          class="primary-btn"
          data-action="enter-dungeon"
          ${selectedUnlocked ? '' : 'disabled'}
        >
          ${selectedUnlocked ? 'Enter Dungeon' : 'Locked'}
        </button>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-dungeon-id]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectDungeon(btn.dataset.dungeonId));
  });

  container.querySelectorAll('[data-endless-diff]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectEndlessDiff && onSelectEndlessDiff(btn.dataset.endlessDiff));
  });

  const seedInput = container.querySelector('#map-seed-input');
  if (seedInput && onChangeSeed) {
    seedInput.addEventListener('input', () => {
      const cleaned = seedInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      seedInput.value = cleaned;
      onChangeSeed(cleaned);
    });
  }

  const copyBtn = container.querySelector('[data-action="copy-seed"]');
  if (copyBtn && onCopySeed) {
    copyBtn.addEventListener('click', () => onCopySeed(seedInput?.value || seedValue || ''));
  }

  const rerollBtn = container.querySelector('[data-action="reroll-seed"]');
  if (rerollBtn && onRerollSeed) {
    rerollBtn.addEventListener('click', () => onRerollSeed());
  }

  const enterBtn = container.querySelector('[data-action="enter-dungeon"]');
  if (enterBtn && selectedUnlocked) {
    enterBtn.addEventListener('click', () => onStartDungeon(selected.id, seedInput?.value || ''));
  }

  const resumeBtn = container.querySelector('[data-action="resume"]');
  if (resumeBtn) {
    resumeBtn.addEventListener('click', () => onResumeRun());
  }

  const menuBtn = container.querySelector('[data-action="open-menu"]');
  if (menuBtn && onOpenMenu) {
    menuBtn.addEventListener('click', () => onOpenMenu());
  }
}
