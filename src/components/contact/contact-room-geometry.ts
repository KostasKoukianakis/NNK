export const CONTACT_ROOM_BOUNDS = { left: -600, right: 312 };

export function getFaqBoardTransform(roomWidth: number, roomHeight: number, boardWidth: number, boardHeight: number) {
  const far = 1020, near = 560;
  const top = -150, bottom = 130;
  const sx = roomWidth / 1600;
  const sy = roomHeight * 1.36842 / 1300;
  const depthSlope = (near - far) / boardWidth;

  // Project the board's four corners onto the same right-wall plane as the room SVG.
  return `matrix3d(${[
    sx * 800 * depthSlope / far, sy * 430 * depthSlope / far, 0, depthSlope / far,
    0, sy * 1200 * (bottom - top) / boardHeight / far, 0, 0,
    0, 0, 1, 0,
    sx * (800 + CONTACT_ROOM_BOUNDS.right * 1200 / far), sy * (430 + top * 1200 / far), 0, 1,
  ].join(",")})`;
}
