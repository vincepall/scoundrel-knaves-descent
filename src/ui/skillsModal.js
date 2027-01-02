// AAA Visual Branch-Colored 1-2-1-2 Diamond Skill Tree with Anchored Orb Popover
import {
  SKILL_BRANCHES,
  SKILL_POINT_LEVELS,
  SKILLS,
  getLevelProgress,
  getUnspentSkillPoints,
  canUnlockSkill,
  canUpgradeSkillRank,
  getSkillById,
  getSkillFocusInfo,
  getSkillUnlockedRank,
  getSkillActiveRank,
  getSkillRankSpec,
  getSkillRankRoman,
  isRank2Unlocked,
  isRank3Unlocked,
} from '../data/skills.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

export function buildKnaveSkillTreeHtml({
  profile,
  selectedSkillId = 'heavy-hand',
  inspectedRank = null,
  skillPopoverOpen = false,
  inActiveDungeon = false,
  activeRunSkills = null,
  activeRunSkillRanks = null,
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

  const helpIconBtnHtml = `<button type="button" class="st-help-btn" data-show-skills-intro aria-label="Show Skills Guide" title="Show Skills Guide">?</button>`;
  // Compact active loadout bar with antique branch-tinted chips
  const loadoutHtml =
    prog.maxActiveSlots === 0
      ? `<div class="st-loadout-locked">
           <span><strong>Skill Slots unlock at Lv. 3</strong> (Currently Lv. ${prog.level})</span>
           <span class="st-loadout-top-right"><span class="st-sp-pill">${unspentSp} SP</span>${helpIconBtnHtml}</span>
         </div>`
      : `<div class="st-loadout-bar ${inActiveDungeon ? 'is-vault-locked' : ''}">
           <div class="st-loadout-top">
             <span>${inActiveDungeon ? 'Locked Run Loadout' : 'Active Loadout'} (${equipped.length}/${prog.maxActiveSlots})</span>
             <span class="st-loadout-top-right"><span class="st-sp-pill ${unspentSp > 0 ? 'has-sp' : ''}">${unspentSp} SP Available</span>${helpIconBtnHtml}</span>
           </div>
           <div class="skill-slot-row">
             ${Array.from({ length: prog.maxActiveSlots }, (_, idx) => {
               const sid = equipped[idx];
               const sk = sid ? getSkillById(sid) : null;
               if (!sk) return `<span class="skill-slot-chip is-empty">Empty Slot</span>`;
               const chipBranch = SKILL_BRANCHES.find((b) => b.id === sk.branch) || SKILL_BRANCHES[0];
               const rk =
                 inActiveDungeon && activeRunSkillRanks
                   ? Math.max(1, Math.min(3, Number(activeRunSkillRanks[sk.id] || 1)))
                   : getSkillActiveRank(profile, sk.id);
               const rkTag = rk >= 2 ? ` ${getSkillRankRoman(rk)}` : '';
               return inActiveDungeon
                 ? `<span class="skill-slot-chip is-filled is-locked is-branch-tinted" style="--chip-accent:${chipBranch.accent};" title="Locked until this descent ends">
                      ${iconSvg(sk.icon || 'sparkle', 'inline-ico')}
                      <span>${esc(sk.name)}${rkTag}</span>
                    </span>`
                 : `<button type="button" class="skill-slot-chip is-filled is-branch-tinted" style="--chip-accent:${chipBranch.accent};" data-unequip-skill="${esc(sk.id)}" title="Tap to unequip (${esc(chipBranch.name)})">
                      ${iconSvg(sk.icon || 'sparkle', 'inline-ico')}
                      <span>${esc(sk.name)}${rkTag}</span>
                      <em aria-hidden="true">×</em>
                    </button>`;
             }).join('')}
           </div>
           ${focusPillHtml}
         </div>`;

  // Build anchored compact popover for the tapped orb (with 3-Rank selector & upgrade button!)
  const buildOrbPopover = (sk) => {
    if (!skillPopoverOpen || !sk || sk.id !== selectedSkill.id) return '';
    const isUnlocked = unlockedSet.has(sk.id);
    const isEquipped = equippedSet.has(sk.id);
    const unlockedRank = getSkillUnlockedRank(profile, sk.id);
    const activeRank = isUnlocked ? getSkillActiveRank(profile, sk.id) : 1;
    const viewRank = Math.max(1, Math.min(3, Number(inspectedRank) || activeRank || 1));
    const rankSpec = getSkillRankSpec(sk.id, viewRank) || sk;
    const check = canUnlockSkill(sk.id, profile);
    const upgCheck = isUnlocked ? canUpgradeSkillRank(sk.id, profile) : null;
    const ptrPos = sk.slot === 'left' ? 'is-left' : sk.slot === 'right' ? 'is-right' : 'is-center';

    const rankTabsHtml = `
      <div class="st-rank-seg" role="tablist" aria-label="Skill Rank">
        ${[1, 2, 3]
          .map((r) => {
            const owned = isUnlocked && r <= unlockedRank;
            const isActiveChoice = isUnlocked && r === activeRank;
            const isViewing = r === viewRank;
            const gated = (r === 2 && !isRank2Unlocked(profile)) || (r === 3 && !isRank3Unlocked(profile));
            return `<button
              type="button"
              class="st-rank-btn ${isViewing ? 'is-viewing' : ''} ${isActiveChoice ? 'is-active-rank' : ''} ${owned ? 'is-owned' : 'is-locked'}"
              data-select-skill-rank="${r}"
              title="${owned ? `Use Rank ${getSkillRankRoman(r)}` : gated ? `Clear Ch. ${r} to unlock` : `Rank ${getSkillRankRoman(r)}`}"
            >${owned ? '★' : '☆'} ${getSkillRankRoman(r)}</button>`;
          })
          .join('')}
      </div>
    `;

    let upgradeRowHtml = '';
    if (isUnlocked && unlockedRank < 3) {
      const nextR = unlockedRank + 1;
      const nextRoman = getSkillRankRoman(nextR);
      if (upgCheck?.ok) {
        upgradeRowHtml = `<button type="button" class="metal-btn st-rank-upg-btn" data-upgrade-skill-rank="${esc(sk.id)}">
          ★ Upgrade to Rank ${nextRoman} · ${upgCheck.cost} SP
        </button>`;
      } else {
        upgradeRowHtml = `<div class="st-rank-gate-note">${esc(upgCheck?.reason || `Rank ${nextRoman} locked`)}</div>`;
      }
    } else if (isUnlocked && unlockedRank === 3) {
      upgradeRowHtml = `<div class="st-rank-gate-note is-max">★★★ Mastered (Dial any Rank I–III above)</div>`;
    }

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
            <strong class="st-popover-name">${esc(sk.name)} ${getSkillRankRoman(viewRank)}</strong>
          </div>
          <button type="button" class="st-popover-close" data-close-popover aria-label="Close skill info">×</button>
        </div>
        ${rankTabsHtml}
        <div class="skill-tradeoff-lines">
          ${
            focusInfo.isMulticlass && rankSpec.multiPro
              ? `<div class="skill-pro is-split"><span>+</span> ${esc(rankSpec.multiPro)} <em>(Split Focus)</em></div>
                 <div class="skill-multi-note">Pure Path: ${esc(rankSpec.pro)}</div>`
              : `<div class="skill-pro"><span>+</span> ${esc(rankSpec.pro)}</div>
                 ${rankSpec.multiPro ? `<div class="skill-multi-note">Multiclass: ${esc(rankSpec.multiPro)}</div>` : ''}`
          }
          <div class="skill-con"><span>−</span> ${esc(rankSpec.con)}</div>
        </div>
        ${upgradeRowHtml}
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
    const glintSlotIdx =
      (sk.tier - 1) * 2 + (sk.slot === 'right' ? 1 : 0);
    const glintDelay = (glintSlotIdx * 1.15).toFixed(2);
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
            isEquipped
              ? `<svg class="st-eq-socket" viewBox="0 0 148 148" aria-hidden="true">
                   <circle class="st-eq-ring-outer" cx="74" cy="74" r="68" />
                   <circle class="st-eq-ring-inner" cx="74" cy="74" r="62" />
                   <g class="st-eq-clasps">
                     <polygon points="74,1 79,7 74,13 69,7" />
                     <polygon points="74,135 79,141 74,147 69,141" />
                     <polygon points="1,74 7,69 13,74 7,79" />
                     <polygon points="135,74 141,69 147,74 141,79" />
                   </g>
                 </svg>`
              : ''
          }
          ${
            sk.badge
              ? `<img class="st-node-badge-img" src="./${esc(sk.badge)}" alt="" loading="lazy" />`
              : iconSvg(sk.icon || 'sparkle', 'st-node-ico')
          }
          ${
            isUnlocked
              ? `<span class="st-orb-glint" style="--glint-delay:${glintDelay}s;" aria-hidden="true"></span>`
              : ''
          }
          ${
            isEquipped
              ? `<span class="st-eq-ribbon" aria-hidden="true">ACTIVE</span>`
              : ''
          }
          ${
            !isUnlocked
              ? `<span class="st-node-price ${canBuy ? 'can-buy' : ''}">${sk.cost} SP</span>`
              : ''
          }
        </span>
        ${
          isUnlocked
            ? (() => {
                const uRk = getSkillUnlockedRank(profile, sk.id);
                const aRk = getSkillActiveRank(profile, sk.id);
                return `<span class="st-rank-pips" aria-label="Rank ${aRk} of ${uRk} unlocked">${[1, 2, 3]
                  .map(
                    (r) =>
                      `<span class="st-rank-pip ${r <= aRk ? 'is-active' : r <= uRk ? 'is-owned' : 'is-locked'}">★</span>`
                  )
                  .join('')}</span>`;
              })()
            : ''
        }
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

  const BRANCH_BG_ART = {
    iron: './assets/art/place-forged-vault.webp',
    vials: './assets/art/place-belfry.webp',
    guile: './assets/art/place-hall-of-mirrors.webp',
  };
  const branchBgSrc = BRANCH_BG_ART[activeBranch.id] || BRANCH_BG_ART.iron;

  // Option 2: Glowing Arcane Constellation Streams & Smoke between skill tiers
  const renderArcaneStreams = (mode, leftLit, rightLit, uid) => {
    const isSplit = mode === 'split';
    const leftD = isSplit ? 'M 124 2 Q 94 14 66 36' : 'M 66 2 Q 94 24 124 36';
    const rightD = isSplit ? 'M 136 2 Q 166 14 194 36' : 'M 194 2 Q 166 24 136 36';
    const leftSparks = isSplit
      ? [[108, 10, 1.8], [90, 18, 2.3], [75, 29, 1.6]]
      : [[78, 11, 1.7], [95, 20, 2.3], [112, 30, 1.6]];
    const rightSparks = isSplit
      ? [[152, 10, 1.8], [170, 18, 2.3], [185, 29, 1.6]]
      : [[182, 11, 1.7], [165, 20, 2.3], [148, 30, 1.6]];

    const streamColor =
      activeBranch.id === 'vials'
        ? '#52e0a8'
        : activeBranch.id === 'guile'
        ? '#d8a8ff'
        : '#ff8a4c';
    const coreColor =
      activeBranch.id === 'vials'
        ? '#d8fff0'
        : activeBranch.id === 'guile'
        ? '#f6e8ff'
        : '#fff0c8';

    const renderStrand = (d, sparks, lit) => {
      if (!lit) {
        return `
          <g class="st-stream-strand is-dim">
            <path d="${d}" fill="none" stroke="rgba(180,190,205,0.16)" stroke-width="7" stroke-linecap="round" filter="url(#st-smk-${uid})" />
            <path d="${d}" fill="none" stroke="rgba(210,218,230,0.28)" stroke-width="1.4" stroke-dasharray="3 5" stroke-linecap="round" />
          </g>
        `;
      }
      const dots = sparks
        .map(
          ([cx, cy, r]) =>
            `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${coreColor}" opacity="0.92" filter="url(#st-glw-${uid})" />`
        )
        .join('');
      return `
        <g class="st-stream-strand is-lit">
          <path d="${d}" fill="none" stroke="${streamColor}" stroke-opacity="0.34" stroke-width="9" stroke-linecap="round" filter="url(#st-smk-${uid})" />
          <path d="${d}" fill="none" stroke="${streamColor}" stroke-opacity="0.82" stroke-width="2.6" stroke-linecap="round" filter="url(#st-glw-${uid})" />
          <path d="${d}" fill="none" stroke="${coreColor}" stroke-opacity="0.95" stroke-width="1.15" stroke-linecap="round" />
          ${dots}
        </g>
      `;
    };

    return `
      <svg class="st-stream-svg" viewBox="0 0 260 38" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <filter id="st-smk-${uid}" x="-30%" y="-40%" width="160%" height="180%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>
          <filter id="st-glw-${uid}" x="-30%" y="-40%" width="160%" height="180%">
            <feGaussianBlur stdDeviation="1.6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        ${renderStrand(leftD, leftSparks, leftLit)}
        ${renderStrand(rightD, rightSparks, rightLit)}
      </svg>
    `;
  };

  const diamondTreeHtml = `
    <div class="st-diamond-tree st-diamond-hero" style="--branch-accent:${activeBranch.accent};">
      <div class="st-diamond-row is-single">
        ${renderNode(t1)}
      </div>
      ${popT1}

      ${renderArcaneStreams('split', t1Lit, t1Lit, 's1')}

      <div class="st-diamond-row is-split">
        ${renderNode(t2Left)}
        ${renderNode(t2Right)}
      </div>
      ${popT2}

      ${renderArcaneStreams('converge', t2LeftLit, t2RightLit, 'c2')}

      <div class="st-diamond-row is-single">
        ${renderNode(t3)}
      </div>
      ${popT3}

      ${renderArcaneStreams('split', t3Lit, t3Lit, 's3')}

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

  const activeEquippedIds = (profile?.equippedSkills || []).filter((id) => unlockedSet.has(id)).slice(0, prog.maxActiveSlots);
  const buildLoadoutEffectsHtml = () => {
    if (!activeEquippedIds.length) return '';
    const has = (id) => activeEquippedIds.includes(id);
    const rk = (id) => (has(id) ? getSkillActiveRank(profile, id) : 0);
    const multi = focusInfo.isMulticlass;

    // Exact stacked numeric totals matching src/game/engine.js & boons.js across Ranks I/II/III
    const rawHpPen =
      (rk('iron-knuckles') === 2 ? -1 : rk('iron-knuckles') === 3 ? -2 : 0) +
      (rk('double-draught') === 1 || rk('double-draught') === 2 ? -2 : rk('double-draught') === 3 ? -3 : 0) +
      (rk('bitter-tonic') === 1 ? -2 : rk('bitter-tonic') >= 2 ? -3 : 0) +
      (rk('crimson-alchemist') === 1 || rk('crimson-alchemist') === 2 ? -3 : rk('crimson-alchemist') === 3 ? -4 : 0) +
      (rk('runesmith-reforge') === 1 ? -2 : rk('runesmith-reforge') >= 2 ? -3 : 0) +
      (rk('bloodforged-edge') === 2 ? -1 : 0) +
      (rk('soothing-salve') === 3 ? -1 : 0) +
      (rk('overflow-elixir') >= 2 ? -1 : 0) +
      (rk('cutpurse') === 1 ? -2 : rk('cutpurse') >= 2 ? -3 : 0) +
      (rk('shadow-gambit') === 3 ? -1 : 0);
    const cappedHpPen = Math.max(-3, rawHpPen);
    const wbR = rk('warlord-bulwark');
    const pvR = rk('panacea-vessel');
    const hpGain =
      (wbR === 3 ? (multi ? 3 : 6) : wbR === 2 ? (multi ? 2 : 4) : wbR === 1 ? (multi ? 2 : 3) : 0) +
      (pvR === 3 ? (multi ? 3 : 6) : pvR === 2 ? (multi ? 3 : 5) : pvR === 1 ? (multi ? 2 : 4) : 0);
    const netMaxHp = cappedHpPen + hpGain;

    const bfR = rk('bloodforged-edge');
    const tsR = rk('tempered-steel');
    const netWpnPower =
      (bfR === 3 ? (multi ? 2 : 3) : bfR >= 1 ? (multi ? 1 : 2) : 0) +
      (tsR === 3 ? (multi ? 1 : 2) : tsR === 2 ? 1 : tsR === 1 && !multi ? 1 : 0) +
      (has('soothing-salve') ? -1 : 0);

    const btR = rk('bitter-tonic');
    const abR = rk('ambush-blade');
    const netPotionHeal =
      (btR === 3 ? (multi ? 3 : 5) : btR === 2 ? (multi ? 3 : 4) : btR === 1 ? (multi ? 2 : 3) : 0) +
      (bfR === 3 ? -3 : bfR >= 1 ? -2 : 0) +
      (abR >= 2 ? -2 : abR === 1 ? -1 : 0) +
      (rk('runesmith-reforge') === 3 ? -1 : 0) +
      (rk('crimson-alchemist') >= 2 ? -1 : 0);

    const netBareDmg =
      (has('iron-knuckles') ? (multi ? -2 : -3) : 0) +
      (tsR === 3 ? 4 : tsR === 2 ? 3 : tsR === 1 ? 2 : 0) +
      (rk('heavy-hand') >= 2 ? 1 : 0);

    const sgR = rk('shadow-gambit');
    const netFleeCost =
      (pvR >= 2 ? 3 : pvR === 1 ? 2 : 0) +
      (sgR === 3 ? 2 : sgR >= 1 ? 1 : 0) +
      (wbR >= 2 ? 1 : 0);

    const cpR = rk('cutpurse');
    const hrR = rk('high-roller');
    const netGoldPct =
      (cpR === 3 ? (multi ? 45 : 80) : cpR === 2 ? (multi ? 30 : 55) : cpR === 1 ? (multi ? 20 : 35) : 0) +
      (wbR === 3 ? -50 : wbR === 2 ? -35 : wbR === 1 ? -25 : 0);
    const winGoldPct =
      hrR === 3 ? (multi ? 55 : 100) : hrR === 2 ? (multi ? 40 : 75) : hrR === 1 ? (multi ? 25 : 50) : 0;
    const netXpPct =
      cpR === 3 ? (multi ? 35 : 60) : cpR === 2 ? (multi ? 25 : 40) : cpR === 1 ? (multi ? 15 : 25) : 0;

    const totals = [];
    const fmt = (n) => (n > 0 ? `+${n}` : String(n));
    if (rawHpPen !== 0 || hpGain !== 0) {
      const capTag = rawHpPen < -3 ? ' · cap' : '';
      totals.push({
        label: 'Max HP',
        val: `${fmt(netMaxHp)}${capTag}`,
        tone: netMaxHp > 0 ? 'pos' : netMaxHp < 0 ? 'neg' : 'neu',
      });
    }
    if (netWpnPower !== 0) {
      totals.push({ label: 'Weapon Power', val: fmt(netWpnPower), tone: netWpnPower > 0 ? 'pos' : 'neg' });
    }
    if (netPotionHeal !== 0) {
      totals.push({ label: 'Potion Heal', val: `${fmt(netPotionHeal)} HP`, tone: netPotionHeal > 0 ? 'pos' : 'neg' });
    }
    if (netBareDmg !== 0) {
      totals.push({
        label: 'Barehanded',
        val: `${fmt(netBareDmg)} dmg`,
        tone: netBareDmg < 0 ? 'pos' : 'neg',
      });
    }
    if (netFleeCost > 0) {
      totals.push({ label: 'Flee Cost', val: `-${netFleeCost} HP`, tone: 'neg' });
    }
    if (netGoldPct !== 0 || winGoldPct > 0) {
      const gVal = winGoldPct > 0
        ? netGoldPct !== 0
          ? `${fmt(netGoldPct)}% (+${winGoldPct}% win)`
          : `+${winGoldPct}% win`
        : `${fmt(netGoldPct)}%`;
      totals.push({ label: 'Gold', val: gVal, tone: netGoldPct + winGoldPct >= 0 ? 'pos' : 'neg' });
    }
    if (netXpPct !== 0) {
      totals.push({ label: 'XP', val: `${fmt(netXpPct)}%`, tone: 'pos' });
    }

    const totalsHtml = totals.length
      ? `<div class="st-fx-totals">
           <div class="st-fx-kicker">Combined Totals</div>
           <div class="st-fx-chips">
             ${totals
               .map(
                 (t) =>
                   `<span class="st-fx-chip is-${t.tone}"><em>${esc(t.label)}</em> <strong>${esc(t.val)}</strong></span>`
               )
               .join('')}
           </div>
         </div>`
      : '';

    const skillRowsHtml = activeEquippedIds
      .map((id) => {
        const sk = getSkillById(id);
        if (!sk) return '';
        const aRk = getSkillActiveRank(profile, id);
        const spec = getSkillRankSpec(id, aRk) || sk;
        const proText = multi && spec.multiPro ? spec.multiPro : spec.pro;
        return `
          <div class="st-fx-skill-item">
            <div class="st-fx-skill-name">${esc(sk.name)} <span class="st-fx-rank-tag">${getSkillRankRoman(aRk)}</span></div>
            <div class="st-fx-line is-pro"><span>+</span> ${esc(proText)}</div>
            <div class="st-fx-line is-con"><span>−</span> ${esc(spec.con)}</div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="st-fx-summary" aria-label="Active Loadout Effects">
        ${totalsHtml}
        <div class="st-fx-list">
          <div class="st-fx-kicker">Active Effects${multi ? ' · Split Focus' : ' · Pure Path'}</div>
          ${skillRowsHtml}
        </div>
      </div>
    `;
  };
  const loadoutEffectsHtml = buildLoadoutEffectsHtml();

  const drawerToggleLabel = `${equippedSet.size}/${prog.maxActiveSlots}`;

  const showSkillsIntroTip = (unspentSp > 0 && !profile?.skillsIntroSeen) || profile?.skillsIntroForceShow;
  const skillsIntroHtml = showSkillsIntroTip
    ? `
      <div class="st-intro-tip" role="note">
        <div class="st-intro-tip-text">
          <strong>${iconSvg('sparkle', 'inline-ico')} Skills Guide:</strong>
          Tap a glowing orb to unlock it (every skill has a <em>+ Pro</em> &amp; <em>− Con</em>), then tap again to load it into a Slot. Stay <em>Pure Path</em> for max Pros or <em>Multiclass</em> for hybrid combos — pull the <strong>◂</strong> tab anytime for stacked totals &amp; SP milestones!
        </div>
        <button type="button" class="metal-btn st-intro-dismiss" data-dismiss-skills-intro>Got it</button>
      </div>
    `
    : '';

  return `
    <div class="st-wrap st-wrap-full">
      ${vaultLockBannerHtml}
      ${skillsIntroHtml}
      <div class="st-canvas st-canvas-hero is-branch-${esc(activeBranch.id)}" style="--branch-accent:${activeBranch.accent};">
        <img class="st-tree-bg-img" src="${esc(branchBgSrc)}" alt="" aria-hidden="true" />
        <div class="st-tree-bg-veil" aria-hidden="true"></div>
        <div class="st-branch-tabs" role="tablist" aria-label="Skill Tree Classes">
          ${branchTabsHtml}
        </div>
        ${diamondTreeHtml}
        ${
          !skillPopoverOpen
            ? `<div class="st-tap-hint">Tap any skill orb to inspect, unlock, or equip</div>`
            : ''
        }

        <div class="st-drawer-scrim" data-close-drawer aria-hidden="true"></div>
        <aside class="st-drawer-shell" aria-label="Active Loadout and Skill Point Progress">
          <button
            type="button"
            class="st-drawer-tab ${unspentSp > 0 ? 'has-sp' : ''}"
            data-toggle-drawer
            aria-expanded="false"
            aria-label="Toggle Active Loadout and SP Progress"
            title="Active Loadout & SP Progress"
          >
            <span class="st-drawer-arrow" aria-hidden="true">◂</span>
            <span class="st-drawer-tab-meta">${esc(drawerToggleLabel)}</span>
            ${unspentSp > 0 ? `<span class="st-drawer-sp-dot" aria-hidden="true">${unspentSp}</span>` : ''}
          </button>
          <div class="st-drawer-panel">
            ${loadoutHtml}
            ${loadoutEffectsHtml}
            ${roadmapHtml}
          </div>
        </aside>
      </div>
    </div>
  `;
}

export function wireKnaveSkillTreeEvents(rootEl, {
  onSelectSkill,
  onSelectSkillRank,
  onUpgradeSkillRank,
  onSwitchBranch,
  onClosePopover,
  onUnlockSkill,
  onToggleEquipSkill,
  onDismissSkillsIntro,
  onShowSkillsIntro,
}) {
  if (!rootEl) return;
  rootEl.querySelector('[data-dismiss-skills-intro]')?.addEventListener('click', () => {
    onDismissSkillsIntro && onDismissSkillsIntro();
  });
  rootEl.querySelector('[data-show-skills-intro]')?.addEventListener('click', () => {
    onShowSkillsIntro && onShowSkillsIntro();
  });
  const drawerShell = rootEl.querySelector('.st-drawer-shell');
  const drawerScrim = rootEl.querySelector('.st-drawer-scrim');
  const drawerTab = rootEl.querySelector('[data-toggle-drawer]');
  const setDrawerOpen = (open) => {
    if (!drawerShell) return;
    drawerShell.classList.toggle('is-open', open);
    drawerScrim?.classList.toggle('is-open', open);
    drawerTab?.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  drawerTab?.addEventListener('click', () => {
    setDrawerOpen(!drawerShell?.classList.contains('is-open'));
  });
  drawerScrim?.addEventListener('click', () => setDrawerOpen(false));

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
  rootEl.querySelectorAll('[data-select-skill-rank]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectSkillRank && onSelectSkillRank(Number(btn.dataset.selectSkillRank || 1)));
  });
  rootEl.querySelectorAll('[data-upgrade-skill-rank]').forEach((btn) => {
    btn.addEventListener('click', () => onUpgradeSkillRank && onUpgradeSkillRank(btn.dataset.upgradeSkillRank));
  });
  rootEl.querySelectorAll('[data-toggle-skill], [data-unequip-skill]').forEach((btn) => {
    const id = btn.dataset.toggleSkill || btn.dataset.unequipSkill;
    btn.addEventListener('click', () => onToggleEquipSkill && onToggleEquipSkill(id));
  });
}
