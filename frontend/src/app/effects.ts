interface Rocket {
  x: number;
  y: number;
  tx: number;
  ty: number;
  t: number;
  col: string;
}

interface Particle {
  x: number;
  y: number;
  dx: number;
  dy: number;
  life: number;
  col: string;
  flash?: number;
}

export interface Effects {
  burst: (x?: number, y?: number) => void;
  show: (n?: number) => void;
  destroy: () => void;
}

const HUES = ['#ff2f6d', '#ffd2a0', '#4d6bff', '#ffffff', '#b63cff', '#ff3b3b'];

/** Fireworks canvas plus floating decorations. Ported from the original demo. */
export function startEffects(cv: HTMLCanvasElement, root: HTMLElement): Effects {
  const c = cv.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let bits: Particle[] = [];
  let rockets: Rocket[] = [];
  let frame = 0;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const intervals: ReturnType<typeof setInterval>[] = [];
  const cleanups: (() => void)[] = [];
  const added: HTMLElement[] = [];

  function burst(x = 0.1 + Math.random() * 0.8, y = 0.1 + Math.random() * 0.4) {
    if (calm) return;
    rockets.push({
      x: x * cv.width + Math.random() * 80 - 40,
      y: cv.height,
      tx: x * cv.width,
      ty: y * cv.height,
      t: 0,
      col: HUES[(Math.random() * HUES.length) | 0],
    });
  }

  function explode(r: Rocket) {
    const size = (Math.min(cv.width, cv.height) / 150) * (0.7 + Math.random() * 0.6);
    for (let i = 0; i < 130; i++) {
      const a = (i / 130) * Math.PI * 2 + Math.random() * 0.05;
      const v = size * (i % 3 ? 1 : 0.6) * (0.85 + Math.random() * 0.3);
      bits.push({ x: r.tx, y: r.ty, dx: Math.cos(a) * v, dy: Math.sin(a) * v, life: 70, col: r.col });
    }
    bits.push({ x: r.tx, y: r.ty, dx: 0, dy: 0, life: 18, col: '#fff', flash: 1 });
  }

  function dot(x: number, y: number, s: number, col: string) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, s, 0, 7);
    c.fill();
  }

  function show(n = 6) {
    for (let i = 0; i < n; i++) timers.push(setTimeout(() => burst(), i * 350));
  }

  function fit() {
    cv.width = innerWidth;
    cv.height = innerHeight;
  }
  fit();
  addEventListener('resize', fit);
  cleanups.push(() => removeEventListener('resize', fit));

  function draw() {
    c.clearRect(0, 0, cv.width, cv.height);
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    rockets = rockets.filter((r) => {
      const k = ++r.t / 35;
      const e = 1 - (1 - k) * (1 - k);
      const x = r.x + (r.tx - r.x) * e;
      const y = r.y + (r.ty - r.y) * e;
      const tail = (1 - k) * 90 + 15;
      const g = c.createLinearGradient(x, y, x, y + tail);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.3, r.col);
      g.addColorStop(1, 'transparent');
      c.globalAlpha = 1;
      c.strokeStyle = g;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - (r.tx - r.x) * (1 - k) * 0.2, y + tail);
      c.stroke();
      dot(x, y, 3, '#fff');
      if (k < 1) return true;
      explode(r);
      return false;
    });
    bits = bits.filter((p) => p.life-- > 0);
    for (const p of bits) {
      p.x += p.dx;
      p.y += p.dy;
      p.dx *= 0.95;
      p.dy = p.dy * 0.95 + 0.035;
      if (p.flash) {
        c.globalAlpha = p.life / 18;
        dot(p.x, p.y, 8, '#fff');
        continue;
      }
      c.globalAlpha = Math.min(1, p.life / 45);
      c.strokeStyle = p.col;
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(p.x - p.dx * 7, p.y - p.dy * 7);
      c.lineTo(p.x, p.y);
      c.stroke();
      dot(p.x, p.y, Math.random() < 0.1 ? 2.6 : 1.4, '#fff');
    }
    frame = requestAnimationFrame(draw);
  }
  draw();

  if (!calm) {
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('span');
      s.className = 'fly';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ['🎈', '✨', '💖', '⭐', '🎊', '🏮'][i % 6];
      s.style.cssText = `left:${Math.random() * 95}%;font-size:${1 + Math.random() * 1.8}rem;animation-duration:${8 + Math.random() * 9}s;animation-delay:-${Math.random() * 15}s`;
      document.body.append(s);
      added.push(s);
    }
    intervals.push(setInterval(() => burst(), 1800));
    const onDown = (e: PointerEvent) => burst(e.clientX / innerWidth, e.clientY / innerHeight);
    addEventListener('pointerdown', onDown);
    cleanups.push(() => removeEventListener('pointerdown', onDown));

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.animate(
              [{ opacity: 0, transform: 'translateY(60px) scale(.9)' }, { opacity: 1, transform: 'none' }],
              { duration: 900, easing: 'ease-out' },
            );
            burst();
          }
        }),
      { threshold: 0.25 },
    );
    root.querySelectorAll('section').forEach((s) => io.observe(s));
    cleanups.push(() => io.disconnect());

    const rnd = Math.random;
    const bit = (text: string, x: number, y: number, frames: Keyframe[], ms: number, cls = '') => {
      const s = document.createElement('span');
      s.className = 'bit ' + cls;
      s.setAttribute('aria-hidden', 'true');
      s.textContent = text;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      document.body.append(s);
      s.animate(frames, { duration: ms, easing: 'ease-out', fill: 'forwards' }).onfinish = () => s.remove();
      added.push(s);
    };
    intervals.push(
      setInterval(
        () =>
          bit(
            ['🎉', '🔸', '🔹', '✨', '🌸'][(rnd() * 5) | 0],
            rnd() * innerWidth,
            -30,
            [
              { transform: 'none' },
              { transform: `translate(${rnd() * 80 - 40}px,${innerHeight + 60}px) rotate(540deg)` },
            ],
            4500,
          ),
        250,
      ),
    );
    intervals.push(
      setInterval(
        () =>
          bit(
            '',
            rnd() * innerWidth * 0.6,
            rnd() * innerHeight * 0.4,
            [
              { transform: 'none', opacity: 1 },
              { transform: 'translate(350px,160px)', opacity: 0 },
            ],
            1100,
            'star',
          ),
        2200,
      ),
    );
    let last = 0;
    const onMove = (e: PointerEvent) => {
      if (Date.now() - last < 60) return;
      last = Date.now();
      bit(
        '✨',
        e.clientX,
        e.clientY,
        [{ opacity: 1 }, { opacity: 0, transform: 'translateY(30px) scale(.3)' }],
        700,
      );
    };
    addEventListener('pointermove', onMove);
    cleanups.push(() => removeEventListener('pointermove', onMove));
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest('button')) return;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        bit(
          '💖',
          e.clientX,
          e.clientY,
          [
            { transform: 'scale(.4)', opacity: 1 },
            {
              transform: `translate(${Math.cos(a) * 110}px,${Math.sin(a) * 110}px) scale(1.4)`,
              opacity: 0,
            },
          ],
          900,
        );
      }
    };
    addEventListener('click', onClick);
    cleanups.push(() => removeEventListener('click', onClick));
  }

  return {
    burst,
    show,
    destroy() {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      intervals.forEach(clearInterval);
      cleanups.forEach((f) => f());
      added.forEach((s) => s.remove());
    },
  };
}
