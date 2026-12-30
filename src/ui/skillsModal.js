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

  // Branch-Colored Class Tabs (Fighter / Healer / Rogue) + Spacious 1 -> 2 -> 1 -> 2 Diamond Tree
  const activeBranch = selBranch;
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
        data-select-skill="${esc(targetSkill.id)}"
      >
        ${iconSvg(branch.icon || 'sparkle', 'inline-ico')}
        <span class="st-branch-tab-name">${esc(branch.name)}</span>
        <span class="st-branch-tab-cnt">${bEquipped > 0 ? `${bEquipped}✓` : `${bUnlocked}/${bSkills.length}`}</span>
      </button>
    `;
  }).join('');

  const diamondTreeHtml = `
    <div class="st-diamond-tree" style="--branch-accent:${activeBranch.accent};">
      <div class="st-diamond-row is-single">
        ${renderNode(t1)}
      </div>

      <svg class="st-diamond-conn" viewBox="0 0 240 24" preserveAspectRatio="none" aria-hidden="true">
        <path class="st-conn-path ${t1Lit ? 'is-lit' : ''}" d="M 120 0 L 120 10 L 60 10 L 60 24" />
        <path class="st-conn-path ${t1Lit ? 'is-lit' : ''}" d="M 120 0 L 120 10 L 180 10 L 180 24" />
      </svg>

      <div class="st-diamond-row is-split">
        ${renderNode(t2Left)}
        ${renderNode(t2Right)}
      </div>

      <svg class="st-diamond-conn" viewBox="0 0 240 24" preserveAspectRatio="none" aria-hidden="true">
        <path class="st-conn-path ${t2LeftLit ? 'is-lit' : ''}" d="M 60 0 L 60 12 L 120 12 L 120 24" />
        <path class="st-conn-path ${t2RightLit ? 'is-lit' : ''}" d="M 180 0 L 180 12 L 120 12 L 120 24" />
      </svg>

      <div class="st-diamond-row is-single">
        ${renderNode(t3)}
      </div>

      <svg class="st-diamond-conn" viewBox="0 0 240 24" preserveAspectRatio="none" aria-hidden="true">
        <path class="st-conn-path ${t3Lit ? 'is-lit' : ''}" d="M 120 0 L 120 10 L 60 10 L 60 24" />
        <path class="st-conn-path ${t3Lit ? 'is-lit' : ''}" d="M 120 0 L 120 10 L 180 10 L 180 24" />
      </svg>

      <div class="st-diamond-row is-split">
        ${renderNode(t4Left)}
        ${renderNode(t4Right)}
      </div>
    </div>
  `;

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
        <div class="st-branch-tabs" role="tablist" aria-label="Skill Tree Classes">
          ${branchTabsHtml}
        </div>
        ${diamondTreeHtml}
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
