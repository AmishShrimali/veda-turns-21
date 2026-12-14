import { vedaContent } from '../data/vedaContent.js';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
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

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
  }
  return currentY;
}

export async function downloadKeepsakeCard() {
  const { recipient, wrapped } = vedaContent;
  const W = 1080;
  const H = 1920;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background paper stock
  ctx.fillStyle = '#FBF6EC';
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative border stripes
  ctx.fillStyle = '#E04F33';
  ctx.fillRect(0, 0, W, 28);
  ctx.fillStyle = '#0D8A7E';
  ctx.fillRect(0, H - 28, W, 28);

  // Header badge
  ctx.fillStyle = '#1F1A17';
  ctx.font = '700 32px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VEDA WRAPPED · EDITION 21 · DEC 15', W / 2, 118);

  ctx.fillStyle = '#E04F33';
  ctx.font = '900 58px "Fraunces", Georgia, serif';
  ctx.fillText(recipient.fullName, W / 2, 198);

  // Photo Polaroid frame
  const cardX = 110;
  const cardY = 250;
  const cardW = 860;
  const cardH = 980;

  // Hard offset shadow
  ctx.fillStyle = '#1F1A17';
  drawRoundedRect(ctx, cardX + 16, cardY + 16, cardW, cardH, 28);
  ctx.fill();

  ctx.fillStyle = '#FFFDF8';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#1F1A17';
  ctx.stroke();

  try {
    const img = await loadImage(wrapped.finale.photo);
    const px = cardX + 36;
    const py = cardY + 36;
    const pw = cardW - 72;
    const ph = 790;

    ctx.save();
    drawRoundedRect(ctx, px, py, pw, ph, 16);
    ctx.clip();

    const imgRatio = img.width / img.height;
    const boxRatio = pw / ph;
    let drawW, drawH, offsetX, offsetY;
    if (imgRatio > boxRatio) {
      drawH = ph;
      drawW = ph * imgRatio;
      offsetX = px - (drawW - pw) / 2;
      offsetY = py;
    } else {
      drawW = pw;
      drawH = pw / imgRatio;
      offsetX = px;
      offsetY = py - (drawH - ph) * 0.2;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    ctx.restore();

    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1F1A17';
    drawRoundedRect(ctx, px, py, pw, ph, 16);
    ctx.stroke();
  } catch {
    // Fallback if image load fails
  }

  ctx.fillStyle = '#1F1A17';
  ctx.font = '900 66px "Fraunces", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(wrapped.finale.message, W / 2, cardY + 915);

  // Quote sticker banner
  const qX = 100;
  const qY = 1280;
  const qW = 880;
  const qH = 220;

  ctx.fillStyle = '#1F1A17';
  drawRoundedRect(ctx, qX + 12, qY + 12, qW, qH, 24);
  ctx.fill();

  ctx.fillStyle = '#F4B400';
  drawRoundedRect(ctx, qX, qY, qW, qH, 24);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#1F1A17';
  ctx.stroke();

  ctx.fillStyle = '#1F1A17';
  ctx.font = '700 42px "Fraunces", Georgia, serif';
  wrapText(ctx, wrapped.finale.quote, W / 2, qY + 96, qW - 80, 56);

  // Award & Aliases footer
  ctx.fillStyle = '#1F1A17';
  ctx.font = '700 30px "Space Grotesk", sans-serif';
  ctx.fillText(`🏆 ${wrapped.noiseQuiz.awardTitle}`, W / 2, 1630);

  ctx.fillStyle = '#5B4F47';
  ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Vedamma · Gedasauras · The Millennial · Odia', W / 2, 1715);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = 'veda-wrapped-21.png';
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
