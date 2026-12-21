type Point = { x: number; y: number; z: number };
type Face = { points: string; depth: number; fill: string };

export function createReceptionMonitorGeometry(compact = false) {
  const screenRatio = compact ? 1 : 16 / 9;
  const screenHeight = 1000 / screenRatio;
  const screenTop = 260 - screenHeight;
  const camera = (x: number, y: number, z: number): Point => ({ x, y, z });
  const head = camera;
  const project = (p: Point) => ({ x: 2800 * p.x / (2800 + p.z), y: 2800 * (p.y + 520) / (2800 + p.z) - 520 });
  const faces: Face[] = [];
  const vertices: Point[] = [];
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, monitor = false) => {
    const transform = monitor ? head : camera;
    const points = [[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]].map(p => transform(p[0],p[1],p[2]));
    vertices.push(...points);
    const surfaces = [
      { indices: [4,5,6,7], fill: "#164894" },
      { indices: [0,4,5,1], fill: "#3169b8" },
      { indices: [1,5,6,2], fill: "#16458f" },
      { indices: [0,3,7,4], fill: "#16458f" },
      { indices: [3,2,6,7], fill: "#123e8a" },
      { indices: [0,1,2,3], fill: "var(--blue)" },
    ];
    for (const face of surfaces) {
      const corners = face.indices.map(i => points[i]);
      faces.push({ points: corners.map(p => { const q = project(p); return `${q.x},${q.y}`; }).join(" "), depth: corners.reduce((sum,p) => sum + p.z,0) / 4, fill: face.fill });
    }
  };
  // Housing, rear hinge, upright and foot all share one camera and desk plane.
  box(-500,screenTop,-24,1000,screenHeight,42,true);
  box(-65,125,24,130,110,65);
  box(-34,180,72,68,226,58);
  box(-160,406,-65,320,12,200);
  faces.sort((a,b) => b.depth - a.depth);
  const projected = vertices.map(project);
  const minX = Math.min(...projected.map(p => p.x)) - 12;
  const minY = Math.min(...projected.map(p => p.y)) - 12;
  const width = Math.max(...projected.map(p => p.x)) - minX + 12;
  const height = Math.max(...projected.map(p => p.y)) - minY + 12;
  const front = [[-500,screenTop],[500,screenTop],[500,260],[-500,260]].map(([x,y]) => project(head(x,y,-24)));

  function faceTransform(renderWidth: number) {
    const scale = renderWidth / width;
    const p = front.map(q => ({ x: (q.x - minX) * scale, y: (q.y - minY) * scale }));
    const dx1 = p[1].x-p[2].x, dx2 = p[3].x-p[2].x, dx3 = p[0].x-p[1].x+p[2].x-p[3].x;
    const dy1 = p[1].y-p[2].y, dy2 = p[3].y-p[2].y, dy3 = p[0].y-p[1].y+p[2].y-p[3].y;
    const determinant = dx1*dy2-dx2*dy1;
    const g = (dx3*dy2-dx2*dy3)/determinant;
    const h = (dx1*dy3-dx3*dy1)/determinant;
    const w = renderWidth, faceHeight = renderWidth / screenRatio;
    // Map the live HTML display onto exactly the same quadrilateral as the housing.
    return `matrix3d(${[
      (p[1].x-p[0].x+g*p[1].x)/w, (p[1].y-p[0].y+g*p[1].y)/w, 0, g/w,
      (p[3].x-p[0].x+h*p[3].x)/faceHeight, (p[3].y-p[0].y+h*p[3].y)/faceHeight, 0, h/faceHeight,
      0,0,1,0,p[0].x,p[0].y,0,1,
    ].join(",")})`;
  }
  return { faces, viewBox: `${minX} ${minY} ${width} ${height}`, ratio: `${width} / ${height}`, screenRatio, faceTransform };
}
