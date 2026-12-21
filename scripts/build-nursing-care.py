"""Pose and contour the MIT-licensed WebXR hands as an edge-to-edge care gesture."""

import hashlib
import json
import math
from pathlib import Path
import struct
import urllib.request
from array import array

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public/media/nursing"
SOURCE = "https://immersive-web.github.io/webxr-input-profiles/packages/viewer/dist/profiles/generic-hand/left.glb"


def multiply(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(3)) for j in range(3)] for i in range(3)]


def apply(matrix, point):
    return [sum(matrix[i][j] * point[j] for j in range(3)) for i in range(3)]


def rotation(axis, angle):
    c, s = math.cos(angle), math.sin(angle)
    if axis == 0:
        return [[1, 0, 0], [0, c, -s], [0, s, c]]
    if axis == 1:
        return [[c, 0, s], [0, 1, 0], [-s, 0, c]]
    return [[c, -s, 0], [s, c, 0], [0, 0, 1]]


def contours(positions, indices):
    points = [positions[i:i + 3] for i in range(0, len(positions), 3)]
    segments = []
    # Curved level sets follow the surface as flowing filaments, avoiding a rigid grid.
    values = [y + .22 * math.sin(x * .8) + .42 * z + .055 * math.cos(x * 2.3 + z * 1.2)
              for x, y, z in points]
    spacing = .035
    low = math.ceil(min(values) / spacing)
    high = math.floor(max(values) / spacing)
    for layer in range(low, high + 1):
        plane = layer * spacing
        for index in range(0, len(indices), 3):
            corners = indices[index:index + 3]
            hits = []
            for a, b in zip(corners, corners[1:] + corners[:1]):
                if (values[a] < plane) == (values[b] < plane):
                    continue
                t = (plane - values[a]) / (values[b] - values[a])
                hits.append([points[a][i] + (points[b][i] - points[a][i]) * t for i in range(3)])
            if len(hits) == 2:
                segments.extend(round(value, 5) for point in hits for value in point)
    return segments


def open_wrist(points, indices, plane=-.07):
    vertices, triangles, lookup, rim = [], [], {}, {}

    def vertex(point):
        key = tuple(round(value, 7) for value in point)
        if key not in lookup:
            lookup[key] = len(vertices)
            vertices.append(point)
        return lookup[key]

    for index in range(0, len(indices), 3):
        face = [points[i] for i in indices[index:index + 3]]
        clipped = []
        for a, b in zip(face, face[1:] + face[:1]):
            if a[1] >= plane:
                clipped.append(a)
            if (a[1] < plane) != (b[1] < plane):
                t = (plane - a[1]) / (b[1] - a[1])
                hit = [a[i] + (b[i] - a[i]) * t for i in range(3)]
                clipped.append(hit)
                rim[tuple(round(value, 7) for value in hit)] = hit
        for corner in range(1, len(clipped) - 1):
            triangles.extend(vertex(point) for point in [clipped[0], clipped[corner], clipped[corner + 1]])
    boundary = sorted(rim.values(), key=lambda point: math.atan2(point[2], point[0]))
    return vertices, triangles, boundary


def main():
    with urllib.request.urlopen(SOURCE) as response:
        blob = response.read()
    length = struct.unpack_from("<I", blob, 12)[0]
    document = json.loads(blob[20:20 + length])
    binary = blob[28 + length:]

    def accessor(index, fmt):
        entry = document["accessors"][index]
        view = document["bufferViews"][entry["bufferView"]]
        offset = view.get("byteOffset", 0) + entry.get("byteOffset", 0)
        stride = view.get("byteStride", struct.calcsize(fmt))
        return [struct.unpack_from(fmt, binary, offset + i * stride) for i in range(entry["count"])]

    wrist = document["nodes"][24]["translation"]

    def standard(point):
        return [(point[2] - wrist[2]) * 15, -(point[1] - wrist[1]) * 15, -(point[0] - wrist[0]) * 15]

    vertices = [standard(point) for point in accessor(0, "<3f")]
    joints = accessor(3, "<4B")
    weights = accessor(4, "<4f")
    indices = [value[0] for value in accessor(5, "<H")]
    # The source-to-scene axis conversion reflects the mesh; restore outward faces.
    indices = [indices[index + corner] for index in range(0, len(indices), 3) for corner in (0, 2, 1)]
    bones = [standard(node["translation"]) for node in document["nodes"][:25]]
    chains = [[24, 19, 18, 17, 16, 15], [24, 14, 13, 12, 11, 10],
              [24, 9, 8, 7, 6, 5], [24, 4, 3, 2, 1, 0], [24, 23, 22, 21, 20]]
    identity = rotation(0, 0)
    parts = []
    for hand in range(2):
        transforms = {24: identity}
        posed = {24: bones[24]}
        for chain in chains:
            for depth, (parent, joint) in enumerate(zip(chain, chain[1:])):
                curl = ([0, .48, .5, .22, 0] if hand == 0 else [0, .07, .1, .06, 0])[depth]
                axis = 0
                if chain[-1] == 20:
                    axis, curl = 2, (-.12 if depth == 1 else 0)
                transforms[joint] = multiply(transforms[parent], rotation(axis, curl))
                delta = apply(transforms[parent], [bones[joint][i] - bones[parent][i] for i in range(3)])
                posed[joint] = [posed[parent][i] + delta[i] for i in range(3)]

        # The lower palm cups the resting hand instead of stopping at its fingertips.
        model = multiply(rotation(2, -1.48 if hand == 0 else 1.65), rotation(1, -1.0))
        origin = [-1.45, -.32, -.15] if hand == 0 else [1.6, .22, .2]
        scale = 1 if hand == 0 else .92
        side = -1 if hand == 0 else 1

        def place(point):
            return [value * scale + origin[i] for i, value in enumerate(apply(model, point))]

        local_points = []
        for point, influences, influence_weights in zip(vertices, joints, weights):
            result = [0, 0, 0]
            for joint, weight in zip(influences, influence_weights):
                delta = apply(transforms[joint], [point[i] - bones[joint][i] for i in range(3)])
                for i in range(3):
                    result[i] += (posed[joint][i] + delta[i]) * weight
            local_points.append(result)
        local_points, hand_indices, wrist_ring = open_wrist(local_points, indices)
        position = [round(value, 5) for point in local_points for value in place(point)]
        parts.append({"kind": "hand", "side": side, "positions": position, "indices": hand_indices,
                      "contours": contours(position, hand_indices)})

        for kind, start, end in [("forearm", -.07, -7.5)]:
            positions, triangles = [], []
            rings, segments = 40, len(wrist_ring)
            centre_x = sum(point[0] for point in wrist_ring) / segments
            centre_z = sum(point[2] for point in wrist_ring) / segments
            for ring in range(rings):
                fraction = ring / (rings - 1)
                y = start + (end - start) * fraction
                for point in wrist_ring:
                    taper = 1 + fraction * 1.15
                    positions.extend(round(value, 5) for value in place([
                        centre_x + (point[0] - centre_x) * taper, y,
                        centre_z + (point[2] - centre_z) * taper]))
            for ring in range(rings - 1):
                for segment in range(segments):
                    a = ring * segments + segment
                    b = ring * segments + (segment + 1) % segments
                    triangles.extend([a, b, a + segments, b, b + segments, a + segments])
            parts.append({"kind": kind, "side": side, "positions": positions, "indices": triangles,
                          "contours": contours(positions, triangles)})

    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "care-hands.json").write_text(json.dumps({"version": 3, "parts": parts}, separators=(",", ":")))
    with urllib.request.urlopen("https://raw.githubusercontent.com/immersive-web/webxr-input-profiles/main/packages/assets/LICENSE.md") as response:
        license_text = response.read().decode()
    (OUTPUT / "care-hands-LICENSE.txt").write_text(license_text + "\nSource: " + SOURCE +
        "\nSource SHA-256: " + hashlib.sha256(blob).hexdigest() +
        "\nAdaptation: a cupped lower hand supports a relaxed resting hand; opposite-edge procedural forearms and original surface contour sections.\n")

    image = Image.new("RGBA", (1600, 560))
    pixels = image.load()
    depth_buffer = array("f", [-math.inf]) * (1600 * 560)
    scale = 1600 / 11.2

    def project(point):
        return [800 + point[0] * scale, 280 - point[1] * scale, point[2]]

    # Match the WebGL depth pass so the resting hand occludes the lower palm.
    for part in parts:
        points = [part["positions"][i:i + 3] for i in range(0, len(part["positions"]), 3)]
        colour = (50, 110, 180, 62) if part["side"] < 0 else (140, 178, 218, 72)
        for index in range(0, len(part["indices"]), 3):
            a, b, c = [project(points[i]) for i in part["indices"][index:index + 3]]
            denominator = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(denominator) < .00001:
                continue
            x_min, x_max = max(0, math.floor(min(a[0], b[0], c[0]))), min(1599, math.ceil(max(a[0], b[0], c[0])))
            y_min, y_max = max(0, math.floor(min(a[1], b[1], c[1]))), min(559, math.ceil(max(a[1], b[1], c[1])))
            for y in range(y_min, y_max + 1):
                for x in range(x_min, x_max + 1):
                    u = ((b[1] - c[1]) * (x + .5 - c[0]) + (c[0] - b[0]) * (y + .5 - c[1])) / denominator
                    v = ((c[1] - a[1]) * (x + .5 - c[0]) + (a[0] - c[0]) * (y + .5 - c[1])) / denominator
                    if u < 0 or v < 0 or u + v > 1:
                        continue
                    z = u * a[2] + v * b[2] + (1 - u - v) * c[2]
                    offset = y * 1600 + x
                    if z > depth_buffer[offset]:
                        depth_buffer[offset] = z
                        pixels[x, y] = colour
    for part in parts:
        for index in range(0, len(part["contours"]), 6):
            a, b = part["contours"][index:index + 3], part["contours"][index + 3:index + 6]
            alpha = int(140 - 70 * min(1, abs(a[0]) / 7))
            colour = (12, 74, 158, alpha) if part["side"] < 0 else (43, 110, 179, alpha)
            a, b = project(a), project(b)
            steps = max(1, math.ceil(max(abs(a[0] - b[0]), abs(a[1] - b[1])) * 2))
            for step in range(steps + 1):
                t = step / steps
                x, y = round(a[0] + (b[0] - a[0]) * t), round(a[1] + (b[1] - a[1]) * t)
                z = a[2] + (b[2] - a[2]) * t
                if 0 <= x < 1600 and 0 <= y < 560 and z >= depth_buffer[y * 1600 + x] - .025:
                    pixels[x, y] = colour
    image.save(OUTPUT / "care-hands-support.webp", quality=90, method=6)
    print("Wrote care-hands.json and the source license")


if __name__ == "__main__":
    main()
