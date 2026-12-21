type Point = { x: number; y: number; z: number };

const clamp = (value: number) => Math.max(0, Math.min(1, value));

// Door height defines the shared world scale for architecture, people and equipment.
export const missionWorldUnit = (height: number) => height * .65 / 2.15;

export type MissionInterval = { start: number; end: number };

export function getMissionOpenings(width: number, endZ = Infinity, side: -1 | 1 = -1) {
  return Array.from({ length: 14 }, (_, index) => {
    const doorWidth = width < 768 ? 180 : 220;
    const entranceBranch = side === 1 && index === 3;
    const branch = entranceBranch || index === 4 || index === 8;
    // Widen the first right-hand doorway around its existing center.
    const start = -3500 + index * 1000 - (entranceBranch ? (900 - doorWidth) / 2 : 0);
    return { start, end: start + (branch ? 900 : doorWidth), branch };
  }).filter(opening => opening.end <= endZ);
}

export const getMissionHalfWidth = (width: number, height: number) =>
  Math.max(width * .58, missionWorldUnit(height) * 1.75);

export function placeMissionWallAsset(
  width: number, height: number, preferredZ: number, side: -1 | 1,
  visibleWidth: number, footprintDepth: number, occupied: MissionInterval[],
) {
  const clearance = missionWorldUnit(height) * .22;
  const windowArchitecture = side === -1 ? [getMissionWindowBranch(width, height), getMissionWindowBounds(width, height)] : [];
  const endZ = getMissionEndZ(width, height);
  const blocked = [...getMissionOpenings(width, endZ, side), ...windowArchitecture, ...occupied,
    { start: endZ, end: Infinity }].sort((a, b) => a.start - b.start);
  let cursor = -12000;
  let z = preferredZ;
  let distance = Infinity;
  for (const interval of blocked) {
    const start = cursor + footprintDepth / 2 + clearance;
    const end = interval.start - footprintDepth / 2 - clearance;
    if (start <= end) {
      const candidate = Math.max(start, Math.min(end, preferredZ));
      if (Math.abs(candidate - preferredZ) < distance) {
        distance = Math.abs(candidate - preferredZ);
        z = candidate;
      }
    }
    cursor = Math.max(cursor, interval.end);
  }
  occupied.push({ start: z - footprintDepth / 2, end: z + footprintDepth / 2 });
  return { x: side * (getMissionHalfWidth(width, height) - visibleWidth / 2 - clearance), z };
}

export function rotateMissionPoint(point: Point, yaw: number): Point {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  return { x: point.x * cos - point.z * sin, y: point.y, z: point.x * sin + point.z * cos };
}

const smooth = (value: number) => value * value * (3 - 2 * value);

export function getMissionCorner(width: number, height: number) {
  const halfWidth = getMissionHalfWidth(width, height);
  const travel = height * ((width < 768 ? 6.2 : 5.8) + .25);
  const focal = Math.max(700, Math.min(1250, width * .85));
  const center = -focal - travel * .8 - halfWidth * 1.45;
  return { halfWidth, center, front: center + halfWidth, back: center - halfWidth, travel };
}

export function getMissionCamera(width: number, height: number, travel: number, bend = 0, look = { x: 0, y: 0 }) {
  const focal = Math.max(700, Math.min(1250, width * .85));
  const { halfWidth } = getMissionCorner(width, height);
  const reverse = smooth(clamp(bend / .8));
  const sideways = smooth(clamp((bend - .18) / .82));
  const retreat = travel * .8 + halfWidth * 1.45 * reverse;
  const zoom = smooth(clamp((bend - .65) / .35));
  const wallFocal = Math.max(focal, width * .75, height * 1.8);
  const wallViewX = halfWidth * 1.04 + width * halfWidth / (wallFocal * 2);
  const sway = Math.sin(travel / height * .8) * width * .012;
  const lookStrength = smooth(clamp(travel / (height * .25))) * (1 - bend);
  return {
    focal: focal * (1 - .4 * Math.sin(Math.PI * bend)) + (Math.max(focal, width * .75, height * 1.8) - focal) * zoom,
    retreat,
    z: focal + retreat,
    x: sway - (wallViewX + sway) * sideways - look.x * Math.min(32, width * .025) * lookStrength,
    y: Math.sin(travel / height * 1.6) * height * .003 - look.y * 20 * lookStrength,
    floor: height * .45,
    horizon: height * .46,
    yaw: -.68 * Math.sin(Math.PI * bend),
  };
}

export function getMissionEndZ(width: number, height: number) {
  const camera = getMissionCamera(width, height, height * .25);
  return camera.focal / .42 - camera.z;
}

export function getMissionOccludingEdge(width: number, height: number, camera: ReturnType<typeof getMissionCamera>) {
  const corner = getMissionCorner(width, height);
  if (-camera.x <= corner.halfWidth || -camera.z >= corner.front) return null;
  const edge = rotateMissionPoint({ x: corner.halfWidth + camera.x, y: 0, z: corner.front + camera.z }, camera.yaw);
  return edge.z >= 80 ? width / 2 + edge.x * camera.focal / edge.z : null;
}

export function getMissionWallTransform(width: number, height: number, camera: ReturnType<typeof getMissionCamera>) {
  const corner = getMissionCorner(width, height);
  const end = getMissionCamera(width, height, corner.travel, 1);
  const unit = corner.halfWidth / end.focal;
  const origin = rotateMissionPoint({
    x: -end.x - width * unit / 2 + camera.x,
    y: -end.y - end.horizon * unit + camera.y,
    z: corner.front + camera.z,
  }, camera.yaw);
  const cos = Math.cos(camera.yaw);
  const sin = Math.sin(camera.yaw);
  const norm = corner.halfWidth;
  // Project the HTML plane through the same camera as the adjoining canvas walls.
  const matrix = [
    (camera.focal * cos + width / 2 * sin) * unit / norm, camera.horizon * sin * unit / norm, 0, sin * unit / norm,
    0, camera.focal * unit / norm, 0, 0,
    0, 0, 1, 0,
    (camera.focal * origin.x + width / 2 * origin.z) / norm,
    (camera.focal * origin.y + camera.horizon * origin.z) / norm, 0, origin.z / norm,
  ];
  // Clip only the part crossing the camera plane, so visible wall content is never delayed.
  const depthSlope = sin * unit;
  const left = depthSlope > 0 ? Math.max(0, (80 - origin.z) / depthSlope) : 0;
  const right = depthSlope < 0 ? Math.min(width, (80 - origin.z) / depthSlope) : width;
  const inFront = Math.max(origin.z, origin.z + depthSlope * width) >= 80;
  return {
    transform: `matrix3d(${matrix.join(",")})`,
    clipPath: `inset(0 ${clamp((width - right) / width) * 100}% 0 ${clamp(left / width) * 100}%)`,
    inFront,
  };
}

export function getMissionWindowTransform(width: number, height: number, camera: ReturnType<typeof getMissionCamera>) {
  const corner = getMissionCorner(width, height);
  const { start: farZ, end: nearZ } = getMissionWindowBounds(width, height);
  const span = nearZ - farZ;
  const localWidth = 1000;
  const unit = span / localWidth;
  const localHeight = height * .4 / unit;
  const origin = rotateMissionPoint({
    x: -corner.halfWidth + camera.x,
    y: -height * .23 + camera.y,
    z: farZ + camera.z,
  }, camera.yaw);
  const axis = rotateMissionPoint({ x: 0, y: 0, z: unit }, camera.yaw);
  const norm = corner.halfWidth;
  const matrix = [
    (camera.focal * axis.x + width / 2 * axis.z) / norm,
    camera.horizon * axis.z / norm, 0, axis.z / norm,
    0, camera.focal * unit / norm, 0, 0,
    0, 0, 1, 0,
    (camera.focal * origin.x + width / 2 * origin.z) / norm,
    (camera.focal * origin.y + camera.horizon * origin.z) / norm, 0, origin.z / norm,
  ];
  const left = axis.z > 0 ? clamp((80 - origin.z) / (axis.z * localWidth)) : 0;
  const right = axis.z < 0 ? clamp((80 - origin.z) / (axis.z * localWidth)) : 1;
  return {
    width: localWidth,
    height: localHeight,
    transform: `matrix3d(${matrix.join(",")})`,
    clipPath: `inset(0 ${(1 - right) * 100}% 0 ${left * 100}%)`,
    inFront: Math.max(origin.z, origin.z + axis.z * localWidth) >= 80,
  };
}

function getMissionWindowBounds(width: number, height: number) {
  const corner = getMissionCorner(width, height);
  return { start: corner.front + corner.halfWidth * .45, end: corner.front + corner.halfWidth * 2.35 };
}

export function getMissionWindowBranch(width: number, height: number) {
  const { halfWidth } = getMissionCorner(width, height);
  const window = getMissionWindowBounds(width, height);
  return { start: window.start - halfWidth * 1.13, end: window.start - halfWidth * .18, branch: true };
}

export function createMissionCorridor(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let ratio = 1;
  let wallColor = "#044ab3";

  return {
    resize(nextWidth: number, nextHeight: number) {
      const nextRatio = Math.min(window.devicePixelRatio || 1, 2);
      if (width === nextWidth && height === nextHeight && ratio === nextRatio) return;
      width = nextWidth;
      height = nextHeight;
      ratio = nextRatio;
      wallColor = getComputedStyle(canvas).getPropertyValue("--blue").trim() || "#044ab3";
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    },
    render(travel: number, bend = 0, entrance?: { z: number; opacity: number }, look = { x: 0, y: 0 }) {
      if (!context || !width || !height) return;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const camera = getMissionCamera(width, height, travel, bend, look);
      const { focal, floor, yaw } = camera;
      const halfWidth = getMissionHalfWidth(width, height);
      const corner = getMissionCorner(width, height);
      const ceiling = -height * .39;
      const near = 80;
      const endZ = entrance?.z ?? getMissionEndZ(width, height);

      const project = (point: Point) => ({
        x: width / 2 + point.x * focal / point.z,
        y: camera.horizon + point.y * focal / point.z,
      });

      const cameraPoint = (point: Point) => rotateMissionPoint({
        x: point.x + camera.x, y: point.y + camera.y, z: point.z + camera.z,
      }, yaw);

      const polygon = (points: Point[]) => {
        const vertices = points.map(cameraPoint);
        const clipped: Point[] = [];
        for (let index = 0; index < vertices.length; index++) {
          const a = vertices[index];
          const b = vertices[(index + 1) % vertices.length];
          if (a.z >= near) clipped.push(a);
          if ((a.z >= near) !== (b.z >= near)) {
            const t = (near - a.z) / (b.z - a.z);
            clipped.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: near });
          }
        }
        if (clipped.length < 3) return false;
        context.beginPath();
        clipped.forEach((point, index) => {
          const p = project(point);
          if (index === 0) context.moveTo(p.x, p.y);
          else context.lineTo(p.x, p.y);
        });
        context.closePath();
        return true;
      };

      const line = (a: Point, b: Point, alpha = .12) => {
        let start = cameraPoint(a);
        let end = cameraPoint(b);
        if (start.z < near && end.z < near) return;
        // Clip in world space before projection; no surface ever crosses the camera plane.
        if (start.z < near || end.z < near) {
          if (end.z < near) [start, end] = [end, start];
          const fraction = (near - start.z) / (end.z - start.z);
          start = { x: start.x + (end.x - start.x) * fraction, y: start.y + (end.y - start.y) * fraction, z: near };
        }
        const p = project(start);
        const q = project(end);
        const fog = 1 - clamp((Math.min(start.z, end.z) - 1800) / 6500);
        context.strokeStyle = `rgba(180,237,255,${alpha * fog})`;
        context.lineWidth = .8;
        context.beginPath();
        context.moveTo(p.x, p.y);
        context.lineTo(q.x, q.y);
        context.stroke();
      };

      const grid = width < 768 ? 65 : 100;
      for (let x = -halfWidth; x <= halfWidth; x += grid) {
        line({ x, y: floor, z: corner.back }, { x, y: floor, z: endZ }, .105);
      }
      for (let z = Math.ceil(corner.back / 150) * 150; z <= endZ; z += 150) {
        const depth = z + camera.z;
        if (depth < near) continue;
        const spacing = floor * focal * 150 / (depth * (depth + 150));
        // Fade subpixel grid spacing instead of letting distant lines form a moire pattern.
        line({ x: -halfWidth, y: floor, z }, { x: halfWidth, y: floor, z }, .13 * clamp((spacing - 1) / 4));
      }

      for (let z = Math.ceil(corner.back / 150) * 150; z <= corner.front; z += 150) {
        line({ x: halfWidth, y: floor, z }, { x: 14000, y: floor, z }, .105);
      }
      for (let x = halfWidth; x <= 14000; x += 150) {
        line({ x, y: floor, z: corner.back }, { x, y: floor, z: corner.front }, .1);
      }

      const branchWall = (z: number, startX: number, alpha: number) => {
        if (polygon([{ x: startX, y: floor, z }, { x: 14000, y: floor, z }, { x: 14000, y: ceiling, z }, { x: startX, y: ceiling, z }])) {
          context.fillStyle = wallColor;
          context.fill();
        }
        line({ x: startX, y: floor, z }, { x: 14000, y: floor, z }, alpha);
        line({ x: startX, y: ceiling, z }, { x: 14000, y: ceiling, z }, alpha * .65);
        line({ x: startX, y: ceiling, z }, { x: startX, y: floor, z }, alpha);
        for (let x = Math.max(halfWidth, startX) + 600; x < 14000; x += 600) {
          line({ x, y: ceiling, z }, { x, y: floor, z }, .055);
        }
      };
      if (entrance && entrance.opacity > 0) {
        // Draw the fixed end wall before the nearer walls so the corner can occlude it.
        const { z, opacity } = entrance;
        context.save();
        context.globalAlpha = opacity;
        if (polygon([{ x: -halfWidth, y: floor, z }, { x: halfWidth, y: floor, z }, { x: halfWidth, y: ceiling, z }, { x: -halfWidth, y: ceiling, z }])) {
          context.fillStyle = wallColor;
          context.fill();
        }
        for (const y of [floor, ceiling]) line({ x: -halfWidth, y, z }, { x: halfWidth, y, z }, .2);
        for (const x of [-halfWidth, halfWidth]) line({ x, y: ceiling, z }, { x, y: floor, z }, .2);
        context.restore();
      }
      branchWall(corner.back, -halfWidth, .15);

      for (const side of [-1, 1] as const) {
        const x = side * halfWidth;
        const startZ = side === 1 ? corner.front : corner.back;
        // Solid walls occlude the main grid; side corridors are drawn only inside their openings.
        if (polygon([{ x, y: floor, z: startZ }, { x, y: floor, z: endZ }, { x, y: ceiling, z: endZ }, { x, y: ceiling, z: startZ }])) {
          context.fillStyle = wallColor;
          context.fill();
        }
        line({ x, y: floor, z: startZ }, { x, y: floor, z: endZ }, .18);
        line({ x, y: ceiling, z: startZ }, { x, y: ceiling, z: endZ }, .1);
        line({ x: x * .56, y: ceiling, z: startZ }, { x: x * .56, y: ceiling, z: endZ }, .07);

        if (side === 1) {
          for (let z = startZ; z < -3500; z += 600) {
            line({ x, y: ceiling, z }, { x, y: floor, z }, .065);
          }
        }

        const branch = getMissionWindowBranch(width, height);
        const openings = side === -1
          ? [...getMissionOpenings(width, endZ).filter(opening => opening.end <= branch.start - 60 || opening.start >= branch.end + 60), branch]
          : getMissionOpenings(width, endZ, side);
        for (const opening of openings) {
          const window = getMissionWindowBounds(width, height);
          if (side === -1 && opening.start < window.end + 60 && opening.end > window.start - 60) continue;
          const z = opening.start;
          const end = opening.end;
          if (opening.branch) {
            const backX = x + side * 1500;
            const top = ceiling + height * .025;
            context.save();
            if (!polygon([{ x, y: floor, z }, { x, y: floor, z: end }, { x, y: top, z: end }, { x, y: top, z }])) {
              context.restore();
              continue;
            }
            context.clip();
            context.fillStyle = "rgba(180,237,255,.025)";
            context.fillRect(0, 0, width, height);
            for (const edge of [z, end]) {
              line({ x, y: top, z: edge }, { x, y: floor, z: edge }, .16);
              line({ x, y: floor, z: edge }, { x: backX, y: floor, z: edge }, .14);
              line({ x, y: top, z: edge }, { x: backX, y: top, z: edge }, .12);
            }
            line({ x, y: top, z }, { x, y: top, z: end }, .17);
            for (let offset = 150; offset <= 1500; offset += 150) {
              const crossX = x + side * offset;
              line({ x: crossX, y: floor, z }, { x: crossX, y: floor, z: end }, .08);
            }
            for (let depth = z; depth <= end; depth += 150) {
              line({ x, y: floor, z: depth }, { x: backX, y: floor, z: depth }, .08);
            }
            if (side === -1 && opening === branch) {
              const unit = missionWorldUnit(height);
              // Furnish the photo-side passage in world space, inside its occluding portal.
              for (const distance of [1.15, 3.9]) {
                const left = x - unit * distance;
                const right = left - unit * .8;
                const middle = (z + end) / 2;
                if (polygon([{ x: left, y: top, z: middle - unit * .08 }, { x: right, y: top, z: middle - unit * .08 },
                  { x: right, y: top, z: middle + unit * .08 }, { x: left, y: top, z: middle + unit * .08 }])) {
                  context.fillStyle = "rgba(180,237,255,.08)";
                  context.fill();
                  context.strokeStyle = "rgba(180,237,255,.25)";
                  context.lineWidth = .9;
                  context.stroke();
                }
              }
              const fromX = x - unit * .35, toX = x - unit * 2.55;
              const backZ = end - unit * .08, frontZ = backZ - unit * .48;
              const seatY = floor - unit * .45, backY = seatY - unit * .42;
              if (polygon([{ x: fromX, y: seatY, z: backZ }, { x: toX, y: seatY, z: backZ },
                { x: toX, y: seatY, z: frontZ }, { x: fromX, y: seatY, z: frontZ }])) {
                context.fillStyle = wallColor;
                context.fill();
              }
              for (const y of [backY, backY + unit * .17, seatY - unit * .05]) {
                line({ x: fromX, y, z: backZ }, { x: toX, y, z: backZ }, .3);
              }
              for (let index = 0; index <= 4; index++) {
                const z = backZ + (frontZ - backZ) * index / 4;
                line({ x: fromX, y: seatY, z }, { x: toX, y: seatY, z }, .28);
              }
              for (const x of [fromX, toX]) {
                line({ x, y: backY, z: backZ }, { x, y: seatY, z: backZ }, .3);
                line({ x, y: seatY, z: backZ }, { x, y: seatY, z: frontZ }, .3);
              }
              for (const x of [fromX - unit * .15, toX + unit * .15]) {
                for (const z of [backZ, frontZ]) line({ x, y: seatY, z }, { x, y: floor, z }, .28);
              }
            }
            context.restore();
            continue;
          }
          const top = floor - missionWorldUnit(height) * 2.15;
          line({ x, y: top, z }, { x, y: floor, z }, .16);
          line({ x, y: top, z: end }, { x, y: floor, z: end }, .16);
          line({ x, y: top, z }, { x, y: top, z: end }, .16);
          line({ x, y: top + 10, z: z + 9 }, { x, y: floor, z: z + 9 }, .06);
          line({ x, y: top + 10, z: end - 9 }, { x, y: floor, z: end - 9 }, .06);
          line({ x, y: floor - height * .3, z: end - 35 }, { x, y: floor - height * .3, z: end - 15 }, .22);
          line({ x, y: top - 16, z: z + 65 }, { x, y: top - 16, z: end - 65 }, .2);
        }
      }
      // A grounded waiting bench follows the same wall and camera as the photograph.
      const window = getMissionWindowBounds(width, height);
      const unit = missionWorldUnit(height);
      const length = Math.min((window.end - window.start) * .8, unit * 2.6);
      const center = (window.start + window.end) / 2;
      const start = center - length / 2, end = center + length / 2;
      const back = -halfWidth + unit * .06, front = back + unit * .48;
      const seat = floor - unit * .45, backTop = seat - unit * .42;
      if (polygon([{ x: back, y: seat, z: start }, { x: back, y: seat, z: end }, { x: front, y: seat, z: end }, { x: front, y: seat, z: start }])) {
        context.fillStyle = wallColor;
        context.fill();
      }
      for (const y of [backTop, backTop + unit * .17, seat - unit * .05]) {
        line({ x: back, y, z: start }, { x: back, y, z: end }, .36);
      }
      for (const z of [start, end]) {
        line({ x: back, y: backTop, z }, { x: back, y: seat, z }, .34);
        line({ x: back, y: seat, z }, { x: front, y: seat, z }, .36);
      }
      for (let index = 0; index <= 4; index++) {
        const x = back + (front - back) * index / 4;
        line({ x, y: seat, z: start }, { x, y: seat, z: end }, .3);
      }
      for (const z of [start + unit * .15, end - unit * .15]) {
        for (const x of [back, front]) line({ x, y: seat, z }, { x, y: floor, z }, .32);
        line({ x: back, y: floor, z }, { x: front, y: floor, z }, .22);
      }
      branchWall(corner.front, halfWidth, .24);
    },
  };
}
