type Point = { x: number; y: number; z: number };
export type CareWindow = { left: number; top: number; width: number; height: number };
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const STATION_SPACING = 1.12;

function getCareDoor(width: number, height: number) {
  const doorHeight = Math.min(height * .66, width * .22 / .44);
  return { height: doorHeight, width: doorHeight * .44, top: height * .4 - doorHeight };
}

export function getCareCamera(width: number, height: number, route: number) {
  const focal = Math.max(width * .9, height * 1.3);
  const station = Math.floor(route), progress = route - station;
  const eased = progress ** 3 * (progress * (progress * 6 - 15) + 10);
  // Slow near each exhibit without a dead zone; the camera arc settles at every stop.
  const travel = station + progress * .35 + eased * .65;
  const arc = Math.sin(Math.PI * progress) ** 4;
  const motion = width < 768 ? .6 : 1;
  const distance = focal;
  const yaw = .055 + .008 * Math.sin(Math.PI * 2 * progress) * arc * motion;
  return { width, height, focal, x: travel * width * STATION_SPACING - distance * Math.tan(yaw),
    distance, yaw, horizon: height * .46 };
}
type Camera = ReturnType<typeof getCareCamera>;

function cameraPoint(point: Point, camera: Camera): Point {
  const x = point.x - camera.x, z = point.z + camera.distance;
  const cos = Math.cos(camera.yaw), sin = Math.sin(camera.yaw);
  return { x: x * cos - z * sin, y: point.y, z: x * sin + z * cos };
}

export function getCarePanel(camera: Camera, station: number) {
  const { width, height, focal, horizon } = camera;
  const panelWidth = width * (width < 768 ? .88 : .86);
  const panelHeight = height * (width < 768 ? .76 : .68);
  const top = -height * (width < 768 ? .35 : .32);
  const wallLeft = station * width * STATION_SPACING - panelWidth / 2;
  const origin = cameraPoint({ x: wallLeft, y: top, z: 0 }, camera);
  const cos = Math.cos(camera.yaw), sin = Math.sin(camera.yaw), norm = camera.distance;
  // Project HTML and architecture through one camera so every exhibit stays on the wall.
  const matrix = [
    (focal * cos + width / 2 * sin) / norm, horizon * sin / norm, 0, sin / norm,
    0, focal / norm, 0, 0, 0, 0, 1, 0,
    (focal * origin.x + width / 2 * origin.z) / norm,
    (focal * origin.y + horizon * origin.z) / norm, 0, origin.z / norm,
  ];
  const left = sin > 0 ? clamp((80 - origin.z) / (sin * panelWidth)) : 0;
  const right = sin < 0 ? clamp((80 - origin.z) / (sin * panelWidth)) : 1;
  const corners = [0, panelWidth].flatMap(x => [0, panelHeight].map(y => {
    const z = origin.z + sin * x;
    return { x: width / 2 + focal * (origin.x + cos * x) / Math.max(80, z), y: horizon + focal * (origin.y + y) / Math.max(80, z), z };
  }));
  const windowOffset = width < 768 ? 0 : getCareDoor(width, height).top - top;
  return { width: panelWidth, height: panelHeight, wallLeft, wallTop: top, windowOffset, transform: `matrix3d(${matrix.join(",")})`,
    clipPath: `inset(0 ${(1 - right) * 100}% 0 ${left * 100}%)`,
    visible: corners.some(p => p.z >= 80) && Math.max(...corners.map(p => p.x)) > 0
      && Math.min(...corners.map(p => p.x)) < width && Math.max(...corners.map(p => p.y)) > 0 && Math.min(...corners.map(p => p.y)) < height };
}

export function createCareCorridor(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  let currentWidth = 0, currentHeight = 0, ratio = 1, blue = "#044ab3";
  return (camera: Camera, windows: CareWindow[] = []) => {
    if (!ctx) return;
    const { width, height, focal, horizon } = camera;
    const nextRatio = Math.min(window.devicePixelRatio || 1, 2);
    if (width !== currentWidth || height !== currentHeight || nextRatio !== ratio) {
      currentWidth = width; currentHeight = height; ratio = nextRatio;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      blue = getComputedStyle(canvas).getPropertyValue("--blue").trim() || blue;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, width, height);
    const project = (p: Point) => ({ x: width / 2 + focal * p.x / p.z, y: horizon + focal * p.y / p.z });
    const fill = (points: Point[], colour: string) => {
      const vertices = points.map(p => cameraPoint(p, camera));
      const clipped: Point[] = [];
      for (let i = 0; i < vertices.length; i++) {
        const a = vertices[i], b = vertices[(i + 1) % vertices.length];
        if (a.z >= 80) clipped.push(a);
        if ((a.z >= 80) !== (b.z >= 80)) {
          const t = (80 - a.z) / (b.z - a.z);
          clipped.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: 80 });
        }
      }
      if (clipped.length < 3) return;
      ctx.beginPath();
      clipped.map(project).forEach((p, i) => { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
      ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
    };
    const line = (a: Point, b: Point, opacity: number) => {
      let start = cameraPoint(a, camera), end = cameraPoint(b, camera);
      if (start.z < 80 && end.z < 80) return;
      if (start.z < 80 || end.z < 80) {
        if (end.z < 80) [start, end] = [end, start];
        const t = (80 - start.z) / (end.z - start.z);
        start = { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t, z: 80 };
      }
      const p = project(start), q = project(end);
      ctx.strokeStyle = `rgba(180,237,255,${opacity})`; ctx.lineWidth = .8;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    };
    const floor = height * .4, ceiling = -height * .38;
    const from = -width * 3, to = width * 9, grid = Math.max(75, width * .065);
    // Keep every tile and ceiling seam fixed in world space as the camera moves.
    const depth = Math.ceil(focal * 2 / grid) * grid;
    for (let x = from; x <= to; x += grid) line({ x, y: floor, z: -depth }, { x, y: floor, z: 0 }, .1);
    for (let z = -depth; z <= 0; z += grid) line({ x: from, y: floor, z }, { x: to, y: floor, z }, .1);
    fill([{ x: from, y: floor, z: 0 }, { x: to, y: floor, z: 0 }, { x: to, y: ceiling, z: 0 }, { x: from, y: ceiling, z: 0 }], blue);
    for (const y of [floor, floor - height * .025, ceiling]) line({ x: from, y, z: 0 }, { x: to, y, z: 0 }, .18);
    // Doors and desktop windows share one head height in world space.
    const { height: doorHeight, width: doorWidth, top } = getCareDoor(width, height);
    const inset = doorHeight * .012;
    for (let i = -1; i <= 4; i++) {
      const x = (i + .5) * width * STATION_SPACING - doorWidth / 2;
      line({ x, y: top, z: 0 }, { x, y: floor, z: 0 }, .14);
      line({ x: x + doorWidth, y: top, z: 0 }, { x: x + doorWidth, y: floor, z: 0 }, .14);
      line({ x, y: top, z: 0 }, { x: x + doorWidth, y: top, z: 0 }, .14);
      line({ x: x + inset, y: top + inset, z: 0 }, { x: x + inset, y: floor, z: 0 }, .07);
      line({ x: x + doorWidth - inset, y: top + inset, z: 0 }, { x: x + doorWidth - inset, y: floor, z: 0 }, .07);
      line({ x: x + inset, y: top + inset, z: 0 }, { x: x + doorWidth - inset, y: top + inset, z: 0 }, .07);
      line({ x: x + doorWidth * .76, y: floor - doorHeight * .47, z: 0 }, { x: x + doorWidth * .9, y: floor - doorHeight * .47, z: 0 }, .22);
      line({ x, y: ceiling, z: 0 }, { x, y: ceiling, z: -depth }, .07);
    }
    // Bench geometry uses each window's wall coordinates and the architecture camera.
    for (const window of windows) {
      const mobile = width < 768;
      const left = window.left + window.width * .09, right = window.left + window.width * .91;
      const seat = floor - height * (mobile ? .075 : .12);
      const backTop = seat - height * (mobile ? .045 : .1);
      const back = -height * .018, front = -height * (mobile ? .06 : .095);
      fill([{ x: left, y: seat, z: back }, { x: right, y: seat, z: back }, { x: right, y: seat, z: front }, { x: left, y: seat, z: front }], blue);
      for (const y of [backTop, backTop + (seat - backTop) * .42, seat - height * .018])
        line({ x: left, y, z: back }, { x: right, y, z: back }, .38);
      for (const x of [left, right]) {
        line({ x, y: backTop, z: back }, { x, y: seat, z: back }, .36);
        line({ x, y: seat, z: back }, { x, y: seat, z: front }, .4);
      }
      for (let i = 0; i <= 4; i++) {
        const z = back + (front - back) * i / 4;
        line({ x: left, y: seat, z }, { x: right, y: seat, z }, .32);
      }
      for (const x of [left + window.width * .055, right - window.width * .055]) {
        for (const z of [back, front]) line({ x, y: seat, z }, { x, y: floor, z }, .34);
        line({ x, y: floor, z: back }, { x, y: floor, z: front }, .24);
      }
    }
  };
}
