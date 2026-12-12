"use client";

import { useEffect, useRef } from "react";

/**
 * WebGL topographic contour field — a synthetic seismic/contour record.
 * Fragment shader only, no libraries. Degrades to a CSS gradient when WebGL
 * is unavailable, renders a single static frame for reduced motion.
 */
export default function FieldBand() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const gl =
      (canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true }) as WebGLRenderingContext | null) ||
      (canvas.getContext("experimental-webgl", { alpha: true }) as WebGLRenderingContext | null);

    if (!gl) {
      wrap.style.background =
        "repeating-linear-gradient(115deg, rgba(184,53,63,0.16) 0 1px, transparent 1px 14px)";
      return;
    }

    const vert = `
      attribute vec2 a_pos;
      void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }
    `;

    const frag = `
      precision highp float;
      uniform vec2 u_res;
      uniform float u_time;

      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

      float vnoise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p){
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 5; i++){
          v += a * vnoise(p);
          p = p * 2.03 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main(){
        vec2 uv = gl_FragCoord.xy / u_res.xy;
        float aspect = u_res.x / u_res.y;
        vec2 p = vec2(uv.x * aspect, uv.y) * 2.1;
        float t = u_time * 0.042;

        vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t * 0.55));
        float n = fbm(p + 2.3 * q + vec2(t * 0.28, 0.0));

        float bands = n * 10.0;
        float f = abs(fract(bands) - 0.5);
        float line = 1.0 - smoothstep(0.0, 0.055, f);

        float majorBands = bands / 4.0;
        float fm = abs(fract(majorBands) - 0.5);
        float major = 1.0 - smoothstep(0.0, 0.035, fm);

        vec3 col = vec3(0.722, 0.208, 0.247);
        float a = line * 0.30 + major * 0.55;

        float edge = smoothstep(0.0, 0.16, uv.x) * smoothstep(1.0, 0.84, uv.x);
        edge *= smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.78, uv.y);

        gl_FragColor = vec4(col, a * edge * 0.92);
      }
    `;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, vert);
    const fs = compile(gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) {
      wrap.style.background =
        "repeating-linear-gradient(115deg, rgba(184,53,63,0.16) 0 1px, transparent 1px 14px)";
      return;
    }

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const nw = Math.max(1, Math.round(rect.width * dpr));
      const nh = Math.max(1, Math.round(rect.height * dpr));
      if (nw === w && nh === h) return;
      w = nw;
      h = nh;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true;
    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    if (reduced) {
      draw(start + 4000);
    } else {
      const loop = (now: number) => {
        if (visible) draw(now);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <section className="relative hair-top hair-bottom" aria-label="Synthetic contour field">
      <div
        ref={wrapRef}
        className="relative w-full overflow-hidden bg-[var(--paper)]"
        style={{ height: "34vh", minHeight: 220 }}
      >
        <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-[var(--edge)]">
          <div className="flex items-start justify-between gap-6">
            <span className="mono-sm faint">Fig. 01 — continuous contour record</span>
            <span className="mono-sm faint">Synthetic field — not survey data</span>
          </div>
          <div className="flex items-end justify-between gap-6">
            <span className="mono-sm faint">Interpretation sandbox</span>
            <span className="mono-sm faint">Lat 7°00′ S · Lon 110°26′ E</span>
          </div>
        </div>
      </div>
    </section>
  );
}
