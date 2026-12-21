"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Compile each image's shader on its own frame, before it scrolls into view.
const shaderWarmups: Array<() => void> = [];
let shaderWarmTimer = 0;
function queueShaderWarmup(job: () => void) {
  shaderWarmups.push(job);
  if (shaderWarmTimer) return;
  const pump = () => {
    shaderWarmTimer = 0;
    const next = shaderWarmups.shift();
    if (!next) return;
    next();
    if (shaderWarmups.length) shaderWarmTimer = window.setTimeout(pump, 40);
  };
  shaderWarmTimer = window.setTimeout(pump, 50);
}
// @ts-expect-error -- this project does not include three's optional type package.
import { ClampToEdgeWrapping, Color, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, TextureLoader, UnsignedByteType, Vector2, WebGLRenderer, WebGLRenderTarget } from "three";

type BlueDitherImageProps = {
  src: string;
  ink?: string;
  paper?: string;
  className?: string;
  /**
   * OCI milestone image: scrubs up into its box and resolves from coarse
   * pixels as it crosses the viewport. `enter` sets that image's own travel
   * and rotation (0 stays upright).
   */
  scrollIn?: boolean;
  enter?: { y: number; rot: number };
  local?: boolean;
  originalOnHover?: boolean;
  objectPositionY?: number;
  interactive?: boolean;
  onReady?: () => void;
  onUnavailable?: () => void;
};

/**
 * Port of OCI about dither + pointer trail (from `_nuxt/bNZcloly.js`).
 * Shaders / uniforms / trail math copied; local ortho canvas instead of their
 * full-page perspective MediaManager.
 */
export function BlueDitherImage({
  src,
  ink = "#033a8f",
  paper = "#9eb6e8",
  className,
  scrollIn = false,
  enter,
  local = false,
  originalOnHover = false,
  objectPositionY = .5,
  interactive = true,
  onReady,
  onUnavailable,
}: BlueDitherImageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // OCI canvas is position:fixed on the viewport (z-index -1). The bitmap
    // never scrolls, so Chrome does not discard it between frames. Planes
    // move inside the scene. alpha so the page shows through outside the plate.
    let renderer;
    try {
      renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
      });
    } catch {
      onUnavailable?.();
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.autoClear = false;

    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const scene = new Scene();
    const trailScene = new Scene();
    const geo = new PlaneGeometry(2, 2);

    // OCI trail rtOptions: minFilter/magFilter = LinearFilter
    const trailOpts = {
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      format: RGBAFormat,
      type: UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
    } as const;
    let trailA = new WebGLRenderTarget(64, 64, trailOpts);
    let trailB = new WebGLRenderTarget(64, 64, trailOpts);

    // OCI trail fragment (WebGL2 → WebGL1 for ShaderMaterial)
    const trailMat = new ShaderMaterial({
      uniforms: {
        u_texture: { value: trailA.texture },
        uPointer: { value: new Vector2(-1, -1) },
        uLastPointer: { value: new Vector2(-1, -1) },
        uAspect: { value: 1 },
        uVelocity: { value: 0 },
        uTime: { value: 0 },
        uInitialRadius: { value: 0.066 },
        uInitialRadiusMultiplier: { value: 0.015 },
        uBorderSize: { value: 0.129 },
        uBorderSizeMultiplier: { value: 0.054 },
        uDecayRate: { value: 0.057 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D u_texture;
        uniform vec2 uPointer;
        uniform vec2 uLastPointer;
        uniform float uAspect;
        uniform float uVelocity;
        uniform float uTime;
        uniform float uInitialRadius;
        uniform float uInitialRadiusMultiplier;
        uniform float uBorderSize;
        uniform float uBorderSizeMultiplier;
        uniform float uDecayRate;
        varying vec2 vUv;

        float circle(vec2 uv, vec2 disc_center, float disc_radius, float border_size) {
          uv -= disc_center;
          uv.x *= uAspect;
          float dist = sqrt(dot(uv, uv));
          return smoothstep(disc_radius + border_size, disc_radius - border_size, dist);
        }

        float lineSegment(vec2 p, vec2 a, vec2 b, float radius, float border) {
          p.x *= uAspect;
          a.x *= uAspect;
          b.x *= uAspect;
          vec2 pa = p - a;
          vec2 ba = b - a;
          float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
          float dist = length(pa - ba * h);
          return smoothstep(radius + border, radius - border, dist);
        }

        void main() {
          vec4 color = texture2D(u_texture, vUv);
          float line = lineSegment(
            vUv, uLastPointer, uPointer,
            uInitialRadius + uVelocity * uInitialRadiusMultiplier,
            uBorderSize + uVelocity * uBorderSizeMultiplier
          );
          float currentCircle = circle(
            vUv, uPointer,
            uInitialRadius + uVelocity * uInitialRadiusMultiplier,
            uBorderSize + uVelocity * uBorderSizeMultiplier
          );
          color.rgb += max(line, currentCircle) * uVelocity;
          color.rgb = mix(color.rgb, vec3(0.0), uDecayRate);
          color.rgb = clamp(color.rgb, vec3(0.0), vec3(1.0));
          gl_FragColor = vec4(color.rgb, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });
    trailScene.add(new Mesh(geo, trailMat));

    // Exact OCI globalUniforms `Cr` + Media material fields
    const ditherMat = new ShaderMaterial({
      uniforms: {
        tMap: { value: null },
        uTextureSize: { value: new Vector2(1, 1) },
        uPlaneSize: { value: new Vector2(1, 1) },
        uObjectPositionY: { value: objectPositionY },
        uResolution: { value: new Vector2(1, 1) },
        uColorDark: { value: new Color(ink) },
        uColorLight: { value: new Color(paper) },
        uMatrixSize: { value: 8 },
        uBias: { value: 0.1 },
        uDitherAmount: { value: 1 },
        uScaleResolution: { value: 1 },
        uOpacity: { value: 1 },
        uZoom: { value: 1 },
        uColorNum: { value: 2 },
        uPixelSize: { value: 1 },
        uPixelSizeMultiplier: { value: 7.7 },
        uTime: { value: 0 },
        uTrail: { value: trailA.texture },
        uScreen: { value: new Vector2(1, 1) },
        uTrailIntensityMultiplier: { value: 1.02 },
        uBiasNoiseScale: { value: 1.4 },
        uBiasNoiseSpeed: { value: 94 },
        uBiasPulseSpeed: { value: 3.1 },
        uBiasNoiseWeight: { value: 0.77 },
        uBiasPulseWeight: { value: 0.87 },
        uBiasAnimationStrength: { value: 0.29 },
      },
      // Local ortho quad (OCI uses projectionMatrix on scene meshes)
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      // Exact OCI fragment shader `Uj` from bNZcloly.js
      fragmentShader: /* glsl */ `
precision highp float;

uniform sampler2D tMap;
uniform vec2 uTextureSize;
uniform vec2 uPlaneSize;
uniform float uObjectPositionY;
uniform vec2 uResolution;
uniform vec3 uColorDark;
uniform vec3 uColorLight;
uniform float uMatrixSize;
uniform float uBias;
uniform float uDitherAmount;
uniform float uScaleResolution;
uniform float uOpacity;
uniform float uZoom;
uniform float uColorNum;
uniform float uPixelSize;
uniform float uPixelSizeMultiplier;
uniform float uTime;
uniform sampler2D uTrail;
uniform vec2 uScreen;
uniform float uTrailIntensityMultiplier;
uniform float uBiasNoiseScale;
uniform float uBiasNoiseSpeed;
uniform float uBiasPulseSpeed;
uniform float uBiasNoiseWeight;
uniform float uBiasPulseWeight;
uniform float uBiasAnimationStrength;

varying vec2 vUv;

vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
vec3 fade(vec3 t) {return t*t*t*(t*(t*6.0-15.0)+10.0);}

float cnoise(vec3 P){
  vec3 Pi0 = floor(P);
  vec3 Pi1 = Pi0 + vec3(1.0);
  Pi0 = mod(Pi0, 289.0);
  Pi1 = mod(Pi1, 289.0);
  vec3 Pf0 = fract(P);
  vec3 Pf1 = Pf0 - vec3(1.0);
  vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
  vec4 iy = vec4(Pi0.yy, Pi1.yy);
  vec4 iz0 = Pi0.zzzz;
  vec4 iz1 = Pi1.zzzz;

  vec4 ixy = permute(permute(ix) + iy);
  vec4 ixy0 = permute(ixy + iz0);
  vec4 ixy1 = permute(ixy + iz1);

  vec4 gx0 = ixy0 / 7.0;
  vec4 gy0 = fract(floor(gx0) / 7.0) - 0.5;
  gx0 = fract(gx0);
  vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
  vec4 sz0 = step(gz0, vec4(0.0));
  gx0 -= sz0 * (step(0.0, gx0) - 0.5);
  gy0 -= sz0 * (step(0.0, gy0) - 0.5);

  vec4 gx1 = ixy1 / 7.0;
  vec4 gy1 = fract(floor(gx1) / 7.0) - 0.5;
  gx1 = fract(gx1);
  vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
  vec4 sz1 = step(gz1, vec4(0.0));
  gx1 -= sz1 * (step(0.0, gx1) - 0.5);
  gy1 -= sz1 * (step(0.0, gy1) - 0.5);

  vec3 g000 = vec3(gx0.x,gy0.x,gz0.x);
  vec3 g100 = vec3(gx0.y,gy0.y,gz0.y);
  vec3 g010 = vec3(gx0.z,gy0.z,gz0.z);
  vec3 g110 = vec3(gx0.w,gy0.w,gz0.w);
  vec3 g001 = vec3(gx1.x,gy1.x,gz1.x);
  vec3 g101 = vec3(gx1.y,gy1.y,gz1.y);
  vec3 g011 = vec3(gx1.z,gy1.z,gz1.z);
  vec3 g111 = vec3(gx1.w,gy1.w,gz1.w);

  vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
  g000 *= norm0.x;
  g010 *= norm0.y;
  g100 *= norm0.z;
  g110 *= norm0.w;
  vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
  g001 *= norm1.x;
  g011 *= norm1.y;
  g101 *= norm1.z;
  g111 *= norm1.w;

  float n000 = dot(g000, Pf0);
  float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
  float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
  float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
  float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
  float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
  float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
  float n111 = dot(g111, Pf1);

  vec3 fade_xyz = fade(Pf0);
  vec4 n_z = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fade_xyz.z);
  vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
  float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x);
  return 2.2 * n_xyz;
}

const float bayerMatrix2x2[4] = float[4](
  0.0 / 4.0, 2.0 / 4.0,
  3.0 / 4.0, 1.0 / 4.0
);

const float bayerMatrix4x4[16] = float[16](
   0.0 / 16.0,  8.0 / 16.0,  2.0 / 16.0, 10.0 / 16.0,
  12.0 / 16.0,  4.0 / 16.0, 14.0 / 16.0,  6.0 / 16.0,
   3.0 / 16.0, 11.0 / 16.0,  1.0 / 16.0,  9.0 / 16.0,
  15.0 / 16.0,  7.0 / 16.0, 13.0 / 16.0,  5.0 / 16.0
);

const float bayerMatrix8x8[64] = float[64](
    0.0/ 64.0, 48.0/ 64.0, 12.0/ 64.0, 60.0/ 64.0,  3.0/ 64.0, 51.0/ 64.0, 15.0/ 64.0, 63.0/ 64.0,
  32.0/ 64.0, 16.0/ 64.0, 44.0/ 64.0, 28.0/ 64.0, 35.0/ 64.0, 19.0/ 64.0, 47.0/ 64.0, 31.0/ 64.0,
    8.0/ 64.0, 56.0/ 64.0,  4.0/ 64.0, 52.0/ 64.0, 11.0/ 64.0, 59.0/ 64.0,  7.0/ 64.0, 55.0/ 64.0,
  40.0/ 64.0, 24.0/ 64.0, 36.0/ 64.0, 20.0/ 64.0, 43.0/ 64.0, 27.0/ 64.0, 39.0/ 64.0, 23.0/ 64.0,
    2.0/ 64.0, 50.0/ 64.0, 14.0/ 64.0, 62.0/ 64.0,  1.0/ 64.0, 49.0/ 64.0, 13.0/ 64.0, 61.0/ 64.0,
  34.0/ 64.0, 18.0/ 64.0, 46.0/ 64.0, 30.0/ 64.0, 33.0/ 64.0, 17.0/ 64.0, 45.0/ 64.0, 29.0/ 64.0,
  10.0/ 64.0, 58.0/ 64.0,  6.0/ 64.0, 54.0/ 64.0,  9.0/ 64.0, 57.0/ 64.0,  5.0/ 64.0, 53.0/ 64.0,
  42.0/ 64.0, 26.0/ 64.0, 38.0/ 64.0, 22.0/ 64.0, 41.0/ 64.0, 25.0/ 64.0, 37.0/ 64.0, 21.0 / 64.0
);

vec3 orderedDither(vec2 uv, float lum, float trailIntensity, float animatedBias) {
  float threshold = 0.0;

  if (uMatrixSize == 2.0) {
    int x = int(mod(floor(uv.x * uResolution.x), 2.0));
    int y = int(mod(floor(uv.y * uResolution.y), 2.0));
    threshold = bayerMatrix2x2[y * 2 + x];
  } else if (trailIntensity < 0.5) {
    int x = int(mod(floor(uv.x * uResolution.x), 4.0));
    int y = int(mod(floor(uv.y * uResolution.y), 4.0));
    threshold = bayerMatrix4x4[y * 4 + x];
  } else {
    int x = int(mod(floor(uv.x * uResolution.x), 8.0));
    int y = int(mod(floor(uv.y * uResolution.y), 8.0));
    threshold = bayerMatrix8x8[y * 8 + x];
  }

  float value = threshold + animatedBias * (1.0 + 2.0 * trailIntensity);
  return mix(uColorDark, uColorLight, step(value, lum));
}

void main() {
  float textureAspect = uTextureSize.x / uTextureSize.y;
  float planeAspect   = uPlaneSize.x / uPlaneSize.y;

  vec2 scale;
  vec2 offset;

  if (textureAspect > planeAspect) {
      float s = planeAspect / textureAspect;
      scale  = vec2(s, 1.0);
      offset = vec2((1.0 - s) * 0.5, 0.0);
  } else {
      float s = textureAspect / planeAspect;
      scale  = vec2(1.0, s);
      offset = vec2(0.0, (1.0 - s) * (1.0 - uObjectPositionY));
  }

  vec2 zoomedUv = vUv / uZoom;
  zoomedUv.y = 1.0 - (1.0 - vUv.y) / uZoom;

  vec2 coverUv = zoomedUv * scale + offset;
  vec2 safeUv = clamp(coverUv, 0.0, 1.0);

  vec2 screenUv = gl_FragCoord.xy / uScreen;
  float trailIntensity = texture2D(uTrail, screenUv).r;

  vec2 normalizedPixelSize = uPixelSize / uResolution;
  vec2 uvPixel = normalizedPixelSize * floor(safeUv / normalizedPixelSize);
  vec4 color = texture2D(tMap, uvPixel);

  float dynamicPixelSize = mix(uPixelSize, uPixelSize * uPixelSizeMultiplier, trailIntensity);
  vec2 normalizedDynamicPixelSize = dynamicPixelSize / uResolution;
  vec2 uvPixelDynamic = normalizedDynamicPixelSize * floor(safeUv / normalizedDynamicPixelSize);

  vec4 colorForLum = texture2D(tMap, uvPixelDynamic);
  float lum = dot(vec3(0.2126, 0.7152, 0.0722), colorForLum.rgb);

  float noiseValue = cnoise(vec3(safeUv * uBiasNoiseScale, uTime * uBiasNoiseSpeed));
  float timePulse = sin(uTime * uBiasPulseSpeed) * 0.5 + 0.5;
  float animatedBias = uBias + (noiseValue * uBiasNoiseWeight + timePulse * uBiasPulseWeight) * uBiasAnimationStrength;

  vec3 dither = orderedDither(
    gl_FragCoord.xy / (uResolution.xy * uScaleResolution),
    lum,
    trailIntensity * uTrailIntensityMultiplier,
    animatedBias
  );

  color.rgb = mix(color.rgb, dither.rgb, uDitherAmount);
  color.a = uOpacity;
  gl_FragColor = color;
}
      `,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    });
    const mesh = new Mesh(geo, ditherMat);
    scene.add(mesh);

    // OCI Trail class Gj
    const pointerTarget = new Vector2(-1, -1);
    const lastPointer = new Vector2(-1, -1);
    let velocity = 0;
    const velocitySmoothing = 0.63;
    const velocityAmplifier = 32;
    let skipNextDraw = true;
    let cancelled = false;
    let needsRender = true;
    const invalidate = () => { needsRender = true; };
    let lastW = 0;
    let lastH = 0;
    let resizeRaf = 0;
    const startMs = performance.now();

    const clearTrail = () => {
      const prev = renderer.getRenderTarget();
      renderer.setScissorTest(false);
      renderer.setClearColor(0x000000, 1);
      renderer.setRenderTarget(trailA);
      renderer.clear(true, true, true);
      renderer.setRenderTarget(trailB);
      renderer.clear(true, true, true);
      renderer.setRenderTarget(prev);
      renderer.setClearColor(0x000000, 0);
      ditherMat.uniforms.uTrail.value = trailA.texture;
    };

    // Buffer tracks the viewport, not the plate. Scrolling the plate must
    // not call setSize — that discards the bitmap and flashes.
    const resize = () => {
      const w = Math.max(1, Math.round(local ? wrap.clientWidth : window.innerWidth));
      const h = Math.max(1, Math.round(local ? wrap.clientHeight : window.innerHeight));
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      invalidate();

      // OCI: setPixelRatio(Math.min(devicePixelRatio, 2))
      const dpr = Math.min(window.devicePixelRatio || 1, local ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const bufW = w * dpr;
      const bufH = h * dpr;
      ditherMat.uniforms.uScreen.value.set(bufW, bufH);
      ditherMat.uniforms.uResolution.value.set(bufW, bufH);

      trailA.setSize(interactive ? w : 1, interactive ? h : 1);
      trailB.setSize(interactive ? w : 1, interactive ? h : 1);
      trailMat.uniforms.uAspect.value = w / Math.max(h, 1);
      clearTrail();

      // 1 world unit = 1 pixel on both axes, so rotation.z is a true rotate.
      camera.left = -w / 2;
      camera.right = w / 2;
      camera.top = h / 2;
      camera.bottom = -h / 2;
      camera.near = -10;
      camera.far = 10;
      camera.updateProjectionMatrix();
    };

    // OCI plane.setPosition subtracts yOffset, and the milestone timeline
    // scrubs that offset (and mesh.rotation.z) to 0.
    const shift = { yOffset: 0 };
    const spin = { rot: 0 };

    const place = () => {
      const bounds = wrap.getBoundingClientRect();
      const rect = local ? { left: 0, top: 0, width: wrap.clientWidth, height: wrap.clientHeight } : bounds;
      const vw = Math.max(lastW, 1);
      const vh = Math.max(lastH, 1);
      mesh.scale.set(Math.max(rect.width, 1) / 2, Math.max(rect.height, 1) / 2, 1);
      mesh.rotation.z = spin.rot;
      mesh.position.set(
        rect.left + rect.width / 2 - vw / 2,
        vh / 2 - (rect.top + shift.yOffset + rect.height / 2),
        0,
      );
      ditherMat.uniforms.uPlaneSize.value.set(
        Math.max(rect.width, 1),
        Math.max(rect.height, 1),
      );

      // Scissor to the axis-aligned box of the rotated plane, not the whole
      // viewport. A full-canvas clear on every image was the scroll hitch.
      const hw = rect.width / 2;
      const hh = rect.height / 2;
      const s = Math.abs(Math.sin(spin.rot));
      const co = Math.abs(Math.cos(spin.rot));
      const bw = scrollIn ? hw * co + hh * s + 2 : hw;
      const bh = scrollIn ? hw * s + hh * co + 2 : hh;
      const cx = rect.left + hw;
      const cy = rect.top + shift.yOffset + hh;
      const x0 = Math.max(cx - bw, 0);
      const y0 = Math.max(cy - bh, 0);
      const x1 = Math.min(cx + bw, vw);
      const y1 = Math.min(cy + bh, vh);
      const sw = Math.max(0, x1 - x0);
      const sh = Math.max(0, y1 - y0);
      const onScreen = sw > 0.5 && sh > 0.5 && rect.width > 1 && rect.height > 1
        && (!local || (bounds.bottom > 0 && bounds.top < window.innerHeight));
      return {
        visible: onScreen,
        clip: onScreen,
        sx: x0,
        sy: vh - y1,
        sW: sw,
        sH: sh,
      };
    };

    // The trail is a full-viewport pass. While the pointer is still it stays
    // black, so skip that pass — four of them per frame were hitching scroll.
    let trailEnergy = 0;
    const updateTrail = () => {
      if (reduceMotion || !interactive) return false;

      const dx = pointerTarget.x - lastPointer.x;
      const dy = pointerTarget.y - lastPointer.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      velocity += (dist - velocity) * velocitySmoothing;
      const v = Math.min(velocity * velocityAmplifier, 1);
      trailEnergy = Math.max(v, trailEnergy * 0.9);
      if (trailEnergy < 0.01) return false;

      trailMat.uniforms.uTime.value = performance.now() * 0.001;
      trailMat.uniforms.uLastPointer.value.copy(lastPointer);
      trailMat.uniforms.uPointer.value.copy(pointerTarget);
      trailMat.uniforms.uVelocity.value = v;
      lastPointer.copy(pointerTarget);

      trailMat.uniforms.u_texture.value = trailA.texture;
      renderer.setScissorTest(false);
      renderer.setClearColor(0x000000, 1);
      renderer.setRenderTarget(trailB);
      renderer.clear();
      renderer.render(trailScene, camera);
      renderer.setRenderTarget(null);
      renderer.setClearColor(0x000000, 0);

      const tmp = trailA;
      trailA = trailB;
      trailB = tmp;
      ditherMat.uniforms.uTrail.value = trailA.texture;
      return true;
    };

    // OCI Canvas._update via gsap.ticker — always on
    let showing = false;
    let reportedReady = false;
    let lastClear: { x: number; y: number; w: number; h: number } | null = null;
    const tick = () => {
      if (cancelled) return;
      // Local canvases move with CSS; scrolling a finished image needs no GPU redraw.
      if (local && !needsRender && trailEnergy < .01) return;
      // OCI Media.update: uTime = e * 0.001 (e = gsap time in seconds)
      const elapsedSec = (performance.now() - startMs) / 1000;
      ditherMat.uniforms.uTime.value = elapsedSec * 0.001;

      updateTrail();
      const hit = place();
      // Three applies devicePixelRatio itself to viewport and scissor coordinates.
      renderer.setViewport(0, 0, lastW, lastH);
      renderer.setClearColor(0x000000, 0);
      if (!hit.visible || !hit.clip) {
        if (showing) {
          renderer.setScissorTest(false);
          renderer.clear(true, false, false);
          showing = false;
          lastClear = null;
        }
        return;
      }
      showing = true;
      // Clear only the pixels the plane occupied last frame and this frame.
      if (lastClear) {
        renderer.setScissor(lastClear.x, lastClear.y, lastClear.w, lastClear.h);
        renderer.setScissorTest(true);
        renderer.clear(true, false, false);
      }
      renderer.setScissor(hit.sx, hit.sy, hit.sW, hit.sH);
      renderer.setScissorTest(true);
      renderer.clear(true, false, false);
      renderer.render(scene, camera);
      needsRender = false;
      if (!reportedReady && ditherMat.uniforms.tMap.value) {
        reportedReady = true;
        onReady?.();
      }
      renderer.setScissorTest(false);
      lastClear = { x: hit.sx, y: hit.sy, w: hit.sW, h: hit.sH };
    };

    // Pointer is in viewport space: the trail texture covers the fixed canvas.
    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      const vw = Math.max(local ? rect.width : window.innerWidth, 1);
      const vh = Math.max(local ? rect.height : window.innerHeight, 1);
      const x = (e.clientX - (local ? rect.left : 0)) / vw;
      const y = 1 - (e.clientY - (local ? rect.top : 0)) / vh;
      if (skipNextDraw) {
        lastPointer.set(x, y);
        skipNextDraw = false;
      }
      pointerTarget.set(x, y);
      invalidate();
    };

    const onPointerLeave = () => {
      // OCI trail.reset()
      skipNextDraw = true;
      velocity = 0;
      if (originalOnHover) gsap.to(ditherMat.uniforms.uDitherAmount, { value: 1, duration: reduceMotion ? 0 : .5, overwrite: true, onUpdate: invalidate });
    };
    const onPointerEnter = (event: PointerEvent) => {
      onPointerMove(event);
      if (originalOnHover) gsap.to(ditherMat.uniforms.uDitherAmount, { value: 0, duration: reduceMotion ? 0 : .5, overwrite: true, onUpdate: invalidate });
    };

    canvas.style.pointerEvents = "none";

    const loader = new TextureLoader();
    loader.load(src, (tex: {
      wrapS: unknown;
      wrapT: unknown;
      minFilter: unknown;
      magFilter: unknown;
      generateMipmaps: boolean;
      flipY?: boolean;
      image?: { width: number; height: number };
      dispose: () => void;
    }) => {
      if (cancelled) { tex.dispose(); return; }
      // OCI: LinearFilter + ClampToEdge + no mipmaps.
      // (They set flipY=false after createImageBitmap({imageOrientation:"flipY"});
      //  TextureLoader already flips — leave default flipY.)
      tex.wrapS = tex.wrapT = ClampToEdgeWrapping;
      tex.minFilter = LinearFilter;
      tex.magFilter = LinearFilter;
      tex.generateMipmaps = false;
      ditherMat.uniforms.tMap.value = tex;
      invalidate();
      ditherMat.uniforms.uTextureSize.value.set(
        tex.image?.width || 1,
        tex.image?.height || 1,
      );
    }, undefined, () => { if (!cancelled) onUnavailable?.(); });

    resize();
    // Update each visible image on GSAP's shared frame loop.
    gsap.ticker.add(tick);

    // First draw compiles the dither program. Do it now, on a few pixels,
    // so the compile doesn't freeze the scroll that reveals the image.
    queueShaderWarmup(() => {
      if (cancelled) return;
      const px = mesh.position.clone();
      const sc = mesh.scale.clone();
      mesh.position.set(-lastW / 2 + 2, -lastH / 2 + 2, 0);
      mesh.scale.set(4, 4, 1);
      renderer.setScissor(0, 0, 8, 8);
      renderer.setScissorTest(true);
      renderer.render(scene, camera);
      renderer.clear(true, false, false);
      renderer.setScissorTest(false);
      mesh.position.copy(px);
      mesh.scale.copy(sc);
      invalidate();
    });

    let enterTl: gsap.core.Timeline | null = null;
    let revealTrigger: ScrollTrigger | null = null;
    if (scrollIn && !reduceMotion) {
      // DitherImage.prepareOnEnter — hidden until the plate crosses 85%.
      ditherMat.uniforms.uOpacity.value = 0;
      ditherMat.uniforms.uBias.value = 1;

      if (!local) enterTl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start: "top bottom",
          end: "top 25%",
          scrub: true,
        },
      });
      enterTl?.from(shift, { yOffset: enter?.y ?? gsap.utils.random(300, 400) }, 0);
      const rot =
        enter?.rot ??
        gsap.utils.random(Math.PI * 0.25, Math.PI * 0.5) * gsap.utils.random(-1, 1);
      if (Math.abs(rot) > 0.001) {
        enterTl?.from(spin, { rot, ease: "power2.out" }, 0);
      }

      // DitherImage onEnter, fired once at top 85%.
      revealTrigger = ScrollTrigger.create({
        trigger: wrap,
        start: "top 85%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            ditherMat.uniforms.uBias,
            { value: 1 },
            { value: 0.1, duration: 2, ease: "power4.out", onUpdate: invalidate },
          );
          gsap.fromTo(
            ditherMat.uniforms.uPixelSize,
            { value: 20 },
            { value: 1, duration: 2, ease: "power4.out", onUpdate: invalidate },
          );
          gsap.fromTo(
            ditherMat.uniforms.uOpacity,
            { value: 0 },
            { value: 1, duration: 2, ease: "power4.out", onUpdate: invalidate },
          );
        },
      });
    }

    const onResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        resize();
      });
    };
    window.addEventListener("resize", onResize);
    const resizeObserver = local ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(wrap);

    // OCI listens on window; we scope to the plate so other page UI is fine
    if (interactive) {
      wrap.addEventListener("pointermove", onPointerMove);
      wrap.addEventListener("pointerenter", onPointerEnter);
      wrap.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("blur", onPointerLeave);
    }

    return () => {
      cancelled = true;
      gsap.ticker.remove(tick);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
      enterTl?.scrollTrigger?.kill();
      enterTl?.kill();
      revealTrigger?.kill();
      gsap.killTweensOf(ditherMat.uniforms.uBias);
      gsap.killTweensOf(ditherMat.uniforms.uPixelSize);
      gsap.killTweensOf(ditherMat.uniforms.uOpacity);
      gsap.killTweensOf(ditherMat.uniforms.uDitherAmount);
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerenter", onPointerEnter);
      wrap.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      trailA.dispose();
      trailB.dispose();
      geo.dispose();
      trailMat.dispose();
      ditherMat.dispose();
      ditherMat.uniforms.tMap.value?.dispose?.();
      renderer.dispose();
      if (local) queueMicrotask(() => { if (!canvas.isConnected) renderer.forceContextLoss(); });
    };
  }, [src, ink, paper, mounted, scrollIn, enter, local, originalOnHover, objectPositionY, interactive, onReady, onUnavailable]);

  return (
    <div ref={wrapRef} className={`op-dither-hit ${className ?? ""}`.trim()} aria-hidden="true">
      {local ? <canvas ref={canvasRef} className="hospital-dither-canvas" /> : mounted
        ? createPortal(
            <canvas ref={canvasRef} className="dither-fixed-canvas" />,
            document.body,
          )
        : null}
    </div>
  );
}
