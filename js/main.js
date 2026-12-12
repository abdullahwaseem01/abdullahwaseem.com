(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.addEventListener('load', () => requestAnimationFrame(() => root.classList.add('is-loaded')));
  setTimeout(() => root.classList.add('is-loaded'), 1200);

  /* Nav hides on scroll down, returns on scroll up */
  const nav = document.getElementById('nav');
  let lastY = window.scrollY;

  /* Mobile menu */
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('menu');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* Reveal on scroll */
  const revealTargets = document.querySelectorAll('.card, .case__body, .case__facts, .case__uses, .row, .edu, .about__top, .skills__col, .head, .footer__grid');
  revealTargets.forEach((el) => el.setAttribute('data-reveal', ''));
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-in'));
  }

  /* Statement lights up word by word as you scroll */
  const statement = document.querySelector('[data-words]');
  const words = [];
  if (statement) {
    const text = statement.textContent.trim().split(/\s+/);
    statement.setAttribute('aria-label', statement.textContent.trim());
    statement.textContent = '';
    text.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = word;
      statement.appendChild(span);
      if (i < text.length - 1) statement.appendChild(document.createTextNode(' '));
      words.push(span);
    });
  }

  const reel = document.getElementById('reel');

  const onScroll = () => {
    const y = window.scrollY;
    const vh = window.innerHeight;

    if (!menu.hidden) return;
    nav.classList.toggle('is-hidden', y > lastY && y > 200);
    lastY = y;

    if (reel && !reduce) {
      const r = reel.getBoundingClientRect();
      const p = Math.min(Math.max((vh - r.top) / (vh * 0.9), 0), 1);
      reel.style.setProperty('--s', (0.94 + p * 0.06).toFixed(4));
    }

    if (statement && !reduce) {
      const r = statement.getBoundingClientRect();
      const p = Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0), 1);
      const count = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < count));
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* Custom cursor */
  const cursor = document.querySelector('.cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root.classList.add('has-cursor');
    let x = 0, y = 0, cx = 0, cy = 0;
    window.addEventListener('mousemove', (e) => {
      x = e.clientX; y = e.clientY;
      cursor.classList.add('is-on');
    });
    document.addEventListener('mouseleave', () => cursor.classList.remove('is-on'));
    const label = cursor.querySelector('.cursor__label');
    document.querySelectorAll('.card, [data-cursor]').forEach((card) => {
      card.addEventListener('mouseenter', () => {
        label.textContent = card.dataset.cursor || 'View';
        cursor.classList.add('is-view');
      });
      card.addEventListener('mouseleave', () => cursor.classList.remove('is-view'));
    });
    const follow = () => {
      cx += (x - cx) * (reduce ? 1 : 0.2);
      cy += (y - cy) * (reduce ? 1 : 0.2);
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(follow);
    };
    follow();
  }

  /* Footer wordmark fills the full width */
  const word = document.querySelector('.footer__word');
  const fitWord = () => {
    if (!word) return;
    word.style.fontSize = '100px';
    const avail = word.parentElement.clientWidth - parseFloat(getComputedStyle(word.parentElement).paddingLeft) * 2;
    word.style.fontSize = `${(100 * avail / word.scrollWidth).toFixed(2)}px`;
  };
  fitWord();
  window.addEventListener('resize', fitWord);
  if (document.fonts) document.fonts.ready.then(fitWord);

  /* Toronto clock */
  const clock = document.getElementById('clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-CA', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Toronto' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 10000);
  }

  /* Dot matrix digits for the image search card */
  const FONT = {
    0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110',
    2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110',
    4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110',
    6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000',
    8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100'
  };
  const digitsBox = document.getElementById('digits');
  if (digitsBox) {
    const cells = [];
    for (let d = 0; d < 6; d++) {
      const digit = document.createElement('div');
      digit.className = 'digit';
      const row = [];
      for (let i = 0; i < 35; i++) {
        const s = document.createElement('span');
        digit.appendChild(s);
        row.push(s);
      }
      cells.push(row);
      digitsBox.appendChild(digit);
    }
    const draw = (seq) => seq.forEach((n, d) => {
      const map = FONT[n];
      cells[d].forEach((s, i) => s.classList.toggle('on', map[i] === '1'));
    });
    const current = [2, 0, 2, 6, 4, 7];
    draw(current);
    if (!reduce) {
      setInterval(() => {
        current[Math.floor(Math.random() * current.length)] = Math.floor(Math.random() * 10);
        draw(current);
      }, 1400);
    }
  }

  /* Reel: an abstract grid of substations with power moving along the lines */
  const canvas = document.getElementById('reelCanvas');
  const timeEl = document.getElementById('reelTime');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, nodes = [], edges = [], pulses = [];
    let seed = 7;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    const build = () => {
      seed = 7;
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = w > h ? 9 : 5;
      const rows = w > h ? 5 : 7;
      nodes = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (rand() < 0.28) continue;
          nodes.push({
            x: (c + 0.5 + (rand() - 0.5) * 0.7) * (w / cols),
            y: (r + 0.5 + (rand() - 0.5) * 0.7) * (h / rows),
            size: rand() < 0.18 ? 5 : 2.5,
            phase: rand() * Math.PI * 2
          });
        }
      }
      edges = [];
      nodes.forEach((a, i) => {
        const near = nodes
          .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
          .filter((o) => o.j !== i)
          .sort((p, q) => p.d - q.d)
          .slice(0, 2);
        near.forEach((o) => {
          if (!edges.some((e) => (e.a === o.j && e.b === i))) edges.push({ a: i, b: o.j });
        });
      });
      pulses = edges.map(() => ({ t: rand(), speed: 0.0015 + rand() * 0.003 }));
    };

    const start = performance.now();
    const frame = (now) => {
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      const step = 28;
      for (let x = step / 2; x < w; x += step) {
        for (let y = step / 2; y < h; y += step) ctx.fillRect(x, y, 1, 1);
      }

      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      edges.forEach((e) => {
        const a = nodes[e.a], b = nodes[e.b];
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      });

      edges.forEach((e, i) => {
        const a = nodes[e.a], b = nodes[e.b], p = pulses[i];
        if (!reduce) p.t = (p.t + p.speed) % 1;
        const x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
        const rad = w < 600 ? 8 : 14;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      });

      const t = (now - start) / 1000;
      nodes.forEach((n) => {
        const glow = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(t * 1.4 + n.phase);
        ctx.fillStyle = `rgba(255,255,255,${glow.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2); ctx.fill();
        if (n.size > 3) {
          ctx.strokeStyle = 'rgba(255,255,255,0.25)';
          ctx.beginPath(); ctx.arc(n.x, n.y, n.size + 8 + glow * 4, 0, Math.PI * 2); ctx.stroke();
        }
      });

      if (timeEl) {
        const s = Math.floor(t);
        timeEl.textContent = `${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      }
      if (!reduce) requestAnimationFrame(frame);
    };

    build();
    window.addEventListener('resize', () => { build(); if (reduce) frame(performance.now()); });
    requestAnimationFrame(frame);
  }

  /* CCIM sketch: a dot map of Ontario coloured by available capacity */
  const map = document.getElementById('mapCanvas');
  if (map) {
    const mctx = map.getContext('2d');
    /* Rough outline from longitude and latitude, x squeezed for map scale */
    const ONTARIO = [
      [0.050, 0.49], [0.050, 0.27], [0.311, 0.00], [0.599, 0.11], [0.680, 0.37], [0.725, 0.33],
      [0.725, 0.62], [0.887, 0.76], [0.950, 0.78], [0.851, 0.84], [0.725, 0.85], [0.707, 0.87],
      [0.743, 0.91], [0.662, 0.93], [0.617, 1.00], [0.590, 0.98], [0.599, 0.91], [0.626, 0.77],
      [0.689, 0.82], [0.698, 0.76], [0.608, 0.71], [0.518, 0.68], [0.491, 0.59], [0.428, 0.54],
      [0.338, 0.52], [0.302, 0.56], [0.284, 0.59], [0.122, 0.55]
    ];
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = ONTARIO.length - 1; i < ONTARIO.length; j = i++) {
        const [xi, yi] = ONTARIO[i], [xj, yj] = ONTARIO[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const COLORS = ['232,87,58', '242,201,76', '126,224,129'];
    let mw = 0, mh = 0, dots = [], mouse = { x: -999, y: -999 };
    let mseed = 11;
    const mrand = () => { mseed = (mseed * 16807) % 2147483647; return (mseed - 1) / 2147483646; };

    const buildMap = () => {
      mseed = 11;
      const rect = map.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      mw = rect.width; mh = rect.height;
      map.width = mw * ratio; map.height = mh * ratio;
      mctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const size = Math.min(mw * 0.9, mh * 0.86);
      const ox = (mw - size) / 2, oy = (mh - size) / 2 - mh * 0.03;
      const step = Math.max(size / 70, 5);
      dots = [];
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          const nx = x / size, ny = y / size;
          if (!inside(nx, ny)) continue;
          const south = ny > 0.66 && nx > 0.5;
          if (!south && mrand() < 0.72) continue;
          const wave = Math.sin(nx * 9) + Math.cos(ny * 11) + Math.sin((nx + ny) * 6);
          const score = wave + (mrand() - 0.5) * 1.6;
          const level = score > 0.6 ? 2 : score > -0.6 ? 1 : 0;
          dots.push({ x: ox + x, y: oy + y, level, r: south ? step * 0.28 : step * 0.22, phase: mrand() * 6.28 });
        }
      }
    };

    map.parentElement.addEventListener('mousemove', (e) => {
      const r = map.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    map.parentElement.addEventListener('mouseleave', () => { mouse = { x: -999, y: -999 }; });

    let visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(map);
    }

    const drawMap = (now) => {
      if (visible) {
        const t = now / 1000;
        mctx.clearRect(0, 0, mw, mh);
        dots.forEach((d) => {
          const near = Math.max(0, 1 - Math.hypot(d.x - mouse.x, d.y - mouse.y) / 120);
          const a = reduce ? 0.9 : 0.55 + 0.35 * Math.sin(t * 1.2 + d.phase) + near * 0.4;
          mctx.fillStyle = `rgba(${COLORS[d.level]},${Math.min(a, 1).toFixed(3)})`;
          mctx.beginPath();
          mctx.arc(d.x, d.y, d.r * (1 + near * 1.2), 0, Math.PI * 2);
          mctx.fill();
        });
      }
      if (!reduce) requestAnimationFrame(drawMap);
    };
    buildMap();
    window.addEventListener('resize', () => { buildMap(); if (reduce) drawMap(performance.now()); });
    requestAnimationFrame(drawMap);
  }

  /* Reliability targets: SAIFI and SAIDI improvement targets per distributor, by peer group */
  const targets = document.getElementById('targets');
  if (targets) {
    const GROUPS = [
      [[0.25, 0], [0, 0.5], [0.25, 0]],
      [[0, 0.25], [1, 0.25], [0.5, 0]],
      [[0, 0], [0, 0], [1.5, 2], [0, 0], [2, 1], [0.5, 0.5], [0, 0], [0.25, 0.25], [0, 1.5]],
      [[0.25, 1.5]],
      [[0, 0], [1.5, 0.25], [0.25, 0.25], [0.5, 0.5], [0.25, 0], [0, 0], [0, 1], [0, 0]],
      [[0, 0], [0.25, 0.25], [0, 0], [0, 0], [1.5, 1.5], [2, 2], [0, 0.25]],
      [[0, 0], [0.25, 2], [0, 1], [0.25, 1]],
      [[1, 0.5], [0, 0], [0, 0.25], [0.5, 0]],
      [[0, 0], [0, 0], [0, 0], [2, 2], [0, 0], [0.25, 0.25], [0.25, 2]],
      [[0, 0], [0, 0], [0.25, 0.25], [0, 0], [0, 0.25], [0.5, 0.5], [0.25, 0.25]]
    ];
    GROUPS.forEach((group) => {
      const g = document.createElement('div');
      g.className = 'tgroup';
      g.style.setProperty('--n', group.length);
      group.forEach(([saifi, saidi]) => {
        [['tbar tbar--saifi', saifi], ['tbar', saidi]].forEach(([cls, v]) => {
          const bar = document.createElement('span');
          bar.className = cls;
          bar.style.height = `${8 + (v / 2) * 92}%`;
          g.appendChild(bar);
        });
      });
      targets.appendChild(g);
    });
  }
})();
