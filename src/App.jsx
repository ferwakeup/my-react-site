import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Linkedin,
  ArrowUpRight,
  Calendar,
  Cpu,
  Zap,
  Shield,
  Send,
  ArrowLeft,
  Cog,
  Play,
  ChevronRight,
  ChevronLeft,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MoveTheRing from './MoveTheRing';

// --- ANIMATION VARIANTS ---
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  }
};

const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }
  }
};

const heroText = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.15, ease: [0.25, 0.1, 0.25, 1] }
  })
};

/**
 * FERNANDO MARTÍN - MASTER BUILDER (PRODUCTION V5.0 - MOBILE RESPONSIVE)
 * - Navigation: Mobile hamburger menu with full-screen overlay.
 * - Carousel: Pagination dots for mobile, snap scrolling.
 * - UX: Improved touch targets, proper mobile padding, sm: breakpoints.
 * - Content: Preserved all professional milestones (Apple, Shared Mobility).
 * - Performance: Balanced 3.5s preloader breathing time.
 */

const GlobalStyles = () => (
  <style dangerouslySetInnerHTML={{ __html: `
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    html { scroll-behavior: smooth; }
    body { background-color: #0a0a0a; margin: 0; padding: 0; overflow-x: hidden; }
    h1, h2, h3, p, a, button { -webkit-text-size-adjust: 100%; }
    
    /* Ensure no text is ever smaller than 12px on mobile for accessibility */
    @media (max-width: 768px) {
      body { font-size: 16px; }
    }
  `}} />
);

// --- CORPORATE LOGOS (FORCING WHITE VIA FILTERS) ---
const IntelLogo = () => (
  <img 
    src="/logo-intel.svg" 
    alt="Intel" 
    className="w-full h-auto object-contain" 
    style={{ filter: 'brightness(0) invert(1)' }}
  />
);

const MotorolaLogo = () => (
  <img 
    src="/logo-motorola.png" 
    alt="Motorola" 
    className="w-full h-auto object-contain scale-110" 
    style={{ filter: 'brightness(0) invert(1)' }}
  />
);

const NokiaLogo = () => (
  <img 
    src="/logo-nokia.png" 
    alt="Nokia" 
    className="w-full h-auto object-contain" 
    style={{ filter: 'brightness(0) invert(1)' }}
  />
);

const XLogo = ({ size = 20, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.932zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z"/>
  </svg>
);

// --- THREADS BACKGROUND (convergence visualization) ---
const ThreadsBackground = ({ className = "" }) => {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);
  const startRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let seed = 42;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    // Input threads (chaotic, many)
    const inputThreads = [];
    for (let i = 0; i < 40; i++) {
      inputThreads.push({
        y: rnd(),
        r1: rnd(), r2: rnd(), r3: rnd(),
        speed: 0.4 + rnd() * 0.6,
        opacity: 0.15 + rnd() * 0.2
      });
    }

    // Output threads (ordered, fewer)
    const outputThreads = [];
    for (let i = 0; i < 8; i++) {
      outputThreads.push({
        y: 0.25 + (i / 7) * 0.5,
        r1: rnd(), r2: rnd(),
        speed: 0.2 + rnd() * 0.2,
        opacity: 0.3 + rnd() * 0.15
      });
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const draw = (time) => {
      if (!startRef.current) startRef.current = time;
      const t = (time - startRef.current) * 0.001;

      const W = canvas.width / (devicePixelRatio || 1);
      const H = canvas.height / (devicePixelRatio || 1);
      const focalX = W * 0.42;
      const focalY = H * 0.5;

      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round';

      // Draw input threads (left side, chaotic → converging to focal point)
      inputThreads.forEach(thread => {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(175, 127, 57, ${thread.opacity})`;
        ctx.lineWidth = 1;

        for (let x = 0; x <= focalX; x += 3) {
          const progress = x / focalX;
          const convergence = easeInOut(progress);

          const chaos = (1 - convergence) * (
            0.25 * Math.sin(progress * (5 + thread.r1 * 4) + thread.r2 * 6.28 + t * thread.speed) +
            0.15 * Math.sin(progress * (10 + thread.r3 * 6) + thread.r1 * 6.28 - t * thread.speed * 1.3) +
            0.08 * Math.sin(progress * 20 + t * 0.8)
          );

          const baseY = thread.y * H;
          const targetY = focalY;
          const y = baseY + (targetY - baseY) * convergence + chaos * H;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // Draw focal point glow
      const gradient = ctx.createRadialGradient(focalX, focalY, 0, focalX, focalY, 60);
      gradient.addColorStop(0, 'rgba(175, 127, 57, 0.4)');
      gradient.addColorStop(0.5, 'rgba(175, 127, 57, 0.15)');
      gradient.addColorStop(1, 'rgba(175, 127, 57, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(focalX, focalY, 60, 0, Math.PI * 2);
      ctx.fill();

      // Draw output threads (right side, ordered lines emerging from focal point)
      outputThreads.forEach(thread => {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(175, 127, 57, ${thread.opacity})`;
        ctx.lineWidth = 1.5;

        for (let x = focalX; x <= W; x += 3) {
          const progress = (x - focalX) / (W - focalX);
          const emergence = easeInOut(Math.min(1, progress * 1.5));

          const baseY = focalY;
          const targetY = thread.y * H;
          const wave = 0.02 * Math.sin(progress * 8 + thread.r1 * 6.28 + t * thread.speed) * emergence;
          const y = baseY + (targetY - baseY) * emergence + wave * H;

          if (x === focalX) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
};

// --- THREADS INTRO ANIMATION ---
const INTRO_STORAGE_KEY = 'fm_intro_seen';
const END = 5850;
const WORDS = ['problem', 'customer', 'evidence', 'pilot', 'price', 'team', 'decision'];
const BEATS = [
  { word: 'Frame', sub: 'Find the real problem in the noise.', start: 0 },
  { word: 'Direct', sub: 'Point the models at it.', start: 1600 },
  { word: 'Own', sub: 'Answer for the result.', start: 3700 }
];

const clamp = (x) => Math.max(0, Math.min(1, x));
const io = (t, a, d) => { const x = clamp((t - a) / d); return x * x * x * (x * (x * 6 - 15) + 10); };
const out = (t, a, d) => 1 - Math.pow(1 - clamp((t - a) / d), 4);
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

const shouldSkipIntro = () => {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  try { const c = document.createElement('canvas'); if (!c.getContext('webgl')) return true; } catch { return true; }
  // DEBUG: Always show intro on page load (comment out for production)
  // try { if (sessionStorage.getItem(INTRO_STORAGE_KEY) === 'true') return true; } catch {}
  return false;
};

const markIntroSeen = () => {
  try { sessionStorage.setItem(INTRO_STORAGE_KEY, 'true'); } catch {}
};

const generateThreads = (small) => {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const n = small ? 44 : 84, m = small ? 46 : 90, threads = [];
  for (let i = 0; i < n; i++) threads.push([i / (n - 1), rnd(), rnd(), rnd(), 1]);
  for (let i = 0; i < m; i++) threads.push([rnd(), rnd(), rnd(), rnd(), 0]);
  return { threads, rnd, LSEL: n, LN: n + m };
};

const ThreadsIntro = ({ onComplete, heroDotRef, setHeroClip, setHeroReady }) => {
  const stageRef = useRef(null);
  const cvCanvasRef = useRef(null);
  const rafRef = useRef(0);
  const glRef = useRef(null);
  const programRef = useRef(null);
  const sparkRef = useRef(null);
  const buffersRef = useRef({});
  const skipRef = useRef(false);
  const cleaningUpRef = useRef(false);
  const startRef = useRef(null);
  const roRef = useRef(null);
  const layoutRef = useRef({ W: 1, H: 1, D: 1, tall: false, dotAt: [0, 0] });
  const dataRef = useRef(null);
  const tRef = useRef(0);
  const barRef = useRef(null);
  const beatRefs = useRef([]);

  const handleSkip = useCallback(() => {
    if (skipRef.current) return;
    skipRef.current = true;
    cancelAnimationFrame(rafRef.current);
    markIntroSeen();
    setHeroClip('inset(0% 0 0% 0)');
    setHeroReady(true);
    onComplete();
  }, [onComplete, setHeroClip, setHeroReady]);

  useEffect(() => {
    const stage = stageRef.current;
    const cv = cvCanvasRef.current;
    if (!stage || !cv) { handleSkip(); return; }

    // Create WebGL canvas dynamically to avoid StrictMode issues
    const gc = document.createElement('canvas');
    gc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    stage.insertBefore(gc, cv);

    const ctx = cv.getContext('2d');
    const gl = gc.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl || !ctx || gl.isContextLost()) { handleSkip(); return; }
    glRef.current = gl;

    const handleContextLost = (e) => { if (!cleaningUpRef.current) { e.preventDefault(); handleSkip(); } };
    gc.addEventListener('webglcontextlost', handleContextLost);

    const small = Math.min(window.innerWidth, window.innerHeight) < 560;
    const { threads, LSEL, LN } = generateThreads(small);
    dataRef.current = { threads, LSEL, LN, LS: 200, carry: [], stray: [] };

    const HEAD = `precision highp float;uniform float T;uniform vec2 R;varying float vA;
float io(float a,float d){float x=clamp((T-a)/d,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
float ln(float a,float d){return clamp((T-a)/d,0.,1.);}
vec4 clip(vec2 p){return vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}`;
    const VS = HEAD + `attribute vec2 a;attribute vec4 b;void main(){float s=T*.00062,i=a.x,x=mix(-.04,1.04,a.y),d=x-.42,cy=.42,sel=b.w;
float r1=b.x,r2=b.y,r3=b.z,pinch=io(550.,950.)*sel,fr=io(1600.,1050.),fold=io(3800.,680.),open=io(4650.,820.);
float tg=.24*sin(x*(5.+r1*7.)+r2*6.28+s*(1.2+r3))+.15*sin(x*(11.+r3*13.)+r1*6.28-s*(1.6+r2))+.05*sin(x*(25.+r2*16.)+r3*6.28+s*2.4)+(r3-.5)*.3;
float env=mix(1.,smoothstep(-.015,.30,abs(d))+.018,pinch),y=tg*env*.82*min(1.,R.x/R.y*1.25);
float ord=smoothstep(0.,.10,fr*1.06-d)*step(0.,d)*sel,fan=(i-.5)*(.60*smoothstep(0.,.24,d)+.03);
y=mix(y,fan,ord)*(1.-fold);y+=(i<.5?-1.:1.)*open*.62;
gl_Position=clip(vec2(x*R.x,(cy+y)*R.y));
float pu=0.;for(int k=0;k<2;k++){float c=fract(s*(1.+.35*r1)+r2+float(k)*.5)*1.2-.1,z=(x-c)/.05;pu+=exp(-z*z)*step(x,c+.03);}
float al=mix(.20,.24,ord)*mix(1.,1.45,pinch)+pu*.7*fr*(.3+.7*r3);
al=mix(al,.30,fold)*mix(1.-io(750.,800.),1.,sel);al*=mix(1.-smoothstep(.72,.84,cy+y),1.,open);
vA=al*ln(0.,350.)*(1.-io(5090.,420.));}`;
    const FL = `precision mediump float;varying float vA;void main(){gl_FragColor=vec4(vec3(vA),vA*.6);}`;
    const SV = `precision highp float;attribute vec2 q;uniform vec2 R,C;uniform float Z;varying vec2 v;void main(){v=q;vec2 p=C+q*Z;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}`;
    const SF = `precision highp float;varying vec2 v;uniform float M,A,Z;void main(){float d=length(v);vec3 g=vec3(.686,.498,.224);float px=1./Z;float a;
if(M<.5){a=smoothstep(.16+px,.16-px,d)+.32*pow(max(0.,1.-d),3.);g=mix(g,vec3(.85,.75,.55),smoothstep(.10,0.,d));}
else{float w=1.6*px;a=smoothstep(w,0.,abs(d-.8))+.22*pow(max(0.,1.-abs(d-.8)/.2),2.);}
gl_FragColor=vec4(g*a*A,a*A*.7);}`;

    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h);
      }
      gl.linkProgram(p);
      const u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
      return { p, u };
    };
    const vbo = (a) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return b; };

    programRef.current = prog(VS, FL);
    sparkRef.current = prog(SV, SF);
    buffersRef.current.quad = vbo(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

    const { LS } = dataRef.current;
    const l = new Float32Array(LN * LS * 4), m = new Float32Array(LN * LS * 8);
    let j = 0, q = 0;
    threads.forEach((h, i) => { for (let k = 0; k < LS; k++) for (const e of [0, 1]) { l[j++] = h[0]; l[j++] = (k + e + (i * 0.618) % 1 - 0.5) / LS; for (let c = 1; c < 5; c++) m[q++] = h[c]; } });
    buffersRef.current.threads = vbo(l);
    buffersRef.current.th = vbo(m);

    const threadY = (h, x, t) => {
      const [i, r1, r2, r3, sel] = h, s = t * 0.00062, d = x - 0.42;
      const pinch = io(t, 550, 950) * sel, fr = io(t, 1600, 1050), fold = io(t, 3800, 680);
      const tg = 0.24 * Math.sin(x * (5 + r1 * 7) + r2 * 6.28 + s * (1.2 + r3)) + 0.15 * Math.sin(x * (11 + r3 * 13) + r1 * 6.28 - s * (1.6 + r2)) + 0.05 * Math.sin(x * (25 + r2 * 16) + r3 * 6.28 + s * 2.4) + (r3 - 0.5) * 0.3;
      let y = tg * lerp(1, ss(-0.015, 0.30, Math.abs(d)) + 0.018, pinch) * 0.82 * Math.min(1, layoutRef.current.W / layoutRef.current.H * 1.25);
      const ord = d < 0 ? 0 : ss(0, 0.10, fr * 1.06 - d) * sel;
      return 0.42 + lerp(y, (i - 0.5) * (0.60 * ss(0, 0.24, d) + 0.03), ord) * (1 - fold);
    };

    const layoutLetters = () => {
      const { threads, LSEL, LN } = dataRef.current;
      let seed = 23;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      const L = layoutRef.current, fs = L.tall ? 16 : Math.min(24, L.W * 0.0165);
      ctx.font = `400 ${fs}px Inter, system-ui, sans-serif`;
      dataRef.current.carry = WORDS.map((w, k) => {
        const h = threads[Math.round((k + 0.5) / WORDS.length * (LSEL - 1))];
        const tw = ctx.measureText(w).width, x0 = Math.min(L.W - tw - 16, L.W * (0.66 + 0.17 * ((k * 0.618) % 1)));
        const slot = [...w].map((_, i) => i).sort(() => rnd() - 0.5);
        return { h, w, fs, x0, tw, k, L: [...w].map((c, i) => ({ c, xr: x0 + ctx.measureText(w.slice(0, i)).width, xl: L.W * (0.02 + 0.36 * (slot[i] + 0.15 + 0.7 * rnd()) / w.length), a: (rnd() - 0.5) * 2.4, d: rnd() })) };
      });
      dataRef.current.stray = [];
      const abc = 'abcdefghijklmnopqrstuvwxyz?/#%&';
      for (let i = 0; i < (L.tall ? 34 : 90); i++) dataRef.current.stray.push({ c: abc[rnd() * abc.length | 0], h: threads[LSEL + (rnd() * (LN - LSEL) | 0)], x: rnd(), a: (rnd() - 0.5) * 3, fs: fs * (0.7 + 0.5 * rnd()), o: 0.35 + 0.5 * rnd() });
    };

    const layout = () => {
      const W = stage.clientWidth, H = stage.clientHeight, D = Math.min(devicePixelRatio || 1, 2), tall = W / H < 1.15;
      layoutRef.current = { W, H, D, tall, dotAt: [W * 0.42, H * 0.42] };
      gc.width = cv.width = W * D; gc.height = cv.height = H * D;
      layoutLetters();
      if (heroDotRef?.current) { const dot = heroDotRef.current.getBoundingClientRect(), st = stage.getBoundingClientRect(); layoutRef.current.dotAt = [dot.left - st.left + dot.width / 2, dot.top - st.top + dot.height / 2]; }
    };

    const attr = (p, n, b, s) => { const loc = gl.getAttribLocation(p, n); if (loc < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, s, gl.FLOAT, false, 0, 0); };
    const sparkAt = (x, y, z, a, m) => { if (a <= 0) return; const { p, u } = sparkRef.current, L = layoutRef.current; gl.useProgram(p); attr(p, 'q', buffersRef.current.quad, 2); gl.uniform2f(u.R, L.W, L.H); gl.uniform2f(u.C, x, y); gl.uniform1f(u.Z, z); gl.uniform1f(u.A, a); gl.uniform1f(u.M, m); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };

    const drawGL = (t) => {
      if (!programRef.current || !sparkRef.current || gl.isContextLost()) return;
      const L = layoutRef.current;
      gl.viewport(0, 0, gc.width, gc.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (t >= END) return;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      const { p, u } = programRef.current, { LN, LS } = dataRef.current;
      gl.useProgram(p); gl.uniform1f(u.T, t); gl.uniform2f(u.R, L.W, L.H);
      attr(p, 'a', buffersRef.current.threads, 2); attr(p, 'b', buffersRef.current.th, 4);
      gl.drawArrays(gl.LINES, 0, LN * LS * 2);
      for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
      const dot = L.dotAt, f = io(t, 4450, 680);
      sparkAt(lerp(L.W * 0.42, dot[0], f), lerp(L.H * 0.42, dot[1], f), lerp(lerp(Math.min(L.H * 0.36, L.W * 0.38), Math.min(L.H * 0.055, L.W * 0.1), io(t, 550, 950)), 6, f), io(t, 280, 380) * (1 - io(t, 5210, 200)), 1);
    };

    const drawLetters = (t) => {
      const L = layoutRef.current;
      ctx.setTransform(L.D, 0, 0, L.D, 0, 0); ctx.clearRect(0, 0, L.W, L.H);
      if (!dataRef.current?.carry || t > 4400) return;
      const { carry, stray } = dataRef.current;
      ctx.textBaseline = 'middle';
      const inn = io(t, 80, 450), bye = 1 - io(t, 3750, 420);
      const glyph = (c, x, y, a, fs, al, col) => { ctx.globalAlpha = al; ctx.fillStyle = col; ctx.font = `400 ${fs}px Inter, system-ui, sans-serif`; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillText(c, 0, 0); ctx.restore(); };
      for (const q of stray) { const x = (q.x + t * 0.00001) % 1, y = threadY(q.h, x, t), lo = 1 - ss(0.68, 0.76, y); if (lo > 0) glyph(q.c, x * L.W, y * L.H, q.a + t * 0.0002, q.fs, lo * inn * q.o * (1 - io(t, 700 + q.o * 300, 600)), '#8b8b94'); }
      for (const w of carry) {
        const es = w.L.map((l, i) => io(t, 1650 + w.k * 40 + i * 20 + l.d * 110, 900)), done = clamp((Math.min(...es) - 0.93) / 0.07), wy = threadY(w.h, (w.x0 + w.tw / 2) / L.W, t) * L.H;
        if (done > 0) { ctx.globalAlpha = done * bye; ctx.fillStyle = '#0a0a0a'; ctx.fillRect(w.x0 - 9, wy - w.fs * 0.72, w.tw + 18, w.fs * 1.44); }
        w.L.forEach((l, i) => { const e = es[i], x = lerp(l.xl, l.xr, e), y = threadY(w.h, x / L.W, t) * L.H, k = ss(0.42, 0.60, x / L.W); glyph(l.c, x, y, l.a * (1 - k), w.fs * lerp(1.05, 1, k), (1 - ss(0.69, 0.77, y / L.H)) * inn * bye * lerp(0.62 + 0.38 * io(t, 900, 500), 1, k), '#fafafa'); });
      }
      ctx.globalAlpha = 1;
    };

    const draw = (t) => {
      tRef.current = t; drawGL(t); drawLetters(t);
      const op = io(t, 4650, 820) * 62;
      setHeroClip(`inset(${Math.max(0, 42 - op)}% 0 ${Math.max(0, 58 - op)}% 0)`);
      if (barRef.current) barRef.current.style.transform = `scaleX(${clamp(t / 4550)})`;
      beatRefs.current.forEach((el, i) => { if (!el) return; const nextStart = BEATS[i + 1]?.start ?? 10000, a = out(t, BEATS[i].start - (i ? 0 : 200), 420), b = io(t, nextStart - 60, 300); el.style.transform = `translateY(${(1 - a) * 110 - b * 110}%)`; });
      const beatContainer = barRef.current?.parentElement?.parentElement;
      if (beatContainer) beatContainer.style.opacity = 1 - io(t, 4470, 260);
      if (t >= 4650 && !skipRef.current) setHeroReady(true);
    };

    const run = () => {
      startRef.current = performance.now();
      const animate = (now) => { if (skipRef.current) return; const t = Math.min(now - startRef.current, END); draw(t); if (t < END) rafRef.current = requestAnimationFrame(animate); else { markIntroSeen(); onComplete(); } };
      rafRef.current = requestAnimationFrame(animate);
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const events = ['click', 'keydown', 'wheel', 'touchstart'];
    events.forEach(e => window.addEventListener(e, handleSkip, { passive: true }));
    roRef.current = new ResizeObserver(() => { layout(); draw(tRef.current); });

    const init = async () => {
      try { await Promise.race([Promise.all(['300 80px Inter', 'italic 300 80px Inter', '400 20px Inter'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]); } catch {}
      layout(); roRef.current.observe(stage); run();
    };
    init();

    return () => {
      cleaningUpRef.current = true;
      cancelAnimationFrame(rafRef.current);
      events.forEach(e => window.removeEventListener(e, handleSkip));
      document.body.style.overflow = originalOverflow;
      if (roRef.current) roRef.current.disconnect();
      gc.removeEventListener('webglcontextlost', handleContextLost);
      if (glRef.current) { const ext = glRef.current.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); }
      if (gc.parentNode) gc.parentNode.removeChild(gc);
      glRef.current = null;
    };
  }, [onComplete, heroDotRef, handleSkip, setHeroClip, setHeroReady]);

  return (
    <div ref={stageRef} className="fixed inset-0 z-[100] overflow-hidden pointer-events-none" aria-hidden="true">
      <canvas ref={cvCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      <div className="absolute bottom-[4%] left-[5%] right-[5%] pointer-events-auto">
        <div className="h-px bg-zinc-800 relative"><div ref={barRef} className="absolute inset-0 bg-white origin-left" style={{ transform: 'scaleX(0)' }} /></div>
        <div className="relative h-[1.25em] mt-[0.35em] overflow-hidden text-[clamp(30px,4.2vw,58px)] font-light tracking-tight leading-[1.2]">
          {BEATS.map((beat, i) => (<span key={beat.word} ref={(el) => { beatRefs.current[i] = el; }} className="absolute left-0 top-0 whitespace-nowrap text-white" style={{ transform: 'translateY(110%)' }}>{beat.word}<small className="hidden md:inline text-[0.36em] tracking-tight font-normal text-zinc-500 ml-[1.3em]">{beat.sub}</small></span>))}
        </div>
      </div>
    </div>
  );
};

// --- TRACK RECORD & PRESS CAROUSEL ---
const InsightsCarousel = () => {
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    if (scrollRef.current) {
      const scrollLeft = scrollRef.current.scrollLeft;
      const itemWidth = scrollRef.current.offsetWidth * 0.85; // approximate item width on mobile
      const newIndex = Math.round(scrollLeft / itemWidth);
      setActiveIndex(Math.min(newIndex, 6)); // max 6 (7 items, 0-indexed)
    }
  };

  const items = [
    { 
      id: 0, 
      title: "Intel Modem Tech for Apple", 
      cat: "Big Tech Impact", 
      img: "/Big_tech.png", 
      desc: "Delivered modem technologies at Intel for Apple iPhones, impacting millions. Contributed to the business unit later acquired by Apple.",
      link: "https://www.engadget.com/2016-09-16-iphone-7-teardown-intel-inside.html"
    },
    { 
      id: 1, 
      title: "Strategic Growth & Funding", 
      cat: "Venture Finance", 
      img: "/Amadeus.png", 
      desc: "Successfully negotiated vision alignment and secured funding from Amadeus IT Group and Ninepointfive.",
      link: "https://amadeus.com/en/newsroom/press-releases/amadeus-invests-urban-mobility-innovator-eccocar"
    },
    { 
      id: 2, 
      title: "Product Innovation", 
      cat: "Scale", 
      img: "/Product_innovation.png", 
      desc: "Led the launch of three major products in 12 months, including the Virtual Counter processing millions of bookings.",
      link: "https://www.eccocar.com/"
    },
    { 
      id: 3, 
      title: "Global Recognition", 
      cat: "Awards", 
      img: "/Global_recognition.png", 
      desc: "Winner of the UNWTO Tourism Startup Competition 2020 for Smart Mobility on a global stage in Madrid.",
      link: "https://www.untourism.int/winners-of-the-2nd-unwto-tourism-startup-competition-announced-in-madrid"
    },
    { 
      id: 4, 
      title: "Corporate Ecosystems", 
      cat: "Partnerships", 
      img: "/Cosporate_ecosystems.png", 
      desc: "Graduate of prestigious programs including Wayra (Telefónica), VW Data:Lab, SAP.io, and IMPACT Accelerator.",
      link: "https://www.youtube.com/watch?v=BpekA1mxFw8"
    },
    { 
      id: 5, 
      title: "Industry Leadership", 
      cat: "Keynote", 
      img: "/Industry_leadership.png", 
      desc: "Featured speaker at ITB Berlin and FITUR Madrid, presenting digital-first mobility solutions with K10 Mobility.",
      link: "https://www.linkedin.com/posts/amadeus_innovation-mobility-k10mobility-activity-7288124846381641728-Q_-L/"
    },
    { 
      id: 6, 
      title: "Team Leadership", 
      cat: "Management", 
      img: "/Team_Leadership.png", 
      desc: "Built and mentored a distributed team of 35 professionals across Spain, India, and Colombia with Agile innovation.",
      link: "#contact"
    }
  ];

  const scroll = (dir) => {
    if (scrollRef.current) {
      const { scrollLeft } = scrollRef.current;
      scrollRef.current.scrollTo({ left: dir === 'left' ? scrollLeft - 400 : scrollLeft + 400, behavior: 'smooth' });
    }
  };

  return (
    <section id="insights" className="py-16 sm:py-24 md:py-32 border-t border-zinc-900 bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-20 mb-8 sm:mb-12 flex justify-between items-end">
        <div>
          <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4"><span className="text-[10px] sm:text-xs font-mono text-[#AF7F39] uppercase tracking-widest">Track Record & Press</span><div className="h-px w-8 sm:w-10 bg-[#AF7F39]/30"></div></div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-light text-white tracking-tight">Milestones <span className="text-[#AF7F39]">in Motion</span></h2>
        </div>
        <div className="hidden md:flex gap-4">
          <button onClick={() => scroll('left')} className="p-4 rounded-full border border-zinc-800 hover:border-[#AF7F39] text-zinc-500 hover:text-[#AF7F39] transition-all" aria-label="Scroll Left"><ChevronLeft size={24} /></button>
          <button onClick={() => scroll('right')} className="p-4 rounded-full border border-zinc-800 hover:border-[#AF7F39] text-zinc-500 hover:text-[#AF7F39] transition-all" aria-label="Scroll Right"><ChevronRight size={24} /></button>
        </div>
      </div>
      
      <div className="relative">
        {/* Scroll hint gradient on right */}
        <div className="absolute right-0 top-0 bottom-6 md:bottom-10 w-20 md:w-32 bg-gradient-to-l from-[#0a0a0a] to-transparent z-10 pointer-events-none" />

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex gap-6 md:gap-10 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-6 md:pb-10"
          style={{ scrollPaddingLeft: '5vw' }}
        >
          {items.map((item, index) => (
          <div key={item.id} className={`min-w-[85vw] md:min-w-[500px] snap-start group ${index === 0 ? 'ml-5 sm:ml-8 md:ml-20' : ''}`}>
            <div className="aspect-[16/10] rounded-2xl md:rounded-3xl overflow-hidden bg-zinc-900 mb-6 md:mb-8 relative border border-zinc-800 group-hover:border-[#AF7F39]/40 transition-all duration-500">
              <img
                src={item.img}
                alt={item.title}
                className="w-full h-full object-cover grayscale opacity-40 group-hover:opacity-70 group-hover:grayscale-0 transition-all duration-700"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=800'; }}
              />
              <div className="absolute top-4 right-4 md:top-6 md:right-6 p-3 md:p-4 rounded-full bg-[#AF7F39]/20 backdrop-blur-md border border-[#AF7F39]/30 text-[#AF7F39] opacity-0 group-hover:opacity-100 transition-all">
                {item.link?.startsWith('http') ? (
                  <a href={item.link} target="_blank" rel="noreferrer" className="flex items-center justify-center">
                    <Play size={20} fill="currentColor" />
                  </a>
                ) : (
                  <Play size={20} fill="currentColor" />
                )}
              </div>
              <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6"><span className="text-[10px] md:text-xs font-mono uppercase tracking-widest text-[#AF7F39] bg-black/60 backdrop-blur px-3 py-1.5 md:px-4 md:py-2 rounded-full border border-[#AF7F39]/30">{item.cat}</span></div>
            </div>
            <h3 className="text-xl md:text-3xl text-white font-light mb-3 md:mb-4">{item.title}</h3>
            <p className="text-sm md:text-base text-zinc-400 font-light mb-4 md:mb-6 leading-relaxed">{item.desc}</p>
            <a
              href={item.link}
              target={item.link?.startsWith('http') ? "_blank" : undefined}
              rel={item.link?.startsWith('http') ? "noreferrer" : undefined}
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#AF7F39] hover:text-white transition-colors py-2 border-b border-[#AF7F39]/30 hover:border-white w-fit"
            >
              View Detail <ArrowUpRight size={14} />
            </a>
          </div>
        ))}
        <div className="min-w-[5vw] md:min-w-[80px] flex-shrink-0" />
        </div>
      </div>

      {/* Pagination dots - mobile only */}
      <div className="flex md:hidden justify-center gap-2 px-6 pb-4">
        {items.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              if (scrollRef.current) {
                const itemWidth = scrollRef.current.offsetWidth * 0.85 + 24; // width + gap
                scrollRef.current.scrollTo({ left: i * itemWidth, behavior: 'smooth' });
              }
            }}
            className={`w-2 h-2 rounded-full transition-all ${activeIndex === i ? 'bg-[#AF7F39] w-6' : 'bg-zinc-700'}`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

const LegalLayout = ({ title, children, onBack }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="min-h-screen pt-32 pb-20 px-6 md:px-12 max-w-4xl mx-auto"
  >
    <button 
      onClick={onBack}
      className="flex items-center gap-2 text-zinc-500 hover:text-white mb-12 py-3 transition-colors group"
    >
      <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Home
    </button>
    <h1 className="text-4xl md:text-6xl font-light text-white mb-12 tracking-tight">{title}</h1>
    <div className="prose prose-invert max-w-none prose-zinc text-zinc-400 text-lg font-light leading-relaxed">
      {children}
    </div>
  </motion.div>
);

// --- MAIN APP ---
const App = () => {
  const [showIntro, setShowIntro] = useState(() => !shouldSkipIntro());
  const [introComplete, setIntroComplete] = useState(() => shouldSkipIntro());
  const [heroClip, setHeroClip] = useState(() => shouldSkipIntro() ? 'inset(0% 0 0% 0)' : 'inset(42% 0 58% 0)');
  const [heroReady, setHeroReady] = useState(() => shouldSkipIntro());
  const [view, setView] = useState('home');
  const [formStatus, setFormStatus] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const heroDotRef = useRef(null);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setIntroComplete(true);
    setHeroClip('inset(0% 0 0% 0)');
    setHeroReady(true);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setFormStatus('Sending...');
    setTimeout(() => setFormStatus('Message sent.'), 1500);
  };

  const renderView = () => {
    switch(view) {
      case 'privacy':
        return (
          <LegalLayout title="Privacy Policy" onBack={() => setView('home')}>
            <div className="space-y-8">
              <section>
                <h3 className="text-white text-xl font-medium mb-4 underline decoration-zinc-800 underline-offset-8">1. Data Responsibility</h3>
                <p>Fernando Martín is the controller of personal data gathered via this portal. We adhere strictly to GDPR principles ensuring your professional and personal info is handled with extreme discretion.</p>
              </section>
            </div>
          </LegalLayout>
        );
      case 'terms':
        return (
          <LegalLayout title="Terms of Service" onBack={() => setView('home')}>
            <div className="space-y-8">
              <section>
                <h3 className="text-white text-xl font-medium mb-4 underline decoration-zinc-800 underline-offset-8">1. Site Purpose</h3>
                <p>This digital space is a portfolio and professional contact point. Content reflects professional experience at global technology entities.</p>
              </section>
            </div>
          </LegalLayout>
        );
      default:
        return (
          <>
            {/* HERO */}
            <section className="relative min-h-screen flex flex-col justify-center px-5 sm:px-6 md:px-12 overflow-hidden pt-24 sm:pt-32 pb-12 sm:pb-16" style={{ clipPath: heroClip }}>
              <div className="absolute inset-0 z-0 pointer-events-none">
                <motion.div
                  className="absolute right-0 top-0 w-full lg:w-[65%] h-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: heroReady ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                  style={{
                    backgroundImage: 'url("/hero.png")',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center 15%',
                    filter: 'grayscale(1) brightness(0.72) contrast(1.12)',
                    maskImage: 'linear-gradient(90deg, transparent 0%, black 17%), linear-gradient(180deg, transparent 0%, black 16%, black 66%, transparent 98%)',
                    WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, black 17%), linear-gradient(180deg, transparent 0%, black 16%, black 66%, transparent 98%)',
                    maskComposite: 'intersect',
                    WebkitMaskComposite: 'source-in'
                  }}
                />
              </div>
              <div className="relative z-10 max-w-7xl mx-auto w-full">
                <div className="max-w-5xl">
                  <motion.div
                    custom={0}
                    variants={heroText}
                    initial="hidden"
                    animate={heroReady ? "visible" : "hidden"}
                    className="inline-flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 rounded-full border border-zinc-800 bg-zinc-900/50 text-zinc-300 text-[10px] sm:text-xs md:text-[9px] uppercase tracking-widest mb-6 sm:mb-10"
                  >
                    <span ref={heroDotRef} className="relative flex h-2 w-2"><span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-[#AF7F39] opacity-75 ${heroReady ? '' : 'opacity-0'}`}></span><span className="relative inline-flex rounded-full h-2 w-2 bg-[#AF7F39]"></span></span>
                    Entrepreneur in Residence
                  </motion.div>
                  <motion.h1
                    custom={1}
                    variants={heroText}
                    initial="hidden"
                    animate={heroReady ? "visible" : "hidden"}
                    className="text-4xl sm:text-5xl md:text-7xl lg:text-[9rem] font-light text-white leading-[1.15] sm:leading-[1.1] md:leading-[0.9] tracking-tighter mb-8 sm:mb-12 drop-shadow-2xl"
                  >
                    Building <br /><span className="text-[#AF7F39] italic">new ventures.</span>
                  </motion.h1>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-end">
                    <div className="max-w-xl">
                      <motion.p
                        custom={2}
                        variants={heroText}
                        initial="hidden"
                        animate="visible"
                        className="text-base sm:text-lg md:text-xl text-zinc-400 font-light leading-relaxed mb-4 sm:mb-6"
                      >
                        I frame the problems and direct the agents that solve them. Bridging corporate discipline with founder execution.
                      </motion.p>
                      <motion.p
                        custom={3}
                        variants={heroText}
                        initial="hidden"
                        animate="visible"
                        className="text-sm sm:text-base md:text-lg text-zinc-500 font-light leading-relaxed mb-8 sm:mb-12"
                      >
                        I have built ventures from the ground up, owned their commercial outcomes, and run the agent systems that execute the work between framing and delivery.
                      </motion.p>
                      <motion.div
                        custom={4}
                        variants={heroText}
                        initial="hidden"
                        animate="visible"
                        className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-start sm:items-center"
                      >
                        <a href="#contact" className="bg-white text-black px-8 sm:px-10 py-4 sm:py-5 rounded-full text-sm sm:text-base font-bold hover:bg-zinc-200 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group shadow-xl shadow-black/20">Start a Venture <ArrowUpRight size={18} /></a>
                        <div className="flex gap-4 sm:gap-8 px-2 sm:px-4 py-2">
                          <a href="https://linkedin.com/in/fernandomartinm/" target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition-colors p-2"><Linkedin size={24} /></a>
                          <a href="https://x.com/ferwakeup" target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition-colors p-2"><XLogo size={24} /></a>
                        </div>
                      </motion.div>
                    </div>
                    <motion.div
                      custom={5}
                      variants={heroText}
                      initial="hidden"
                      animate="visible"
                      className="flex flex-col items-start md:items-end mt-8 md:mt-0"
                    >
                       <div className="text-[10px] sm:text-xs md:text-[10px] font-mono uppercase tracking-widest text-zinc-500 mb-4 sm:mb-8">Corporate Heritage</div>
                       <div className="flex -space-x-2 sm:-space-x-4 grayscale brightness-125 opacity-60 hover:opacity-100 transition-all duration-700">
                          <div title="Intel" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-full border-2 sm:border-4 border-black bg-zinc-950 flex items-center justify-center p-3 sm:p-4 text-white overflow-hidden shadow-2xl">
                            <IntelLogo />
                          </div>
                          <div title="Motorola" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-full border-2 sm:border-4 border-black bg-zinc-950 flex items-center justify-center p-4 sm:p-6 text-white overflow-hidden shadow-2xl">
                            <MotorolaLogo />
                          </div>
                          <div title="Nokia" className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-full border-2 sm:border-4 border-black bg-zinc-950 flex items-center justify-center p-3 sm:p-4 text-white overflow-hidden shadow-2xl">
                            <NokiaLogo />
                          </div>
                       </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </section>

            <motion.section
              id="about"
              className="py-16 sm:py-20 md:py-24 px-5 sm:px-6 md:px-12 max-w-7xl mx-auto border-t border-zinc-900"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeInUp}
            >
              <div className="mb-8 sm:mb-12"><div className="flex items-center gap-4 sm:gap-6 mb-2"><span className="text-xs font-mono text-zinc-500">01</span><div className="h-px w-8 sm:w-12 bg-zinc-800"></div></div><h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-white tracking-tight">The Bridge Between Two Worlds</h2></div>
              <div className="mb-10 md:mb-14 max-w-3xl">
                <p className="text-base sm:text-lg text-zinc-400 font-light leading-relaxed">As models absorb the tooling and orchestration layer through 2027, value concentrates in the parts that do not dissolve: problem-framing, judgment, and accountability. I operate at that intersection: knowing how to solve the problem and being able to direct agents to execute it. I run the agent systems that cover the rest.</p>
              </div>
              <motion.div
                className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
              >
                <motion.div className="space-y-3 sm:space-y-4" variants={staggerItem}>
                  <div className="p-3 sm:p-4 bg-zinc-900/50 rounded-xl w-fit"><Cpu className="text-white" size={24} /></div>
                  <h4 className="text-lg sm:text-xl font-medium text-white">Big Tech Discipline</h4>
                  <p className="text-sm sm:text-[15px] text-zinc-500 font-light leading-relaxed">Having navigated Intel, Motorola, and Nokia, I understand high-weight governance and global R&D cadences. Delivered modem technology to Apple iPhones.</p>
                </motion.div>
                <motion.div className="space-y-3 sm:space-y-4" variants={staggerItem}>
                  <div className="p-3 sm:p-4 bg-zinc-900/50 rounded-xl w-fit"><Zap className="text-white" size={24} /></div>
                  <h4 className="text-lg sm:text-xl font-medium text-white">Founder Grit</h4>
                  <p className="text-sm sm:text-[15px] text-zinc-500 font-light leading-relaxed">0-to-1 venture building from seed to an IBEX35 investment. Full P&L ownership, business model design, and operational execution. Facilitated hundreds of thousands of shared mobility trips in 10+ countries.</p>
                </motion.div>
                <motion.div className="space-y-3 sm:space-y-4" variants={staggerItem}>
                  <div className="p-3 sm:p-4 bg-zinc-900/50 rounded-xl w-fit"><Shield className="text-white" size={24} /></div>
                  <h4 className="text-lg sm:text-xl font-medium text-white">Strategic Autonomy</h4>
                  <p className="text-sm sm:text-[15px] text-zinc-500 font-light leading-relaxed">Establishing corporate ventures with independence in strategy while leveraging parent-company assets.</p>
                </motion.div>
              </motion.div>
            </motion.section>

            {/* --- HOW I OPERATE --- */}
            <motion.section
              id="operations"
              className="relative py-16 sm:py-20 md:py-24 border-t border-zinc-900 overflow-hidden"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeInUp}
            >
              {/* Heading - constrained width */}
              <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-12 mb-6">
                <div className="flex items-center gap-4 sm:gap-6 mb-2"><span className="text-xs font-mono text-zinc-500">02</span><div className="h-px w-8 sm:w-12 bg-zinc-800"></div></div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-white tracking-tight">How I Operate</h2>
              </div>

              {/* MoveTheRing - full width */}
              <div className="pb-8">
                <MoveTheRing />
              </div>

              {/* Text columns - constrained width */}
              <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-12">
                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16"
                  variants={staggerContainer}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-50px" }}
                >
                  <motion.div className="space-y-6" variants={staggerItem}>
                    <p className="text-base sm:text-lg text-zinc-300 font-light leading-relaxed">I design and run swarms of agents as working systems, not experiments. I can stand one up for almost any problem. The tools will keep changing; the method is what transfers.</p>
                    <p className="text-base sm:text-lg text-zinc-400 font-light leading-relaxed">I architect the system: a supervisor agent orchestrating specialists. I write each agent's brief, wire in its tools and data sources, set the permissions and guardrails that make it trustworthy, define verification steps, and operate the whole thing on a cadence. The same management discipline I apply to human teams (decompose the goal, specify the brief, verify the output) applied to systems that run continuously.</p>
                  </motion.div>
                  <motion.div className="space-y-6" variants={staggerItem}>
                    <div className="p-6 md:p-8 bg-zinc-900/70 backdrop-blur-sm border border-zinc-800 rounded-2xl space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-zinc-800 rounded-lg"><Cog className="text-zinc-400" size={18} /></div>
                        <span className="text-sm font-mono text-zinc-500 uppercase tracking-widest">Running today</span>
                      </div>
                      <p className="text-sm sm:text-[15px] text-zinc-400 font-light leading-relaxed">A production system I operate daily: a supervisor agent orchestrating specialists, with scheduled standups and continuous task execution. Voice-controlled, always on.</p>
                      <p className="text-sm sm:text-[15px] text-zinc-500 font-light leading-relaxed">The same capability applied at venture scale: see <a href="#ventures" className="text-zinc-300 underline underline-offset-4 decoration-zinc-700 hover:decoration-zinc-400 transition-colors">Creative Dock</a> below.</p>
                    </div>
                    <p className="text-sm text-zinc-500 font-light leading-relaxed">I write up the method in <a href="https://theinvariance.com" target="_blank" rel="noreferrer" className="text-zinc-300 underline underline-offset-4 decoration-zinc-700 hover:decoration-zinc-400 transition-colors">The Invariance</a>.</p>
                  </motion.div>
                </motion.div>
              </div>
            </motion.section>

            {/* --- TRACK RECORD --- */}
            <InsightsCarousel />

            <motion.section
              id="ventures"
              className="py-16 sm:py-20 md:py-24 px-5 sm:px-6 md:px-12 max-w-7xl mx-auto border-t border-zinc-900"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeInUp}
            >
              <div className="mb-8 sm:mb-12"><div className="flex items-center gap-4 mb-2"><span className="text-xs font-mono text-zinc-500">03</span><div className="h-px w-8 sm:w-12 bg-zinc-800"></div></div><h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-white tracking-tight">Active Leadership</h2></div>
              <motion.div
                className="grid grid-cols-1 gap-6 md:gap-8"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
              >
                <motion.a
                  href="https://creativedock.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="p-6 md:p-10 rounded-2xl md:rounded-3xl border border-zinc-800 bg-zinc-900/40 hover:border-zinc-500 transition-colors flex flex-col items-start group"
                  variants={staggerItem}
                  whileHover={{ y: -4, boxShadow: "0 20px 40px -20px rgba(0,0,0,0.5)" }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-4 mb-6">
                    <img src="/logo-creativedock.png" alt="Creative Dock" className="h-10 md:h-12 w-auto object-contain" />
                    <div className="flex flex-col sm:items-end gap-1">
                      <span className="text-[10px] md:text-xs font-mono text-zinc-500 uppercase tracking-widest">Creative Dock</span>
                      <span className="text-[10px] md:text-xs font-mono text-zinc-600 uppercase tracking-widest">2024 – Present</span>
                    </div>
                  </div>
                  <div className="space-y-4 mb-6 md:mb-8">
                    <p className="text-base md:text-[15px] text-zinc-400 font-light leading-relaxed">I decide which business problems are real and investible, and use agents to compress the path from problem to fundable venture.</p>
                    <p className="text-base md:text-[15px] text-zinc-400 font-light leading-relaxed">This is the same orchestration I run personally, applied at venture scale. I frame the opportunity and own the investment decision; agent systems handle research, market analysis, and documentation on a cadence I set and verify.</p>
                    <p className="text-base md:text-[15px] text-zinc-400 font-light leading-relaxed">The result: faster iteration from opportunity identification to structured venture concept, with human judgment at the decision points that matter.</p>
                  </div>
                  <div className="mt-auto text-white flex items-center gap-3 uppercase font-mono text-xs tracking-widest py-2">Entrepreneur in Residence <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /></div>
                </motion.a>
                <motion.a
                  href="https://www.nexmo-datahub.eu/"
                  target="_blank"
                  rel="noreferrer"
                  className="p-6 md:p-10 rounded-2xl md:rounded-3xl border border-zinc-800 bg-zinc-900/40 hover:border-zinc-500 transition-colors flex flex-col items-start group"
                  variants={staggerItem}
                  whileHover={{ y: -4, boxShadow: "0 20px 40px -20px rgba(0,0,0,0.5)" }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-4 mb-6">
                    <img src="/logo-nexmo.png" alt="Nexmo DataHub" className="h-10 md:h-12 w-auto object-contain" />
                    <div className="flex flex-col sm:items-end gap-1">
                      <span className="text-[10px] md:text-xs font-mono text-zinc-500 uppercase tracking-widest">Universidad Carlos III de Madrid · NextGenerationEU</span>
                      <span className="text-[10px] md:text-xs font-mono text-zinc-600 uppercase tracking-widest">2024 · Transitioning</span>
                    </div>
                  </div>
                  <div className="space-y-4 mb-6 md:mb-8">
                    <p className="text-base md:text-[15px] text-zinc-400 font-light leading-relaxed">NEXMO is a sovereign mobility data space funded under the NextGenerationEU programme at UC3M. As Managing Director, I led governance design, partner activation, and use case development across public and private organisations.</p>
                    <p className="text-base md:text-[15px] text-zinc-400 font-light leading-relaxed">Key deliverable: the <span className="text-zinc-300">Data Space Evaluation Toolkit</span>, a framework guiding organisations from problem identification through to value quantification when considering data space participation. The first structured evaluation framework of its kind in the European data space ecosystem.</p>
                  </div>
                  <div className="mt-auto text-white flex items-center gap-3 uppercase font-mono text-xs tracking-widest py-2">Managing Director <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /></div>
                </motion.a>
              </motion.div>
            </motion.section>

            {/* WRITING SECTION */}
            <motion.section
              id="writing"
              className="py-16 sm:py-20 md:py-24 px-5 sm:px-6 md:px-12 max-w-7xl mx-auto border-t border-zinc-900"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeInUp}
            >
              <div className="mb-8 sm:mb-12"><div className="flex items-center gap-4 mb-2"><span className="text-xs font-mono text-zinc-500">04</span><div className="h-px w-8 sm:w-12 bg-zinc-800"></div></div><h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-white tracking-tight">Writing</h2></div>
              <motion.div
                className="p-6 md:p-10 rounded-2xl md:rounded-3xl border border-zinc-800 bg-zinc-900/40"
                whileHover={{ y: -4, boxShadow: "0 20px 40px -20px rgba(0,0,0,0.5)" }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
                  <div className="flex-1 space-y-6">
                    <div>
                      <div className="flex items-center gap-4 mb-3">
                        <img src="/logo-invariance.png" alt="The Invariance" className="h-10 md:h-12 w-10 md:w-12 rounded-lg object-cover" />
                        <h3 className="text-xl md:text-2xl font-light text-white">The Invariance</h3>
                      </div>
                      <p className="text-base md:text-[15px] text-zinc-400 font-light leading-relaxed">On venture building, AI agent operations, and the pursuit of permanent value in a world that won't stop changing.</p>
                    </div>
                    <p className="text-base md:text-lg text-zinc-500 italic font-light leading-relaxed border-l-2 border-zinc-800 pl-4">In a constantly evolving world, only value is the invariance that holds everything together.</p>
                    <div className="space-y-3">
                      <p className="text-[10px] md:text-xs font-mono text-zinc-500 uppercase tracking-widest">Recent Issues</p>
                      <ul className="text-base md:text-[15px] text-zinc-400 font-light leading-relaxed list-none space-y-2 pl-0">
                        <li><span className="italic">The grey matter shift</span></li>
                        <li><span className="italic">Intelligence is becoming a commodity. That is the best news I've heard in years.</span></li>
                      </ul>
                    </div>
                  </div>
                  <div className="flex flex-col items-start md:items-end gap-4">
                    <a href="https://theinvariance.com" target="_blank" rel="noreferrer" className="bg-white text-black px-6 sm:px-8 py-3 sm:py-4 rounded-full text-sm sm:text-base font-bold hover:bg-zinc-200 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group shadow-xl shadow-black/20">Read The Invariance <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /></a>
                  </div>
                </div>
              </motion.div>
            </motion.section>

            <motion.section
              id="contact"
              className="py-16 md:py-20 px-4 md:px-12 max-w-7xl mx-auto mb-20 border-t border-zinc-900"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeInUp}
            >
              <div className="bg-zinc-900/30 rounded-2xl md:rounded-[3rem] p-6 md:p-20 border border-zinc-900 shadow-2xl">
                <div className="max-w-4xl mx-auto text-center mb-10 md:mb-16">
                  <h2 className="text-3xl md:text-6xl font-light text-white mb-4 tracking-tight leading-tight">Let's create synergy.</h2>
                  <p className="text-base md:text-lg text-zinc-500 font-light">Available for Managing Director roles and Fractional leadership in high-impact ventures.</p>
                </div>
                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16"
                  variants={staggerContainer}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-50px" }}
                >
                  <motion.div className="space-y-8 md:space-y-12" variants={staggerItem}>
                    <div className="space-y-6">
                      <button onClick={() => window.open('https://calendar.app.google/WNN7737oFBWm8ViN9', '_blank')} className="w-full flex items-center gap-4 text-lg md:text-xl text-white hover:text-zinc-400 transition-colors py-3 px-4 rounded-xl bg-zinc-900/50 md:bg-transparent md:p-0">
                        <div className="p-3 bg-zinc-900 rounded-full flex-shrink-0"><Calendar className="text-zinc-500" size={24} /></div>
                        Book a call directly
                      </button>
                    </div>
                    <div className="p-6 md:p-8 bg-zinc-950/50 border border-zinc-800 rounded-2xl md:rounded-3xl shadow-inner">
                      <p className="text-base md:text-lg text-zinc-400 italic font-light leading-relaxed">"Build an operating system that survives the corporate immune system."</p>
                    </div>
                  </motion.div>
                  <motion.form onSubmit={handleFormSubmit} className="space-y-4" variants={staggerItem}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input required placeholder="Name" className="w-full bg-zinc-950 border border-zinc-900 p-4 rounded-xl outline-none text-white text-base focus:border-zinc-700 transition-colors" />
                      <input required type="email" placeholder="Email" className="w-full bg-zinc-950 border border-zinc-900 p-4 rounded-xl outline-none text-white text-base focus:border-zinc-700 transition-colors" />
                    </div>
                    <textarea required placeholder="What venture are we building?" rows="4" className="w-full bg-zinc-950 border border-zinc-900 p-4 rounded-xl outline-none text-white text-base resize-none focus:border-zinc-700 transition-colors"></textarea>
                    <button type="submit" className="w-full bg-white text-black py-4 rounded-xl font-bold flex items-center justify-center gap-3 shadow-xl hover:bg-zinc-200 hover:scale-[1.01] active:scale-[0.99] transition-all text-base">
                      {formStatus || 'Send Inquiry'} <Send size={20} />
                    </button>
                  </motion.form>
                </motion.div>
              </div>
            </motion.section>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-300 selection:bg-zinc-100 selection:text-black antialiased overflow-x-hidden font-sans">
      <GlobalStyles />

      {/* Black background layer - shows during intro, behind Hero clip */}
      <AnimatePresence>
        {!introComplete && (
          <motion.div
            key="intro-bg"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.2 } }}
            className="fixed inset-0 z-[90] bg-[#0a0a0a] pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* ThreadsIntro animation */}
      <AnimatePresence>
        {showIntro && (
          <ThreadsIntro
            key="threads-intro"
            onComplete={handleIntroComplete}
            heroDotRef={heroDotRef}
            setHeroClip={setHeroClip}
            setHeroReady={setHeroReady}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: introComplete ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
          {/* NAVIGATION */}
          <nav className="fixed top-0 w-full z-50 px-6 py-6 md:px-12 flex justify-end items-center pointer-events-none">
            <div className="hidden md:flex gap-10 text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-500 pointer-events-auto">
              <a href="#about" onClick={(e) => { if(view !== 'home') { e.preventDefault(); setView('home'); } }} className="hover:text-white transition-colors py-2">Philosophy</a>
              <a href="#operations" onClick={(e) => { if(view !== 'home') { e.preventDefault(); setView('home'); } }} className="hover:text-white transition-colors py-2">Operations</a>
              <a href="#insights" onClick={(e) => { if(view !== 'home') { e.preventDefault(); setView('home'); } }} className="hover:text-white transition-colors py-2">Insights</a>
              <a href="#ventures" onClick={(e) => { if(view !== 'home') { e.preventDefault(); setView('home'); } }} className="hover:text-white transition-colors py-2">Ventures</a>
              <a href="#writing" onClick={(e) => { if(view !== 'home') { e.preventDefault(); setView('home'); } }} className="hover:text-white transition-colors py-2">Writing</a>
              <a href="#contact" onClick={(e) => { if(view !== 'home') { e.preventDefault(); setView('home'); } }} className="hover:text-white transition-colors py-2">Contact</a>
            </div>
            <div className="flex items-center gap-4 pointer-events-auto ml-8 md:ml-12">
              <a
                href="#contact"
                className="hidden sm:block text-sm md:text-[10px] font-mono uppercase tracking-widest border-b border-zinc-800 pb-1 hover:border-white transition-all text-white px-4 py-3 md:p-0"
              >
                Let's talk
              </a>
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-3 text-white hover:text-zinc-400 transition-colors"
                aria-label="Open menu"
              >
                <Menu size={24} />
              </button>
            </div>
          </nav>

          {/* MOBILE MENU OVERLAY */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[60] bg-[#0a0a0a] md:hidden"
              >
                <div className="flex flex-col h-full px-6 py-6">
                  <div className="flex justify-end items-center">
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-3 text-white hover:text-zinc-400 transition-colors"
                      aria-label="Close menu"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  <nav className="flex-1 flex flex-col justify-center gap-8">
                    {[
                      { href: '#about', label: 'Philosophy' },
                      { href: '#operations', label: 'Operations' },
                      { href: '#insights', label: 'Insights' },
                      { href: '#ventures', label: 'Ventures' },
                      { href: '#writing', label: 'Writing' },
                      { href: '#contact', label: 'Contact' }
                    ].map((link, i) => (
                      <motion.a
                        key={link.href}
                        href={link.href}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + i * 0.05 }}
                        onClick={() => { setMobileMenuOpen(false); setView('home'); }}
                        className="text-4xl font-light text-white hover:text-zinc-400 transition-colors"
                      >
                        {link.label}
                      </motion.a>
                    ))}
                  </nav>

                  <div className="flex gap-6 pb-8">
                    <a href="https://linkedin.com/in/fernandomartinm/" target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition-colors p-2"><Linkedin size={24} /></a>
                    <a href="https://x.com/ferwakeup" target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition-colors p-2"><XLogo size={24} /></a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <main>
            {renderView()}
          </main>

          {/* HERITAGE FOOTER */}
          <footer className="max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-20 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-start gap-12 md:gap-12 text-xs font-mono uppercase tracking-widest text-zinc-600">
            <div className="flex flex-col gap-6 items-start">
              <div className="text-white text-2xl md:text-lg font-medium tracking-tighter">FM.</div>
              <div className="flex flex-col gap-1">
                <p className="text-zinc-300 text-xs">© 2025 Fernando Martín.</p>
                <p className="normal-case font-sans opacity-60 text-xs">Madrid • Munich • International</p>
                <p className="normal-case font-sans text-zinc-600 text-[10px] mt-2">Built by FM. and agents who never ask for coffee breaks.</p>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setView('privacy')} className="hover:text-white transition-colors underline underline-offset-4 decoration-zinc-800 py-3 min-h-[44px] text-xs">Privacy Policy</button>
                <button onClick={() => setView('terms')} className="hover:text-white transition-colors underline underline-offset-4 decoration-zinc-800 py-3 min-h-[44px] text-xs">Terms of Service</button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-24 w-full md:w-auto">
              <div className="flex flex-col gap-2">
                <span className="text-zinc-500 mb-2 text-xs font-medium uppercase tracking-wider">Connect</span>
                <a href="https://linkedin.com/in/fernandomartinm/" target="_blank" rel="noreferrer" className="hover:text-white transition-colors py-2 min-h-[44px] flex items-center text-xs">LinkedIn</a>
                <a href="https://x.com/ferwakeup" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-2 py-2 min-h-[44px] text-xs"><XLogo size={12} /> X (Twitter)</a>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-zinc-500 mb-2 text-xs font-medium uppercase tracking-wider">Navigation</span>
                <a href="#about" onClick={() => setView('home')} className="hover:text-white transition-colors py-2 min-h-[44px] flex items-center text-xs">Philosophy</a>
                <a href="#operations" onClick={() => setView('home')} className="hover:text-white transition-colors py-2 min-h-[44px] flex items-center text-xs">Operations</a>
                <a href="#insights" onClick={() => setView('home')} className="hover:text-white transition-colors py-2 min-h-[44px] flex items-center text-xs">Insights</a>
                <a href="#ventures" onClick={() => setView('home')} className="hover:text-white transition-colors py-2 min-h-[44px] flex items-center text-xs">Ventures</a>
                <a href="#writing" onClick={() => setView('home')} className="hover:text-white transition-colors py-2 min-h-[44px] flex items-center text-xs">Writing</a>
              </div>

              <div className="col-span-2 md:col-span-1 flex flex-col gap-4 md:items-end md:text-right mt-4 md:mt-0">
                <span className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Heritage</span>
                <p className="max-w-[280px] md:max-w-[200px] leading-relaxed text-zinc-400 normal-case font-sans italic text-sm">Built for the Zero to One Journey. Orchestrating scale with corporate precision.</p>
              </div>
            </div>
          </footer>
        </motion.div>
    </div>
  );
};

export default App;