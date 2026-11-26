import type { Persona } from '../data/worlds';

export type Point = { x: number; y: number };
export type Barrier = Point & { w: number; h: number };
export const width = 960;
export const height = 460;
export const start: Point = { x: 90, y: 238 };
export const pickupPoints: Point[] = [{ x: 218, y: 112 }, { x: 470, y: 362 }, { x: 680, y: 112 }];
export const terminal: Point = { x: 855, y: 235 };
export const decoyPoint: Point = { x: 697, y: 364 };
export const trainingTerminal: Point = { x: 342, y: 238 };
export const viewHeight = 490;

export function project(point: Point, z = 0): Point {
  return { x: 64 + point.x * .735 + (450 - point.y) * .48, y: 114 + point.x * .19 + (point.y - 60) * .36 - z };
}

export function unproject(point: Point): Point {
  const x = point.x - 280;
  const y = point.y - 92.4;
  const determinant = .735 * .36 + .48 * .19;
  return { x: (.36 * x + .48 * y) / determinant, y: (-.19 * x + .735 * y) / determinant };
}

export const barriers: Record<Persona, Barrier[]> = {
  student: [{ x: 340, y: 150, w: 116, h: 86 }, { x: 540, y: 276, w: 142, h: 100 }, { x: 759, y: 112, w: 75, h: 90 }, { x: 220, y: 325, w: 124, h: 90 }],
  gamer: [{ x: 315, y: 144, w: 54, h: 176 }, { x: 546, y: 285, w: 212, h: 52 }, { x: 756, y: 134, w: 84, h: 110 }, { x: 227, y: 337, w: 98, h: 71 }],
  creator: [{ x: 335, y: 135, w: 142, h: 68 }, { x: 546, y: 280, w: 175, h: 110 }, { x: 771, y: 108, w: 90, h: 64 }, { x: 218, y: 327, w: 120, h: 82 }],
  professional: [{ x: 315, y: 144, w: 128, h: 106 }, { x: 560, y: 287, w: 141, h: 88 }, { x: 795, y: 106, w: 126, h: 67 }, { x: 241, y: 326, w: 120, h: 90 }],
};

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export function walkable(p: Point, walls: Barrier[]): boolean {
  return p.x >= 28 && p.x <= width - 28 && p.y >= 65 && p.y <= height - 29 &&
    walls.every(wall => Math.abs(wall.x - p.x) > wall.w / 2 + 16 || Math.abs(wall.y - p.y) > wall.h / 2 + 16);
}

export function findPath(from: Point, to: Point, walls: Barrier[]): Point[] {
  if (!walkable(to, walls)) return [];
  const step = 18;
  const cells: Point[] = [];
  for (let y = 72; y < height - 28; y += step) {
    for (let x = 36; x < width - 28; x += step) {
      const p = { x, y };
      if (walkable(p, walls)) cells.push(p);
    }
  }
  const closest = (p: Point) => cells.reduce((best, cell) => distance(p, cell) < distance(p, best) ? cell : best);
  const key = (p: Point) => p.x + ':' + p.y;
  const startCell = closest(from);
  const goal = closest(to);
  const lookup = new Map(cells.map(cell => [key(cell), cell]));
  const pending = [startCell];
  const visited = new Map<Point, Point | null>([[startCell, null]]);
  for (let i = 0; i < pending.length; i++) {
    const current = pending[i];
    if (current === goal) {
      const path = [to];
      for (let node: Point | null = goal; node; node = visited.get(node) ?? null) path.push(node);
      return path.reverse();
    }
    for (const [dx, dy] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
      const next = lookup.get(key({ x: current.x + dx, y: current.y + dy }));
      if (next && !visited.has(next)) {
        pending.push(next);
        visited.set(next, current);
      }
    }
  }
  return [];
}
