import { useEffect, useRef, useState } from "react";

/**
 * MoveTheRing: a field of tangled threads and business problems.
 * Everything to the right of the gold ring is sorted: threads run straight
 * and each problem turns into its result. Visitors move the ring.
 *
 * Canvas 2D only: no WebGL, no dependencies.
 * Give it the full width of the page. It brings its own dark background.
 */

/* ---------- Edit these ---------- */

// [problem, result]. Phones show the first 9, large screens all 18,
// so keep the most important ones at the top.
const PAIRS = [
  ["flat sales", "more revenue"],
  ["rising costs", "lower costs"],
  ["new regulation", "fully compliant"],
  ["lost customers", "customers kept"],
  ["missed deadlines", "delivered on time"],
  ["manual work", "hours saved"],
  ["empty pipeline", "qualified leads"],
  ["budget overruns", "on budget"],
  ["audit findings", "audit passed"],
  ["thin margins", "better margins"],
  ["unpaid invoices", "cash collected"],
  ["idle assets", "assets in use"],
  ["slow decisions", "faster decisions"],
  ["emissions target", "target met"],
  ["excess stock", "lean inventory"],
  ["supplier delays", "supply secured"],
  ["long sales cycles", "deals closed sooner"],
  ["late reporting", "filed on time"],
];

const HEIGHT = "clamp(380px, 54vh, 520px)";
const BACKGROUND = "#0a0a0a"; // match the section behind it
const RING = "214,164,88"; // ring line, RGB
const GLOW = "176,128,58"; // glow around the ring, RGB
const PROBLEM_COLOR = "#a9a9b2";
const RESULT_COLOR = "#fafafa";
const DRIFT = 0.36; // speed of the ring when nobody is moving it
const HINT = "Move the ring";
const THREADS = { phone: 60, wide: 120 }; // lower these if a device struggles

/* ---------- Layout: columns of words, by canvas width ---------- */

// x: position of each column (0 to 1). rows: words in each column.
// Total rows must not be more than PAIRS.length.
const LAYOUTS = [
  { upTo: 500, x: [0.25, 0.75], rows: [5, 4], letters: 24 },
  { upTo: 720, x: [0.17, 0.5, 0.83], rows: [4, 3, 4], letters: 36 },
  { upTo: 1000, x: [0.12, 0.375, 0.625, 0.88], rows: [4, 3, 4, 3], letters: 54 },
  { upTo: Infinity, x: [0.09, 0.295, 0.5, 0.705, 0.91], rows: [4, 3, 4, 3, 4], letters: 84 },
];

function slotsFor({ x, rows }) {
  const most = Math.max(...rows);
  return x.flatMap((column, i) =>
    Array.from({ length: rows[i] }, (_, row) => {
      const offset = (most - rows[i]) / 2; // shorter columns sit between the rows
      return [column, 0.03 + (0.94 * (row + offset)) / (most - 1)];
    })
  );
}

/* ---------- Maths helpers ---------- */

const TAU = Math.PI * 2;
const NOISE = "abcdefghijklmnopqrstuvwxyz?/#%&";
const clamp = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, k) => a + (b - a) * k;
const fract = (x) => x - Math.floor(x);
const smooth = (a, b, x) => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const ease = (t, start, length) => {
  const k = clamp((t - start) / length);
  return k * k * k * (k * (k * 6 - 15) + 10);
};
const hump = (d) => (Math.abs(d) >= 1 ? 0 : Math.cos((d * Math.PI) / 2) ** 2);

// Same tangle as the intro: three sine waves per thread.
const tangle = (h, x, s) =>
  0.24 * Math.sin(x * (5 + h.a * 7) + h.b * TAU + s * (1.2 + h.c)) +
  0.15 * Math.sin(x * (11 + h.c * 13) + h.a * TAU - s * (1.6 + h.b)) +
  0.05 * Math.sin(x * (25 + h.b * 16) + h.c * TAU + s * 2.4) +
  (h.c - 0.5) * 0.3;

/* ---------- The drawing. Plain JavaScript, no React inside. ---------- */

function createScene(ctx, fontFamily) {
  let W = 0;
  let H = 0;
  let threads = [];
  let words = [];
  let strays = [];
  let labels = []; // words that threads make room for, rebuilt every frame
  let rowGap = 0.3; // vertical space between words, as a share of the height
  const ring = { x: 0.3, y: 0.5 };

  const font = (size) => `400 ${size}px ${fontFamily}`;

  function resize(w, h) {
    W = w;
    H = h;
    let seed = 19; // fixed seed, so the picture is the same on every visit
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const phone = w < 700;
    const count = phone ? THREADS.phone : THREADS.wide;
    threads = Array.from({ length: count }, (_, i) => ({
      rank: i / (count - 1), a: rnd(), b: rnd(), c: rnd(),
    }));
    const layout = LAYOUTS.find((l) => w < l.upTo);
    const slots = slotsFor(layout);
    rowGap = (0.94 * 0.8) / (Math.max(...layout.rows) - 1);
    const scatter = (text) =>
      [...text].map((char) => ({
        char,
        dx: (rnd() - 0.5) * (phone ? 0.2 : 0.12),
        dy: (rnd() - 0.5) * 0.22,
        turn: (rnd() - 0.5) * 3,
        order: rnd(),
      }));
    words = slots.map(([x, rank], i) => {
      const [problem, result] = PAIRS[((i * 5 + 1) % slots.length) % PAIRS.length];
      return {
        x, rank, tilt: (rnd() - 0.5) * 0.24, problem, result,
        problemLetters: scatter(problem), resultLetters: scatter(result),
      };
    });
    strays = Array.from({ length: layout.letters }, () => ({
      char: NOISE[Math.floor(rnd() * NOISE.length)],
      thread: threads[Math.floor(rnd() * count)],
      x: rnd(), turn: (rnd() - 0.5) * 3, size: 0.7 + 0.4 * rnd(), alpha: 0.22 + 0.35 * rnd(),
    }));
  }

  // Straight, evenly spaced threads to the right of the ring.
  const fan = (rank, d) =>
    ring.y + (rank - 0.5) * 0.03 + (0.5 + (rank - 0.5) * 0.8 - ring.y) * smooth(0, 0.2, d);

  function threadY(thread, x, s, sorted) {
    const d = x - ring.x;
    const loose = 0.5 + tangle(thread, x, s) * 0.92;
    if (d < 0) return lerp(loose, ring.y + (loose - 0.5) * 0.02, sorted * (1 - smooth(0, 0.22, -d)));
    return lerp(loose, fan(thread.rank, d), sorted);
  }

  function addLabel(text, x, y, size, alpha, tilt, bend) {
    ctx.font = font(size);
    const width = ctx.measureText(text).width;
    const limit = rowGap * 0.49 * H;
    const label = {
      x: Math.max(width / 2 + 4, Math.min(W - width / 2 - 4, x)), y, tilt, alpha, width,
      rx: width * 0.6 + size * 0.55, ry: size * 1.15,
      span: width / 2 + size * 4, limit,
      open: Math.min(size * 1.5, limit * 0.62) * bend * clamp(alpha),
    };
    if (alpha > 0.01) labels.push(label);
    return label;
  }

  const wordsNear = (x) => labels.filter((l) => l.open && Math.abs(x - l.x) < l.span);

  // Add a point to the current path, bent around the words in `near`.
  function point(x, y, near) {
    for (const l of near) {
      const d = (x - l.x) / l.span;
      const gap = l.open * hump(d);
      const v = y - l.y;
      const away = Math.abs(v);
      const reach = Math.min(gap * 2.6, l.limit);
      if (away < reach) y = l.y + (v < 0 ? -1 : 1) * (gap + (away * (reach - gap)) / reach);
    }
    ctx.lineTo(x, y);
  }

  // Soft, feathered fade behind each word. This replaces solid boxes.
  function clearBehindWords() {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    for (const l of labels) {
      const a = Math.min(1, l.alpha);
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.tilt);
      ctx.scale(l.rx, l.ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.12);
      g.addColorStop(0, `rgba(0,0,0,${a})`);
      g.addColorStop(0.62, `rgba(0,0,0,${0.94 * a})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 1.12, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 1 in open space, 0 on top of a word. Keeps loose letters off the words.
  function openSpace(x, y) {
    let k = 1;
    for (const l of labels) {
      const r = Math.hypot((x - l.x) / l.rx, (y - l.y) / l.ry);
      k = Math.min(k, smooth(1, 1.5, r) + (1 - Math.min(1, l.alpha)));
    }
    return clamp(k);
  }

  function drawLetter(char, x, y, turn, size, alpha, color) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.font = font(size);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.fillText(char, 0, 0);
    ctx.restore();
  }

  function drawRing(x, y, r, alpha) {
    if (alpha <= 0) return;
    const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 2.1);
    g.addColorStop(0, `rgba(${GLOW},0)`);
    g.addColorStop(0.3, `rgba(${GLOW},${0.32 * alpha})`);
    g.addColorStop(1, `rgba(${GLOW},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.1, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(${RING},${alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
  }

  /**
   * t: seconds since the graphic first came into view
   * dt: seconds since the last frame
   * pointer: [x, y] from 0 to 1, or null when nobody is moving the ring
   */
  function draw(t, dt, pointer) {
    const s = t * 0.5;
    const visible = smooth(0, 0.7, t);
    const sorted = ease(t, 0.9, 1.6); // starts as pure tangle, then the ring takes over
    const steps = W < 700 ? 90 : 170;

    const targetX = pointer ? pointer[0] : 0.47 + 0.33 * Math.sin(t * DRIFT - 1.3);
    const targetY = pointer ? pointer[1] : 0.5 + 0.12 * Math.sin(t * 0.6);
    const follow = 1 - Math.exp(-dt * 5);
    ring.x += (clamp(targetX) * 0.94 + 0.02 - ring.x) * follow;
    ring.y += (clamp(targetY) * 0.7 + 0.15 - ring.y) * follow;

    ctx.clearRect(0, 0, W, H);

    // Words first, because the threads bend around them.
    const size = W < 700 ? 14 : Math.max(15.5, Math.min(20, W * 0.0138));
    labels = [];
    const placed = words.map((word) => {
      const d = word.x - ring.x;
      const progress = smooth(-0.07, 0.2, d) * sorted;
      const isProblem = progress < 0.5;
      const formed = isProblem ? 1 - smooth(0.05, 0.46, progress) : smooth(0.54, 0.95, progress);
      const rest = 0.5 + (word.rank - 0.5) * 0.8 + 0.012 * Math.sin(t * 0.7 + word.x * 9);
      const y = lerp(rest, fan(word.rank, Math.max(0, d)), smooth(0.3, 0.8, progress)) * H;
      const label = addLabel(
        isProblem ? word.problem : word.result, word.x * W, y, size,
        smooth(0.35, 1, formed) * visible, isProblem ? word.tilt * formed : 0,
        isProblem ? 0.4 * (1 - smooth(-0.12, -0.05, d)) : smooth(0.18, 0.28, d)
      );
      return { word, isProblem, formed, label };
    });

    // Threads
    ctx.globalCompositeOperation = "lighter";
    ctx.lineWidth = 1;
    const shade = ctx.createLinearGradient(0, 0, W, 0);
    for (const [stop, alpha] of [
      [0, 0.04], [0.08, 0.17], [Math.max(0.09, ring.x - 0.04), 0.22],
      [Math.min(0.9, ring.x + 0.04), 0.24], [0.93, 0.14], [1, 0.03],
    ]) shade.addColorStop(clamp(stop), `rgba(255,255,255,${alpha * visible})`);
    ctx.strokeStyle = shade;
    const near = Array.from({ length: steps + 1 }, (_, i) => wordsNear((i / steps) * W));
    for (const thread of threads) {
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) point((i / steps) * W, threadY(thread, i / steps, s, sorted) * H, near[i]);
      ctx.stroke();
    }

    // Light running along the sorted threads
    ctx.lineWidth = 1.4;
    for (const thread of threads) {
      const head = fract(t * (0.09 + 0.06 * thread.a) + thread.b);
      if (head < ring.x) continue;
      const alpha = 0.5 * (0.3 + 0.7 * thread.c) * sorted * (1 - smooth(0.9, 1, head));
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const x = head - 0.03 + (0.03 * i) / 8;
        point(x * W, threadY(thread, x, s, sorted) * H, wordsNear(x * W));
      }
      ctx.stroke();
    }

    clearBehindWords();
    ctx.globalCompositeOperation = "source-over";

    // Loose letters, only in the noise
    for (const l of strays) {
      const x = fract(l.x + t * 0.006);
      const alpha = l.alpha * visible * lerp(1, 1 - smooth(-0.05, 0.02, x - ring.x), sorted);
      if (alpha < 0.02) continue;
      const y = threadY(l.thread, x, s, sorted) * H;
      drawLetter(l.char, x * W, y, l.turn + t * 0.1, size * l.size, alpha * openSpace(x * W, y), "#8b8b94");
    }

    // Words, letter by letter, so they can fall apart and form again
    for (const { word, isProblem, formed, label } of placed) {
      let offset = -label.width / 2;
      for (const l of isProblem ? word.problemLetters : word.resultLetters) {
        ctx.font = font(size);
        const width = ctx.measureText(l.char).width;
        const along = offset + width / 2;
        offset += width;
        const k = smooth(l.order * 0.3, 0.7 + l.order * 0.3, formed);
        drawLetter(
          l.char,
          label.x + along * Math.cos(label.tilt) + l.dx * W * (1 - k),
          label.y + along * Math.sin(label.tilt) + l.dy * H * (1 - k),
          label.tilt + l.turn * (1 - k), size, visible * lerp(0.5, 1, k),
          isProblem ? PROBLEM_COLOR : k > 0.7 ? RESULT_COLOR : "#c4c4cb"
        );
      }
    }

    drawRing(ring.x * W, ring.y * H, Math.min(H * 0.075, W * 0.07), ease(t, 0.6, 0.7));
  }

  return { resize, draw };
}

/* ---------- React wrapper ---------- */

const hidden = {
  position: "absolute", width: 1, height: 1, margin: -1, padding: 0,
  overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap", border: 0,
};

export default function MoveTheRing() {
  const figureRef = useRef(null);
  const canvasRef = useRef(null);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const figure = figureRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const scene = createScene(ctx, getComputedStyle(figure).fontFamily || "sans-serif");
    const calmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let calm = calmQuery.matches;
    let pointer = null;
    let onScreen = false;
    let frame = 0;
    let last = null;
    let t = 0;
    let width = 0;
    let height = 0;

    const still = () => scene.draw(6, 10, pointer ?? [0.42, 0.5]); // one finished frame

    const loop = (now) => {
      const dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      scene.draw(t, dt, pointer);
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
    };
    const update = () => {
      if (!width) return;
      if (calm) {
        stop();
        still();
      } else if (onScreen && !document.hidden) {
        if (!frame) frame = requestAnimationFrame(loop);
      } else {
        stop();
      }
    };

    const measure = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h || (w === width && h === height)) return;
      width = w;
      height = h;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      scene.resize(w, h);
      if (calm) still();
      else scene.draw(t, 0, pointer);
      update();
    };

    const move = (event) => {
      const box = figure.getBoundingClientRect();
      pointer = [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
      setTouched(true);
      if (calm) still();
    };
    const release = () => {
      pointer = null;
    };
    const calmChanged = () => {
      calm = calmQuery.matches;
      update();
    };

    const sizeObserver = new ResizeObserver(measure);
    const viewObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    }, { threshold: 0.15 });

    sizeObserver.observe(canvas);
    viewObserver.observe(figure);
    figure.addEventListener("pointermove", move);
    figure.addEventListener("pointerdown", move);
    figure.addEventListener("pointerleave", release);
    figure.addEventListener("pointercancel", release);
    document.addEventListener("visibilitychange", update);
    calmQuery.addEventListener("change", calmChanged);
    measure();

    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive && calm && width) still();
    });

    return () => {
      alive = false;
      stop();
      sizeObserver.disconnect();
      viewObserver.disconnect();
      figure.removeEventListener("pointermove", move);
      figure.removeEventListener("pointerdown", move);
      figure.removeEventListener("pointerleave", release);
      figure.removeEventListener("pointercancel", release);
      document.removeEventListener("visibilitychange", update);
      calmQuery.removeEventListener("change", calmChanged);
    };
  }, []);

  return (
    <figure
      ref={figureRef}
      style={{ position: "relative", width: "100%", margin: 0, background: BACKGROUND, touchAction: "pan-y", cursor: "none", userSelect: "none" }}
    >
      <canvas ref={canvasRef} aria-hidden="true" style={{ display: "block", width: "100%", height: HEIGHT }} />
      <figcaption style={hidden}>
        Business problems and the results I turn them into:{" "}
        {PAIRS.map(([problem, result]) => `${problem} to ${result}`).join(", ")}.
      </figcaption>
      <span
        aria-hidden="true"
        style={{
          position: "absolute", right: 24, bottom: 6, fontSize: 14, color: "#8a8a93",
          pointerEvents: "none", opacity: touched ? 0 : 1, transition: "opacity 0.6s",
        }}
      >
        {HINT}
      </span>
    </figure>
  );
}
