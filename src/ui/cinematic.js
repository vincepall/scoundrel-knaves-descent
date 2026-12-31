// DOS2-Style Animated Motion-Comic Intro Cinematic Player (Ken Burns Pan/Zoom + Crossfades + Embers)
import { INTRO_CINEMATIC_SCENES } from '../data/storyLore.js';
import { iconSvg } from './icons.js';
import { esc } from './domUtils.js';

export function playStoryCinematic({ scenes = INTRO_CINEMATIC_SCENES, finishLabel = 'Begin Descent', onFinish } = {}) {
  const existing = document.getElementById('story-cinematic-overlay');
  if (existing) existing.remove();
  const activeScenes = Array.isArray(scenes) && scenes.length > 0 ? scenes : INTRO_CINEMATIC_SCENES;

  const overlay = document.createElement('div');
  overlay.id = 'story-cinematic-overlay';
  overlay.className = 'cinematic-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', "Scoundrel: Knave's Descent Story Cinematic");

  let index = 0;
  let autoTimer = null;
  const SCENE_MS = 6200;

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (index >= activeScenes.length - 1) close();
      else renderScene(index + 1);
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      renderScene(index - 1);
    }
  };
  document.addEventListener('keydown', onKeyDown);

  const close = () => {
    clearTimeout(autoTimer);
    document.removeEventListener('keydown', onKeyDown);
    overlay.classList.remove('open');
    setTimeout(() => {
      overlay.remove();
      if (typeof onFinish === 'function') onFinish();
    }, 320);
  };

  const renderScene = (idx) => {
    clearTimeout(autoTimer);
    index = idx;
    const scene = activeScenes[index];
    if (!scene) {
      close();
      return;
    }

    const isLast = index === activeScenes.length - 1;
    const dotsHtml = activeScenes.map(
      (_, i) => `<span class="cine-dot ${i === index ? 'active' : i < index ? 'done' : ''}"></span>`
    ).join('');

    overlay.innerHTML = `
      <div class="cine-stage">
        <div class="cine-frame">
          <img
            class="cine-img ${scene.pan}"
            src="${esc(scene.img)}"
            alt="${esc(scene.kicker)}"
          />
          <div class="cine-vignette" aria-hidden="true"></div>
          <div class="cine-embers" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
          <div class="cine-letterbox-top">
            <span class="cine-kicker">${esc(scene.kicker)}</span>
            <button type="button" class="cine-skip-btn" data-cine="skip">Skip ${iconSvg('close', 'inline-ico')}</button>
          </div>
          <div class="cine-caption-box">
            <p class="cine-caption">${esc(scene.caption)}</p>
            <div class="cine-footer">
              <div class="cine-dots">${dotsHtml}</div>
              <button type="button" class="primary-btn cine-next-btn" data-cine="next">
                ${isLast ? esc(finishLabel) : 'Next Scene ›'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    overlay.querySelector('[data-cine="skip"]').addEventListener('click', close);
    overlay.querySelector('[data-cine="next"]').addEventListener('click', () => {
      if (isLast) close();
      else renderScene(index + 1);
    });

    autoTimer = setTimeout(() => {
      if (isLast) close();
      else renderScene(index + 1);
    }, SCENE_MS);
  };

  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('open'));
  renderScene(0);
}

/**
 * Interactive full-screen letterbox Boss Entrance Cut-In Cinematic (NO auto-close timer).
 * Displays the boss's opening taunt, Signature Ability, and 2 clickable Knave dialogue responses.
 */
export function playBossEntranceCinematic({
  bossName = 'Dungeon Boss',
  bossTitle = 'Dungeon Sovereign',
  quote = 'Your fate is sealed.',
  choices = ['Step aside. I am taking this vault.', 'Deal your best hand.'],
  heardChoices = [],
  playerName = 'Knave',
  artSrc = '',
  power = 14,
  wave = null,
  accent = '#d45064',
  passive = null,
  kickerLabel = null,
  onChoose,
} = {}) {
  const existing = document.getElementById('boss-cinematic-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'boss-cinematic-overlay';
  overlay.className = 'boss-cine-overlay';
  overlay.style.setProperty('--boss-accent', accent || '#d45064');
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', `Boss Encounter: ${bossName}`);

  const kicker = kickerLabel || (wave ? `WAVE ${wave} BOSS · POWER ${power}` : `BOSS ENCOUNTER · POWER ${power}`);
  const safeUrl = String(artSrc || '').replaceAll('"', '%22').replaceAll("'", '%27');
  const speaker = (playerName || '').trim() || 'Knave';
  const choiceList = Array.isArray(choices) && choices.length >= 2
    ? choices.slice(0, 3)
    : ['Step aside. I am taking this vault.', 'The Sovereign Deck must be restored.', 'Deal your best hand.'];

  overlay.innerHTML = `
    <div class="boss-cine-bar boss-cine-bar-top" aria-hidden="true"></div>
    <div class="boss-cine-stage">
      <div class="boss-cine-art-wrap">
        <div
          class="boss-cine-art"
          role="img"
          aria-label="${esc(bossName)}"
          style="background-image:url('${safeUrl}')"
        ></div>
        <div class="boss-cine-vignette" aria-hidden="true"></div>
        <div class="boss-cine-slash" aria-hidden="true"></div>
        <div class="cine-embers boss-cine-embers" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
        <div class="boss-cine-art-overlay">
          <div class="boss-cine-kicker">${iconSvg('crown', 'inline-ico')} ${esc(kicker)}</div>
          <h2 class="boss-cine-name">${esc(bossName)}</h2>
          <div class="boss-cine-title">${esc(bossTitle)}</div>
        </div>
      </div>
      ${
        passive
          ? `<div class="boss-cine-trait-bar" aria-label="Boss Signature Ability">
              <div class="boss-cine-trait-tag">${iconSvg('swords', 'inline-ico')} BOSS TRAIT · ${esc(passive.name)}</div>
              <div class="boss-cine-trait-desc">${esc(passive.summary)}</div>
            </div>`
          : ''
      }
      <div class="boss-cine-convo">
        <div class="boss-convo-speech">
          <div class="boss-convo-speaker">${esc(bossName)}</div>
          <p class="boss-convo-line">“${esc(quote)}”</p>
        </div>
        <div class="boss-convo-divider" aria-hidden="true"><span>Your Reply</span></div>
        <div class="boss-cine-choices" role="group" aria-label="Choose your reply">
          ${choiceList
            .map(
              (line, idx) => {
                const alreadyHeard = Array.isArray(heardChoices) && heardChoices.includes(idx);
                return `
              <button type="button" class="boss-dialogue-choice ${alreadyHeard ? 'is-heard' : ''}" data-boss-choice="${idx}">
                <span class="boss-choice-num">${idx + 1}.</span>
                <span class="boss-choice-body">
                  <span class="boss-choice-speaker">${esc(speaker)}:${alreadyHeard ? ' <em class="boss-choice-heard">✓ Heard</em>' : ''}</span>
                  <span class="boss-choice-text">“${esc(line)}”</span>
                </span>
              </button>
            `;
              }
            )
            .join('')}
        </div>
      </div>
    </div>
    <div class="boss-cine-bar boss-cine-bar-bottom" aria-hidden="true"></div>
  `;

  let closed = false;

  const choose = (idx) => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKeyDown);
    overlay.classList.remove('open');
    overlay.classList.add('closing');
    setTimeout(() => {
      overlay.remove();
      if (typeof onChoose === 'function') onChoose(idx);
    }, 260);
  };

  const onKeyDown = (e) => {
    if (e.key === '1' || e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault();
      choose(0);
    } else if (e.key === '2' && choiceList.length >= 2) {
      e.preventDefault();
      choose(1);
    } else if (e.key === '3' && choiceList.length >= 3) {
      e.preventDefault();
      choose(2);
    }
  };

  document.addEventListener('keydown', onKeyDown);
  overlay.querySelectorAll('[data-boss-choice]').forEach((btn) => {
    btn.addEventListener('click', () => choose(Number(btn.dataset.bossChoice) || 0));
  });

  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('open'));
}

/**
 * Interactive Boss Defeat Callback Cut-In (NO auto-close timer).
 * Directly answers the dialogue line the player chose when confronting the boss.
 */
export function playBossDefeatCinematic({
  bossName = 'Dungeon Boss',
  bossTitle = 'Vanquished',
  playerName = 'Knave',
  chosenLine = '',
  defeatReply = 'Well fought…',
  artSrc = '',
  unmaskPortraitSrc = '',
  accent = '#eab95c',
  continueLabel = 'Continue ›',
  onFinish,
} = {}) {
  const existing = document.getElementById('boss-cinematic-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'boss-cinematic-overlay';
  overlay.className = `boss-cine-overlay is-defeat${unmaskPortraitSrc ? ' is-unmask-reveal' : ''}`;
  overlay.style.setProperty('--boss-accent', accent || '#eab95c');
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', `${bossName} Vanquished`);

  const safeUrl = String(artSrc || '').replaceAll('"', '%22').replaceAll("'", '%27');
  const safePortraitUrl = String(unmaskPortraitSrc || '').replaceAll('"', '%22').replaceAll("'", '%27');
  const speaker = (playerName || '').trim() || 'Knave';

  const artContentHtml = safePortraitUrl
    ? `<div
         class="boss-cine-art unmask-face-art"
         role="img"
         aria-label="Your own unmasked face"
         style="background-image:url('${safePortraitUrl}')"
       ></div>
       <div class="unmask-mask-half is-left" style="background-image:url('${safeUrl}')" aria-hidden="true"></div>
       <div class="unmask-mask-half is-right" style="background-image:url('${safeUrl}')" aria-hidden="true"></div>`
    : `<div
         class="boss-cine-art"
         role="img"
         aria-label="${esc(bossName)}"
         style="background-image:url('${safeUrl}')"
       ></div>`;

  overlay.innerHTML = `
    <div class="boss-cine-bar boss-cine-bar-top" aria-hidden="true"></div>
    <div class="boss-cine-stage">
      <div class="boss-cine-art-wrap is-defeat-art">
        ${artContentHtml}
        <div class="boss-cine-vignette" aria-hidden="true"></div>
        <div class="boss-cine-art-overlay">
          <div class="boss-cine-kicker">${iconSvg('trophy', 'inline-ico')} ${safePortraitUrl ? 'THE MASK SHATTERS — YOUR OWN FACE' : 'BOSS VANQUISHED'}</div>
          <h2 class="boss-cine-name">${esc(bossName)}</h2>
          <div class="boss-cine-title">${esc(bossTitle)}</div>
        </div>
      </div>
      <div class="boss-cine-convo is-defeat-convo">
        ${
          chosenLine
            ? `<div class="boss-convo-player-echo">
                <div class="boss-convo-player-speaker">${esc(speaker)}</div>
                <p class="boss-convo-player-line">“${esc(chosenLine)}”</p>
              </div>`
            : ''
        }
        <div class="boss-convo-speech is-final-speech">
          <div class="boss-convo-speaker">${esc(bossName)}</div>
          <p class="boss-convo-line">“${esc(defeatReply)}”</p>
        </div>
        <div class="boss-cine-actions">
          <button type="button" class="primary-btn boss-cine-btn" data-boss-cine="close">
            ${esc(continueLabel)}
          </button>
        </div>
      </div>
    </div>
    <div class="boss-cine-bar boss-cine-bar-bottom" aria-hidden="true"></div>
  `;

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKeyDown);
    overlay.classList.remove('open');
    overlay.classList.add('closing');
    setTimeout(() => {
      overlay.remove();
      if (typeof onFinish === 'function') onFinish();
    }, 260);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      close();
    }
  };

  document.addEventListener('keydown', onKeyDown);
  overlay.querySelector('[data-boss-cine="close"]')?.addEventListener('click', close);

  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('open'));
}
