import { getHospitalEntryGeometry } from "./hospital-entry";
import { getMissionCamera, getMissionOccludingEdge, rotateMissionPoint } from "./mission-corridor";

type Camera = ReturnType<typeof getMissionCamera>;
type Point = { x: number; y: number; z: number };
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function createHospitalEntryLines(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  let width = 0, height = 0, ratio = 0;
  let wallColor = "#044ab3";

  return (nextWidth: number, nextHeight: number, camera: Camera, closing: number, opacity: number) => {
    if (!context) return;
    const nextRatio = Math.min(window.devicePixelRatio || 1, 2);
    if (width !== nextWidth || height !== nextHeight || ratio !== nextRatio) {
      width = nextWidth;
      height = nextHeight;
      ratio = nextRatio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      wallColor = getComputedStyle(canvas).getPropertyValue("--blue").trim() || "#044ab3";
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    if (opacity <= 0) return;
    const entry = getHospitalEntryGeometry(width, height);
    const point = (x: number, y: number) => rotateMissionPoint({
      x: x - entry.width / 2 + camera.x,
      y: camera.floor - entry.height + y + camera.y,
      z: entry.z + camera.z,
    }, camera.yaw);
    const project = (p: Point) => ({
      x: width / 2 + p.x * camera.focal / p.z,
      y: camera.horizon + p.y * camera.focal / p.z,
    });
    const path = (vertices: Point[]) => {
      const clipped: Point[] = [];
      vertices.forEach((a, index) => {
        const b = vertices[(index + 1) % vertices.length];
        if (a.z >= 80) clipped.push(a);
        if ((a.z >= 80) !== (b.z >= 80)) {
          const t = (80 - a.z) / (b.z - a.z);
          clipped.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: 80 });
        }
      });
      if (clipped.length < 3) return false;
      context.beginPath();
      clipped.forEach((vertex, index) => {
        const p = project(vertex);
        if (index === 0) context.moveTo(p.x, p.y);
        else context.lineTo(p.x, p.y);
      });
      context.closePath();
      return true;
    };
    const rectangle = (x: number, y: number, w: number, h: number) =>
      path([point(x, y), point(x + w, y), point(x + w, y + h), point(x, y + h)]);
    const stroke = (alpha: number, thickness = .9) => {
      context.strokeStyle = `rgba(180,237,255,${alpha * opacity})`;
      // Stroke after projection, so outlines never shrink into unstable subpixel textures.
      context.lineWidth = thickness;
      context.stroke();
    };
    context.save();
    const edge = getMissionOccludingEdge(width, height, camera);
    if (edge !== null) {
      context.beginPath();
      context.rect(0, 0, Math.max(0, edge), height);
      context.clip();
    }
    if (!rectangle(0, 0, entry.width, entry.height)) { context.restore(); return; }
    context.clip();
    const scale = camera.focal / Math.max(80, entry.z + camera.z);
    const detail = clamp((scale * 10 - 1.5) / 3);
    const shift = (1 - closing) * entry.width * .52;
    for (const x of [-shift, entry.width / 2 + shift]) {
      if (rectangle(x, 0, entry.width / 2, entry.height)) stroke(.48);
      const stripY = entry.height * .58;
      const stripHeight = entry.height * .024;
      if (rectangle(x, stripY, entry.width / 2, stripHeight)) stroke(.34 * detail);
      const pattern = clamp((scale * 22 - 3) / 5);
      for (let offset = 0; offset < entry.width / 2; offset += 22) {
        if (rectangle(x + offset, stripY, Math.min(12, entry.width / 2 - offset), stripHeight)) {
          context.fillStyle = `rgba(180,237,255,${.24 * opacity * pattern})`;
          context.fill();
        }
      }
    }
    // A single inner frame replaces overlapping borders, seals and outlines.
    const inset = Math.max(5, Math.min(18, width * .011));
    if (rectangle(0, 0, entry.width, entry.height)) {
      context.strokeStyle = wallColor;
      context.lineWidth = inset * scale * 2;
      context.stroke();
      stroke(.6, 1.1);
    }
    if (rectangle(inset, inset, entry.width - inset * 2, entry.height - inset * 2)) stroke(.38);
    if (rectangle(entry.width / 2 - 24, 0, 48, 10)) {
      context.fillStyle = wallColor;
      context.fill();
      stroke(.55 * detail);
    }
    context.restore();
  };
}
