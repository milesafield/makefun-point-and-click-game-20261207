// Wiring: mouse, keyboard and the render loop. The game runs at a
// fixed 1280 x 800 stage and scales to the window; every click is
// translated back into stage space.

import { createState, applyShot } from './state.js';
import { HOTSPOTS, hotspotAt } from './hotspots.js';
import { lineFor, lineForItemOn } from './dialogue.js';
import { itemAt } from './inventory.js';
import { drawScene } from './paint.js';

const STAGE_W = 1280;
const STAGE_H = 800;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const state = applyShot(createState(), shot);
// A preset shot freezes the flame's flicker, so two runs photograph
// the same frame.
const frozenTime = shot ? 1200 : null;
const mouse = { x: 0, y: 0, inside: false };

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = STAGE_W * dpr;
  canvas.height = STAGE_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function announce() {
  status.textContent = state.dialogue.speaker + ': ' + state.dialogue.text;
}

function useHotspot(spot) {
  if (state.selectedItem) {
    const item = state.selectedItem;
    state.dialogue = lineForItemOn(item, spot.id, state);
    if (spot.id === 'lantern' && item === 'matches' && !state.lanternLit) {
      state.lanternLit = true;
    } else if (spot.id === 'door' && item === 'key') {
      if (state.lanternLit) {
        state.doorUnlocked = true;
        state.doorOpen = true;
        state.won = true;
      } else {
        state.doorUnlocked = true;
      }
    }
    state.selectedItem = null;
  } else {
    state.dialogue = lineFor(spot.id, state);
    if (spot.id === 'radio') state.radioHeard = true;
    if (spot.id === 'door' && state.doorUnlocked && state.lanternLit && !state.doorOpen) {
      state.doorOpen = true;
      state.won = true;
      state.dialogue = lineFor('door', state);
    }
  }
  announce();
}

canvas.addEventListener('mousemove', (event) => {
  const p = toStage(event);
  mouse.x = p.x;
  mouse.y = p.y;
  mouse.inside = true;
  const spot = hotspotAt(p.x, p.y);
  state.hovered = spot ? spot.id : null;
  canvas.style.cursor = spot || itemAt(p.x, p.y) ? 'pointer' : 'default';
});

canvas.addEventListener('mouseleave', () => {
  mouse.inside = false;
  state.hovered = null;
});

canvas.addEventListener('click', (event) => {
  const p = toStage(event);
  const item = itemAt(p.x, p.y);
  if (item) {
    state.selectedItem = state.selectedItem === item.id ? null : item.id;
    state.dialogue = {
      speaker: 'Mira',
      text: state.selectedItem
        ? `The ${item.label} is in my hand now.`
        : `The ${item.label} goes back in my pocket.`,
    };
    announce();
    return;
  }
  const spot = hotspotAt(p.x, p.y);
  if (spot) useHotspot(spot);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    state.focused = (state.focused + 1) % HOTSPOTS.length;
    state.hovered = HOTSPOTS[state.focused].id;
    return;
  }
  if (event.key >= '1' && event.key <= '3') {
    const index = Number(event.key) - 1;
    state.focused = index;
    state.hovered = HOTSPOTS[index].id;
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    useHotspot(HOTSPOTS[state.focused]);
    return;
  }
  if (event.key === 'q' || event.key === 'Q') {
    state.selectedItem = state.selectedItem === 'key' ? null : 'key';
    return;
  }
  if (event.key === 'w' || event.key === 'W') {
    state.selectedItem = state.selectedItem === 'matches' ? null : 'matches';
    return;
  }
  if (event.key === 'Escape') {
    state.selectedItem = null;
  }
});

function frame(now) {
  const t = frozenTime ?? now;
  drawScene(ctx, state, t, mouse.inside ? mouse : null);
  requestAnimationFrame(frame);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);
announce();
requestAnimationFrame(frame);
