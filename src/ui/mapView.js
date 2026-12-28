// Dual-Chapter Cartographic Dungeon Realm Map View (Chapter 1 <-> Chapter 2 Smooth Vertical Slide)
import {
  DUNGEONS,
  ENDLESS_DIFFICULTIES,
  getEndlessDifficulty,
  isUnlocked,
  getUnlockProgressText,
  isChapter2Unlocked,
  getActiveLoreRelics,
} from '../data/catalog.js';
import { STORY_SEALS, CHAPTER2_RELICS } from '../data/storyLore.js';
import { getTodayUtcKey, getIsoWeekKey, getWeeklyBounties } from '../data/endgame.js';
import {
  getKnavePortrait,
  getLevelProgress,
  getUnspentSkillPoints,
  isSkillsUnlocked,
  isDailyUnlocked,
} from '../data/skills.js';
import { hasVesperNews } from '../data/bossDialogues.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

function buildChapterLayer(chapterNum, { profile, selected, clearedSet, defeatedBossSet, ch2Unlocked }) {
  const chapterDungeons = DUNGEONS.filter((d) => (d.chapter || 1) === chapterNum);
  const byId = new Map(chapterDungeons.map((d) => [d.id, d]));

  // Also include standalone Unbound Rift on Chapter 2 in the top-right corner!
  const renderDungeons =
    chapterNum === 2
      ? [
          ...chapterDungeons,
          ...DUNGEONS.filter((d) => d.id === 'infinite-abyss').map((d) => ({
            ...d,
            mapPos: { x: 84, y: 20 },
          })),
        ]
      : chapterDungeons;

  // Roads between nodes inside this chapter
  const roads = chapterDungeons.flatMap((from) =>
    from.connections.map((toId) => {
      const to = byId.get(toId);
      if (!to) return '';
      const unlocked = isUnlocked(from.unlock, profile) && isUnlocked(to.unlock, profile);
      const isStraight = chapterNum === 2;
      const dStr = isStraight
        ? `M ${from.mapPos.x} ${from.mapPos.y} L ${to.mapPos.x} ${to.mapPos.y}`
        : `M ${from.mapPos.x} ${from.mapPos.y} Q ${(from.mapPos.x + to.mapPos.x) / 2} ${
            (from.mapPos.y + to.mapPos.y) / 2 - 3
          } ${to.mapPos.x} ${to.mapPos.y}`;
      return `
        <path class="map-road-shadow" d="${dStr}" />
        <path class="map-road-ink ${unlocked ? 'unlocked' : ''}" d="${dStr}" />
      `;
    })
  );

  // Chapter 1: Dotted/Unlocked vertical path leading UP from Obsidian Throne toward Chapter 2!
  if (chapterNum === 1) {
    const throne = byId.get('obsidian-throne');
    if (throne) {
      const dUp = `M ${throne.mapPos.x} ${throne.mapPos.y} L ${throne.mapPos.x} 0`;
      roads.push(`
        <path class="map-road-shadow" d="${dUp}" />
        <path class="map-road-ink map-road-ch2 ${ch2Unlocked ? 'unlocked is-ch2-open' : 'is-ch2-locked'}" d="${dUp}" />
      `);
    }
  } else {
    // Chapter 2: Entry road coming up from Chapter 1 at the bottom edge into Gate of Shattered Oaths
    const gate = byId.get('gate-of-oaths');
    if (gate) {
      const dEntry = `M ${gate.mapPos.x} 100 L ${gate.mapPos.x} ${gate.mapPos.y}`;
      roads.push(`
        <path class="map-road-shadow" d="${dEntry}" />
        <path class="map-road-ink unlocked" d="${dEntry}" />
      `);
    }
  }

  const nodesHtml = renderDungeons
    .map((d) => {
      const unlocked = isUnlocked(d.unlock, profile);
      const cleared = clearedSet.has(d.id);
      const isSel = d.id === selected.id;
      const isCenter = d.id === 'whispering-crypt';
      const iconName = !unlocked ? 'lock' : d.icon || (d.boss ? 'crown' : 'swords');
      const sealInfo = STORY_SEALS.find((s) => s.dungeonId === d.id);
      const sealClaimed = Boolean(sealInfo && defeatedBossSet.has(sealInfo.bossId));
      const relicInfo = d.relicRewardId ? CHAPTER2_RELICS.find((r) => r.id === d.relicRewardId) : null;
      const relicClaimed = Boolean(relicInfo && defeatedBossSet.has(relicInfo.bossId));

      let cornerBadge = '';
      if (sealClaimed) {
        cornerBadge = `<span class="map-cleared-seal is-story-seal" title="${esc(sealInfo.name)} Reclaimed">${iconSvg('sparkle', 'seal-ico')}</span>`;
      } else if (relicClaimed) {
        cornerBadge = `<span class="map-cleared-seal is-story-seal" title="${esc(relicInfo.name)} Claimed">${iconSvg('sparkle', 'seal-ico')}</span>`;
      } else if (cleared) {
        cornerBadge = `<span class="map-cleared-seal" title="Cleared">${iconSvg('check', 'seal-ico')}</span>`;
      } else if (sealInfo && unlocked) {
        cornerBadge = `<span class="map-reward-seal" title="Guards ${esc(sealInfo.name)}">${iconSvg('crown', 'seal-ico')}</span>`;
      } else if (d.isOptional && unlocked) {
        cornerBadge = `<span class="map-reward-seal is-relic-badge" title="Special Relic Boss">${iconSvg('sparkle', 'seal-ico')}</span>`;
      } else if (d.hasReward && unlocked) {
        cornerBadge = `<span class="map-reward-seal" title="Completion Reward Available">${iconSvg('gift', 'seal-ico')}</span>`;
      }

      const labelTop = d.id === 'hollowed-causeway';
      return `
        <button
          type="button"
          class="map-node ${isCenter ? 'is-center' : ''} ${d.isOptional ? 'is-optional' : ''} ${labelTop ? 'label-top' : ''} ${isSel ? 'selected' : ''} ${unlocked ? '' : 'locked'} ${cleared ? 'cleared' : ''}"
          style="left:${d.mapPos.x}%; top:${d.mapPos.y}%; --node-accent:${d.accent};"
          data-dungeon-id="${esc(d.id)}"
          aria-label="${esc(d.name)}"
        >
          ${iconSvg(iconName, 'map-node-svg')}
          ${cornerBadge}
          <span class="map-node-label">${esc(d.name)}</span>
        </button>
      `;
    })
    .join('');

  const bgSrc = chapterNum === 2 ? './assets/art/map-chapter2.webp' : './assets/art/map-realm.webp';

  let chapterNavHtml = '';
  if (chapterNum === 1) {
    chapterNavHtml = ch2Unlocked
      ? `<button type="button" class="map-travel-arrow is-up" data-switch-chapter="2" aria-label="Travel North to Chapter 2" title="Travel North to Chapter 2">
           <svg viewBox="0 0 40 36" aria-hidden="true">
             <path d="M8 21 L20 9 L32 21" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
             <path d="M12 29 L20 21 L28 29" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
           </svg>
         </button>`
      : `<div class="chapter-locked-pill" title="Defeat The Crimson Scoundrel atop Obsidian Throne to unlock Chapter 2">
           ${iconSvg('lock', 'inline-ico')}
           <span>Chapter 2 · Locked</span>
         </div>`;
  } else {
    chapterNavHtml = `
      <div class="chapter-title-pill">Chapter 2 · The Eclipse Road</div>
      <button type="button" class="map-travel-arrow is-down" data-switch-chapter="1" aria-label="Travel South to Chapter 1" title="Travel South to Chapter 1">
        <svg viewBox="0 0 40 36" aria-hidden="true">
          <path d="M12 7 L20 15 L28 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
          <path d="M8 15 L20 27 L32 15" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    `;
  }

  return `
    <div class="map-chapter-pane" data-chapter-pane="${chapterNum}">
      <img class="map-bg-img" src="${bgSrc}" alt="" aria-hidden="true" />
      <svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${roads.join('')}
      </svg>
      ${nodesHtml}
      ${chapterNavHtml}
    </div>
  `;
}

export function renderMapView({
  container,
  profile,
  activeChapter = 1,
  selectedDungeonId,
  endlessDifficulty = 'adventurer',
  seedValue,
  activeRun,
  onSelectDungeon,
  onSwitchChapter,
  onSelectEndlessDiff,
  onChangeSeed,
  onCopySeed,
  onRerollSeed,
  onStartDungeon,
  onResumeRun,
  onOpenMenu,
  onInspectDetails,
  onOpenEndlessBoard,
  onOpenDailyDeal,
  onOpenWeeklyBounties,
  onOpenArchetypes,
  onOpenVesper,
}) {
  const clearedSet = new Set(profile.clearedDungeonIds || []);
  const defeatedBossSet = new Set(profile.bossesDefeated || []);
  const ch2Unlocked = isChapter2Unlocked(profile);
  const currentChapter = activeChapter === 2 && ch2Unlocked ? 2 : 1;
  const sealsReclaimed = STORY_SEALS.filter((s) => defeatedBossSet.has(s.bossId)).length;
  const relicsClaimed = CHAPTER2_RELICS.filter((r) => defeatedBossSet.has(r.bossId)).length;
  const relics = getActiveLoreRelics(profile);
  const selected = DUNGEONS.find((d) => d.id === selectedDungeonId) || DUNGEONS[0];
  const selectedUnlocked = isUnlocked(selected.unlock, profile);
  const selectedCleared = clearedSet.has(selected.id);

  const todayDone = (profile.dailyDealsCompleted || []).includes(getTodayUtcKey());
  const wbWeek = getIsoWeekKey();
  const wbList = getWeeklyBounties(wbWeek);
  const wbDoneSet = new Set(profile.weeklyBounties?.weekKey === wbWeek ? profile.weeklyBounties.completed || [] : []);
  const wbDoneCount = wbList.filter((b) => wbDoneSet.has(b.id)).length;
  const wbAllDone = wbDoneCount >= 3;
  const lvProg = getLevelProgress(profile.xp || 0);
  const unspentSp = getUnspentSkillPoints(profile);
  const portrait = getKnavePortrait(profile.selectedPortrait);
  const dailyUnlocked = isDailyUnlocked(profile);
  const skillsUnlocked = isSkillsUnlocked(profile);
  const equippedSkillCount = (Array.isArray(profile.equippedSkills) ? profile.equippedSkills : []).slice(0, lvProg.maxActiveSlots).length;
  const dailyBtnHtml = dailyUnlocked
    ? `<button type="button" class="metal-btn map-daily-btn ${todayDone ? 'is-done' : ''}" data-action="open-daily" title="Universal Daily Deal">${iconSvg(
        todayDone ? 'check' : 'sun',
        'inline-ico'
      )}<span>Daily</span></button>`
    : '';
  const weeklyBtnHtml = dailyUnlocked
    ? `<button type="button" class="metal-btn map-weekly-btn ${wbAllDone ? 'is-done' : ''}" data-action="open-weekly" title="Weekly Bounties (${wbDoneCount}/3)">${iconSvg(
        wbAllDone ? 'check' : 'flame',
        'inline-ico'
      )}<span>${wbDoneCount}/3</span></button>`
    : '';

  const resumeBtnHtml =
    activeRun && activeRun.status === 'playing'
      ? `<button type="button" class="resume-pill" data-action="resume">${iconSvg('play', 'inline-ico')} Resume (HP ${activeRun.hp})</button>`
      : '';

  const selectedSeal = STORY_SEALS.find((s) => s.dungeonId === selected.id);
  const selectedSealClaimed = Boolean(selectedSeal && defeatedBossSet.has(selectedSeal.bossId));
  const selectedRelic = selected.relicRewardId
    ? CHAPTER2_RELICS.find((r) => r.id === selected.relicRewardId)
    : null;
  const selectedRelicClaimed = Boolean(selectedRelic && defeatedBossSet.has(selectedRelic.bossId));

  // Compact single-row status chips (tap any chip to open the full Dungeon Details sheet!)
  const chips = [];
  if (selectedSeal) {
    chips.push(`
      <button type="button" class="detail-chip ${selectedSealClaimed ? 'is-done' : 'is-gold'}" data-action="inspect-details" title="View Seal details">
        ${iconSvg(selectedSealClaimed ? 'check' : selectedSeal.icon, 'inline-ico')}
        <span>${selectedSealClaimed ? 'Seal Claimed' : esc(selectedSeal.name)}</span>
      </button>
    `);
  } else if (selectedRelic) {
    chips.push(`
      <button type="button" class="detail-chip ${selectedRelicClaimed ? 'is-done' : 'is-relic'}" data-action="inspect-details" title="View Special Relic details">
        ${iconSvg(selectedRelicClaimed ? 'check' : selectedRelic.icon, 'inline-ico')}
        <span>${selectedRelicClaimed ? 'Relic Active' : esc(selectedRelic.name)}</span>
      </button>
    `);
  }

  if (selected.isEndless) {
    const activeDiff = profile.puristMode ? 'purist' : endlessDifficulty || 'adventurer';
    const board = (Array.isArray(profile.endlessLeaderboard) ? profile.endlessLeaderboard : [])
      .filter((row) => (row.difficulty || 'adventurer') === activeDiff)
      .sort((a, b) => (b.score || 0) - (a.score || 0));
    const topScore = board.length > 0 ? Number(board[0].score || 0).toLocaleString() : null;
    chips.push(`
      <button type="button" class="detail-chip is-gold" data-action="open-endless-board" title="View Endless Leaderboard">
        ${iconSvg('trophy', 'inline-ico')}
        <span>${topScore ? `Leaderboard · ${topScore}` : 'Leaderboard'}</span>
      </button>
    `);
  } else {
    if (!selectedUnlocked) {
      chips.push(`
        <button type="button" class="detail-chip is-locked" data-action="inspect-details" title="View unlock requirement">
          ${iconSvg('lock', 'inline-ico')}
          <span>${esc(getUnlockProgressText(selected.unlock, profile))}</span>
        </button>
      `);
    } else if (selected.hasReward) {
      chips.push(`
        <button type="button" class="detail-chip ${selectedCleared ? 'is-muted' : 'is-gold'}" data-action="inspect-details" title="View Completion Reward">
          ${iconSvg(selectedCleared ? 'check' : 'gift', 'inline-ico')}
          <span>${selectedCleared ? 'Reward Claimed' : 'Reward'}</span>
        </button>
      `);
    }
  }

  const blessingCount =
    !profile.puristMode && !selected.isTutorial
      ? (relics.hasSilentBell ? 1 : 0) + (relics.hasFirstWhetstone ? 1 : 0)
      : 0;
  if (blessingCount > 0) {
    chips.push(
      selected.isEndless
        ? `<button type="button" class="detail-chip is-rift" data-action="inspect-details" title="Rift Interference">
             ${iconSvg('sparkle', 'inline-ico')}
             <span>Rift Field</span>
           </button>`
        : `<button type="button" class="detail-chip is-relic" data-action="inspect-details" title="View Active Blessings">
             ${iconSvg('sparkle', 'inline-ico')}
             <span>${blessingCount} Blessing${blessingCount === 1 ? '' : 's'}</span>
           </button>`
    );
  }

  if (!profile.puristMode && !selected.isTutorial && skillsUnlocked) {
    chips.unshift(`
      <button type="button" class="detail-chip is-arch-picker" data-action="open-skills" title="Equip Knave Skills">
        ${iconSvg('sparkle', 'inline-ico')}
        <span class="arch-picker-kicker">Skills:</span>
        <span class="arch-picker-name">${equippedSkillCount}/${lvProg.maxActiveSlots}</span>
        ${unspentSp > 0 ? `<span class="skill-sp-dot" title="${unspentSp} Unspent Skill Point${unspentSp > 1 ? 's' : ''}">${unspentSp}</span>` : ''}
        <span class="arch-picker-caret" aria-hidden="true">▾</span>
      </button>
    `);
  }

  const chipsRowHtml =
    chips.length > 0
      ? `<div class="detail-chips-row">${chips.join('')}</div>`
      : '';

  const layerCh2 = buildChapterLayer(2, { profile, selected, clearedSet, defeatedBossSet, ch2Unlocked });
  const layerCh1 = buildChapterLayer(1, { profile, selected, clearedSet, defeatedBossSet, ch2Unlocked });

  const vesperHasNews = hasVesperNews(profile);
  const vesperBtnHtml = `
    <button
      type="button"
      class="map-vesper-btn ${vesperHasNews ? 'has-news' : ''}"
      data-action="open-vesper"
      aria-label="Speak with Vesper the Scribe"
      title="Speak with Vesper the Scribe"
    >
      ${vesperHasNews ? '<span class="vesper-speech-bubble" aria-hidden="true">!</span>' : ''}
      <span class="map-vesper-ico">${iconSvg('book', 'inline-ico')}</span>
      <span class="map-vesper-lbl">Vesper</span>
    </button>
  `;

  container.innerHTML = `
    <div class="map-banner">
      <div class="map-stats">
        <div><strong>${profile.dungeonsCleared || 0}</strong>Cleared</div>
        ${
          currentChapter === 2
            ? `<div><strong>${relicsClaimed}/${CHAPTER2_RELICS.length}</strong>Relics</div>`
            : `<div><strong>${sealsReclaimed}/${STORY_SEALS.length}</strong>Seals</div>`
        }
        <div><strong>${profile.bestScore !== null ? profile.bestScore : '—'}</strong>Best</div>
      </div>
      <div style="display:flex; align-items:center; gap:5px;">
        ${dailyBtnHtml}
        ${weeklyBtnHtml}
        <button type="button" class="portrait-menu-btn map-menu-btn ${unspentSp > 0 ? 'has-sp' : ''}" data-action="open-menu" aria-label="Open Knave Menu (Level ${lvProg.level})" title="Knave Menu · Lv. ${lvProg.level}">
          <img class="portrait-menu-img" src="${esc(portrait.src)}" alt="" />
          <span class="portrait-lv-badge">${lvProg.level}</span>
          ${unspentSp > 0 ? `<span class="portrait-sp-pip" aria-hidden="true"></span>` : ''}
        </button>
      </div>
    </div>

    <div class="map-canvas-wrap">
      <div class="map-slider-track ${currentChapter === 2 ? 'is-ch2' : 'is-ch1'}">
        ${layerCh2}
        ${layerCh1}
      </div>
      ${vesperBtnHtml}
      ${resumeBtnHtml}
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
      ${chipsRowHtml}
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

  container.querySelectorAll('[data-switch-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextCh = Number(btn.dataset.switchChapter);
      const track = container.querySelector('.map-slider-track');
      if (track) {
        track.classList.toggle('is-ch2', nextCh === 2);
        track.classList.toggle('is-ch1', nextCh !== 2);
      }
      if (onSwitchChapter) {
        setTimeout(() => onSwitchChapter(nextCh), 420);
      }
    });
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

  container.querySelectorAll('[data-action="inspect-details"]').forEach((btn) => {
    btn.addEventListener('click', () => onInspectDetails && onInspectDetails(selected));
  });

  const boardBtn = container.querySelector('[data-action="open-endless-board"]');
  if (boardBtn && onOpenEndlessBoard) {
    boardBtn.addEventListener('click', () => onOpenEndlessBoard());
  }

  const dailyBtn = container.querySelector('[data-action="open-daily"]');
  if (dailyBtn && onOpenDailyDeal) {
    dailyBtn.addEventListener('click', () => onOpenDailyDeal());
  }

  const weeklyBtn = container.querySelector('[data-action="open-weekly"]');
  if (weeklyBtn && onOpenWeeklyBounties) {
    weeklyBtn.addEventListener('click', () => onOpenWeeklyBounties());
  }

  const skillsBtn = container.querySelector('[data-action="open-skills"]');
  if (skillsBtn && onOpenArchetypes) {
    skillsBtn.addEventListener('click', () => onOpenArchetypes());
  }

  const vesperBtn = container.querySelector('[data-action="open-vesper"]');
  if (vesperBtn && onOpenVesper) {
    vesperBtn.addEventListener('click', () => onOpenVesper());
  }
}
