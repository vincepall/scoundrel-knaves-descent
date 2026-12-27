// DOS2-Style Animated Motion-Comic Intro Cinematic Player (Ken Burns Pan/Zoom + Crossfades + Embers)
import { INTRO_CINEMATIC_SCENES } from '../data/storyLore.js';
import { iconSvg } from './icons.js';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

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
 * Dramatic full-screen letterbox Boss Entrance Cut-In Cinematic.
 * Reusable across all Campaign bosses, Endless Wave bosses, and Chapter 3 bosses.
 */
export function playBossEntranceCinematic({
  bossName = 'Dungeon Boss',
  bossTitle = 'Dungeon Sovereign',
  quote = 'Your fate is sealed.',
  artSrc = '',
  power = 14,
  wave = null,
  accent = '#d45064',
  passive = null,
  kickerLabel = null,
  onFinish,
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
      </div>
      <div class="boss-cine-content">
        <div class="boss-cine-kicker">${iconSvg('crown', 'inline-ico')} ${esc(kicker)}</div>
        <h2 class="boss-cine-name">${esc(bossName)}</h2>
        <div class="boss-cine-title">${esc(bossTitle)}</div>
        <p class="boss-cine-quote">“${esc(quote)}”</p>
        ${
          passive
            ? `<div class="boss-cine-passive">
                <div class="boss-cine-passive-head">${iconSvg('sparkle', 'inline-ico')} ${esc(passive.name)}</div>
                <div class="boss-cine-passive-desc">${esc(passive.summary)}</div>
              </div>`
            : ''
        }
        <div class="boss-cine-actions">
          <button type="button" class="primary-btn boss-cine-btn" data-boss-cine="close">
            Face the Boss ›
          </button>
          <span class="boss-cine-hint">Tap anywhere to skip</span>
        </div>
      </div>
      <div class="boss-cine-timer-bar" aria-hidden="true"><span></span></div>
    </div>
    <div class="boss-cine-bar boss-cine-bar-bottom" aria-hidden="true"></div>
  `;

  let closed = false;
  let autoTimer = null;
  const DURATION_MS = 4600;

  const close = () => {
    if (closed) return;
    closed = true;
    clearTimeout(autoTimer);
    document.removeEventListener('keydown', onKeyDown);
    overlay.classList.remove('open');
    overlay.classList.add('closing');
    setTimeout(() => {
      overlay.remove();
      if (typeof onFinish === 'function') onFinish();
    }, 280);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      close();
    }
  };

  document.addEventListener('keydown', onKeyDown);
  overlay.addEventListener('click', close);
  overlay.querySelector('[data-boss-cine="close"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    close();
  });

  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('open'));
  autoTimer = setTimeout(close, DURATION_MS);
}
