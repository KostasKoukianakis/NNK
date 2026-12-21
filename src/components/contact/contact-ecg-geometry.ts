type Point = { x: number; y: number; z: number };
type Surface = { points: string; depth: number; shade: string };

const yaw = 23 * Math.PI / 180;
const focal = 1080, distance = 1350, centerX = 320, centerY = -50;
const point = (x: number, y: number, z: number): Point => ({ x, y, z });
const head = ({ x, y, z }: Point): Point => ({
  x: x * Math.cos(yaw) + z * Math.sin(yaw), y: y - 260,
  z: -x * Math.sin(yaw) + z * Math.cos(yaw),
});
const project = (p: Point) => ({
  x: centerX + focal * p.x / (distance - p.z),
  y: centerY + focal * (p.y + 550) / (distance - p.z),
});
const points = (vertices: Point[]) => vertices.map(p => {
  const projected = project(p);
  return `${projected.x},${projected.y}`;
}).join(" ");

function createSolids() {
  const surfaces: Surface[] = [];
  const box = (x: number, y: number, z: number, width: number, height: number, depth: number, rotate = false) => {
    const vertices = [
      point(x, y, z), point(x + width, y, z), point(x + width, y + height, z), point(x, y + height, z),
      point(x, y, z + depth), point(x + width, y, z + depth), point(x + width, y + height, z + depth), point(x, y + height, z + depth),
    ].map(p => rotate ? head(p) : p);
    const faces = [
      { indices: [0, 1, 2, 3], shade: "#03439f" },
      { indices: [0, 4, 5, 1], shade: "#1659b8" },
      { indices: [1, 5, 6, 2], shade: "#033f9c" },
      { indices: [0, 3, 7, 4], shade: "#06469f" },
      { indices: [3, 2, 6, 7], shade: "#03439f" },
      { indices: [4, 7, 6, 5], shade: "var(--blue)" },
    ];
    faces.forEach(face => {
      const corners = face.indices.map(i => vertices[i]);
      surfaces.push({ points: points(corners), depth: corners.reduce((sum, p) => sum + p.z, 0) / 4, shade: face.shade });
    });
  };

  return { surfaces, box };
}

export function createEcgGeometry() {
  const { surfaces, box } = createSolids();
  // Every solid and the live screen use the same pinhole camera, including the stand.
  box(-250, -350, -55, 500, 360, 115, true);
  box(-72, -382, -35, 16, 32, 20, true);
  box(56, -382, -35, 16, 32, 20, true);
  box(-72, -398, -35, 144, 16, 20, true);
  box(-30, -260, -35, 60, 28, 60);
  box(-16, -238, -26, 32, 670, 32);
  box(-24, 423, -34, 48, 27, 48);
  box(-176, 442, -76, 352, 14, 152);
  for (const x of [-156, 156]) {
    for (const z of [-56, 56]) box(x - 5, 456, z - 6, 10, 19, 12);
  }
  surfaces.sort((a, b) => a.depth - b.depth);

  const wheels = [-156, 156].flatMap(x => [-56, 56].map(z => {
    const ring = (radius: number) => points(Array.from({ length: 33 }, (_, i) => {
      const angle = i / 32 * Math.PI * 2;
      return point(x + Math.cos(angle) * radius, 486 + Math.sin(angle) * radius * 1.15, z + 8);
    }));
    return { outline: ring(13), hub: ring(3) };
  }));
  const vents = Array.from({ length: 7 }, (_, i) => points([
    head(point(-251, -235 + i * 12, -28)), head(point(-251, -235 + i * 12, 35)),
  ]));
  const cablePoint = (p: Point) => { const projected = project(p); return `${projected.x},${projected.y}`; };
  const cable = `M${cablePoint(head(point(252, -140, -20)))} C${[
    point(340, -100, -40), point(225, 95, -40), point(280, 180, -40),
  ].map(cablePoint).join(" ")} S${[
    point(220, 350, -40), point(295, 409, -40),
  ].map(cablePoint).join(" ")}`;
  return { surfaces, wheels, vents, cable };
}

export function createSupportEquipmentGeometry() {
  const { surfaces, box } = createSolids();
  // The infusion station stays in the room behind the foreground workstation.
  box(-168, -390, -75, 10, 890, 10);
  box(-230, -262, -65, 126, 95, 74);
  box(-230, -135, -65, 126, 95, 74);
  box(-212, -246, 10, 72, 43, 2);
  box(-212, -119, 10, 72, 43, 2);
  box(-207, 497, -111, 90, 12, 90);
  box(-224, -402, -73, 130, 8, 8);
  box(-218, -383, -60, 38, 76, 18);
  box(-140, -383, -60, 38, 76, 18);
  const tubes = [
    points([point(-200, -306, -42), point(-200, -278, -42), point(-180, -278, -42), point(-180, -262, 12)]),
    points([point(-120, -306, -42), point(-120, -280, -42), point(-154, -280, -42), point(-154, -135, 12)]),
  ];
  surfaces.sort((a, b) => a.depth - b.depth);
  return { surfaces, tubes };
}

export function getEcgFaceTransform(width: number) {
  const scale = width / 640;
  const origin = head(point(-250, -350, 60));
  const depth = distance - origin.z;
  const slope = Math.sin(yaw);
  // Homography for the HTML face, matching the projected front face of the SVG housing.
  return `matrix3d(${[
    scale * (focal * Math.cos(yaw) + centerX * slope) / distance,
    scale * centerY * slope / distance, 0, slope / distance,
    0, scale * focal / distance, 0, 0,
    0, 0, 1, 0,
    scale * (centerX * depth + focal * origin.x) / distance,
    scale * (centerY * depth + focal * (origin.y + 550)) / distance, 0, depth / distance,
  ].join(",")})`;
}
