// Social / WhatsApp Share Card PNG Generator (100% Client-Side Offscreen Canvas + Web Share API)
import { getCardFlavorName } from './cardArt.js';
import { getDungeonById } from '../data/catalog.js';

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function generateShareCardBlob(runState) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const won = runState.status === 'won';
  const accent = won ? '#eab95c' : '#e8445c';

  // 1. Deep Dark-Fantasy Background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, won ? '#1c1526' : '#1c0b10');
  bgGrad.addColorStop(1, '#09070d');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Hero Artwork Banner (Per-Dungeon Victory Painting or Defeat Painting)
  const dungeon = getDungeonById(runState.dungeonId);
  const artSrc = won
    ? dungeon?.victoryImg || './assets/art/victory-crypt.webp'
    : './assets/art/defeat-banner.webp';
  const heroImg = await loadImage(artSrc);
  if (heroImg) {
    ctx.save();
    drawRoundedRect(ctx, 56, 150, W - 112, 540, 26);
    ctx.clip();
    const scale = Math.max((W - 112) / heroImg.width, 540 / heroImg.height);
    const dw = heroImg.width * scale;
    const dh = heroImg.height * scale;
    ctx.drawImage(heroImg, 56 + (W - 112 - dw) / 2, 150 + (540 - dh) / 2, dw, dh);
    const vig = ctx.createLinearGradient(0, 150, 0, 690);
    vig.addColorStop(0, 'rgba(10,7,14,0.12)');
    vig.addColorStop(0.6, 'rgba(10,7,14,0.52)');
    vig.addColorStop(1, 'rgba(10,7,14,0.96)');
    ctx.fillStyle = vig;
    ctx.fillRect(56, 150, W - 112, 540);
    ctx.restore();
  }

  // Ornate Outer Frame
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(234, 185, 92, 0.35)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 28);
  ctx.stroke();

  // 3. Brand Header
  ctx.fillStyle = '#eab95c';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("SCOUNDREL: KNAVE'S DESCENT", W / 2, 108);

  // 4. Outcome Title & Epitaph
  ctx.fillStyle = accent;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(won ? 'DUNGEON CONQUERED' : 'FALLEN IN THE DARK', W / 2, 565);

  ctx.fillStyle = '#fff3da';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(runState.dungeonName || 'Whispering Crypt', W / 2, 632);

  const killer =
    !won && runState.lastCardResolved ? getCardFlavorName(runState.lastCardResolved) : null;
  ctx.fillStyle = '#d4c3b0';
  ctx.font = '28px sans-serif';
  const epitaph = won
    ? `Cleared all 44 cards with ${runState.hp}/${runState.maxHp} HP remaining`
    : killer
    ? `Slain by ${killer} on Encounter ${runState.roomNumber}`
    : `Fell on Encounter ${runState.roomNumber}`;
  ctx.fillText(epitaph, W / 2, 678);

  // Honor Badge (Purist / No-Undo Victory)
  if (won && (runState.puristMode || !runState.usedUndo)) {
    const badgeLabel = runState.puristMode ? 'PURIST VICTORY' : 'NO-UNDO VICTORY';
    ctx.save();
    ctx.font = 'bold 20px sans-serif';
    const bw = ctx.measureText(badgeLabel).width + 44;
    const bx = (W - bw) / 2;
    const by = 486;
    drawRoundedRect(ctx, bx, by, bw, 38, 19);
    ctx.fillStyle = runState.puristMode ? 'rgba(130, 26, 42, 0.88)' : 'rgba(20, 74, 52, 0.88)';
    ctx.fill();
    ctx.strokeStyle = runState.puristMode ? '#ff8da1' : '#8cf0be';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff5e0';
    ctx.textAlign = 'center';
    ctx.fillText(badgeLabel, W / 2, by + 26);
    ctx.restore();
  }

  // 5. Big Score Banner
  drawRoundedRect(ctx, 84, 738, W - 168, 175, 22);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(234, 185, 92, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#c2b095';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('FINAL SCORE', W / 2, 786);

  ctx.fillStyle = '#ffe28a';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText(`${runState.score} PTS`, W / 2, 876);

  // 6. 3-Column Run Stats
  const stats = [
    { label: 'ENCOUNTERS', val: String(runState.roomNumber || 1) },
    { label: 'MONSTERS SLAIN', val: String(runState.monstersSlain || 0) },
    { label: 'CARDS CLEARED', val: `${runState.cardsCleared || 0}/44` },
  ];
  const cellW = (W - 168 - 40) / 3;
  stats.forEach((st, i) => {
    const cx = 84 + i * (cellW + 20);
    drawRoundedRect(ctx, cx, 948, cellW, 145, 18);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fff3da';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.fillText(st.val, cx + cellW / 2, 1022);

    ctx.fillStyle = '#a99b87';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(st.label, cx + cellW / 2, 1064);
  });

  // 7. Challenge Seed Footer
  const seed = runState.seed || 'RANDOM';
  drawRoundedRect(ctx, 84, 1130, W - 168, 128, 18);
  ctx.fillStyle = 'rgba(234, 185, 92, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(234, 185, 92, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#d6c3a5';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('CHALLENGE A FRIEND WITH THIS SEED', W / 2, 1176);

  ctx.fillStyle = '#fff3da';
  ctx.font = 'bold 44px monospace';
  ctx.fillText(`SEED: ${seed}`, W / 2, 1232);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export async function shareRunResult(runState) {
  const won = runState.status === 'won';
  const seed = runState.seed || 'RANDOM';
  const honorTag = won
    ? runState.puristMode
      ? ' [Purist]'
      : !runState.usedUndo
      ? ' [No-Undo]'
      : ''
    : '';
  const shareText = `${won ? 'Conquered' : 'Fell in'} ${runState.dungeonName}${honorTag} in Scoundrel: Knave's Descent! Score: ${runState.score} pts (${runState.monstersSlain} slain). Try my exact dungeon with Seed: ${seed}`;

  const blob = await generateShareCardBlob(runState);
  if (!blob) {
    return { ok: false, method: 'error' };
  }

  const file = new File([blob], `scroundrel-${seed.toLowerCase()}.png`, { type: 'image/png' });

  // Native Mobile Share Sheet (WhatsApp, Instagram, Discord, etc. on Pixel 9!)
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: "Scoundrel: Knave's Descent — Run Result",
        text: shareText,
        files: [file],
      });
      return { ok: true, method: 'native' };
    } catch (err) {
      if (err && err.name === 'AbortError') return { ok: false, method: 'cancelled' };
    }
  }

  // Fallback for desktop browsers: download PNG + copy summary text
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `scroundrel-${seed.toLowerCase()}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);

  try {
    await navigator.clipboard?.writeText(shareText);
  } catch {
    // Ignore clipboard restrictions
  }
  return { ok: true, method: 'download' };
}
