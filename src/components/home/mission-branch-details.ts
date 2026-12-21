import { getMissionCamera, getMissionHalfWidth, getMissionWindowBranch, missionWorldUnit, rotateMissionPoint } from "./mission-corridor";
import assets from "../../../public/media/hospital/corridor-blueprint/assets.json";

type Point = { x: number; y: number; z: number };
type Camera = ReturnType<typeof getMissionCamera>;

export function getMissionBranchDetails(width: number, height: number, camera: Camera) {
  const branch = getMissionWindowBranch(width, height);
  const wallX = -getMissionHalfWidth(width, height);
  const unit = missionWorldUnit(height);
  const cameraPoint = (point: Point) => rotateMissionPoint({
    x: point.x + camera.x, y: point.y + camera.y, z: point.z + camera.z,
  }, camera.yaw);
  const vertices = [
    { x: wallX, y: camera.floor, z: branch.start }, { x: wallX, y: camera.floor, z: branch.end },
    { x: wallX, y: -height * .365, z: branch.end }, { x: wallX, y: -height * .365, z: branch.start },
  ].map(cameraPoint);
  const clipped: Point[] = [];
  vertices.forEach((a, index) => {
    const b = vertices[(index + 1) % vertices.length];
    if (a.z >= 80) clipped.push(a);
    if ((a.z >= 80) !== (b.z >= 80)) {
      const t = (80 - a.z) / (b.z - a.z);
      clipped.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: 80 });
    }
  });
  const points = clipped.map(p => ({ x: width / 2 + p.x * camera.focal / p.z, y: camera.horizon + p.y * camera.focal / p.z }));
  const visible = points.length >= 3 && Math.max(...points.map(p => p.x)) > 0
    && Math.min(...points.map(p => p.x)) < width && Math.max(...points.map(p => p.y)) > 0
    && Math.min(...points.map(p => p.y)) < height;

  const plane = (origin: Point, axis: Point, planeWidth: number, planeHeight: number) => {
    const p = cameraPoint(origin);
    const a = rotateMissionPoint(axis, camera.yaw);
    const norm = camera.focal;
    const matrix = [
      (camera.focal * a.x + width / 2 * a.z) / norm, camera.horizon * a.z / norm, 0, a.z / norm,
      0, 1, 0, 0, 0, 0, 1, 0,
      (camera.focal * p.x + width / 2 * p.z) / norm,
      (camera.focal * p.y + camera.horizon * p.z) / norm, 0, p.z / norm,
    ];
    const left = a.z > 0 ? Math.max(0, (80 - p.z) / a.z) : 0;
    const right = a.z < 0 ? Math.min(planeWidth, (80 - p.z) / a.z) : planeWidth;
    return { width: planeWidth, height: planeHeight, transform: `matrix3d(${matrix.join(",")})`,
      visible: left < right && Math.max(p.z, p.z + a.z * planeWidth) >= 80,
      clipPath: `inset(0 ${Math.max(0, planeWidth - right)}px 0 ${Math.max(0, left)}px)` };
  };
  const nurse = assets["02-nurse-tablet"];
  const nurseHeight = unit * 1.7 * nurse.height / (nurse.bounds[3] - nurse.bounds[1]);
  const nurseWidth = nurseHeight * nurse.width / nurse.height;
  const bottomPadding = nurseHeight * (nurse.height - nurse.bounds[3]) / nurse.height;
  return {
    visible,
    clipPath: points.length >= 3 ? `polygon(${points.map(p => `${p.x}px ${p.y}px`).join(",")})` : "inset(100%)",
    nurse: plane({ x: wallX - unit * 3.35, y: camera.floor - nurseHeight + bottomPadding,
      z: branch.end - unit * .48 - nurseWidth / 2 }, { x: 0, y: 0, z: 1 }, nurseWidth, nurseHeight),
    sign: plane({ x: wallX - unit * 1.05, y: camera.floor - unit * 1.65, z: branch.end - unit * .015 },
      { x: 1, y: 0, z: 0 }, unit * .88, unit * .22),
  };
}
