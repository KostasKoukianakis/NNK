import { createParticleBody } from "./pye-particle-model";

export function createFinanceParticleBody() {
  const positions: number[] = [];
  const normals: number[] = [];
  const tilt = -.13;
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  let seed = 2413;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  function point(x: number, y: number, z: number, nx: number, ny: number, nz: number) {
    positions.push(x * cos - y * sin, x * sin + y * cos + .34, z);
    normals.push(nx * cos - ny * sin, nx * sin + ny * cos, nz);
  }

  function plate(cx: number, cy: number, width: number, height: number, radius: number,
    front: number, depth: number, facePoints: number, faceNormal: number) {
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    const innerWidth = halfWidth - radius;
    const innerHeight = halfHeight - radius;
    const boundary = [];

    for (let corner = 0; corner < 4; corner++) {
      const x = innerWidth * (corner === 0 || corner === 3 ? 1 : -1);
      const y = innerHeight * (corner < 2 ? 1 : -1);
      for (let step = 0; step <= 8; step++) {
        const angle = (corner + step / 8) * Math.PI / 2;
        const nx = Math.cos(angle), ny = Math.sin(angle);
        boundary.push({ x: x + nx * radius, y: y + ny * radius, nx, ny });
      }
    }

    for (let index = 0; index < boundary.length; index++) {
      const start = boundary[index];
      const end = boundary[(index + 1) % boundary.length];
      const count = Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) * 106);
      for (let i = 0; i < count; i++) {
        const t = (i + random()) / count;
        const x = cx + start.x + (end.x - start.x) * t;
        const y = cy + start.y + (end.y - start.y) * t;
        const nx = (start.nx + end.nx) / 2;
        const ny = (start.ny + end.ny) / 2;
        point(x - nx * random() * .009, y - ny * random() * .009, front, nx * .22, ny * .22, .96);
        point(x, y, front - random() * depth, nx, ny, .22);
      }
    }

    for (let i = 0; i < facePoints; i++) {
      const x = (random() * 2 - 1) * halfWidth;
      const y = (random() * 2 - 1) * halfHeight;
      const cornerDistance = Math.hypot(Math.max(0, Math.abs(x) - innerWidth), Math.max(0, Math.abs(y) - innerHeight));
      if (cornerDistance <= radius) point(cx + x, cy + y, front, 0, 0, faceNormal);
    }
  }

  plate(0, 0, 1.44, 2.22, .11, .02, .15, 1450, .52);
  plate(0, .675, 1.13, .42, .044, .033, .014, 350, .35);

  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 4; column++) {
      const operation = column === 3;
      plate((column - 1.5) * .288, .28 - row * .31, .225, .205, .034,
        operation ? .091 : .073, .055, operation ? 90 : 48, operation ? .97 : .8);
    }
  }

  // The display's zeroes are made from particles along the six outer segments.
  for (const left of [.03, .19, .35]) {
    const bottom = .596;
    const segments = [[.012, 0, .087, 0], [.094, .014, .094, .074], [.094, .09, .094, .15],
      [.087, .164, .012, .164], [0, .15, 0, .09], [0, .074, 0, .014]];
    for (const [x1, y1, x2, y2] of segments) {
      for (let i = 0; i < 21; i++) {
        const t = i / 20;
        point(left + x1 + (x2 - x1) * t + (random() - .5) * .013,
          bottom + y1 + (y2 - y1) * t + (random() - .5) * .013, .043, 0, 0, 1);
      }
    }
  }
  for (let i = 0; i < 18; i++) {
    point(.154 + (random() - .5) * .022, .601 + (random() - .5) * .022, .043, 0, 0, 1);
  }

  return createParticleBody(Float32Array.from(positions), Float32Array.from(normals));
}
