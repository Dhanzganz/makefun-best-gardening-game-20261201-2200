// Plant drawing for Sunpatch Hollow: every crop, every growth stage, in code.
// One job: make a plot's crop recognisable at a glance, with no image files.
// Stages: 0 seed mound, 1 sprout, 2 growing leaves, 3 mature with fruit.
import { CROPS, growthStage } from './crops.js';

/** Draw one leaf: an ellipse rotated around its base point. */
function leaf(ctx, x, y, len, wid, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, wid / 2, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw a small flower/star for the starberry's mature stage. */
function star(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draw the crop on a plot centred at (cx, cy) with the given pixel size.
 * `progress` 0..1 drives the stage; `wobble` is a small time-based sway.
 */
export function drawPlant(ctx, cropId, progress, cx, cy, size, wobble) {
  const crop = CROPS[cropId];
  const stage = growthStage(progress);
  const s = size / 100;
  const sway = Math.sin(wobble + cx * 0.05) * 2 * s;

  if (stage === 0) {
    // A fresh seed mound: three dots in the soil.
    ctx.fillStyle = '#3a2a18';
    for (const [dx, dy, r] of [[-6, 2, 2.4], [2, -2, 2.8], [8, 3, 2.2]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // Stem.
  const height = stage === 1 ? 16 : stage === 2 ? 30 : 40;
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = Math.max(2, 3.5 * s);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.quadraticCurveTo(cx + sway, cy - height * 0.6 * s, cx + sway * 1.6, cy - height * s);
  ctx.stroke();
  const topX = cx + sway * 1.6;
  const topY = cy - height * s;

  if (stage === 1) {
    leaf(ctx, cx, cy - 8 * s, 14, 7, -0.7, crop.leaf);
    leaf(ctx, cx, cy - 8 * s, 14, 7, 0.7, crop.leaf);
    return;
  }

  // Leaves fan out from the stem.
  const spread = stage === 2 ? 0.9 : 1.15;
  leaf(ctx, cx, cy - 14 * s, 26, 12, -0.9 * spread, crop.leaf);
  leaf(ctx, cx, cy - 14 * s, 26, 12, 0.9 * spread, crop.leaf);
  leaf(ctx, cx, cy - 22 * s, 22, 10, -0.35, crop.leaf);
  leaf(ctx, cx, cy - 22 * s, 22, 10, 0.35, crop.leaf);

  if (stage === 2) {
    // A bud hints at what is coming.
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(topX, topY - 4 * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Mature: the fruit each crop is known by.
  if (cropId === 'radish') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx, cy - 6 * s, 11 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2f2f2';
    ctx.beginPath();
    ctx.arc(cx - 3 * s, cy - 9 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'lettuce') {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, r] of [[-8, -14, 9], [8, -14, 9], [0, -20, 10], [-4, -8, 8], [5, -8, 8]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'carrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 9 * s, cy - 26 * s);
    ctx.lineTo(cx + 9 * s, cy - 26 * s);
    ctx.lineTo(cx, cy - 4 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c96a10';
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 5 * s, cy - 20 * s);
    ctx.lineTo(cx + 5 * s, cy - 20 * s);
    ctx.moveTo(cx - 3 * s, cy - 13 * s);
    ctx.lineTo(cx + 4 * s, cy - 13 * s);
    ctx.stroke();
  } else if (cropId === 'tomato') {
    for (const [dx, dy] of [[-10, -16], [9, -22], [0, -8]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(cx + dx * s - 2.5 * s, cy + dy * s - 2.5 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 8 * s, 17 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a10';
    ctx.lineWidth = 1.6 * s;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s * 0.6, cy - 8 * s, 5 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20 * s);
    ctx.quadraticCurveTo(cx + 4 * s, cy - 26 * s, cx + 8 * s, cy - 24 * s);
    ctx.stroke();
  } else if (cropId === 'starberry') {
    star(ctx, cx - 9 * s, cy - 18 * s, 8 * s, crop.fruit);
    star(ctx, cx + 9 * s, cy - 24 * s, 7 * s, crop.fruit);
    star(ctx, cx, cy - 12 * s, 9 * s, '#e8b4ff');
    ctx.fillStyle = '#fff6c9';
    ctx.beginPath();
    ctx.arc(cx, cy - 12 * s, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draw a weed: spiky dark leaves a player will want to pull. */
export function drawWeed(ctx, cx, cy, size) {
  const s = size / 100;
  ctx.strokeStyle = '#3f6b2f';
  ctx.lineWidth = 2.5 * s;
  ctx.lineCap = 'round';
  for (const [dx, dy] of [[-10, -14], [-3, -18], [5, -15], [11, -10]]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dx * s, cy + dy * s);
    ctx.stroke();
  }
}
