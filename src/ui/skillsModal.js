// AAA Visual Branch-Colored 1-2-1-2 Diamond Skill Tree with Anchored Orb Popover
import {
  SKILL_BRANCHES,
  SKILL_POINT_LEVELS,
  SKILLS,
  getLevelProgress,
  getUnspentSkillPoints,
  canUnlockSkill,
  getSkillById,
  getSkillFocusInfo,
} from '../data/skills.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

export function buildKnaveSkillTreeHtml({
  profile,
  selectedSkillId = 'heavy-hand',
  skillPopoverOpen = false,
  inActiveDungeon = false,
  activeRunSkills = null,
}) {
  const prog = getLevelProgress(profile?.xp || 0);
  const unspentSp = getUnspentSkillPoints(profile);
  const unlockedSet = new Set(Array.isArray(profile?.unlockedSkills) ? profile.unlockedSkills : []);
  const equipped =
    inActiveDungeon && Array.isArray(activeRunSkills)
      ? activeRunSkills.filter((id) => Boolean(getSkillById(id)))
      : (Array.isArray(profile?.equippedSkills) ? profile.equippedSkills : [])
          .filter((id) => unlockedSet.has(id))
          .slice(0, prog.maxActiveSlots);
  const equippedSet = new Set(equipped);

  const selectedSkill = getSkillById(selectedSkillId) || SKILLS[0];
  const activeBranch = SKILL_BRANCHES.find((b) => b.id === selectedSkill.branch) || SKILL_BRANCHES[0];
  const slotsFull = equipped.length >= prog.maxActiveSlots;
  const focusInfo = getSkillFocusInfo(equipped);
  const focusPillHtml =
    focusInfo.mode === 'none'
      ? ''
      : `<div class="st-focus-row">
           <span class="st-focus-pill ${focusInfo.isMulticlass ? 'is-multi' : 'is-pure'}">${esc(focusInfo.label)}</span>
           <span class="st-focus-hint">${
             focusInfo.isMulticlass
               ? 'Mixing branches splits focus (scaled Pros, full Cons).'
               : 'Single branch mastery keeps 100% full skill Pros.'
           }</span>
         </div>`;

  const vaultLockBannerHtml = inActiveDungeon
    ? `<div class="st-vault-lock-banner" role="note">
         <div class="st-vault-lock-title">${iconSvg('lock', 'inline-ico')} Vault-Bound Oath</div>
         <p class="st-vault-lock-copy">The Sovereign Deck seals a delver’s stance at the threshold. Return to the Crossroads (or Abandon Run in Play) to alter equipped skills.</p>
       </div>`
    : '';

  // Compact active loadout bar with antique branch-tinted chips
  const loadoutHtml =
    prog.maxActiveSlots === 0
      ? `<div class="st-loadout-locked">
           <span><strong>Skill Slots unlock at Lv. 3</strong> (Currently Lv. ${prog.level})</span>
           <span class="st-sp-pill">${unspentSp} SP</span>
         </div>`
      : `<div class="st-loadout-bar ${inActiveDungeon ? 'is-vault-locked' : ''}">
           <div class="st-loadout-top">
             <span>${inActiveDungeon ? 'Locked Run Loadout' : 'Active Loadout'} (${equipped.length}/${prog.maxActiveSlots})</span>
             <span class="st-sp-pill ${unspentSp > 0 ? 'has-sp' : ''}">${unspentSp} SP Available</span>
           </div>
           <div class="skill-slot-row">
             ${Array.from({ length: prog.maxActiveSlots }, (_, idx) => {
               const sid = equipped[idx];
               const sk = sid ? getSkillById(sid) : null;
               if (!sk) return `<span class="skill-slot-chip is-empty">Empty Slot</span>`;
               const chipBranch = SKILL_BRANCHES.find((b) => b.id === sk.branch) || SKILL_BRANCHES[0];
               return inActiveDungeon
                 ? `<span class="skill-slot-chip is-filled is-locked is-branch-tinted" style="--chip-accent:${chipBranch.accent};" title="Locked until this descent ends">
                      ${iconSvg(sk.icon || 'sparkle', 'inline-ico')}
                      <span>${esc(sk.name)}</span>
                    </span>`
                 : `<button type="button" class="skill-slot-chip is-filled is-branch-tinted" style="--chip-accent:${chipBranch.accent};" data-unequip-skill="${esc(sk.id)}" title="Tap to unequip (${esc(chipBranch.name)})">
                      ${iconSvg(sk.icon || 'sparkle', 'inline-ico')}
                      <span>${esc(sk.name)}</span>
                      <em aria-hidden="true">×</em>
                    </button>`;
             }).join('')}
           </div>
           ${focusPillHtml}
         </div>`;

  // Build anchored compact popover for the tapped orb (never covers other orbs!)
  const buildOrbPopover = (sk) => {
    if (!skillPopoverOpen || !sk || sk.id !== selectedSkill.id) return '';
    const isUnlocked = unlockedSet.has(sk.id);
    const isEquipped = equippedSet.has(sk.id);
    const check = canUnlockSkill(sk.id, profile);
    const ptrPos = sk.slot === 'left' ? 'is-left' : sk.slot === 'right' ? 'is-right' : 'is-center';

    let actionBtnHtml = '';
    if (isUnlocked) {
      if (prog.maxActiveSlots === 0) {
        actionBtnHtml = `<span class="cosmetic-status">Slot at Lv. 3</span>`;
      } else if (inActiveDungeon) {
        actionBtnHtml = `<button type="button" class="metal-btn skill-node-btn" disabled>
          ${iconSvg('lock', 'inline-ico')} ${isEquipped ? 'Active (Locked)' : 'Locked in Vault'}
        </button>`;
      } else if (isEquipped) {
        actionBtnHtml = `<button type="button" class="metal-btn skill-node-btn is-equipped" data-toggle-skill="${esc(sk.id)}">Unequip</button>`;
      } else {
        actionBtnHtml = `<button type="button" class="metal-btn skill-node-btn" data-toggle-skill="${esc(sk.id)}">${slotsFull ? 'Slots Full' : 'Equip'}</button>`;
      }
    } else {
      actionBtnHtml = `<button type="button" class="metal-btn skill-node-btn is-unlock" data-unlock-skill="${esc(sk.id)}" ${check.ok ? '' : 'disabled'}>
        ${check.ok ? `Unlock (${sk.cost} SP)` : esc(check.reason)}
      </button>`;
    }

    return `
      <div class="st-orb-popover ${ptrPos}" role="dialog" aria-label="${esc(sk.name)} details">
        <div class="st-popover-head">
          <div class="st-popover-title-wrap">
            <span class="skill-tier-pill">${esc(activeBranch.name)} · T${sk.tier}</span>
            <strong class="st-popover-name">${esc(sk.name)}</strong>
          </div>
          <button type="button" class="st-popover-close" data-close-popover aria-label="Close skill info">×</button>
        </div>
        <div class="skill-tradeoff-lines">
          ${
            focusInfo.isMulticlass && sk.multiPro
              ? `<div class="skill-pro is-split"><span>+</span> ${esc(sk.multiPro)} <em>(Split Focus)</em></div>
                 <div class="skill-multi-note">Pure Path: ${esc(sk.pro)}</div>`
              : `<div class="skill-pro"><span>+</span> ${esc(sk.pro)}</div>
                 ${sk.multiPro ? `<div class="skill-multi-note">Multiclass: ${esc(sk.multiPro)}</div>` : ''}`
          }
          <div class="skill-con"><span>−</span> ${esc(sk.con)}</div>
        </div>
        <div class="st-popover-foot">
          ${actionBtnHtml}
        </div>
      </div>
    `;
  };

  const renderNode = (sk) => {
    if (!sk) return '';
    const isUnlocked = unlockedSet.has(sk.id);
    const isEquipped = equippedSet.has(sk.id);
    const isSelected = skillPopoverOpen && sk.id === selectedSkill.id;
    const canBuy = !isUnlocked && canUnlockSkill(sk.id, profile).ok;
    const stateCls = isEquipped
      ? 'is-equipped'
      : isUnlocked
      ? 'is-unlocked'
      : canBuy
      ? 'is-unlockable'
      : 'is-locked';
    return `
      <button
        type="button"
        class="st-node st-diamond-node st-hero-node ${stateCls} ${isSelected ? 'is-selected' : ''}"
        data-select-skill="${esc(sk.id)}"
        aria-label="${esc(sk.name)}"
        title="${esc(sk.name)}"
      >
        <span class="st-node-orb ${sk.badge ? 'has-badge-art' : ''}">
          ${
            sk.badge
              ? `<img class="st-node-badge-img" src="./${esc(sk.badge)}" alt="" loading="lazy" />`
              : iconSvg(sk.icon || 'sparkle', 'st-node-ico')
          }
          ${isEquipped ? '<span class="st-node-eq" aria-hidden="true">✓</span>' : ''}
          ${!isUnlocked ? `<span class="st-node-cost">${sk.cost}</span>` : ''}
        </span>
        <span class="st-node-lbl">${esc(sk.name)}</span>
      </button>
    `;
  };

  // Branch-Colored Class Tabs (Fighter / Healer / Rogue)
  const activeBranchSkills = SKILLS.filter((s) => s.branch === activeBranch.id);
  const t1 = activeBranchSkills.find((s) => s.tier === 1);
  const t2Left = activeBranchSkills.find((s) => s.tier === 2 && s.slot === 'left');
  const t2Right = activeBranchSkills.find((s) => s.tier === 2 && s.slot === 'right');
  const t3 = activeBranchSkills.find((s) => s.tier === 3);
  const t4Left = activeBranchSkills.find((s) => s.tier === 4 && s.slot === 'left');
  const t4Right = activeBranchSkills.find((s) => s.tier === 4 && s.slot === 'right');
  const t1Lit = Boolean(t1 && unlockedSet.has(t1.id));
  const t2LeftLit = Boolean(t2Left && unlockedSet.has(t2Left.id));
  const t2RightLit = Boolean(t2Right && unlockedSet.has(t2Right.id));
  const t3Lit = Boolean(t3 && unlockedSet.has(t3.id));

  const branchTabsHtml = SKILL_BRANCHES.map((branch) => {
    const bSkills = SKILLS.filter((s) => s.branch === branch.id);
    const bUnlocked = bSkills.filter((s) => unlockedSet.has(s.id)).length;
    const bEquipped = bSkills.filter((s) => equippedSet.has(s.id)).length;
    const isActive = branch.id === activeBranch.id;
    const targetSkill = bSkills.find((s) => equippedSet.has(s.id)) || bSkills[0];
    return `
      <button
        type="button"
        class="st-branch-tab ${isActive ? 'is-active' : ''} ${bEquipped > 0 ? 'has-eq' : ''}"
        style="--branch-accent:${branch.accent};"
        data-switch-branch="${esc(targetSkill.id)}"
      >
        ${iconSvg(branch.icon || 'sparkle', 'inline-ico')}
        <span class="st-branch-tab-name">${esc(branch.name)}</span>
        <span class="st-branch-tab-cnt">${bEquipped > 0 ? `${bEquipped}✓` : `${bUnlocked}/${bSkills.length}`}</span>
      </button>
    `;
  }).join('');

  const popT1 = selectedSkill.tier === 1 ? buildOrbPopover(t1) : '';
  const popT2 = selectedSkill.tier === 2 ? buildOrbPopover(selectedSkill) : '';
  const popT3 = selectedSkill.tier === 3 ? buildOrbPopover(t3) : '';
  const popT4 = selectedSkill.tier === 4 ? buildOrbPopover(selectedSkill) : '';

  const diamondTreeHtml = `
    <div class="st-diamond-tree st-diamond-hero" style="--branch-accent:${activeBranch.accent};">
      <div class="st-diamond-row is-single">
        ${renderNode(t1)}
      </div>
      ${popT1}

      <svg class="st-diamond-conn st-conn-hero" viewBox="0 0 240 28" preserveAspectRatio="none" aria-hidden="true">
        <path class="st-conn-path ${t1Lit ? 'is-lit' : ''}" d="M 120 0 L 120 12 L 60 12 L 60 28" />
        <path class="st-conn-path ${t1Lit ? 'is-lit' : ''}" d="M 120 0 L 120 12 L 180 12 L 180 28" />
      </svg>

      <div class="st-diamond-row is-split">
        ${renderNode(t2Left)}
        ${renderNode(t2Right)}
      </div>
      ${popT2}

      <svg class="st-diamond-conn st-conn-hero" viewBox="0 0 240 28" preserveAspectRatio="none" aria-hidden="true">
        <path class="st-conn-path ${t2LeftLit ? 'is-lit' : ''}" d="M 60 0 L 60 14 L 120 14 L 120 28" />
        <path class="st-conn-path ${t2RightLit ? 'is-lit' : ''}" d="M 180 0 L 180 14 L 120 14 L 120 28" />
      </svg>

      <div class="st-diamond-row is-single">
        ${renderNode(t3)}
      </div>
      ${popT3}

      <svg class="st-diamond-conn st-conn-hero" viewBox="0 0 240 28" preserveAspectRatio="none" aria-hidden="true">
        <path class="st-conn-path ${t3Lit ? 'is-lit' : ''}" d="M 120 0 L 120 12 L 60 12 L 60 28" />
        <path class="st-conn-path ${t3Lit ? 'is-lit' : ''}" d="M 120 0 L 120 12 L 180 12 L 180 28" />
      </svg>

      <div class="st-diamond-row is-split">
        ${renderNode(t4Left)}
        ${renderNode(t4Right)}
      </div>
      ${popT4}
    </div>
  `;

  // Subtle SP & Slot Milestone Progress Bar (sliding 10-level window)
  const SLOT_LEVELS = new Set([3, 6, 11]);
  const winStart = prog.level < 11 ? 1 : prog.level < 21 ? 11 : prog.level < 31 ? 21 : prog.level < 41 ? 31 : 41;
  const winEnd = winStart === 41 ? 50 : winStart + 10;
  const winSpan = winEnd - winStart;
  const continuousLv = Math.min(winEnd, prog.level + prog.pct / 100);
  const roadmapFillPct = Math.max(0, Math.min(100, ((continuousLv - winStart) / winSpan) * 100));
  const nextSpLv = SKILL_POINT_LEVELS.find((lv) => lv > prog.level) || null;
  const nextLabel = nextSpLv
    ? SLOT_LEVELS.has(nextSpLv)
      ? `Next: +1 SP & Slot at Lv. ${nextSpLv}`
      : `Next: +1 SP at Lv. ${nextSpLv}`
    : 'All Skill Points Earned';
  const markersHtml = SKILL_POINT_LEVELS.filter((lv) => lv >= winStart && lv <= winEnd)
    .map((lv) => {
      const leftPct = ((lv - winStart) / winSpan) * 100;
      const reached = prog.level >= lv;
      const isSlot = SLOT_LEVELS.has(lv);
      return `
        <span
          class="st-rm-marker ${reached ? 'is-reached' : ''} ${isSlot ? 'is-slot' : ''}"
          style="left:${leftPct.toFixed(2)}%;"
          title="Lv. ${lv}: +1 SP${isSlot ? ' & +1 Skill Slot' : ''}"
        >
          <i class="st-rm-pip"></i>
          <em class="st-rm-lv">${lv}</em>
        </span>
      `;
    })
    .join('');

  const roadmapHtml = `
    <div class="st-sp-roadmap" aria-label="Skill Point Level Milestones">
      <div class="st-rm-head">
        <span class="st-rm-title">Lv. ${prog.level} · ${prog.totalSkillPoints}/${SKILL_POINT_LEVELS.length} SP</span>
        <span class="st-rm-next">${esc(nextLabel)}</span>
      </div>
      <div class="st-rm-track-wrap">
        <div class="st-rm-track">
          <div class="st-rm-fill" style="width:${roadmapFillPct.toFixed(1)}%;"></div>
        </div>
        ${markersHtml}
      </div>
    </div>
  `;

  return `
    <div class="st-wrap">
      ${vaultLockBannerHtml}
      ${loadoutHtml}
      ${roadmapHtml}
      <div class="st-canvas st-canvas-hero">
        <div class="st-branch-tabs" role="tablist" aria-label="Skill Tree Classes">
          ${branchTabsHtml}
        </div>
        ${diamondTreeHtml}
        ${
          !skillPopoverOpen
            ? `<div class="st-tap-hint">Tap any skill orb to inspect, unlock, or equip</div>`
            : ''
        }
      </div>
    </div>
  `;
}

export function wireKnaveSkillTreeEvents(rootEl, {
  onSelectSkill,
  onSwitchBranch,
  onClosePopover,
  onUnlockSkill,
  onToggleEquipSkill,
}) {
  if (!rootEl) return;
  rootEl.querySelectorAll('[data-select-skill]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectSkill && onSelectSkill(btn.dataset.selectSkill));
  });
  rootEl.querySelectorAll('[data-switch-branch]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchBranch && onSwitchBranch(btn.dataset.switchBranch));
  });
  rootEl.querySelectorAll('[data-close-popover]').forEach((btn) => {
    btn.addEventListener('click', () => onClosePopover && onClosePopover());
  });
  rootEl.querySelectorAll('[data-unlock-skill]').forEach((btn) => {
    btn.addEventListener('click', () => onUnlockSkill && onUnlockSkill(btn.dataset.unlockSkill));
  });
  rootEl.querySelectorAll('[data-toggle-skill], [data-unequip-skill]').forEach((btn) => {
    const id = btn.dataset.toggleSkill || btn.dataset.unequipSkill;
    btn.addEventListener('click', () => onToggleEquipSkill && onToggleEquipSkill(id));
  });
}
