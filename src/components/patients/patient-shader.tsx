"use client";

import { useEffect, useRef } from "react";
import styles from "./patient-pages.module.css";

const VERTEX = `attribute vec2 position;
void main(){gl_Position=vec4(position,0.,1.);}`;

// A small pigment ribbon field: broad light bands sit behind fine blueprint contours.
const FRAGMENT = `precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float time;
uniform float seed;
void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  vec2 p=vec2((uv.x-.68)*resolution.x/resolution.y,uv.y-.48);
  p+=pointer*.07;
  float t=time*.12+seed;
  float ribbon=0.;
  float contour=0.;
  for(int i=0;i<14;i++){
    float f=float(i)/13.;
    float curve=.19*sin(p.x*2.4+t+f*.9)+.08*sin(p.x*4.2-t*.6+f*2.);
    float d=abs(p.y-curve-(f-.5)*.39);
    ribbon+=exp(-d*d/(.0018+f*.001))*.047;
    contour+=exp(-d*d/.000003)*.055;
  }
  float halo=exp(-dot(p-vec2(.3,.03),p-vec2(.3,.03))*1.5);
  vec3 paper=vec3(.933,.957,.98);
  vec3 blue=vec3(.37,.65,.88);
  vec3 col=mix(paper,blue,clamp(ribbon*.86+halo*.15,0.,.6));
  col=mix(col,vec3(.12,.42,.72),min(contour,.3));
  float light=exp(-pow(p.y-.19*sin(p.x*2.4+t),2.)/.0009);
  col=mix(col,vec3(.99,1.,1.),light*.7);
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  col+=(grain-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;

export function PatientShader({ seed = 0 }: { seed?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(pointer: fine)");
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    const shaders: WebGLShader[] = [];
    let frame = 0;
    let visible = true;
    let lost = false;
    let previous = 0;
    let elapsed = 0;
    let locations: { resolution: WebGLUniformLocation | null; pointer: WebGLUniformLocation | null; time: WebGLUniformLocation | null; seed: WebGLUniformLocation | null };
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    const dispose = () => {
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      shaders.splice(0).forEach(shader => gl.deleteShader(shader));
      buffer = null; program = null;
    };
    const build = () => {
      dispose();
      program = gl.createProgram();
      if (!program) return false;
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
        const shader = gl.createShader(type);
        if (!shader) { dispose(); return false; }
        shaders.push(shader);
        gl.shaderSource(shader, source); gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { dispose(); return false; }
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return false; }
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const attribute = gl.getAttribLocation(program, "position");
      gl.enableVertexAttribArray(attribute);
      gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
      locations = { resolution: gl.getUniformLocation(program, "resolution"), pointer: gl.getUniformLocation(program, "pointer"), time: gl.getUniformLocation(program, "time"), seed: gl.getUniformLocation(program, "seed") };
      return true;
    };
    if (!build()) return;
    host.dataset.webgl = "true";
    const render = (now: number) => {
      frame = 0;
      if (lost || !program || !visible || document.hidden) { previous = 0; return; }
      const moving = !reduced.matches;
      const budget = fine.matches ? 1000 / 30 : 1000 / 20;
      if (moving && previous && now - previous < budget) { frame = requestAnimationFrame(render); return; }
      if (moving && previous) elapsed += Math.min(now - previous, 80) / 1000;
      previous = now;
      current.x += (target.x - current.x) * .06;
      current.y += (target.y - current.y) * .06;
      gl.uniform2f(locations.resolution, canvas.width, canvas.height);
      gl.uniform2f(locations.pointer, reduced.matches ? 0 : current.x, reduced.matches ? 0 : current.y);
      gl.uniform1f(locations.time, elapsed);
      gl.uniform1f(locations.seed, seed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (moving) frame = requestAnimationFrame(render);
    };
    const wake = () => {
      cancelAnimationFrame(frame); previous = 0;
      frame = requestAnimationFrame(render);
    };
    const resize = new ResizeObserver(() => {
      const bounds = host.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio || 1, 1.25, 1440 / Math.max(bounds.width, 1));
      canvas.width = Math.max(1, Math.round(bounds.width * ratio));
      canvas.height = Math.max(1, Math.round(bounds.height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      wake();
    });
    const intersection = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; wake(); });
    const move = (event: PointerEvent) => {
      if (!fine.matches || reduced.matches) return;
      const bounds = host.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
      target.y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    };
    const leave = () => { target.x = 0; target.y = 0; };
    const contextLost = (event: Event) => { event.preventDefault(); lost = true; cancelAnimationFrame(frame); host.dataset.webgl = "false"; };
    const contextRestored = () => { lost = false; if (build()) { gl.viewport(0, 0, canvas.width, canvas.height); host.dataset.webgl = "true"; wake(); } };
    resize.observe(host); intersection.observe(host.parentElement ?? host);
    host.parentElement?.addEventListener("pointermove", move);
    host.parentElement?.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", wake);
    reduced.addEventListener("change", wake);
    canvas.addEventListener("webglcontextlost", contextLost);
    canvas.addEventListener("webglcontextrestored", contextRestored);
    return () => {
      cancelAnimationFrame(frame); resize.disconnect(); intersection.disconnect();
      host.parentElement?.removeEventListener("pointermove", move);
      host.parentElement?.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", wake); reduced.removeEventListener("change", wake);
      canvas.removeEventListener("webglcontextlost", contextLost); canvas.removeEventListener("webglcontextrestored", contextRestored);
      dispose();
    };
  }, [seed]);

  return (
    <div className={styles.shader}>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
