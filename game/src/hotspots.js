// The three hotspots that look usable: the lantern on the table, the old
// radio on the shelf, and the cottage door. Positions are in the game's
// own 1280 x 800 canvas space.

export const HOTSPOTS = [
  { id: 'lantern', label: 'Brass Lantern', x: 545, y: 285, w: 130, h: 185 },
  { id: 'radio', label: 'Old Radio', x: 835, y: 105, w: 200, h: 120 },
  { id: 'door', label: 'Wooden Door', x: 1065, y: 170, w: 155, h: 430 },
];

export function hotspotAt(px, py) {
  for (const spot of HOTSPOTS) {
    if (px >= spot.x && px <= spot.x + spot.w && py >= spot.y && py <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) ?? null;
}
