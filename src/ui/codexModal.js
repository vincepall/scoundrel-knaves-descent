// Bestiary & Armory Collector's Grimoire Modal
import { CODEX_ENTRIES, getCodexRarity } from '../data/codexLore.js';
import { WEAPON_STYLES, classifyWeaponStyle } from '../data/weaponStyles.js';
import { getDungeonById, isUnlocked } from '../data/catalog.js';
import { getBossPassive, getMasteryTarget } from '../data/endgame.js';
import { getBossDialogue, resolveDialogue } from '../data/bossDialogues.js';
import { ROLEPLAY_GEAR, GEAR_SLOTS } from '../data/roleplayGear.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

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
    { id: 'relics', label: 'Relics' },
    { id: 'places', label: 'Places' },
    { id: 'curios', label: 'Curios' },
  ];

  const discoveredSet = new Set(profile.discoveredArt || []);
  const clearedDungeonSet = new Set(profile.clearedDungeonIds || []);
  const defeatedMap = profile.defeatedMonsters || {};
  const defeatedBossSet = new Set(profile.bossesDefeated || []);
  const getKills = (entry) => {
    const direct = defeatedMap[entry.id] || 0;
    if (entry.bossId && defeatedBossSet.has(entry.bossId)) return Math.max(1, direct);
    return direct;
  };
  const isSeen = (entry) => {
    if (entry.category === 'places') {
      if (!entry.dungeonId) return true;
      const d = getDungeonById(entry.dungeonId);
      return Boolean(clearedDungeonSet.has(entry.dungeonId) || (d && isUnlocked(d.unlock, profile)));
    }
    return Boolean(discoveredSet.has(entry.id) || (entry.bossId && defeatedBossSet.has(entry.bossId)));
  };
  const getEntryWeaponStyle = (entry) =>
    entry.weaponStyle || classifyWeaponStyle(entry.img || entry.id, entry.name);
  const getBossHeardCount = (entry) =>
    entry.bossId && Array.isArray(profile?.bossFinalWords?.[entry.bossId])
      ? new Set(profile.bossFinalWords[entry.bossId]).size
      : 0;
  const isMastered = (entry) => {
    if (entry.category !== 'monsters') return false;
    const target = getMasteryTarget(getCodexRarity(entry));
    if (entry.bossId) {
      return getKills(entry) >= target && getBossHeardCount(entry) >= 3;
    }
    return getKills(entry) >= target;
  };
  const tabItems = CODEX_ENTRIES.filter((e) => e.category === activeTab);
  const filteredItems =
    activeTab === 'monsters' && rarityFilter === 'mastered'
      ? tabItems.filter(isMastered)
      : activeTab === 'monsters' && rarityFilter !== 'all'
      ? tabItems.filter((e) => getCodexRarity(e) === rarityFilter)
      : activeTab === 'weapons' && rarityFilter !== 'all'
      ? tabItems.filter((e) => getEntryWeaponStyle(e) === rarityFilter)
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
    const heardBossCount = getBossHeardCount(selectedEntry);
    const mastered = isMastered(selectedEntry);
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
    let finalWordsHtml = '';
    if (selectedEntry.bossId) {
      const dlg = getBossDialogue(selectedEntry.bossId, selectedEntry.name);
      const heardArr = Array.isArray(profile?.bossFinalWords?.[selectedEntry.bossId])
        ? profile.bossFinalWords[selectedEntry.bossId]
        : [];
      const heardSet = new Set(heardArr);
      const totalChoices = dlg.choices.length;
      const pName = (profile?.playerName || '').trim() || 'Knave';
      const rowsHtml = dlg.choices
        .map((choiceLine, idx) => {
          if (!heardSet.has(idx)) {
            return `
              <div class="codex-fw-item is-locked">
                <span class="codex-fw-num">${idx + 1}.</span>
                <span class="codex-fw-locked-txt">??? — Undiscovered parley (choose reply #${idx + 1} in battle)</span>
              </div>
            `;
          }
          const pLine = resolveDialogue(choiceLine, pName);
          const bLine = resolveDialogue(dlg.defeatReplies[idx] || '', pName);
          return `
            <div class="codex-fw-item">
              <div class="codex-fw-player">
                <span class="codex-fw-speaker">${esc(pName)}</span>
                <span class="codex-fw-line">“${esc(pLine)}”</span>
              </div>
              <div class="codex-fw-boss">
                <span class="codex-fw-speaker">${esc(selectedEntry.name)}</span>
                <span class="codex-fw-line">“${esc(bLine)}”</span>
              </div>
            </div>
          `;
        })
        .join('');
      finalWordsHtml = `
        <section class="codex-final-words" aria-label="Boss Final Words">
          <div class="codex-fw-header">
            <span class="codex-fw-title">${iconSvg('book', 'inline-ico')} Final Words</span>
            <span class="codex-fw-count">${heardSet.size} / ${totalChoices} Heard</span>
          </div>
          <div class="codex-fw-list">${rowsHtml}</div>
        </section>
      `;
    }
    const masteryPct =
      selectedEntry.category === 'monsters'
        ? selectedEntry.bossId
          ? Math.min(100, Math.round(((Math.min(kills, masteryTarget) + Math.min(heardBossCount, 3)) / (masteryTarget + 3)) * 100))
          : Math.min(100, Math.round((kills / masteryTarget) * 100))
        : 0;
    const masteryRightText = selectedEntry.bossId
      ? `${kills}/${masteryTarget} Slain · ${heardBossCount}/3 Words`
      : `${kills} / ${masteryTarget}`;
    const masteryBarHtml =
      selectedEntry.category === 'monsters'
        ? `<div class="codex-detail-mastery ${mastered ? 'is-mastered' : ''}">
             <div class="codex-detail-mastery-top">
               <span>${mastered ? 'Gilded Mastery Complete' : selectedEntry.bossId ? 'Boss Mastery (3 Clears + 3 Final Words)' : 'Gilded Mastery Progress'}</span>
               <strong>${masteryRightText}</strong>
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
          ${finalWordsHtml}
        </div>
      </div>
    `;
    bodyEl.querySelector('[data-codex-back]').addEventListener('click', () => onSelectEntry(null));
    return;
  }

  const ownedGearSet = new Set(Array.isArray(profile?.ownedGear) ? profile.ownedGear : []);
  const tabsHtml = tabs
    .map((t) => {
      if (t.id === 'curios') {
        return `<button type="button" class="seg-tab ${t.id === activeTab ? 'active' : ''}" data-codex-tab="curios">Curios <span class="codex-tab-count">${ownedGearSet.size}/${ROLEPLAY_GEAR.length}</span></button>`;
      }
      const catItems = CODEX_ENTRIES.filter((e) => e.category === t.id);
      const catSeen = catItems.filter(isSeen).length;
      const shortLabel = t.id === 'relics' ? 'Relics' : t.label;
      return `<button type="button" class="seg-tab ${t.id === activeTab ? 'active' : ''}" data-codex-tab="${t.id}">${shortLabel} <span class="codex-tab-count">${catSeen}/${catItems.length}</span></button>`;
    })
    .join('');

  if (activeTab === 'curios') {
    const curiosHtml = GEAR_SLOTS.map((slot) => {
      const slotItems = ROLEPLAY_GEAR.filter((g) => g.slot === slot.id);
      return `
        <div class="contracts-group-head">
          <span>${iconSvg(slot.icon, 'inline-ico')} ${esc(slot.name)}</span>
          <small>${slotItems.filter((g) => ownedGearSet.has(g.id)).length}/${slotItems.length}</small>
        </div>
        <div class="curios-list">
          ${slotItems
            .map((g) => {
              const owned = ownedGearSet.has(g.id);
              const isComedy = g.tone === 'comedy';
              return `
                <div class="vault-item-card ${owned ? 'is-owned' : ''}" style="${owned ? '' : 'opacity:0.58;'}">
                  <span class="shrine-boon-ico">${iconSvg(owned ? g.icon : 'lock', 'btn-ico')}</span>
                  <div class="shrine-boon-body">
                    <strong>${owned ? esc(g.name) : 'Undiscovered Equipment'} <span class="gear-tone-tag ${isComedy ? 'is-comedy' : 'is-fantasy'}">${isComedy ? 'Comedy' : 'Fantasy'}</span></strong>
                    <small>${
                      owned
                        ? esc(g.lore)
                        : 'Dungeon victory drop or rotating item in Vesper’s Shop. (Zero stats · Pure roleplay!)'
                    }</small>
                  </div>
                  <span class="cosmetic-status ${owned ? 'status-equipped' : 'status-locked'}">${owned ? 'Owned' : 'Locked'}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }).join('');
    bodyEl.innerHTML = `
      <div class="codex-summary">
        <span>Roleplay Curios: <strong>${ownedGearSet.size} / ${ROLEPLAY_GEAR.length}</strong></span>
        <span style="font-size:11px; color:#b8aa93;">Equip in Customize → Gear</span>
      </div>
      <div class="seg-tabs">${tabsHtml}</div>
      <div class="curios-wrap">${curiosHtml}</div>
    `;
    bodyEl.querySelectorAll('[data-codex-tab]').forEach((btn) => {
      btn.addEventListener('click', () => onSwitchTab(btn.dataset.codexTab));
    });
    return;
  }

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
      : activeTab === 'weapons'
      ? `
        <div class="codex-filter-row is-weapon-styles">
          ${[{ id: 'all', short: 'All' }, ...WEAPON_STYLES]
            .map((s) => {
              const bucket = s.id === 'all' ? tabItems : tabItems.filter((e) => getEntryWeaponStyle(e) === s.id);
              const countNum = bucket.filter(isSeen).length;
              return `<button type="button" class="codex-filter-pill ${s.id === rarityFilter ? 'active' : ''}" data-codex-rarity="${s.id}"><span>${esc(s.short)}</span> <span class="codex-pill-count">${countNum}/${bucket.length}</span></button>`;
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

