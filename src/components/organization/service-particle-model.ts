import { createFinanceParticleBody } from "@/components/content/finance-particle-model";
import { createParticleBody } from "@/components/content/pye-particle-model";
import type { ServiceArtKind } from "./service-design";

type Point = readonly [number, number];
const TAU = 2 * Math.PI;

export function createServiceParticleModel(kind: ServiceArtKind) {
  if (kind === "ledger") {
    const body = createFinanceParticleBody();
    body.positions.forEach((value, index) => { if (index % 3 === 1) body.positions[index] = value - .34; });
    return { body, accents: new Uint8Array(body.seeds.length) };
  }

  const positions: number[] = [];
  const normals: number[] = [];
  const accents: number[] = [];
  let seed = 42731;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const point = (x: number, y: number, z: number, nz = .95, accent = false, nx = 0) => {
    positions.push(x, y, z);
    normals.push(nx, 0, nz);
    accents.push(Number(accent));
  };

  function stroke(path: readonly Point[], z: number, width = .019, accent = false) {
    for (let segment = 1; segment < path.length; segment++) {
      const [x, y] = path[segment - 1];
      const [nextX, nextY] = path[segment];
      const length = Math.hypot(nextX - x, nextY - y);
      const count = Math.max(2, Math.ceil(length * (100 + width * 3800)));
      for (let i = 0; i < count; i++) {
        const t = (i + random()) / count;
        const offset = (random() - .5) * width;
        point(x + (nextX - x) * t - (nextY - y) / (length || 1) * offset,
          y + (nextY - y) * t + (nextX - x) / (length || 1) * offset, z + (random() - .5) * .02, .96, accent);
      }
    }
  }

  function plate(x: number, y: number, w: number, h: number, z: number, radius = .08, tilt = 0, fill = .55) {
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const innerX = w / 2 - radius, innerY = h / 2 - radius;
    const transform = (px: number, py: number): Point => [x + px * cos - py * sin, y + px * sin + py * cos];
    const edge: Point[] = [];
    for (let corner = 0; corner < 4; corner++) {
      const cx = (corner === 0 || corner === 3 ? 1 : -1) * innerX;
      const cy = (corner < 2 ? 1 : -1) * innerY;
      for (let step = 0; step <= 8; step++) {
        const angle = (corner + step / 8) * Math.PI / 2;
        edge.push(transform(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)));
      }
    }
    edge.push(edge[0]);
    stroke(edge, z);
    for (let i = 0; i < w * h * 350 * fill; i++) {
      const px = (random() - .5) * w, py = (random() - .5) * h;
      if (Math.hypot(Math.max(Math.abs(px) - innerX, 0), Math.max(Math.abs(py) - innerY, 0)) > radius) continue;
      const [tx, ty] = transform(px, py);
      point(tx, ty, z - random() * .028, .36);
    }
  }

  function ellipse(x: number, y: number, rx: number, ry: number, z: number) {
    for (let i = 0; i < rx * ry * 4300; i++) {
      const angle = random() * TAU, radius = Math.sqrt(random());
      const nz = Math.sqrt(1 - radius * radius);
      point(x + Math.cos(angle) * radius * rx, y + Math.sin(angle) * radius * ry, z + nz * rx * .45, nz * .66 + .2);
    }
    stroke(Array.from({ length: 33 }, (_, i): Point => [x + rx * Math.cos(i * TAU / 32), y + ry * Math.sin(i * TAU / 32)]), z, .013);
  }

  function lathe(x: number, z: number, profile: readonly Point[]) {
    for (let segment = 1; segment < profile.length; segment++) {
      const [r, y] = profile[segment - 1], [nextR, nextY] = profile[segment];
      const length = Math.hypot(nextR - r, nextY - y);
      const count = Math.ceil(length * (r + nextR) * 1100);
      for (let i = 0; i < count; i++) {
        const t = random(), angle = random() * TAU;
        const radius = r + (nextR - r) * t;
        const facing = (nextY - y) / length;
        point(x + radius * Math.cos(angle), y + (nextY - y) * t, z + radius * Math.sin(angle),
          Math.sin(angle) * facing, false, Math.cos(angle) * facing);
      }
    }
  }

  const line = (x: number, end: number, y: number, z: number) => stroke([[x, y], [end, y]], z);
  const person = (x: number, y: number, size: number, z: number) => {
    ellipse(x, y + size * .42, size * .28, size * .28, z);
    ellipse(x, y - size * .15, size * .49, size * .27, z);
  };
  const blister = (x: number, y: number, z: number) => {
    plate(x, y, 1.02, 1.59, z, .1, 0, .95);
    for (const column of [-.23, .23]) for (const row of [-.49, 0, .49]) {
      ellipse(x + column, y + row, .135, .19, z + .08);
    }
  };

  switch (kind) {
    case "care-plan": {
      plate(0, -.05, 1.73, 2.21, -.11, .125, 0, 1);
      plate(0, -.09, 1.52, 1.99, .03, .045, 0, .18);
      plate(0, 1.025, .69, .27, .16, .085);
      const heart = Array.from({ length: 65 }, (_, i): Point => {
        const angle = i * TAU / 64;
        return [.015 * 16 * Math.sin(angle) ** 3, .55 + .015 * (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle))];
      });
      stroke(heart, .21, .047, true);
      for (const [row, y] of [.05, -.33, -.71].entries()) {
        plate(-.46, y, .23, .22, .13, .025, 0, 0);
        stroke([[-.505, y], [-.465, y - .046], [-.355, y + .088]], .21, .033, row === 0);
        line(-.21, .57 - row * .06, y + .041, .14);
        line(-.21, .29, y - .057, .14);
      }
      break;
    }
    case "nursing-chart":
      plate(0, .65, .91, .76, .04, .085);
      person(0, .65, .45, .19);
      stroke([[0, .27], [0, -.05]], .04, .028, true);
      stroke([[-.91, -.39], [-.91, -.05], [.91, -.05], [.91, -.39]], .02, .028);
      stroke([[0, -.05], [0, -.39]], .02, .028);
      for (const x of [-.91, 0, .91]) {
        plate(x, -.71, .71, .64, .07, .07);
        person(x, -.72, .37, .19);
      }
      break;
    case "folders":
      for (const [index, x] of [-.77, -.03, .72].entries()) {
        const height = 2.06 - index * .15;
        const z = -.24 + index * .20;
        plate(x, 0, .67, height, z, .065, 0, 1.3);
        plate(x, .34, .4, .58, z + .12, .035, 0, .75);
        for (const y of [.44, .28]) line(x - .12, x + .12, y, z + .18);
        ellipse(x, -.65 + index * .05, .11, .11, z + .13);
        line(x - .29, x + .29, -height / 2 + .12, z + .1);
      }
      break;
    case "staff-badge":
      stroke([[-.65, 1.12], [-.19, .7], [0, .61], [.22, .73], [.67, 1.12]], -.03, .065);
      plate(0, .61, .32, .22, .14, .07);
      plate(0, -.22, 2.21, 1.49, .08, .13, 0, 1.06);
      plate(-.5, -.23, .75, .86, .19, .06, 0, .18);
      person(-.5, -.21, .57, .24);
      line(.06, .82, .13, .24);
      line(.06, .64, -.035, .24);
      line(.06, .74, -.2, .24);
      for (let i = 0; i < 16; i++) stroke([[.06 + i * .043, -.62], [.06 + i * .043, -.4]], .26, i % 3 ? .009 : .022);
      break;
    case "mortar":
      plate(.42, .35, .235, 1.61, -.37, .113, -.52, 2.4);
      lathe(-.14, 0, [[.42, -.86], [.63, -.86], [.66, -.78], [.52, -.70], [.73, -.57], [.91, -.33], [.99, -.04], [1, .045], [.9, .08], [.82, .018], [.73, -.18], [.45, -.31], [0, -.35]]);
      stroke(Array.from({ length: 45 }, (_, i): Point => {
        const angle = i * TAU / 44;
        return [-.14 + .97 * Math.cos(angle), .085 + .15 * Math.sin(angle)];
      }), .1, .025);
      stroke([[-1.10, .04], [-1.05, -.25], [-.92, -.46], [-.74, -.62], [-.61, -.70],
        [-.77, -.81], [-.68, -.86], [.4, -.86], [.49, -.80], [.36, -.70],
        [.56, -.58], [.70, -.43], [.79, -.19], [.82, .04]], .14, .02);
      stroke([[-.46, -.51], [-.29, -.54], [-.08, -.54], [.11, -.51]], .78, .027, true);
      break;
    case "hospital-medicines":
      blister(.61, -.12, -.14);
      lathe(-.61, .06, [[0, -.92], [.42, -.92], [.48, -.84], [.48, .28], [.43, .42], [.23, .56], [.22, .68], [.28, .70], [.28, .98], [0, .98]]);
      stroke([[-.9, .7], [-.9, .97], [-.32, .97], [-.32, .7], [-.9, .7]], .22, .019);
      stroke([[-.84, .7], [-.84, .53], [-1.04, .39], [-1.09, .25], [-1.09, -.81], [-1.01, -.92],
        [-.21, -.92], [-.13, -.81], [-.13, .25], [-.18, .39], [-.38, .53], [-.38, .7]], .12, .017);
      plate(-.61, -.19, .62, .58, .53, .045, 0, .32);
      line(-.80, -.42, -.08, .57);
      line(-.80, -.42, -.22, .57);
      line(-.80, -.53, -.36, .57);
      break;
    case "naval-pharmacy":
      blister(.72, -.26, -.12);
      plate(-.32, .05, 1.46, 1.9, .12, .06, 0, 1);
      line(-.93, .27, .66, .18);
      line(-.93, .27, -.64, .18);
      ellipse(-.32, .34, .075, .075, .23);
      stroke([[-.32, .26], [-.32, -.41]], .22, .046);
      stroke([[-.54, .13], [-.10, .13]], .22, .036, true);
      stroke([[-.7, -.15], [-.63, -.31], [-.5, -.4], [-.32, -.44], [-.14, -.4], [-.01, -.31], [.06, -.15]], .22, .045);
      stroke([[-.76, -.24], [-.7, -.15], [-.57, -.19]], .22, .036);
      stroke([[-.07, -.19], [.06, -.15], [.12, -.24]], .22, .036);
      break;
  }

  return { body: createParticleBody(Float32Array.from(positions), Float32Array.from(normals)), accents: Uint8Array.from(accents) };
}
