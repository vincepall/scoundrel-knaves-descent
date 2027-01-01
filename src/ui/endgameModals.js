// Endgame Modals: Daily Deal + Calendar, Weekly Bounties, Knave Archetypes, Mastery Contracts & Career Stats
import { DUNGEONS, getDungeonById } from '../data/catalog.js';
import { CODEX_ENTRIES, getCodexRarity } from '../data/codexLore.js';
import { STORY_SEALS } from '../data/storyLore.js';
import { getPatronRank } from '../data/boons.js';
import { SKILLS, getSkillById, getLevelProgress } from '../data/skills.js';
import { WEAPON_STYLES } from '../data/weaponStyles.js';
import {
  SOVEREIGN_SEALS,
  isSovereignSealsUnlocked,
  getHighestClearedSeal,
  getSovereignSealByLevel,
  getSealTrialClearedIds,
  getWeaponStyleTierInfo,
} from '../data/sovereignSeals.js';
import {
  ARCHETYPES,
  isArchetypeUnlocked,
  MASTERY_CONTRACTS,
  getMasteryTarget,
  getIsoWeekKey,
  getWeeklyBounties,
  ensureWeeklyBountiesState,
} from '../data/endgame.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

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

  const featuredSkill = dailyConfig.isSundayShowcase && dailyConfig.featuredSkillId
    ? getSkillById(dailyConfig.featuredSkillId)
    : null;
  const showcaseHtml = featuredSkill
    ? `
      <div class="daily-showcase-box">
        <div class="daily-mod-kicker">${iconSvg(featuredSkill.icon || 'sparkle', 'inline-ico')} Sunday Skill Showcase: ${esc(featuredSkill.name)}</div>
        <p>${esc(featuredSkill.pro)} <span style="color:#e8a4ad;">(${esc(featuredSkill.con)})</span></p>
      </div>
    `
    : '';

  const fairNote = featuredSkill
    ? `Sunday Showcase! Every player worldwide plays today's exact seed with ${featuredSkill.name} active (even if not yet unlocked) and Campaign Relics suppressed.`
    : 'Every player worldwide gets the exact same shuffled deck and Pact today. Played with Classic Scoundrel rules and Campaign Relics suppressed for fair competition.';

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

export function renderArchetypesModal({ bodyEl, profile, selectedDungeonId = null, onSelectArchetype }) {
  const currentId = profile.selectedArchetype || 'scoundrel';
  const selectedDungeon = selectedDungeonId ? getDungeonById(selectedDungeonId) : null;
  const isTrackableDungeon = Boolean(selectedDungeon && !selectedDungeon.isTutorial && !selectedDungeon.isEndless);
  const clearMap = profile.dungeonArchetypeClears && typeof profile.dungeonArchetypeClears === 'object'
    ? profile.dungeonArchetypeClears
    : {};
  const dungeonClearedBy = isTrackableDungeon && Array.isArray(clearMap[selectedDungeon.id])
    ? clearMap[selectedDungeon.id]
    : [];
  const campaignDungeons = DUNGEONS.filter((d) => !d.isTutorial && !d.isEndless);
  const totalCampaign = campaignDungeons.length;

  const puristNote = profile.puristMode
    ? `<div class="music-muted-banner" role="status"><div class="music-muted-text">${iconSvg('shield', 'inline-ico')}<span>Purist Mode is active — class abilities are disabled until you switch back to Adventure Mode.</span></div></div>`
    : '';

  const dungeonBanner = isTrackableDungeon
    ? `<div class="arch-dungeon-banner">
         <div class="arch-dungeon-banner-left">
           ${iconSvg(selectedDungeon.icon || 'crown', 'inline-ico')}
           <span><strong>${esc(selectedDungeon.name)}</strong></span>
         </div>
         <span class="arch-dungeon-count">${dungeonClearedBy.length}/${ARCHETYPES.length} Classes Cleared</span>
       </div>`
    : '';

  const listHtml = ARCHETYPES.map((arch) => {
    const unlocked = isArchetypeUnlocked(arch, profile);
    const selected = arch.id === currentId;
    const clearedThis = isTrackableDungeon && dungeonClearedBy.includes(arch.id);
    const totalClearedByArch = campaignDungeons.filter(
      (d) => Array.isArray(clearMap[d.id]) && clearMap[d.id].includes(arch.id)
    ).length;

    const clearBadge = isTrackableDungeon
      ? `<div class="arch-clear-row">
           <span class="arch-clear-tag ${clearedThis ? 'is-cleared' : ''}">
             ${clearedThis ? `✓ Cleared ${esc(selectedDungeon.name)}` : `Not cleared: ${esc(selectedDungeon.name)}`}
           </span>
           <span class="arch-clear-tally">${totalClearedByArch}/${totalCampaign} Dungeons</span>
         </div>`
      : `<div class="arch-clear-row">
           <span class="arch-clear-tally">${totalClearedByArch}/${totalCampaign} Campaign Dungeons Cleared</span>
         </div>`;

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
            <span class="arch-title">${esc(arch.title)}</span>
          </div>
          ${
            unlocked
              ? `<div class="arch-pro">+ ${esc(arch.upside)}</div>
                 <div class="arch-con">− ${esc(arch.downside)}</div>
                 ${clearBadge}`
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
    ${dungeonBanner}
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
  const sealsUnlocked = isSovereignSealsUnlocked(profile);
  const tiers = [
    { id: 'all', label: 'All' },
    { id: 'weapons', label: 'Weapons' },
    ...(sealsUnlocked ? [{ id: 'seals', label: 'Seals' }] : []),
    { id: 'novice', label: 'Nov' },
    { id: 'adventurer', label: 'Adv' },
    { id: 'veteran', label: 'Vet' },
    { id: 'master', label: 'Mst' },
    { id: 'rift', label: 'Rift' },
  ];

  const filterByTier = (list, tierId) => {
    if (tierId === 'all') return list;
    if (tierId === 'weapons') return list.filter((c) => c.id.startsWith('c-style-'));
    if (tierId === 'seals') return list.filter((c) => c.id.startsWith('c-seal-'));
    return list.filter((c) => c.tier === tierId && !c.id.startsWith('c-style-') && !c.id.startsWith('c-seal-'));
  };

  const tierFiltered = filterByTier(MASTERY_CONTRACTS, activeTier);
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
      const bucket = filterByTier(MASTERY_CONTRACTS, t.id);
      const done = bucket.filter((c) => completed.has(c.id)).length;
      return `<button type="button" class="codex-filter-pill ${t.id === activeTier ? 'active' : ''}" data-contract-tier="${t.id}"><span>${t.label}</span> <span class="codex-pill-count">${done}/${bucket.length}</span></button>`;
    })
    .join('');

  const filtered = tierFiltered.filter((c) => {
    if (statusFilter === 'completed') return completed.has(c.id);
    if (statusFilter === 'uncompleted') return !completed.has(c.id);
    return true;
  });

  const renderContractRow = (c) => {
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
  };

  let rowsHtml = '';
  if (activeTier === 'seals' && sealsUnlocked) {
    const highestSeal = getHighestClearedSeal(profile);
    const sealCardsHtml = SOVEREIGN_SEALS.map((s) => {
      const clearedIds = getSealTrialClearedIds(profile, s.level);
      const isDone = highestSeal >= s.level || clearedIds.length >= s.trialDungeons.length;
      const isLocked = s.level > highestSeal + 1;
      const trialsHtml = s.trialDungeons
        .map((did) => {
          const d = getDungeonById(did);
          const done = isDone || clearedIds.includes(did);
          return `<span class="seal-trial-pill ${done ? 'is-done' : ''}">${done ? '✓ ' : ''}${esc(d?.name || did)}</span>`;
        })
        .join('');
      return `
        <div class="contract-row ${isDone ? 'is-done' : ''}" style="${isLocked ? 'opacity:0.55;' : ''}">
          <div class="contract-ico">${iconSvg(isDone ? 'check' : 'crown', 'inline-ico')}</div>
          <div class="contract-body">
            <div class="contract-head">
              <strong>Seal ${esc(s.roman)} · ${esc(s.name)}</strong>
              <span class="contract-tier-tag">${isDone ? 'CLEARED' : isLocked ? 'LOCKED' : `${clearedIds.length}/3`}</span>
            </div>
            <p>${esc(s.rule)}</p>
            <div class="seal-trial-row" style="margin-top:4px;">${trialsHtml}</div>
          </div>
        </div>
      `;
    }).join('');
    const sealContractsHtml = filtered.length > 0
      ? `<div class="contracts-group-head">Sovereign Seal Titles</div>${filtered.map(renderContractRow).join('')}`
      : '';
    rowsHtml = `${sealContractsHtml}<div class="contracts-group-head">Trial of Three Progress (${highestSeal}/10 Seals)</div>${sealCardsHtml}`;
  } else if (activeTier === 'weapons' && filtered.length > 0) {
    const stylePrefixMap = [
      { prefix: 'c-style-1h-', label: '1H Melee (Swords, Maces & Axes)' },
      { prefix: 'c-style-2h-', label: '2H Melee (Greatswords & Halberds)' },
      { prefix: 'c-style-daggers-', label: 'Daggers & Twin Blades' },
      { prefix: 'c-style-bows-', label: 'Bows & Longbows' },
      { prefix: 'c-style-crossbows-', label: 'Crossbows & Arbalests' },
      { prefix: 'c-style-magic-', label: 'Magic (Staves, Wands & Grimoires)' },
      { prefix: 'c-style-artificer-', label: 'Artificer (Flintlocks & Clockwork)' },
    ];
    rowsHtml = stylePrefixMap
      .map((grp) => {
        const items = filtered.filter((c) => c.id.startsWith(grp.prefix));
        if (items.length === 0) return '';
        const grpDone = items.filter((c) => completed.has(c.id)).length;
        return `
          <div class="contracts-group-head">
            <span>${esc(grp.label)}</span>
            <span class="contracts-group-cnt">${grpDone}/${items.length}</span>
          </div>
          ${items.map(renderContractRow).join('')}
        `;
      })
      .join('');
  } else {
    rowsHtml =
      filtered.length > 0
        ? filtered.map(renderContractRow).join('')
        : `<div class="endless-empty-note" style="text-align:center; padding:18px 8px;">${
            statusFilter === 'completed'
              ? 'No completed contracts in this tier yet.'
              : 'All contracts in this tier are complete!'
          }</div>`;
  }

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
    const kills = Math.max(
      (profile.defeatedMonsters || {})[e.id] || 0,
      e.bossId && defeatedBossSet.has(e.bossId) ? 1 : 0
    );
    if (e.bossId) {
      const heard = Array.isArray(profile?.bossFinalWords?.[e.bossId]) ? new Set(profile.bossFinalWords[e.bossId]).size : 0;
      return kills >= getMasteryTarget('boss') && heard >= 3;
    }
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

  const sealUnlocked = isSovereignSealsUnlocked(profile);
  const highestSeal = getHighestClearedSeal(profile);
  const highestSealObj = getSovereignSealByLevel(highestSeal);
  const wsk = profile.weaponStyleKills && typeof profile.weaponStyleKills === 'object' ? profile.weaponStyleKills : {};
  const romanTiers = ['', 'I', 'II', 'III'];
  const styleRowsHtml = WEAPON_STYLES.map((st) => {
    const info = getWeaponStyleTierInfo(st.id, wsk[st.id]);
    const tierBadge = info.currentTier > 0 ? ` · Tier ${romanTiers[info.currentTier]}` : '';
    const rightLabel = info.masteredAll
      ? `${info.kills} · ${esc(info.unlockedTitle?.name || 'Mastered')}`
      : `${info.kills} / ${info.nextTarget}${info.unlockedTitle ? ` · ${esc(info.unlockedTitle.name)}` : ''}`;
    return `
      <div class="career-style-row ${info.masteredAll ? 'is-mastered' : ''}">
        <div class="career-style-head">
          <span class="career-style-name">${esc(st.name)}${tierBadge}</span>
          <span class="career-style-val">${rightLabel}</span>
        </div>
        <div class="career-style-track"><div class="career-style-fill" style="width:${info.pct}%"></div></div>
      </div>
    `;
  }).join('');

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
      <div class="career-stat-box"><strong>${codexFound} / ${CODEX_ENTRIES.length}</strong><span>Codex Found</span></div>
      <div class="career-stat-box"><strong>${masteredCount}</strong><span>Gilded Masteries</span></div>
      <div class="career-stat-box"><strong>${(profile.dailyDealsCompleted || []).length}</strong><span>Dailies Cleared</span></div>
      <div class="career-stat-box"><strong>${profile.weeklyCrowns || 0}</strong><span>Weekly Crowns</span></div>
      <div class="career-stat-box"><strong>Lv. ${getLevelProgress(profile.xp || 0).level}</strong><span>Knave Level</span></div>
      <div class="career-stat-box"><strong>${(profile.gold || 0).toLocaleString()} G</strong><span>Gold Treasury</span></div>
      <div class="career-stat-box"><strong>${esc(getPatronRank(profile.patronTithes || 0).title)}</strong><span>Patron Rank ${profile.patronTithes || 0}</span></div>
      <div class="career-stat-box"><strong>${(profile.unlockedSkills || []).length} / ${SKILLS.length}</strong><span>Skills Unlocked</span></div>
      ${
        sealUnlocked
          ? `<div class="career-stat-box"><strong>${highestSealObj ? `Seal ${highestSealObj.roman}` : 'Unsealed'}</strong><span>Sovereign Seal</span></div>`
          : ''
      }
    </div>
    <section class="career-styles-section" aria-label="Weapon Style Mastery">
      <div class="career-styles-title">${iconSvg('swords', 'inline-ico')} Weapon Style Mastery (20 / 50 / 100 · Banked on Clear / Wave)</div>
      <div class="career-styles-list">${styleRowsHtml}</div>
    </section>
  `;
}

