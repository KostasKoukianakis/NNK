export type ParticleBody = {
  positions: Float32Array;
  normals: Float32Array;
  scatter: Float32Array;
  seeds: Float32Array;
  sliceRadii: Float32Array;
};

export function decodeParticleBody(buffer: ArrayBuffer): ParticleBody {
  const view = new DataView(buffer);
  if (view.byteLength < 8 || view.getUint32(0, true) !== 0x31455950) throw new Error("Invalid PYE point cloud");
  const count = view.getUint32(4, true);
  if (count < 1 || count > 50000 || view.byteLength !== 8 + count * 12) throw new Error("Invalid PYE point count");
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    for (let axis = 0; axis < 3; axis++) {
      positions[i * 3 + axis] = view.getInt16(8 + i * 12 + axis * 2, true) / 10000;
      normals[i * 3 + axis] = view.getInt16(14 + i * 12 + axis * 2, true) / 32767;
    }
  }
  return createParticleBody(positions, normals);
}

export function createParticleBody(positions: Float32Array, normals: Float32Array): ParticleBody {
  const count = positions.length / 3;
  const scatter = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sliceRadii = new Float32Array(48);
  let state = 72019;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    for (let axis = 0; axis < 3; axis++) {
      scatter[i * 3 + axis] = (random() - .5) * (axis === 2 ? 3 : 5);
    }
    seeds[i] = random();
    const slice = Math.min(47, Math.max(0, Math.floor((positions[i * 3 + 1] + 1.16) / 3 * 48)));
    sliceRadii[slice] = Math.max(sliceRadii[slice], Math.abs(positions[i * 3]));
  }
  return { positions, normals, scatter, seeds, sliceRadii };
}
