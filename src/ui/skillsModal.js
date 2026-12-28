// Knave Skill Tree (3-Branch Pro/Con Multiclass Loadout) & Knave Portrait Picker Modal
import {
  SKILL_BRANCHES,
  SKILLS,
  KNAVE_PORTRAITS,
  getLevelProgress,
  getUnspentSkillPoints,
  canUnlockSkill,
  getKnavePortrait,
  getSkillById,
} from '../data/skills.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

export function renderSkillTreeModal({
  bodyEl,
  profile,
  activeTab = 'iron',
  onSelectTab,
  onUnlockSkill,
  onToggleEquipSkill,
  onSelectPortrait,
}) {
  const prog = getLevelProgress(profile?.xp || 0);
  const unspentSp = getUnspentSkillPoints(profile);
  const unlockedSet = new Set(Array.isArray(profile?.unlockedSkills) ? profile.unlockedSkills : []);
  const equipped = (Array.isArray(profile?.equippedSkills) ? profile.equippedSkills : [])
    .filter((id) => unlockedSet.has(id))
    .slice(0, prog.maxActiveSlots);
  const equippedSet = new Set(equipped);
  const portrait = getKnavePortrait(profile?.selectedPortrait);
  const knaveName = (profile?.playerName || '').trim() || 'Knave';

  const tabs = [
    ...SKILL_BRANCHES.map((b) => ({ id: b.id, label: b.name.replace(/^Path of /, '') })),
    { id: 'portraits', label: 'Portrait' },
  ];
  const currentTab = tabs.some((t) => t.id === activeTab) ? activeTab : 'iron';

  const equippedSummaryHtml =
    prog.maxActiveSlots === 0
      ? `<div class="skill-loadout-note">Reach <strong>Level 3</strong> to unlock your first Active Skill Slot.</div>`
      : `
        <div class="skill-loadout-bar">
          <div class="skill-loadout-head">
            <span>Active Loadout (${equipped.length}/${prog.maxActiveSlots} Slots)</span>
            <small>${prog.maxActiveSlots < 3 ? `Next slot at Lv. ${prog.maxActiveSlots === 1 ? 6 : 11}` : 'Max 3 Slots Unlocked'}</small>
          </div>
          <div class="skill-slot-row">
            ${Array.from({ length: prog.maxActiveSlots }, (_, idx) => {
              const sid = equipped[idx];
              const sk = sid ? getSkillById(sid) : null;
              return sk
                ? `<button type="button" class="skill-slot-chip is-filled" data-unequip-skill="${esc(sk.id)}" title="Tap to unequip ${esc(sk.name)}">
                     ${iconSvg(sk.icon || 'sparkle', 'inline-ico')}
                     <span>${esc(sk.name)}</span>
                     <em aria-hidden="true">×</em>
                   </button>`
                : `<span class="skill-slot-chip is-empty">Empty Slot</span>`;
            }).join('')}
          </div>
          <small class="skill-fairness-note">Locked when you enter a dungeon · Disabled in Purist Mode &amp; Daily Deals</small>
        </div>
      `;

  let tabBodyHtml = '';
  if (currentTab === 'portraits') {
    tabBodyHtml = `
      <p class="vault-intro-note">Choose your Knave’s portrait. It appears on your Menu medallion and Character Sheet.</p>
      <div class="portrait-picker-grid">
        ${KNAVE_PORTRAITS.map((p) => {
          const isSelected = p.id === portrait.id;
          return `
            <button type="button" class="portrait-pick-card ${isSelected ? 'is-selected' : ''}" data-pick-portrait="${esc(p.id)}">
              <img src="${esc(p.src)}" alt="${esc(p.name)}" loading="lazy" />
              <span>${esc(p.name)}</span>
              ${isSelected ? '<em class="portrait-pick-tag">Equipped</em>' : ''}
            </button>
          `;
        }).join('')}
      </div>
    `;
  } else {
    const branch = SKILL_BRANCHES.find((b) => b.id === currentTab) || SKILL_BRANCHES[0];
    const branchSkills = SKILLS.filter((s) => s.branch === branch.id).sort((a, b) => a.tier - b.tier);

    tabBodyHtml = `
      <div class="skill-branch-banner" style="--branch-accent:${branch.accent};">
        <span class="skill-branch-ico">${iconSvg(branch.icon, 'btn-ico')}</span>
        <div>
          <strong>${esc(branch.name)}</strong>
          <small>${esc(branch.subtitle)}</small>
        </div>
      </div>
      <div class="skill-tree-list">
        ${branchSkills
          .map((sk) => {
            const isUnlocked = unlockedSet.has(sk.id);
            const isEquipped = equippedSet.has(sk.id);
            const check = canUnlockSkill(sk.id, profile);
            const slotsFull = equipped.length >= prog.maxActiveSlots;

            let actionHtml = '';
            if (isUnlocked) {
              if (prog.maxActiveSlots === 0) {
                actionHtml = `<span class="cosmetic-status">Lv. 3 Slot</span>`;
              } else if (isEquipped) {
                actionHtml = `<button type="button" class="metal-btn skill-node-btn is-equipped" data-toggle-skill="${esc(sk.id)}">Equipped</button>`;
              } else {
                actionHtml = `<button type="button" class="metal-btn skill-node-btn" data-toggle-skill="${esc(sk.id)}" ${slotsFull ? 'title="Tap an equipped slot above to swap"' : ''}>${slotsFull ? 'Slots Full' : 'Equip'}</button>`;
              }
            } else {
              actionHtml = `<button type="button" class="metal-btn skill-node-btn is-unlock" data-unlock-skill="${esc(sk.id)}" ${check.ok ? '' : 'disabled'} title="${esc(check.reason)}">
                ${check.ok ? `Unlock (${sk.cost} SP)` : esc(check.reason)}
              </button>`;
            }

            return `
              <div class="skill-node-card ${isUnlocked ? 'is-unlocked' : 'is-locked'} ${isEquipped ? 'is-equipped' : ''}">
                <div class="skill-node-top">
                  <span class="skill-tier-pill">Tier ${sk.tier}</span>
                  <strong class="skill-node-name">${iconSvg(sk.icon || 'sparkle', 'inline-ico')} ${esc(sk.name)}</strong>
                  ${actionHtml}
                </div>
                <div class="skill-tradeoff-lines">
                  <div class="skill-pro"><span>+</span> ${esc(sk.pro)}</div>
                  <div class="skill-con"><span>−</span> ${esc(sk.con)}</div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  bodyEl.innerHTML = `
    <div class="knave-sheet-hero">
      <img class="knave-sheet-avatar" src="${esc(portrait.src)}" alt="" />
      <div class="knave-sheet-meta">
        <div class="knave-sheet-row">
          <strong>${esc(knaveName)}</strong>
          <span class="knave-lv-pill">Lv. ${prog.level}</span>
        </div>
        <div class="knave-xp-track" role="progressbar" aria-valuenow="${prog.pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="knave-xp-fill" style="width:${prog.pct}%"></div>
        </div>
        <div class="knave-sheet-sub">
          <span>${prog.currentLevelXp.toLocaleString()} / ${prog.nextLevelXp.toLocaleString()} XP</span>
          <span class="knave-sp-count ${unspentSp > 0 ? 'has-sp' : ''}">${unspentSp} Skill Pt${unspentSp === 1 ? '' : 's'}</span>
        </div>
      </div>
    </div>

    ${equippedSummaryHtml}

    <div class="seg-tabs skill-branch-tabs">
      ${tabs
        .map(
          (t) =>
            `<button type="button" class="seg-tab ${t.id === currentTab ? 'active' : ''}" data-skill-tab="${t.id}">${esc(t.label)}</button>`
        )
        .join('')}
    </div>

    ${tabBodyHtml}
  `;

  bodyEl.querySelectorAll('[data-skill-tab]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectTab && onSelectTab(btn.dataset.skillTab));
  });

  bodyEl.querySelectorAll('[data-unlock-skill]').forEach((btn) => {
    btn.addEventListener('click', () => onUnlockSkill && onUnlockSkill(btn.dataset.unlockSkill));
  });

  bodyEl.querySelectorAll('[data-toggle-skill], [data-unequip-skill]').forEach((btn) => {
    const id = btn.dataset.toggleSkill || btn.dataset.unequipSkill;
    btn.addEventListener('click', () => onToggleEquipSkill && onToggleEquipSkill(id));
  });

  bodyEl.querySelectorAll('[data-pick-portrait]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectPortrait && onSelectPortrait(btn.dataset.pickPortrait));
  });
}
