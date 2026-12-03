// NEON APEX DRIFT v4 — sim/grid.js
// Starting grid: cars line up two-by-two behind the start line, the
// player last (P8) — the fight forward is the whole game. Grid slots are
// staggered so nobody starts inside another car.

export function placeGrid(race) {
  const circuit = race.circuit;
  const spacing = 52; // px between rows
  const lateral = 20; // px left/right of the centre line
  race.cars.forEach((car, i) => {
    const row = Math.floor(i / 2);
    const side = i % 2 === 0 ? -1 : 1;
    const s = circuit.length - (row + 1) * spacing;
    const pose = circuit.poseAt(s, side * lateral);
    car.x = pose.x;
    car.y = pose.y;
    car.angle = pose.angle;
    car.vx = 0;
    car.vy = 0;
    car.speed = 0;
    car.s = s;
    car.d = side * lateral;
    car.prevS = s;
    car.gridPos = i + 1;
  });
}
