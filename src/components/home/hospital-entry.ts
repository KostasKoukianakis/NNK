import { getMissionCamera, getMissionEndZ, getMissionHalfWidth, getMissionOccludingEdge, missionWorldUnit, rotateMissionPoint } from "./mission-corridor";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
export const HOSPITAL_ENTRY_SCROLL = .95;

export function getHospitalEntryGeometry(width: number, height: number) {
  return {
    width: missionWorldUnit(height) * 2.45,
    height: missionWorldUnit(height) * 2.15,
    z: getMissionEndZ(width, height),
  };
}

export function getHospitalEntryTravel(width: number, height: number, elapsed: number) {
  const entry = getHospitalEntryGeometry(width, height);
  const camera = getMissionCamera(width, height, 0);
  const inset = Math.max(5, Math.min(18, width * .011)) + 2;
  // Fit the inner glass on all four sides, including the off-center horizon and camera sway.
  const initialScale = Math.max(
    width / Math.max(1, entry.width - 2 * inset - width * .024),
    camera.horizon / Math.max(1, entry.height - camera.floor - inset - height * .003),
    (height - camera.horizon) / Math.max(1, camera.floor - inset - height * .003),
  ) * 1.04;
  const initialTravel = (camera.focal / initialScale - entry.z - camera.focal) / .8;
  const duration = height * (HOSPITAL_ENTRY_SCROLL - .04);
  const t = clamp((elapsed - height * .04) / duration);
  // Match the following corridor's camera speed at the end of the entrance.
  return initialTravel + (height * .25 - initialTravel) * smooth(t) + (t * t * t - t * t) * duration;
}

export function getHospitalEntry(width: number, height: number, camera: ReturnType<typeof getMissionCamera>) {
  const entry = getHospitalEntryGeometry(width, height);
  return projectEntryPlane(width, height, camera, { ...entry, x: -entry.width / 2, y: camera.floor - entry.height });
}

export function getHospitalEntryWall(width: number, height: number, camera: ReturnType<typeof getMissionCamera>) {
  const halfWidth = getMissionHalfWidth(width, height);
  return projectEntryPlane(width, height, camera, {
    width: halfWidth * 2, height: height * .84, x: -halfWidth, y: -height * .39,
    z: getMissionEndZ(width, height),
  });
}

function projectEntryPlane(width: number, height: number, camera: ReturnType<typeof getMissionCamera>,
  entry: { width: number; height: number; x: number; y: number; z: number }) {
  const origin = rotateMissionPoint({
    x: entry.x + camera.x,
    y: entry.y + camera.y,
    z: entry.z + camera.z,
  }, camera.yaw);
  const cos = Math.cos(camera.yaw);
  const sin = Math.sin(camera.yaw);
  const norm = camera.focal;
  let left = 0;
  let right = entry.width;
  if (sin > 0) left = Math.max(left, (80 - origin.z) / sin);
  else if (sin < 0) right = Math.min(right, (80 - origin.z) / sin);
  else if (origin.z < 80) right = 0;
  const edge = getMissionOccludingEdge(width, height, camera);
  if (edge !== null) {
    const slope = camera.focal * cos + (width / 2 - edge) * sin;
    const offset = camera.focal * origin.x + (width / 2 - edge) * origin.z;
    if (slope > 0) right = Math.min(right, -offset / slope);
    else if (slope < 0) left = Math.max(left, -offset / slope);
    else if (offset > 0) right = 0;
  }
  // Door and wall details share one projection and the corner's occlusion.
  const matrix = [
    (camera.focal * cos + width / 2 * sin) / norm, camera.horizon * sin / norm, 0, sin / norm,
    0, camera.focal / norm, 0, 0,
    0, 0, 1, 0,
    (camera.focal * origin.x + width / 2 * origin.z) / norm,
    (camera.focal * origin.y + camera.horizon * origin.z) / norm, 0, origin.z / norm,
  ];
  return {
    ...entry,
    transform: `matrix3d(${matrix.join(",")})`,
    clipPath: `inset(0 ${clamp((entry.width - right) / entry.width) * 100}% 0 ${clamp(left / entry.width) * 100}%)`,
    visible: left < right,
  };
}
