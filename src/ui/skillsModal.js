// AAA Visual 3-Branch Skill Tree (Root Portrait -> Fighter / Healer / Rogue) & Inline Portrait Picker
import {
  SKILL_BRANCHES,
  SKILLS,
  KNAVE_PORTRAITS,
  getLevelProgress,
  getUnspentSkillPoints,
  canUnlockSkill,
  getKnavePortrait,
  getSkillById,
  getSkillFocusInfo,
} from '../data/skills.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

export function buildKnaveSkillTreeHtml({
  profile,
  selectedSkillId = 'heavy-hand',
  showPortraitPicker = false,
  inActiveDungeon = false,
  activeRunSkills = null,
}) {
  const prog = getLevelProgress(profile?.xp || 0);
  const unspentSp = getUnspentSkillPoints(profile);
  const unlockedSet = new Set(Array.isArray(profile?.unlockedSkills) ? profile.unlockedSkills : []);
  const equipped = inActiveDungeon && Array.isArray(activeRunSkills)
    ? activeRunSkills.filter((id) => Boolean(getSkillById(id)))
    : (Array.isArray(profile?.equippedSkills) ? profile.equippedSkills : [])
        .filter((id) => unlockedSet.has(id))
        .slice(0, prog.maxActiveSlots);
  const equippedSet = new Set(equipped);
  const portrait = getKnavePortrait(profile?.selectedPortrait);

  const selectedSkill = getSkillById(selectedSkillId) || SKILLS[0];
  const selBranch = SKILL_BRANCHES.find((b) => b.id === selectedSkill.branch) || SKILL_BRANCHES[0];
  const selUnlocked = unlockedSet.has(selectedSkill.id);
  const selEquipped = equippedSet.has(selectedSkill.id);
  const selCheck = canUnlockSkill(selectedSkill.id, profile);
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
         <p class="st-vault-lock-copy">The Sovereign Deck seals a delver’s stance at the threshold. Return to the Crossroads to alter your equipped skills.</p>
       </div>`
    : '';

  // Compact active loadout bar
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
               return inActiveDungeon
                 ? `<span class="skill-slot-chip is-filled is-locked" title="Locked until this descent ends">
                      ${iconSvg(sk.icon || 'sparkle', 'inline-ico')}
                      <span>${esc(sk.name)}</span>
                    </span>`
                 : `<button type="button" class="skill-slot-chip is-filled" data-unequip-skill="${esc(sk.id)}" title="Tap to unequip">
                      ${iconSvg(sk.icon || 'sparkle', 'inline-ico')}
                      <span>${esc(sk.name)}</span>
                      <em aria-hidden="true">×</em>
                    </button>`;
             }).join('')}
           </div>
           ${focusPillHtml}
         </div>`;

  // Optional inline Portrait Picker drawer
  const portraitPickerHtml = showPortraitPicker
    ? `<div class="st-portrait-drawer">
         <div class="st-drawer-head">
           <strong>Choose Knave Portrait</strong>
           <button type="button" class="metal-btn st-drawer-close" data-toggle-portraits>Done</button>
         </div>
         <div class="portrait-picker-grid">
           ${KNAVE_PORTRAITS.map((p) => {
             const isSel = p.id === portrait.id;
             return `
               <button type="button" class="portrait-pick-card ${isSel ? 'is-selected' : ''}" data-pick-portrait="${esc(p.id)}">
                 <img src="${esc(p.src)}" alt="${esc(p.name)}" />
                 <span>${esc(p.name)}</span>
               </button>
             `;
           }).join('')}
         </div>
       </div>`
    : '';

  const renderNode = (sk) => {
    if (!sk) return '';
    const isUnlocked = unlockedSet.has(sk.id);
    const isEquipped = equippedSet.has(sk.id);
    const isSelected = sk.id === selectedSkill.id;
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
        class="st-node st-diamond-node ${stateCls} ${isSelected ? 'is-selected' : ''}"
        data-select-skill="${esc(sk.id)}"
        aria-label="${esc(sk.name)}"
        title="${esc(sk.name)}"
      >
        <span class="st-node-orb">
          ${iconSvg(sk.icon || 'sparkle', 'st-node-ico')}
          ${isEquipped ? '<span class="st-node-eq" aria-hidden="true">✓</span>' : ''}
          ${!isUnlocked ? `<span class="st-node-cost">${sk.cost}</span>` : ''}
        </span>
        <span class="st-node-lbl">${esc(sk.name)}</span>
      </button>
    `;
  };

  // All 3 Class Branches in a single unified 1 -> 2 -> 1 -> 2 Diamond View
  const allBranchesHtml = SKILL_BRANCHES.map((branch) => {
    const bSkills = SKILLS.filter((s) => s.branch === branch.id);
    const t1 = bSkills.find((s) => s.tier === 1);
    const t2Left = bSkills.find((s) => s.tier === 2 && s.slot === 'left');
    const t2Right = bSkills.find((s) => s.tier === 2 && s.slot === 'right');
    const t3 = bSkills.find((s) => s.tier === 3);
    const t4Left = bSkills.find((s) => s.tier === 4 && s.slot === 'left');
    const t4Right = bSkills.find((s) => s.tier === 4 && s.slot === 'right');
    const t1Lit = Boolean(t1 && unlockedSet.has(t1.id));
    const t2LeftLit = Boolean(t2Left && unlockedSet.has(t2Left.id));
    const t2RightLit = Boolean(t2Right && unlockedSet.has(t2Right.id));
    const t3Lit = Boolean(t3 && unlockedSet.has(t3.id));
    const isSelBranch = branch.id === selBranch.id;

    return `
      <div class="st-branch-col st-diamond-col ${isSelBranch ? 'is-active-branch' : ''}" style="--branch-accent:${branch.accent};">
        <div class="st-branch-head">
          <span class="st-branch-title">${esc(branch.name)}</span>
        </div>
        <div class="st-diamond-tree">
          <div class="st-diamond-row is-single">
            ${renderNode(t1)}
          </div>

          <svg class="st-diamond-conn" viewBox="0 0 120 18" preserveAspectRatio="none" aria-hidden="true">
            <path class="st-conn-path ${t1Lit ? 'is-lit' : ''}" d="M 60 0 L 60 8 L 30 8 L 30 18" />
            <path class="st-conn-path ${t1Lit ? 'is-lit' : ''}" d="M 60 0 L 60 8 L 90 8 L 90 18" />
          </svg>

          <div class="st-diamond-row is-split">
            ${renderNode(t2Left)}
            ${renderNode(t2Right)}
          </div>

          <svg class="st-diamond-conn" viewBox="0 0 120 18" preserveAspectRatio="none" aria-hidden="true">
            <path class="st-conn-path ${t2LeftLit ? 'is-lit' : ''}" d="M 30 0 L 30 9 L 60 9 L 60 18" />
            <path class="st-conn-path ${t2RightLit ? 'is-lit' : ''}" d="M 90 0 L 90 9 L 60 9 L 60 18" />
          </svg>

          <div class="st-diamond-row is-single">
            ${renderNode(t3)}
          </div>

          <svg class="st-diamond-conn" viewBox="0 0 120 18" preserveAspectRatio="none" aria-hidden="true">
            <path class="st-conn-path ${t3Lit ? 'is-lit' : ''}" d="M 60 0 L 60 8 L 30 8 L 30 18" />
            <path class="st-conn-path ${t3Lit ? 'is-lit' : ''}" d="M 60 0 L 60 8 L 90 8 L 90 18" />
          </svg>

          <div class="st-diamond-row is-split">
            ${renderNode(t4Left)}
            ${renderNode(t4Right)}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Selected Skill Inspector Card
  let inspectActionHtml = '';
  if (selUnlocked) {
    if (prog.maxActiveSlots === 0) {
      inspectActionHtml = `<span class="cosmetic-status">Slot at Lv. 3</span>`;
    } else if (inActiveDungeon) {
      inspectActionHtml = `<button type="button" class="metal-btn skill-node-btn" disabled title="Return to the Crossroads to alter equipped skills">
        ${iconSvg('lock', 'inline-ico')} ${selEquipped ? 'Active (Locked in Vault)' : 'Locked in Vault'}
      </button>`;
    } else if (selEquipped) {
      inspectActionHtml = `<button type="button" class="metal-btn skill-node-btn is-equipped" data-toggle-skill="${esc(selectedSkill.id)}">Unequip</button>`;
    } else {
      inspectActionHtml = `<button type="button" class="metal-btn skill-node-btn" data-toggle-skill="${esc(selectedSkill.id)}">${slotsFull ? 'Slots Full' : 'Equip'}</button>`;
    }
  } else {
    inspectActionHtml = `<button type="button" class="metal-btn skill-node-btn is-unlock" data-unlock-skill="${esc(selectedSkill.id)}" ${selCheck.ok ? '' : 'disabled'}>
      ${selCheck.ok ? `Unlock (${selectedSkill.cost} SP)` : esc(selCheck.reason)}
    </button>`;
  }

  return `
    <div class="st-wrap">
      ${vaultLockBannerHtml}
      ${loadoutHtml}
      ${portraitPickerHtml}
      <div class="st-hero-inspect-row" style="--branch-accent:${selBranch.accent};">
        <button type="button" class="st-root-portrait" data-toggle-portraits title="Tap to change Knave Portrait">
          <img src="${esc(portrait.src)}" alt="" />
          <span class="st-root-edit">${showPortraitPicker ? 'Close' : 'Portrait'}</span>
        </button>
        <div class="st-inspector-inline">
          <div class="st-inspector-head-line">
            <span class="skill-tier-pill">${esc(selBranch.name)} · T${selectedSkill.tier}</span>
            <strong class="st-inspector-name">${esc(selectedSkill.name)}</strong>
          </div>
          <div class="skill-tradeoff-lines">
            ${
              focusInfo.isMulticlass && selectedSkill.multiPro
                ? `<div class="skill-pro is-split"><span>+</span> ${esc(selectedSkill.multiPro)} <em>(Split Focus)</em></div>
                   <div class="skill-multi-note">Pure Path: ${esc(selectedSkill.pro)}</div>`
                : `<div class="skill-pro"><span>+</span> ${esc(selectedSkill.pro)}</div>
                   ${selectedSkill.multiPro ? `<div class="skill-multi-note">Multiclass: ${esc(selectedSkill.multiPro)}</div>` : ''}`
            }
            <div class="skill-con"><span>−</span> ${esc(selectedSkill.con)}</div>
          </div>
          <div class="st-inspector-action-row">
            ${inspectActionHtml}
          </div>
        </div>
      </div>

      <div class="st-canvas">
        <svg class="st-trunk-svg st-trunk-compact" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 50 3 L 250 3" stroke="rgba(234,185,92,0.55)" stroke-width="1.8" fill="none" />
          <path d="M 50 3 L 50 18" stroke="rgba(224,139,76,0.75)" stroke-width="1.8" fill="none" />
          <path d="M 150 3 L 150 18" stroke="rgba(224,88,114,0.75)" stroke-width="1.8" fill="none" />
          <path d="M 250 3 L 250 18" stroke="rgba(234,185,92,0.75)" stroke-width="1.8" fill="none" />
        </svg>
        <div class="st-branches-grid st-diamond-grid">
          ${allBranchesHtml}
        </div>
      </div>
    </div>
  `;
}

export function wireKnaveSkillTreeEvents(rootEl, {
  onSelectSkill,
  onUnlockSkill,
  onToggleEquipSkill,
  onTogglePortraits,
  onSelectPortrait,
}) {
  if (!rootEl) return;
  rootEl.querySelectorAll('[data-select-skill]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectSkill && onSelectSkill(btn.dataset.selectSkill));
  });
  rootEl.querySelectorAll('[data-unlock-skill]').forEach((btn) => {
    btn.addEventListener('click', () => onUnlockSkill && onUnlockSkill(btn.dataset.unlockSkill));
  });
  rootEl.querySelectorAll('[data-toggle-skill], [data-unequip-skill]').forEach((btn) => {
    const id = btn.dataset.toggleSkill || btn.dataset.unequipSkill;
    btn.addEventListener('click', () => onToggleEquipSkill && onToggleEquipSkill(id));
  });
  rootEl.querySelectorAll('[data-toggle-portraits]').forEach((btn) => {
    btn.addEventListener('click', () => onTogglePortraits && onTogglePortraits());
  });
  rootEl.querySelectorAll('[data-pick-portrait]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectPortrait && onSelectPortrait(btn.dataset.pickPortrait));
  });
}
