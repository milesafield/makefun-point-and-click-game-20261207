// The inventory strip: two objects, a brass key and a box of matches.
// One is in hand at a time; clicking it again puts it back.

export const ITEMS = [
  { id: 'key', label: 'Brass Key' },
  { id: 'matches', label: 'Matches' },
];

// Slot rectangles in the game's 1280 x 800 space, left to right.
export function itemSlot(index) {
  return { x: 24 + index * 96, y: 716, w: 84, h: 68 };
}

export function itemAt(px, py) {
  for (let i = 0; i < ITEMS.length; i++) {
    const slot = itemSlot(i);
    if (px >= slot.x && px <= slot.x + slot.w && py >= slot.y && py <= slot.y + slot.h) {
      return ITEMS[i];
    }
  }
  return null;
}

// Draw one object small enough to read in the strip.
export function drawItemIcon(ctx, itemId, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (itemId === 'key') {
    ctx.strokeStyle = '#e8c05a';
    ctx.fillStyle = '#e8c05a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(30, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(24, 9);
    ctx.moveTo(30, 0);
    ctx.lineTo(30, 9);
    ctx.stroke();
  } else {
    // A little red matchbox, lid half open, one match showing.
    ctx.fillStyle = '#a63a2e';
    ctx.fillRect(-16, -11, 32, 22);
    ctx.fillStyle = '#e8dcc3';
    ctx.fillRect(-16, -11, 32, 7);
    ctx.strokeStyle = '#f2e7c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -11);
    ctx.lineTo(2, -24);
    ctx.stroke();
    ctx.fillStyle = '#e86a2a';
    ctx.beginPath();
    ctx.arc(3, -26, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
