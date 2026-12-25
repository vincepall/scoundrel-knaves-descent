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
