// Dual-Chapter Cartographic Dungeon Realm Map View (Chapter 1 <-> Chapter 2 Smooth Vertical Slide)
import {
  DUNGEONS,
  ENDLESS_DIFFICULTIES,
  getEndlessDifficulty,
  isUnlocked,
  getUnlockProgressText,
  isChapter2Unlocked,
  isChapter3Unlocked,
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
import {
  isSovereignSealsUnlocked,
  getSovereignSealByLevel,
  getHighestClearedSeal,
} from '../data/sovereignSeals.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

const MAP_NODE_ART = {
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
  'citadel-first-deal': './assets/art/place-citadel-first-deal.webp',
  'gilded-opera': './assets/art/place-opera.webp',
  'ashen-mint': './assets/art/place-ashen-mint.webp',
  'hall-of-mirrors': './assets/art/place-hall-of-mirrors.webp',
  'amber-menagerie': './assets/art/place-amber-menagerie.webp',
  'sanguine-conservatory': './assets/art/place-sanguine-conservatory.webp',
  'cinder-cathedral': './assets/art/place-cinder-cathedral.webp',
  'croupier-table': './assets/art/place-croupier.webp',
};

const VESPER_CAMPS = {
  1: { x: 22, y: 59, label: 'Vesper’s Camp', anchorId: 'whispering-crypt' },
  2: { x: 20, y: 80, label: 'Vesper’s Cart', anchorId: 'gate-of-oaths' },
  3: { x: 20, y: 84, label: 'Vesper’s Alcove', anchorId: 'gilded-opera' },
};

function buildChapterLayer(chapterNum, { profile, selected, clearedSet, defeatedBossSet, ch2Unlocked, ch3Unlocked, vesperHasNews }) {
  const chapterDungeons = DUNGEONS.filter((d) => (d.chapter || 1) === chapterNum);
  const byId = new Map(chapterDungeons.map((d) => [d.id, d]));

  // Also include standalone Unbound Rift on Chapter 2 & Chapter 3 in the top-right corner!
  const renderDungeons =
    chapterNum >= 2
      ? [
          ...chapterDungeons,
          ...DUNGEONS.filter((d) => d.id === 'infinite-abyss').map((d) => ({
            ...d,
            mapPos: { x: 84, y: 18 },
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
  } else if (chapterNum === 2) {
    // Chapter 2: Entry road coming up from Chapter 1 into Gate of Shattered Oaths
    const gate = byId.get('gate-of-oaths');
    if (gate) {
      const dEntry = `M ${gate.mapPos.x} 100 L ${gate.mapPos.x} ${gate.mapPos.y}`;
      roads.push(`
        <path class="map-road-shadow" d="${dEntry}" />
        <path class="map-road-ink unlocked" d="${dEntry}" />
      `);
    }
    // Chapter 2 -> Chapter 3 mountain pass winding east beneath The Unbound Rift (stays on the terrain!)
    const citadel = byId.get('citadel-first-deal');
    if (citadel) {
      const dUpCh3 = `M ${citadel.mapPos.x} ${citadel.mapPos.y} Q 66 28 80 31 T 100 30`;
      roads.push(`
        <path class="map-road-shadow" d="${dUpCh3}" />
        <path class="map-road-ink map-road-ch2 ${ch3Unlocked ? 'unlocked is-ch2-open' : 'is-ch2-locked'}" d="${dUpCh3}" />
      `);
    }
  } else if (chapterNum === 3) {
    // Chapter 3: Entry road coming up from Chapter 2 into The Gilded Opera
    const opera = byId.get('gilded-opera');
    if (opera) {
      const dEntry3 = `M ${opera.mapPos.x} 100 L ${opera.mapPos.x} ${opera.mapPos.y}`;
      roads.push(`
        <path class="map-road-shadow" d="${dEntry3}" />
        <path class="map-road-ink unlocked" d="${dEntry3}" />
      `);
    }
  }

  // Subtle dotted lantern footpath connecting Vesper's camp to the chapter's starting road
  const camp = VESPER_CAMPS[chapterNum];
  const campAnchor = camp ? byId.get(camp.anchorId) : null;
  if (camp && campAnchor?.mapPos) {
    const ax = campAnchor.mapPos.x;
    const ay = campAnchor.mapPos.y;
    const dCamp = `M ${camp.x} ${camp.y} Q ${(camp.x + ax) / 2} ${(camp.y + ay) / 2 - 2} ${ax} ${ay}`;
    roads.push(`
      <path class="map-road-shadow" d="${dCamp}" />
      <path class="map-road-vesper" d="${dCamp}" />
    `);
  }

  const vesperNodeHtml = camp
    ? `
      <button
        type="button"
        class="map-node has-node-art map-node-vesper ${vesperHasNews ? 'has-news' : ''}"
        style="left:${camp.x}%; top:${camp.y}%; --node-accent:#f2b44c;"
        data-action="open-vesper"
        aria-label="${esc(camp.label)} — Speak with Vesper the Scribe"
        title="${esc(camp.label)} — Speak with Vesper the Scribe"
      >
        <img class="map-node-art-img map-vesper-node-img" src="./assets/art/vesper-portrait.webp" alt="" loading="lazy" />
        ${vesperHasNews ? '<span class="vesper-speech-bubble map-vesper-node-pip" aria-hidden="true">!</span>' : ''}
        <span class="map-node-label map-vesper-node-label">${esc(camp.label)}</span>
      </button>
    `
    : '';

  const nodesHtml =
    vesperNodeHtml +
    renderDungeons
    .map((d) => {
      const unlocked = isUnlocked(d.unlock, profile);
      const cleared = clearedSet.has(d.id);
      const isGilded = Array.isArray(profile?.gildedDungeonIds) && profile.gildedDungeonIds.includes(d.id);
      const isSel = d.id === selected.id;
      const isCenter =
        d.id === 'whispering-crypt' ||
        d.id === 'obsidian-throne' ||
        d.id === 'citadel-first-deal' ||
        d.id === 'croupier-table';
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
      const gildedBadgeHtml = isGilded
        ? `<span class="map-gilded-crest" title="Gilded · Shrineless Clear">★</span>`
        : '';
      const nodeArt = MAP_NODE_ART[d.id] || '';
      const nodeVisual = nodeArt
        ? `<img class="map-node-art-img" src="${nodeArt}" alt="" loading="lazy" />${
            !unlocked ? `<span class="map-node-lock-veil">${iconSvg('lock', 'map-node-svg')}</span>` : ''
          }${gildedBadgeHtml}`
        : `${iconSvg(iconName, 'map-node-svg')}${gildedBadgeHtml}`;
      return `
        <button
          type="button"
          class="map-node ${nodeArt ? 'has-node-art' : ''} ${isCenter ? 'is-center' : ''} ${d.isOptional ? 'is-optional' : ''} ${labelTop ? 'label-top' : ''} ${isSel ? 'selected' : ''} ${unlocked ? '' : 'locked'} ${cleared ? 'cleared' : ''}"
          style="left:${d.mapPos.x}%; top:${d.mapPos.y}%; --node-accent:${d.accent};"
          data-dungeon-id="${esc(d.id)}"
          aria-label="${esc(d.name)}"
        >
          ${nodeVisual}
          ${cornerBadge}
          <span class="map-node-label">${esc(d.name)}</span>
        </button>
      `;
    })
    .join('');

  const bgSrc =
    chapterNum === 3
      ? './assets/art/map-chapter3.webp'
      : chapterNum === 2
      ? './assets/art/map-chapter2.webp'
      : './assets/art/map-realm.webp';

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
  } else if (chapterNum === 2) {
    const ch3Nav = ch3Unlocked
      ? `<button type="button" class="map-travel-arrow is-up" data-switch-chapter="3" aria-label="Travel North to Chapter 3: The Burned Court" title="Travel North to Chapter 3">
           <svg viewBox="0 0 40 36" aria-hidden="true">
             <path d="M8 21 L20 9 L32 21" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
             <path d="M12 29 L20 21 L28 29" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
           </svg>
         </button>`
      : `<div class="chapter-locked-pill" title="Defeat The Dealer of Fates in Citadel of the First Deal to unlock Chapter 3">
           ${iconSvg('lock', 'inline-ico')}
           <span>Chapter 3 · Locked</span>
         </div>`;
    chapterNavHtml = `
      ${ch3Nav}
      <div class="chapter-title-pill" style="top:auto; bottom:54px;">Chapter 2 · The Eclipse Road</div>
      <button type="button" class="map-travel-arrow is-down" data-switch-chapter="1" aria-label="Travel South to Chapter 1" title="Travel South to Chapter 1">
        <svg viewBox="0 0 40 36" aria-hidden="true">
          <path d="M12 7 L20 15 L28 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
          <path d="M8 15 L20 27 L32 15" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    `;
  } else {
    chapterNavHtml = `
      <div class="chapter-title-pill">Chapter 3 · The Burned Court</div>
      <button type="button" class="map-travel-arrow is-down" data-switch-chapter="2" aria-label="Travel South to Chapter 2" title="Travel South to Chapter 2">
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
  selectedSovereignSeal = 0,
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
  onOpenSovereignSeals,
  onToggleMute,
}) {
  const clearedSet = new Set(profile.clearedDungeonIds || []);
  const defeatedBossSet = new Set(profile.bossesDefeated || []);
  const ch2Unlocked = isChapter2Unlocked(profile);
  const ch3Unlocked = isChapter3Unlocked(profile);
  const currentChapter = activeChapter === 3 && ch3Unlocked ? 3 : activeChapter === 2 && ch2Unlocked ? 2 : 1;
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

const CHAPTER_TRAVEL_ROUTES = {
  '1-2': {
    art: './assets/art/place-gate-of-oaths.webp',
    kicker: 'TRAVELING NORTH',
    title: 'Chapter II · The Eclipse Road',
    sub: 'Ascending the snowbound pass toward the eclipsed peaks…',
  },
  '2-3': {
    art: './assets/art/place-citadel-first-deal.webp',
    kicker: 'CROSSING THE PASS',
    title: 'Chapter III · The Burned Court',
    sub: 'Descending beyond the Citadel into the velvet-scarred halls…',
  },
  '3-2': {
    art: './assets/art/place-hollowed-causeway.webp',
    kicker: 'RETURNING WEST',
    title: 'Chapter II · The Eclipse Road',
    sub: 'Retracing the mountain pass back along the Eclipse Road…',
  },
  '2-1': {
    art: './assets/art/place-crypt.webp',
    kicker: 'RETURNING SOUTH',
    title: 'Chapter I · The Shattered Crossroads',
    sub: 'Descending from the frostbound heights to the Crossroads…',
  },
};

function showChapterTravelInterlude(fromCh, toCh, portraitSrc, onSwap) {
  const existing = document.getElementById('map-travel-overlay');
  if (existing) existing.remove();
  const route = CHAPTER_TRAVEL_ROUTES[`${fromCh}-${toCh}`] || {
    art: './assets/art/place-gate-of-oaths.webp',
    kicker: 'TRAVELING',
    title: `Chapter ${toCh === 3 ? 'III' : toCh === 2 ? 'II' : 'I'}`,
    sub: 'Charting the next realm…',
  };
  const overlay = document.createElement('div');
  overlay.id = 'map-travel-overlay';
  overlay.className = 'map-travel-overlay';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  overlay.innerHTML = `
    <div class="mto-card">
      <div class="mto-art-wrap">
        <img class="mto-art" src="${esc(route.art)}" alt="" />
        <div class="mto-art-vignette"></div>
        <div class="mto-portrait-badge">
          <img src="${esc(portraitSrc)}" alt="" />
        </div>
      </div>
      <div class="mto-copy">
        <span class="mto-kicker">${esc(route.kicker)}</span>
        <strong class="mto-title">${esc(route.title)}</strong>
        <p class="mto-sub">${esc(route.sub)}</p>
        <div class="mto-bar" aria-hidden="true"><span></span></div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('is-visible'));
  setTimeout(() => {
    if (onSwap) onSwap();
  }, 240);
  setTimeout(() => {
    overlay.classList.remove('is-visible');
    setTimeout(() => overlay.remove(), 300);
  }, 760);
}

  const vesperHasNews = hasVesperNews(profile);
  const sealsUnlocked = isSovereignSealsUnlocked(profile) && !profile.puristMode;
  const activeSealObj = selectedSovereignSeal > 0 ? getSovereignSealByLevel(selectedSovereignSeal) : null;
  const highestSeal = getHighestClearedSeal(profile);
  const sealScrollBtnHtml = sealsUnlocked
    ? `<button type="button" class="map-seal-scroll-btn ${activeSealObj ? 'is-active' : ''}" data-action="open-seals" title="Sovereign Seals Decree" aria-label="Sovereign Seals Decree">
         ${iconSvg('crown', 'inline-ico')}
         <span>${activeSealObj ? `Seal ${activeSealObj.roman}` : 'Seals'}</span>
       </button>`
    : '';

  // Render ONLY the active chapter in the DOM (cuts mobile GPU VRAM & DOM weight by 66%!)
  const activeLayer = buildChapterLayer(currentChapter, {
    profile,
    selected,
    clearedSet,
    defeatedBossSet,
    ch2Unlocked,
    ch3Unlocked,
    vesperHasNews,
  });

  const selArt = MAP_NODE_ART[selected.id] || './assets/art/place-crypt.webp';
  const selUnlocked = isUnlocked(selected.unlock, profile);
  const selCleared = clearedSet.has(selected.id);
  const chapterTitle =
    currentChapter === 3
      ? 'Chapter III · The Burned Court'
      : currentChapter === 2
      ? 'Chapter II · The Eclipse Road'
      : 'Chapter I · The Shattered Deck';
  const tabletCompanionHtml = `
    <aside class="map-tablet-companion" aria-label="Realm Atlas Companion">
      <div class="mtc-hero">
        <img class="mtc-hero-img" src="${esc(selArt)}" alt="" />
        <div class="mtc-hero-scrim"></div>
        <div class="mtc-hero-copy">
          <span class="mtc-kicker">${esc(chapterTitle)}</span>
          <h2 class="mtc-title">${esc(selected.name)}</h2>
          <span class="mtc-sub">${esc(selected.subtitle)} · ${esc(selected.difficultyLabel)}</span>
        </div>
      </div>
      <div class="mtc-body">
        <p class="mtc-desc">${esc(selected.description)}</p>
        <div class="mtc-actions">
          <button type="button" class="primary-btn" data-dungeon-id="${esc(selected.id)}">
            ${selUnlocked ? (selCleared ? 'Inspect / Descend Again' : 'Inspect & Descend') : 'Inspect Locked Realm'}
          </button>
          <div class="mtc-quick-grid">
            <button type="button" class="metal-btn" data-action="open-vesper">
              ${iconSvg('book', 'btn-ico')} Vesper’s Camp${vesperHasNews ? ' (!)' : ''}
            </button>
            <button type="button" class="metal-btn" data-action="open-menu">
              ${iconSvg('sparkle', 'btn-ico')} Knave &amp; Skills${unspentSp > 0 ? ` (${unspentSp} SP)` : ''}
            </button>
            ${
              sealsUnlocked
                ? `<button type="button" class="metal-btn ${activeSealObj ? 'is-seal-on' : ''}" data-action="open-seals">
                     ${iconSvg('crown', 'btn-ico')} ${activeSealObj ? `Seal ${activeSealObj.roman} Active` : `Sovereign Seals (${highestSeal}/10)`}
                   </button>`
                : ''
            }
          </div>
        </div>
        <div class="mtc-hint">Tap any vault on the World Map to inspect &amp; enter it on this half.</div>
      </div>
    </aside>
  `;

  const isAudioMuted = profile.soundEnabled === false && profile.musicEnabled === false;
  const mapMuteBtnHtml = `<button type="button" class="map-mute-btn ${isAudioMuted ? 'is-muted' : ''}" data-action="toggle-map-mute" title="${isAudioMuted ? 'Unmute Sound & Music' : 'Mute Sound & Music'}" aria-label="${isAudioMuted ? 'Unmute Sound & Music' : 'Mute Sound & Music'}">${iconSvg(isAudioMuted ? 'soundOff' : 'soundOn', 'inline-ico')}</button>`;

  container.innerHTML = `
    <div class="map-left-col">
      <div class="map-canvas-wrap map-canvas-full">
        <div class="map-single-pane">
          ${activeLayer}
        </div>
        ${mapMuteBtnHtml}
        ${sealScrollBtnHtml}
        ${resumeBtnHtml}
      </div>

      <div class="map-banner map-banner-dock">
        <button type="button" class="portrait-menu-btn map-menu-btn ${unspentSp > 0 ? 'has-sp' : ''}" data-action="open-menu" aria-label="Open Knave Menu (Level ${lvProg.level})" title="Knave Menu · Lv. ${lvProg.level}">
          <img class="portrait-menu-img" src="${esc(portrait.src)}" alt="" />
          <span class="portrait-lv-badge">${lvProg.level}</span>
          ${
            unspentSp > 0
              ? `<span class="portrait-sp-pips" aria-hidden="true">${
                  unspentSp <= 5
                    ? '<span class="portrait-sp-dot"></span>'.repeat(unspentSp)
                    : `<span class="portrait-sp-count">${unspentSp}</span>`
                }</span>`
              : ''
          }
        </button>
        <div class="map-stats">
          <div><strong>${profile.dungeonsCleared || 0}</strong>Cleared</div>
          ${
            currentChapter === 2
              ? `<div><strong>${relicsClaimed}/${CHAPTER2_RELICS.length}</strong>Relics</div>`
              : `<div><strong>${sealsReclaimed}/${STORY_SEALS.length}</strong>Seals</div>`
          }
          <div><strong>${profile.bestScore !== null ? profile.bestScore : '—'}</strong>Best</div>
        </div>
        <div class="map-banner-actions">
          ${dailyBtnHtml}
          ${weeklyBtnHtml}
        </div>
      </div>
    </div>
    ${tabletCompanionHtml}
  `;

  container.querySelectorAll('[data-dungeon-id]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectDungeon(btn.dataset.dungeonId));
  });

  container.querySelectorAll('[data-switch-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextCh = Number(btn.dataset.switchChapter);
      if (!onSwitchChapter || nextCh === currentChapter) return;
      showChapterTravelInterlude(currentChapter, nextCh, portrait.src, () => {
        onSwitchChapter(nextCh);
      });
    });
  });

  const resumeBtn = container.querySelector('[data-action="resume"]');
  if (resumeBtn) {
    resumeBtn.addEventListener('click', () => onResumeRun());
  }

  const menuBtn = container.querySelector('[data-action="open-menu"]');
  if (menuBtn && onOpenMenu) {
    menuBtn.addEventListener('click', () => onOpenMenu());
  }

  const dailyBtn = container.querySelector('[data-action="open-daily"]');
  if (dailyBtn && onOpenDailyDeal) {
    dailyBtn.addEventListener('click', () => onOpenDailyDeal());
  }

  const weeklyBtn = container.querySelector('[data-action="open-weekly"]');
  if (weeklyBtn && onOpenWeeklyBounties) {
    weeklyBtn.addEventListener('click', () => onOpenWeeklyBounties());
  }

  if (onOpenVesper) {
    container.querySelectorAll('[data-action="open-vesper"]').forEach((btn) => {
      btn.addEventListener('click', () => onOpenVesper());
    });
  }

  if (onOpenSovereignSeals) {
    container.querySelectorAll('[data-action="open-seals"]').forEach((btn) => {
      btn.addEventListener('click', () => onOpenSovereignSeals());
    });
  }

  if (onToggleMute) {
    const muteBtn = container.querySelector('[data-action="toggle-map-mute"]');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => onToggleMute());
    }
  }

  container.querySelectorAll('[data-action="open-menu"]').forEach((btn) => {
    if (btn !== menuBtn && onOpenMenu) {
      btn.addEventListener('click', () => onOpenMenu());
    }
  });

  // Press & Hold on empty map terrain to hide orbs/paths/UI and admire the painted world map
  const mapWrap = container.querySelector('.map-canvas-wrap');
  if (mapWrap) {
    let holdTimer = null;
    let startX = 0;
    let startY = 0;
    const stopPeek = () => {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      mapWrap.classList.remove('is-peeking-map');
    };
    mapWrap.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, .map-node, .chapter-locked-pill')) return;
      startX = e.clientX;
      startY = e.clientY;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        mapWrap.classList.add('is-peeking-map');
      }, 220);
    });
    mapWrap.addEventListener('pointermove', (e) => {
      if (!holdTimer) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 12) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
    });
    mapWrap.addEventListener('pointerup', stopPeek);
    mapWrap.addEventListener('pointercancel', stopPeek);
    mapWrap.addEventListener('pointerleave', stopPeek);
    mapWrap.addEventListener('contextmenu', (e) => {
      if (mapWrap.classList.contains('is-peeking-map') || holdTimer) {
        e.preventDefault();
      }
    });
  }
}
