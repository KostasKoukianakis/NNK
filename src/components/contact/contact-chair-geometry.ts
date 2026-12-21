type Point = { x: number; y: number; z: number };
type Surface = { points: string; depth: number; fill: string };

export function createChairGeometry() {
  const surfaces: Surface[] = [];
  const yaw = 156 * Math.PI / 180;
  const rotate = ({ x, y, z }: Point): Point => ({
    x: x * Math.cos(yaw) + z * Math.sin(yaw),
    y,
    z: -x * Math.sin(yaw) + z * Math.cos(yaw),
  });
  const project = ({ x, y, z }: Point) => `${500 + x * 1.2},${560 + y * .9 - z * .38}`;
  const face = (vertices: Point[], fill: string) => surfaces.push({
    points: vertices.map(project).join(" "),
    depth: vertices.reduce((sum, p) => sum + p.z + p.y * .42, 0) / vertices.length,
    fill,
  });
  const solid = (vertices: Point[], swivel = true) => {
    const v = swivel ? vertices.map(rotate) : vertices;
    const fills = ["#12419a", "#2858b3", "#12419a", "var(--blue)", "#12419a", "var(--blue)"];
    [[0, 1, 2, 3], [0, 4, 5, 1], [1, 5, 6, 2], [0, 3, 7, 4], [3, 2, 6, 7], [4, 7, 6, 5]].forEach((indices, i) => face(indices.map(index => v[index]), fills[i]));
  };
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, swivel = true) => solid([
    { x, y, z }, { x: x + w, y, z }, { x: x + w, y: y + h, z }, { x, y: y + h, z },
    { x, y, z: z + d }, { x: x + w, y, z: z + d }, { x: x + w, y: y + h, z: z + d }, { x, y: y + h, z: z + d },
  ], swivel);

  // The seat, arms and rounded back share one projection and depth order.
  box(-14, -230, -14, 28, 160, 28, false);
  box(-42, -251, -46, 84, 26, 92);
  box(-158, -277, -145, 316, 28, 255);
  box(-172, -340, -90, 14, 80, 16);
  box(158, -340, -90, 14, 80, 16);
  box(-187, -356, -112, 42, 18, 205);
  box(145, -356, -112, 42, 18, 205);
  box(-90, -336, 87, 20, 82, 20);
  box(70, -336, 87, 20, 82, 20);

  const back: Point[] = [];
  for (const [cx, cy, start] of [[112, -538, -90], [112, -330, 0], [-112, -330, 90], [-112, -538, 180]]) {
    for (let i = 0; i <= 5; i++) {
      const angle = (start + i * 18) * Math.PI / 180;
      const y = cy + Math.sin(angle) * 34;
      back.push({ x: cx + Math.cos(angle) * 34, y, z: 96 + (-y - 330) * .12 });
    }
  }
  const front = back.map(rotate);
  const rear = back.map(p => rotate({ ...p, z: p.z + 22 }));
  face(rear, "#12419a");
  back.forEach((_, i) => {
    const next = (i + 1) % back.length;
    face([front[i], rear[i], rear[next], front[next]], "#12419a");
  });
  face(front, "var(--blue)");

  Array.from({ length: 5 }, (_, i) => {
    const angle = (i * 72 + 18) * Math.PI / 180;
    const end = { x: Math.cos(angle) * 210, y: -26, z: Math.sin(angle) * 210 };
    const offset = { x: -Math.sin(angle) * 9, y: 0, z: Math.cos(angle) * 9 };
    face([
      { x: offset.x, y: -73, z: offset.z },
      { x: end.x + offset.x, y: end.y, z: end.z + offset.z },
      { x: end.x - offset.x, y: end.y + 9, z: end.z - offset.z },
      { x: -offset.x, y: -64, z: -offset.z },
    ], "#2858b3");
    const wheel = Array.from({ length: 16 }, (_, j) => {
      const angle = j * Math.PI / 8;
      return { x: end.x + Math.cos(angle) * 14, y: -12 + Math.sin(angle) * 14, z: end.z - 8 };
    });
    const outer = wheel.map(p => ({ ...p, z: p.z + 16 }));
    face(outer, "#12419a");
    wheel.forEach((p, j) => {
      const next = (j + 1) % wheel.length;
      face([p, outer[j], outer[next], wheel[next]], "#12419a");
    });
    face(wheel, "var(--blue)");
  });
  surfaces.sort((a, b) => b.depth - a.depth);
  return { surfaces };
}
