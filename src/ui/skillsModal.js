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

  // 3-Column Visual Skill Tree
  const columnsHtml = SKILL_BRANCHES.map((branch) => {
    const branchSkills = SKILLS.filter((s) => s.branch === branch.id).sort((a, b) => a.tier - b.tier);
    const nodesHtml = branchSkills
      .map((sk, idx) => {
        const isUnlocked = unlockedSet.has(sk.id);
        const isEquipped = equippedSet.has(sk.id);
        const isSelected = sk.id === selectedSkill.id;
        const canBuy = !isUnlocked && canUnlockSkill(sk.id, profile).ok;
        const prevUnlocked = idx === 0 ? true : unlockedSet.has(branchSkills[idx - 1].id);
        const stateCls = isEquipped
          ? 'is-equipped'
          : isUnlocked
          ? 'is-unlocked'
          : canBuy
          ? 'is-unlockable'
          : 'is-locked';
        const shortName = sk.name.replace(/^Runesmith’s /, '').replace(/^Bloodforged /, 'Blood ');
        return `
          ${idx > 0 ? `<div class="st-vert-line ${prevUnlocked ? 'is-lit' : ''}"></div>` : ''}
          <button
            type="button"
            class="st-node ${stateCls} ${isSelected ? 'is-selected' : ''}"
            data-select-skill="${esc(sk.id)}"
            title="${esc(sk.name)}"
          >
            <span class="st-node-orb">
              ${iconSvg(sk.icon || 'sparkle', 'st-node-ico')}
              ${isEquipped ? '<span class="st-node-eq" aria-hidden="true">✓</span>' : ''}
              ${!isUnlocked ? `<span class="st-node-cost">${sk.cost}</span>` : ''}
            </span>
            <span class="st-node-lbl">${esc(shortName)}</span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="st-branch-col" style="--branch-accent:${branch.accent};">
        <div class="st-branch-head">
          <span class="st-branch-title">${esc(branch.name)}</span>
        </div>
        <div class="st-branch-nodes">
          ${nodesHtml}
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
        <svg class="st-trunk-svg st-trunk-compact" viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 50 4 L 250 4" stroke="rgba(234,185,92,0.58)" stroke-width="2" fill="none" />
          <path d="M 50 4 L 50 22" stroke="rgba(224,139,76,0.75)" stroke-width="2" fill="none" />
          <path d="M 150 4 L 150 22" stroke="rgba(224,88,114,0.75)" stroke-width="2" fill="none" />
          <path d="M 250 4 L 250 22" stroke="rgba(234,185,92,0.75)" stroke-width="2" fill="none" />
        </svg>
        <div class="st-branches-grid">
          ${columnsHtml}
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
