"""Sample the attributed Three.js head scan into a compact local point cloud."""

import bisect
import hashlib
import json
import math
from pathlib import Path
import random
import struct
import urllib.request

SOURCE = "https://threejs.org/examples/models/gltf/LeePerrySmith/"
OUTPUT = Path(__file__).resolve().parents[1] / "public/media/pye"
COUNT = 24000


def fetch(name):
    with urllib.request.urlopen(SOURCE + name, timeout=30) as response:
        return response.read()


def main():
    data = fetch("LeePerrySmith.glb")
    json_length = struct.unpack_from("<I", data, 12)[0]
    document = json.loads(data[20:20 + json_length])
    binary = data[28 + json_length:]

    def accessor(index, fmt):
        entry = document["accessors"][index]
        view = document["bufferViews"][entry["bufferView"]]
        offset = view.get("byteOffset", 0) + entry.get("byteOffset", 0)
        size = struct.calcsize(fmt)
        return [struct.unpack_from(fmt, binary, offset + i * size) for i in range(entry["count"])]

    indices = [value[0] for value in accessor(0, "<H")]
    positions = accessor(1, "<fff")
    normals = accessor(2, "<fff")
    triangles = [indices[i:i + 3] for i in range(0, len(indices), 3)]
    cumulative = []
    area = 0
    for triangle in triangles:
        a, b, c = [positions[i] for i in triangle]
        u = [b[i] - a[i] for i in range(3)]
        v = [c[i] - a[i] for i in range(3)]
        cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        area += math.sqrt(sum(value * value for value in cross)) / 2
        cumulative.append(area)

    rng = random.Random(72019)
    result = bytearray(struct.pack("<4sI", b"PYE1", COUNT))
    scale = 3 / 7.9450934
    for _ in range(COUNT):
        triangle = triangles[bisect.bisect_left(cumulative, rng.random() * area)]
        root = math.sqrt(rng.random())
        v = rng.random()
        weights = [1 - root, root * (1 - v), root * v]
        point = [sum(positions[triangle[j]][i] * weights[j] for j in range(3)) * scale for i in range(3)]
        point[1] += .34
        normal = [sum(normals[triangle[j]][i] * weights[j] for j in range(3)) for i in range(3)]
        length = math.sqrt(sum(value * value for value in normal))
        result.extend(struct.pack("<6h", *[round(value * 10000) for value in point],
                                  *[round(value / length * 32767) for value in normal]))

    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "human-scan.bin").write_bytes(result)
    (OUTPUT / "LICENSE.txt").write_text(fetch("LeePerrySmith_License.txt").decode() +
        "\nSource: " + SOURCE + "LeePerrySmith.glb\n" +
        "License: https://creativecommons.org/licenses/by/3.0/\n" +
        "Adaptation: deterministic surface sampling, uniform scaling, quantization; " +
        "rendered as animated blue particles.\n" +
        "Source SHA-256: " + hashlib.sha256(data).hexdigest() + "\n")
    print(f"Wrote {COUNT:,} surface points ({len(result):,} bytes)")


if __name__ == "__main__":
    main()
