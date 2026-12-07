// The painted scene: one cottage room at dusk, drawn fresh every frame
// on a canvas. Nothing here is loaded from a file — every wall, wave
// and wick is a shape this file draws.

import { HOTSPOTS } from './hotspots.js';
import { ITEMS, drawItemIcon, itemSlot } from './inventory.js';

const W = 1280;
const H = 800;

// A small helper: a vertical colour blend.
function shade(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWall(ctx) {
  shade(ctx, 0, 0, W, 640, '#4a3421', '#2b1d11');
  // Plank seams.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 80; y < 640; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Floor boards.
  shade(ctx, 0, 600, W, 40, '#5d4126', '#4a3018');
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(0, 636, W, 4);
  // A braided rug under the table.
  ctx.fillStyle = '#7a2e2e';
  ellipse(ctx, 610, 622, 210, 16);
  ctx.fillStyle = '#a34a3a';
  ellipse(ctx, 610, 622, 160, 11);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 610, 622, 100, 7);
}

function drawWindow(ctx, state, t) {
  // Frame.
  ctx.fillStyle = '#241608';
  ctx.fillRect(70, 80, 320, 310);
  // Dusk sky over the sea.
  shade(ctx, 86, 96, 288, 278, '#2c3e57', '#c96a3a');
  // Storm clouds.
  ctx.fillStyle = 'rgba(30,34,48,0.85)';
  ellipse(ctx, 150, 140, 70, 22);
  ellipse(ctx, 280, 120, 90, 26);
  ellipse(ctx, 330, 170, 60, 18);
  // The sea.
  ctx.fillStyle = '#16324a';
  ctx.fillRect(86, 240, 288, 134);
  ctx.strokeStyle = 'rgba(180,210,235,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const y = 265 + i * 28;
    const wobble = Math.sin(t / 700 + i * 1.7) * 8;
    ctx.beginPath();
    ctx.moveTo(100 + wobble, y);
    ctx.quadraticCurveTo(200, y - 8, 360, y + wobble * 0.5);
    ctx.stroke();
  }
  // One distant ship, waiting on the light.
  ctx.fillStyle = '#0d0f14';
  ctx.fillRect(140, 250, 46, 10);
  ctx.fillRect(158, 232, 6, 20);
  const shipLight = state.lanternLit ? '#ffd97a' : '#8a6f4d';
  ctx.fillStyle = shipLight;
  ellipse(ctx, 161, 230, 4, 4);
  // Window crossbars.
  ctx.fillStyle = '#241608';
  ctx.fillRect(224, 96, 12, 278);
  ctx.fillRect(86, 228, 288, 12);
  // When the lamp burns, its light spills through the glass.
  if (state.lanternLit) {
    const glow = ctx.createRadialGradient(610, 380, 20, 610, 380, 560);
    glow.addColorStop(0, 'rgba(255,190,90,0.20)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, 640);
  }
}

function drawShelfAndRadio(ctx, state) {
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(820, 225, 250, 14);
  // Radio body.
  ctx.fillStyle = '#5d3a1e';
  roundRect(ctx, 840, 115, 190, 108, 10);
  ctx.fill();
  ctx.fillStyle = '#2b1a0c';
  roundRect(ctx, 855, 130, 80, 60, 6);
  ctx.fill();
  // Speaker grille.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  for (let y = 140; y < 182; y += 8) {
    ctx.beginPath();
    ctx.moveTo(861, y);
    ctx.lineTo(929, y);
    ctx.stroke();
  }
  // Dial, glowing faintly when the radio has spoken.
  ctx.fillStyle = state.radioHeard ? '#ffd97a' : '#8a6f4d';
  ellipse(ctx, 990, 150, 16, 16);
  ctx.fillStyle = '#2b1a0c';
  ctx.beginPath();
  ctx.moveTo(990, 150);
  ctx.lineTo(1002, 140);
  ctx.stroke();
  // Antenna.
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(855, 115);
  ctx.lineTo(815, 60);
  ctx.stroke();
  // Two little knobs.
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 975, 195, 7, 7);
  ellipse(ctx, 1003, 195, 7, 7);
}

function drawTableAndLantern(ctx, state, t) {
  // Table.
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(470, 470, 300, 18);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(490, 488, 16, 112);
  ctx.fillRect(734, 488, 16, 112);
  // The brass lantern.
  const lx = 610;
  const flicker = state.lanternLit ? Math.sin(t / 90) * 3 + Math.sin(t / 47) * 2 : 0;
  if (state.lanternLit) {
    const glow = ctx.createRadialGradient(lx, 370, 10, lx, 370, 260);
    glow.addColorStop(0, 'rgba(255,190,90,0.55)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 260, 110, 520, 520);
  }
  // Base, glass, cap, handle.
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(lx - 42, 448, 84, 22);
  ctx.fillStyle = state.lanternLit ? 'rgba(255,214,130,0.9)' : 'rgba(160,170,180,0.35)';
  ctx.fillRect(lx - 34, 350, 68, 98);
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 5;
  ctx.strokeRect(lx - 34, 350, 68, 98);
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(lx - 38, 336, 76, 16);
  ctx.beginPath();
  ctx.arc(lx, 336, 26, Math.PI, 0);
  ctx.stroke();
  if (state.lanternLit) {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(lx, 372 + flicker);
    ctx.quadraticCurveTo(lx - 14, 405, lx, 428);
    ctx.quadraticCurveTo(lx + 14, 405, lx, 372 + flicker);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ellipse(ctx, lx, 412, 6, 10);
  } else {
    // Cold wick.
    ctx.strokeStyle = '#2b1a0c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, 428);
    ctx.lineTo(lx, 410);
    ctx.stroke();
  }
}

function drawDoor(ctx, state) {
  const x = 1065;
  const y = 170;
  const w = 155;
  const h = 430;
  if (state.doorOpen) {
    // Dawn pours in through the open door.
    const dawn = ctx.createLinearGradient(x, y, x + w, y + h);
    dawn.addColorStop(0, '#ffe9b0');
    dawn.addColorStop(1, '#e8824a');
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.moveTo(x + 10, y + h);
    ctx.lineTo(x + w - 10, y + h);
    ctx.lineTo(x + w - 40, y);
    ctx.lineTo(x + 40, y);
    ctx.closePath();
    ctx.fill();
    // The door itself, swung open against the wall.
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(x - 26, y + 6, 24, h - 6);
  } else {
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#2b1a0c';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, y + 14, w - 24, 180);
    ctx.strokeRect(x + 12, y + 216, w - 24, 180);
    // Keyhole and handle.
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, x + w - 26, y + 300, 7, 7);
    ctx.fillStyle = '#1c1006';
    ellipse(ctx, x + w - 26, y + 300, 3, 3);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(x + w - 30, y + 316, 8, 8);
  }
}

function drawMira(ctx, state, t) {
  // Mira, the keeper: a hooded silhouette with a warm rim of light.
  const x = 400;
  const sway = Math.sin(t / 900) * 2;
  ctx.save();
  ctx.translate(x + sway, 0);
  // Cloak.
  ctx.fillStyle = '#1f4d4a';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(-52, 420, -58, 600);
  ctx.lineTo(58, 600);
  ctx.quadraticCurveTo(52, 420, 0, 330);
  ctx.closePath();
  ctx.fill();
  // Rim light on the cloak's lamp side.
  ctx.strokeStyle = state.lanternLit ? 'rgba(255,200,110,0.9)' : 'rgba(255,200,110,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(20, 350);
  ctx.quadraticCurveTo(52, 430, 56, 590);
  ctx.stroke();
  // Hood and shadowed face.
  ctx.fillStyle = '#16382f';
  ctx.beginPath();
  ctx.arc(0, 322, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d0f14';
  ctx.beginPath();
  ctx.arc(4, 326, 24, 0, Math.PI * 2);
  ctx.fill();
  // Two eyes, catching the dark.
  ctx.fillStyle = '#ffe9a8';
  ellipse(ctx, -4, 322, 2.5, 3.5);
  ellipse(ctx, 12, 322, 2.5, 3.5);
  // An arm reaching toward the table.
  ctx.strokeStyle = '#1f4d4a';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(30, 430);
  ctx.quadraticCurveTo(80, 450, 120, 470);
  ctx.stroke();
  ctx.restore();
  // Her name, small, beneath her.
  ctx.fillStyle = 'rgba(230,220,200,0.75)';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Mira, keeper of the light', x, 628);
  ctx.textAlign = 'left';
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = 'rgba(12,10,16,0.88)';
  roundRect(ctx, 16, 648, 1248, 58, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.7)';
  ctx.lineWidth = 2;
  roundRect(ctx, 16, 648, 1248, 58, 10);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(state.dialogue.speaker + ':', 34, 672);
  ctx.fillStyle = '#f2e7c9';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, state.dialogue.text, 34, 694, 1210, 22);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line === '' ? word : line + ' ' + word;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(12,10,16,0.92)';
  ctx.fillRect(0, 712, W, 88);
  ctx.strokeStyle = 'rgba(217,164,65,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 712);
  ctx.lineTo(W, 712);
  ctx.stroke();
  ctx.fillStyle = '#c9b48a';
  ctx.font = '13px Georgia, serif';
  for (let i = 0; i < ITEMS.length; i++) {
    const slot = itemSlot(i);
    const selected = state.selectedItem === ITEMS[i].id;
    ctx.fillStyle = selected ? 'rgba(217,164,65,0.35)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd97a' : 'rgba(201,180,138,0.6)';
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    drawItemIcon(ctx, ITEMS[i].id, slot.x + slot.w / 2, slot.y + 28, 1);
    ctx.fillStyle = '#e8dcc3';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[i].label, slot.x + slot.w / 2, slot.y + 58);
    ctx.textAlign = 'left';
  }
  // A hint line on the right of the strip.
  ctx.fillStyle = '#c9b48a';
  ctx.font = '14px Georgia, serif';
  const hint = state.won
    ? 'The night is over — the light is back.'
    : 'Click a hotspot, or pick an item and click where it belongs. Keys 1-3 choose, Enter uses.';
  ctx.fillText(hint, 240, 752);
}

function drawHover(ctx, state, mouse) {
  if (!state.hovered) return;
  const spot = HOTSPOTS.find((s) => s.id === state.hovered);
  if (!spot) return;
  ctx.strokeStyle = 'rgba(255,217,122,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  roundRect(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  if (mouse) {
    ctx.fillStyle = 'rgba(12,10,16,0.9)';
    ctx.font = '15px Georgia, serif';
    const w = ctx.measureText(spot.label).width + 20;
    const lx = Math.min(mouse.x + 14, W - w - 8);
    const ly = Math.max(mouse.y - 34, 8);
    roundRect(ctx, lx, ly, w, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(spot.label, lx + 10, ly + 18);
  }
}

function drawWinBanner(ctx, state) {
  if (!state.won) return;
  ctx.fillStyle = 'rgba(12,10,16,0.55)';
  ctx.fillRect(0, 0, W, 640);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is back.', W / 2, 300);
  ctx.fillStyle = '#f2e7c9';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('The ships will find their way home.', W / 2, 350);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Thank you for playing — The Lantern Keeper’s Last Night', W / 2, 392);
  ctx.textAlign = 'left';
}

export function drawScene(ctx, state, t, mouse) {
  drawWall(ctx);
  drawWindow(ctx, state, t);
  drawShelfAndRadio(ctx, state);
  drawTableAndLantern(ctx, state, t);
  drawDoor(ctx, state);
  drawMira(ctx, state, t);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawHover(ctx, state, mouse);
  drawWinBanner(ctx, state);
}
