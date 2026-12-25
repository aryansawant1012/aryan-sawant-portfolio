/* ============================================================
   Second Brain — 6 Themed 3D Floating Island Worlds
   Every design includes custom-matched surrounding elements:
   - study       : Mossy pebbles, butterflies/fireflies, twin sky waterfalls
   - japanese    : Sakura petals, floating stone lanterns, pink moon halo
   - observatory : Ringed mini-planets, constellations, shooting stars
   - lighthouse  : Circling seagulls, harbor buoys, ocean foam waves
   - desert      : Drifting golden sand motes, floating sandstone pillars, warm mirage
   - frost       : Aurora Borealis curtains, drifting snowflakes, orbiting ice shards
   Optimized: cached bgCanvas per design/theme, auto-pause when hidden/modal
   ============================================================ */

(function (global) {
  'use strict';

  const CATEGORY_META = {
    'Projects':       { color: '#60a5fa', icon: '◈' },
    'Research':       { color: '#f472b6', icon: '◉' },
    'Ideas':          { color: '#fbbf24', icon: '✦' },
    'Conversations':  { color: '#34d399', icon: '◌' },
    'Reflections':    { color: '#c084fc', icon: '☾' },
    'Knowledge Base': { color: '#38bdf8', icon: '▣' }
  };

  const DESIGNS = {
    study:       { label: 'Study',       icon: '🏝', ring: '#fef08a' },
    japanese:    { label: 'Zen Sakura',  icon: '⛩', ring: '#fbcfe8' },
    observatory: { label: 'Observatory', icon: '🔭', ring: '#fde047' },
    lighthouse:  { label: 'Lighthouse',  icon: '🗼', ring: '#7dd3fc' },
    desert:      { label: 'Oasis',       icon: '🏜', ring: '#fbbf24' },
    frost:       { label: 'Glacier',     icon: '❄', ring: '#67e8f9' }
  };

  const PRESETS = {
    room:    { yaw: -0.68, pitch: 0.44, zoom: 2.02, panX: 0, panY: 32, panZ: 0 },
    island:  { yaw: -0.72, pitch: 0.42, zoom: 1.06, panX: 0, panY: -6, panZ: 0 },
    mindmap: { yaw: -0.45, pitch: 0.30, zoom: 0.66, panX: 0, panY: 0,  panZ: 0 }
  };

  const hexCache = new Map();
  function hexToRgb(hex) {
    let v = hexCache.get(hex);
    if (v) return v;
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    hexCache.set(hex, v);
    return v;
  }
  function shadeHex(hex, f, a = 1) {
    const [r, g, b] = hexToRgb(hex);
    const rr = Math.min(255, Math.max(0, (r * f) | 0));
    const gg = Math.min(255, Math.max(0, (g * f) | 0));
    const bb = Math.min(255, Math.max(0, (b * f) | 0));
    return a < 1 ? `rgba(${rr},${gg},${bb},${a})` : `rgb(${rr},${gg},${bb})`;
  }
  function normalOf(a, b, c) {
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
    const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    return { x: nx / len, y: ny / len, z: nz / len };
  }
  function lightFactor(n, isDay) {
    const dot = Math.max(0, n.x * -0.45 + n.y * 0.78 + n.z * 0.43);
    const val = (isDay ? 0.56 : 0.38) + dot * (isDay ? 0.58 : 0.62);
    return val > 1.22 ? 1.22 : val;
  }

  // Precomputed 14-sided island geometry
  const SIDES = 14;
  function buildRing(y, rMul, seed) {
    const arr = new Array(SIDES);
    for (let i = 0; i < SIDES; i++) {
      const a = (i / SIDES) * Math.PI * 2;
      const r = (152 + Math.sin(i * 2.1 + seed) * 14) * rMul;
      arr[i] = { x: Math.cos(a) * r, y, z: Math.sin(a) * r * 0.94 };
    }
    return arr;
  }
  const RING_TOP = buildRing(-4, 1.0, 0);
  const RING_MID = buildRing(-68, 0.66, 1.0);
  const RING_GRASS_B = RING_TOP.map(p => ({ x: p.x * 1.04, y: -7, z: p.z * 1.04 }));
  const RING_GRASS_T = RING_TOP.map(p => ({ x: p.x * 1.04, y: 13, z: p.z * 1.04 }));
  const TIP_W = { x: 0, y: -164, z: 0 };
  const NORM_UPPER = RING_TOP.map((a, i) => normalOf(a, RING_TOP[(i + 1) % SIDES], RING_MID[(i + 1) % SIDES]));
  const NORM_LOWER = RING_MID.map((a, i) => normalOf(a, RING_MID[(i + 1) % SIDES], TIP_W));

  class SecondBrain3D {
    constructor(canvas, labelsLayer, tooltipEl, callbacks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.bgCanvas = document.createElement('canvas');
      this.bgCtx = this.bgCanvas.getContext('2d');
      this.bgDirty = true;

      this.labelsLayer = labelsLayer;
      this.tooltipEl = tooltipEl;
      this.cb = callbacks;

      this.theme = 'dark';
      this.design = 'study';
      this.showLabels = true;
      this.autoFloat = true;
      this.paused = false;
      this.activeCategory = 'All';
      this.searchQuery = '';
      this.selectedNodeId = null;
      this.hoveredNode = null;

      this.cam = { ...PRESETS.island };
      this.target = { ...PRESETS.island };
      this.velYaw = 0; this.velPitch = 0;
      this.dragging = false; this.moved = false; this.lastPtr = null;
      this.keys = new Set();

      this.time = 0;
      this.clockSec = -1; this.clockH = 0; this.clockM = 0;
      this.W = 0; this.H = 0; this.dpr = 1;

      this.nodes = []; this.edges = []; this.nodeById = new Map(); this.labelEls = new Map();

      // Shared lightweight particle pools
      this.stars = Array.from({ length: 120 }, (_, i) => ({
        x: Math.random(), y: Math.random(), r: i % 14 === 0 ? 1.8 : Math.random() * 1.0 + 0.35,
        phase: Math.random() * Math.PI * 2,
        col: ['#ffffff', '#c4b5fd', '#bae6fd', '#fde68a', '#fbcfe8'][i % 5]
      }));
      this.waterfallDrops = Array.from({ length: 28 }, (_, i) => ({
        side: i % 2 === 0 ? 0 : 1, t: Math.random(), speed: 0.42 + Math.random() * 0.35, off: (Math.random() - 0.5) * 12
      }));
      this.smoke = Array.from({ length: 6 }, (_, i) => ({ t: i / 6, d: (Math.random() - 0.5) * 14 }));
      this.ambient = Array.from({ length: 26 }, (_, i) => ({
        a: (i / 26) * Math.PI * 2, r: 105 + (i % 5) * 28,
        y: -40 + (i % 7) * 32, t: Math.random(), spd: 0.14 + (i % 4) * 0.06
      }));

      this.bindEvents();
      this.resize();
      this.raf = null;
      this.startLoop();
    }

    startLoop() {
      if (this.raf || this.paused || document.hidden) return;
      this.lastNow = performance.now();
      const tick = (now) => {
        if (this.paused || document.hidden) { this.raf = null; return; }
        this.loop(now);
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }

    setPaused(v) { this.paused = !!v; if (!this.paused) this.startLoop(); }
    setTheme(theme) { if (this.theme !== theme) { this.theme = theme; this.bgDirty = true; } }
    setDesign(design) { if (DESIGNS[design] && this.design !== design) { this.design = design; this.bgDirty = true; } }
    setShowLabels(v) { this.showLabels = v; if (!v) { this.labelsLayer.innerHTML = ''; this.labelEls.clear(); } else this.rebuildLabelEls(); }
    setAutoFloat(v) { this.autoFloat = v; }
    setActiveCategory(c) { this.activeCategory = c || 'All'; }
    setSearchQuery(q) { this.searchQuery = (q || '').toLowerCase().trim(); }
    setSelectedNode(id) { this.selectedNodeId = id; }
    setPreset(name) { this.target = { ...(PRESETS[name] || PRESETS.island) }; this.velYaw = 0; this.velPitch = 0; }
    focusNode(id) {
      const n = this.nodeById.get(id); if (!n) return;
      this.selectedNodeId = n.id;
      this.target.yaw = Math.atan2(-n.bx, n.bz) * 0.35 - 0.55;
      this.target.zoom = Math.max(this.target.zoom, 0.94);
    }

    syncData(notes, edges) {
      const cats = Object.keys(CATEGORY_META);
      const anchors = [[0,128,0],[-68,122,-68],[68,122,-68],[68,122,68],[-68,122,68],[0,-164,0],[-130,10,48],[130,10,-36]];
      this.nodes = notes.map((n, i) => {
        const catIdx = Math.max(0, cats.indexOf(n.category));
        let bx, by, bz;
        if (i === 0 && n.pinned) { bx = 6; by = 196; bz = -6; }
        else {
          const ring = i < 8 ? 0 : 1, angle = (catIdx / cats.length) * Math.PI * 2 + (i * 0.72) + ring * 0.5;
          const dist = ring === 0 ? (228 + (i % 3) * 44) : (325 + (i % 4) * 35);
          bx = Math.cos(angle) * dist; bz = Math.sin(angle) * dist * 0.85;
          by = 48 + Math.sin(i * 1.9 + catIdx) * 92 + (n.category === 'Reflections' ? -44 : 18);
        }
        return {
          id: n.id, title: n.title || 'Untitled',
          category: CATEGORY_META[n.category] ? n.category : 'Knowledge Base',
          source: n.source || '', pinned: !!n.pinned,
          bx, by, bz, anchor: (i === 0 && n.pinned) ? [0, 130, 0] : anchors[i % anchors.length],
          phase: i * 1.37, sx: 0, sy: 0, scale: 1, pz: 0, hasDandelion: (i === 1),
          searchBlob: `${n.title} ${n.source || ''} ${n.category} ${(n.tags || []).join(' ')}`.toLowerCase(),
          _lx: -9999, _ly: -9999, _lo: -1, _ls: false
        };
      });
      this.nodeById = new Map(this.nodes.map(n => [n.id, n]));
      this.edges = (edges || []).map(e => ({ a: this.nodeById.get(e.from), b: this.nodeById.get(e.to) })).filter(e => e.a && e.b);
      if (this.showLabels) this.rebuildLabelEls();
    }

    rebuildLabelEls() {
      const valid = new Set(this.nodes.map(n => n.id));
      for (const [id, el] of this.labelEls.entries()) if (!valid.has(id)) { el.remove(); this.labelEls.delete(id); }
      this.nodes.forEach(n => {
        const m = CATEGORY_META[n.category];
        let el = this.labelEls.get(n.id);
        if (!el) {
          el = document.createElement('button'); el.className = 'node-pill';
          el.addEventListener('click', (e) => { e.stopPropagation(); if (this.cb.onSelectNode) this.cb.onSelectNode(n.id); });
          this.labelsLayer.appendChild(el); this.labelEls.set(n.id, el);
        }
        el.style.setProperty('--node-color', m.color);
        el.innerHTML = `<span>${m.icon}</span><span>[${this.esc((n.source ? n.source + ' · ' : '') + n.title)}]</span>`;
        el.classList.toggle('featured', n.pinned);
        n._lx = -9999;
      });
    }

    esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

    resize() {
      this.dpr = Math.min(1.75, window.devicePixelRatio || 1);
      this.W = window.innerWidth; this.H = window.innerHeight;
      this.canvas.width = Math.floor(this.W * this.dpr); this.canvas.height = Math.floor(this.H * this.dpr);
      this.bgCanvas.width = this.canvas.width; this.bgCanvas.height = this.canvas.height;
      this.bgDirty = true;
    }

    // Custom atmospheric backdrop cached once per design + theme!
    rebuildBackgroundCache() {
      const ctx = this.bgCtx, W = this.W, H = this.H, isDay = this.theme === 'light', d = this.design;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      const palettes = {
        study:       { d0: '#f5f0e3', d1: '#dcd3be', n0: '#12152a', n1: '#030307', b: ['#a78bfa','#60a5fa','#fde68a'] },
        japanese:    { d0: '#faf0f3', d1: '#e6d3d8', n0: '#231126', n1: '#07040b', b: ['#f472b6','#fb7185','#fda4af'] },
        observatory: { d0: '#edf2f8', d1: '#d0dae6', n0: '#0d1a33', n1: '#02050d', b: ['#60a5fa','#fbbf24','#818cf8'] },
        lighthouse:  { d0: '#eaf5f8', d1: '#c6dce4', n0: '#0a1f2e', n1: '#02070c', b: ['#38bdf8','#2dd4bf','#fde047'] },
        desert:      { d0: '#fcf2df', d1: '#e4cca6', n0: '#2a1a10', n1: '#0a0604', b: ['#f59e0b','#fb923c','#2dd4bf'] },
        frost:       { d0: '#eef7fc', d1: '#cbe0ec', n0: '#091f2c', n1: '#02080d', b: ['#67e8f9','#34d399','#a78bfa'] }
      };
      const p = palettes[d] || palettes.study;
      const g = ctx.createRadialGradient(W * 0.5, H * 0.44, 30, W * 0.5, H * 0.5, Math.max(W, H) * 0.82);
      g.addColorStop(0, isDay ? p.d0 : p.n0); g.addColorStop(1, isDay ? p.d1 : p.n1);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      if (isDay) {
        for (let i = 0; i < 65; i++) {
          ctx.fillStyle = `rgba(70,56,40,${0.03 + Math.random() * 0.1})`;
          ctx.beginPath(); ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 1.1 + 0.3, 0, Math.PI * 2); ctx.fill();
        }
        // Design-specific Day sky element
        if (d === 'japanese') {
          ctx.fillStyle = 'rgba(244,114,182,0.22)'; ctx.beginPath(); ctx.arc(W * 0.72, H * 0.24, Math.min(W, H) * 0.12, 0, Math.PI * 2); ctx.fill();
        } else if (d === 'desert') {
          const sg = ctx.createRadialGradient(W * 0.72, H * 0.22, 8, W * 0.72, H * 0.22, 140);
          sg.addColorStop(0, 'rgba(251,191,36,0.55)'); sg.addColorStop(1, 'transparent');
          ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
        } else if (d === 'study' || d === 'lighthouse') {
          for (let i = 0; i < 4; i++) {
            const cx = (0.14 + i * 0.25) * W, cy = (0.15 + (i % 2) * 0.1) * H;
            ctx.fillStyle = 'rgba(255,255,255,0.48)';
            ctx.beginPath(); ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else {
        // Soft themed nebula bokeh
        for (let i = 0; i < 20; i++) {
          const bx = Math.random() * W, by = Math.random() * H, br = 22 + Math.random() * 48;
          const bg = ctx.createRadialGradient(bx, by, 1, bx, by, br);
          bg.addColorStop(0, p.b[i % p.b.length]); bg.addColorStop(1, 'transparent');
          ctx.globalAlpha = 0.06; ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (d === 'japanese') {
          // Pale sakura moon behind shrine
          const mg = ctx.createRadialGradient(W * 0.72, H * 0.24, 10, W * 0.72, H * 0.24, 110);
          mg.addColorStop(0, 'rgba(253,242,248,0.42)'); mg.addColorStop(0.55, 'rgba(244,114,182,0.16)'); mg.addColorStop(1, 'transparent');
          ctx.fillStyle = mg; ctx.fillRect(0, 0, W, H);
        } else if (d === 'observatory') {
          // Faint constellation lines connecting random sky anchors
          ctx.strokeStyle = 'rgba(147,197,253,0.16)'; ctx.lineWidth = 0.8;
          for (let i = 0; i < 4; i++) {
            const sx = (0.1 + i * 0.24) * W, sy = (0.18 + (i % 2) * 0.14) * H;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 48, sy - 22); ctx.lineTo(sx + 92, sy + 14); ctx.stroke();
          }
        } else if (d === 'desert') {
          // Warm amber horizon glow
          const hg = ctx.createRadialGradient(W * 0.5, H * 0.85, 20, W * 0.5, H * 0.85, W * 0.55);
          hg.addColorStop(0, 'rgba(245,158,11,0.18)'); hg.addColorStop(1, 'transparent');
          ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
        }
      }
      this.bgDirty = false;
    }

    bindEvents() {
      const c = this.canvas;
      window.addEventListener('resize', () => this.resize());
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.startLoop(); });

      c.addEventListener('pointerdown', (e) => {
        this.dragging = true; this.moved = false;
        this.lastPtr = { x: e.clientX, y: e.clientY }; this.velYaw = 0; this.velPitch = 0;
        c.setPointerCapture(e.pointerId);
      });
      c.addEventListener('pointermove', (e) => {
        if (this.dragging && this.lastPtr) {
          const dx = e.clientX - this.lastPtr.x, dy = e.clientY - this.lastPtr.y;
          if (Math.hypot(dx, dy) > 2) this.moved = true;
          this.target.yaw += dx * 0.0068;
          this.target.pitch = Math.max(-0.3, Math.min(1.24, this.target.pitch + dy * 0.0058));
          this.velYaw = dx * 0.0018; this.velPitch = dy * 0.0014;
          this.lastPtr = { x: e.clientX, y: e.clientY };
          this.tooltipEl.style.display = 'none'; return;
        }
        const hit = this.hitNode(e.clientX, e.clientY);
        this.hoveredNode = hit; c.style.cursor = hit ? 'pointer' : 'grab';
        if (hit) {
          const m = CATEGORY_META[hit.category];
          this.tooltipEl.style.display = 'block';
          this.tooltipEl.style.left = `${Math.min(this.W - 245, e.clientX + 14)}px`;
          this.tooltipEl.style.top = `${Math.max(14, e.clientY - 12)}px`;
          this.tooltipEl.innerHTML = `<strong style="color:${m.color};">${m.icon} ${this.esc(hit.title)}</strong><div style="opacity:.75;font-size:11px;">${this.esc(hit.category)}</div>`;
        } else this.tooltipEl.style.display = 'none';
      });
      c.addEventListener('pointerup', (e) => {
        if (!this.moved) { const h = this.hitNode(e.clientX, e.clientY); if (h && this.cb.onSelectNode) this.cb.onSelectNode(h.id); }
        this.dragging = false; this.lastPtr = null;
        if (c.hasPointerCapture(e.pointerId)) c.releasePointerCapture(e.pointerId);
      });
      c.addEventListener('wheel', (e) => { e.preventDefault(); this.target.zoom = Math.max(0.42, Math.min(2.8, this.target.zoom * (e.deltaY < 0 ? 1.09 : 0.91))); }, { passive: false });
      window.addEventListener('keydown', (e) => {
        const tag = (e.target?.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        this.keys.add(e.key.toLowerCase());
      });
      window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    }

    hitNode(x, y) {
      let best = null, bestZ = Infinity;
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        if (n.pz < bestZ && Math.hypot(n.sx - x, n.sy - y) <= Math.max(15, 22 * n.scale)) { best = n; bestZ = n.pz; }
      }
      return best;
    }

    makeProjector(bobY) {
      const cosY = Math.cos(this.cam.yaw), sinY = Math.sin(this.cam.yaw);
      const cosP = Math.cos(this.cam.pitch), sinP = Math.sin(this.cam.pitch);
      const fov = 780 * this.cam.zoom, cx = this.W * 0.5 + this.cam.panX, cy = this.H * 0.5 + this.cam.panY, pzOff = this.cam.panZ;
      return (x, y, z, applyBob = true) => {
        const wy = y + (applyBob ? bobY : 0) + pzOff;
        const x1 = x * cosY - z * sinY, z1 = x * sinY + z * cosY;
        const y2 = wy * cosP - z1 * sinP, z2 = wy * sinP + z1 * cosP;
        const d = 780 - z2, scale = d > 60 ? fov / d : 0.05;
        return { sx: cx + x1 * scale, sy: cy - y2 * scale, scale, pz: -z2 };
      };
    }

    loop(now) {
      const dt = Math.min(0.05, (now - (this.lastNow || now)) / 1000);
      this.lastNow = now; this.time += dt;
      const sec = this.time | 0;
      if (sec !== this.clockSec) {
        this.clockSec = sec; const d = new Date();
        this.clockH = ((d.getHours() % 12) + d.getMinutes() / 60) / 12 * Math.PI * 2 - Math.PI / 2;
        this.clockM = d.getMinutes() / 60 * Math.PI * 2 - Math.PI / 2;
      }
      if (this.keys.has('w') || this.keys.has('arrowup'))    this.target.zoom = Math.min(2.8, this.target.zoom + dt * 0.9);
      if (this.keys.has('s') || this.keys.has('arrowdown'))  this.target.zoom = Math.max(0.42, this.target.zoom - dt * 0.9);
      if (this.keys.has('a') || this.keys.has('arrowleft'))  this.target.yaw += dt * 1.15;
      if (this.keys.has('d') || this.keys.has('arrowright')) this.target.yaw -= dt * 1.15;
      if (this.keys.has('q')) this.target.panY += 220 * dt;
      if (this.keys.has('e')) this.target.panY -= 220 * dt;
      if (!this.dragging) {
        if (this.autoFloat && !this.hoveredNode) this.target.yaw += dt * 0.045;
        this.target.yaw += this.velYaw;
        this.target.pitch = Math.max(-0.3, Math.min(1.24, this.target.pitch + this.velPitch));
        this.velYaw *= 0.92; this.velPitch *= 0.92;
      }
      const l = 1 - Math.pow(0.001, dt);
      this.cam.yaw += (this.target.yaw - this.cam.yaw) * l;
      this.cam.pitch += (this.target.pitch - this.cam.pitch) * l;
      this.cam.zoom += (this.target.zoom - this.cam.zoom) * l;
      this.cam.panX += (this.target.panX - this.cam.panX) * l;
      this.cam.panY += (this.target.panY - this.cam.panY) * l;
      this.cam.panZ += (this.target.panZ - this.cam.panZ) * l;
      this.render();
    }

    poly(pts, fill, stroke = null, lw = 1) {
      const ctx = this.ctx; ctx.beginPath(); ctx.moveTo(pts[0].sx, pts[0].sy);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
    }

    litBox(proj, x, y, z, w, h, d, hex, isDay, stroke = null, lw = 0.8, topHex = null) {
      const v = [proj(x,y,z), proj(x+w,y,z), proj(x+w,y,z+d), proj(x,y,z+d), proj(x,y+h,z), proj(x+w,y+h,z), proj(x+w,y+h,z+d), proj(x,y+h,z+d)];
      const fs = [
        { idx:[0,1,5,4], n:{x:0,y:0,z:-1} }, { idx:[2,3,7,6], n:{x:0,y:0,z:1} },
        { idx:[1,2,6,5], n:{x:1,y:0,z:0} },  { idx:[3,0,4,7], n:{x:-1,y:0,z:0} },
        { idx:[4,5,6,7], n:{x:0,y:1,z:0}, top:true }
      ];
      fs.forEach(f => { f.z = (v[f.idx[0]].pz+v[f.idx[1]].pz+v[f.idx[2]].pz+v[f.idx[3]].pz)*0.25; });
      fs.sort((a,b) => b.z - a.z);
      for (let i = 0; i < fs.length; i++) {
        const f = fs[i];
        this.poly([v[f.idx[0]],v[f.idx[1]],v[f.idx[2]],v[f.idx[3]]], f.top && topHex ? topHex : shadeHex(hex, lightFactor(f.n, isDay)), stroke, lw);
      }
    }

    render() {
      if (this.bgDirty) this.rebuildBackgroundCache();
      const ctx = this.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(this.bgCanvas, 0, 0);
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      const isDay = this.theme === 'light', d = this.design;
      if (!isDay) {
        const t2 = this.time * 2;
        for (let i = 0; i < this.stars.length; i++) {
          const st = this.stars[i];
          ctx.globalAlpha = 0.24 + 0.55 * (0.5 + 0.5 * Math.sin(t2 + st.phase));
          ctx.fillStyle = st.col; ctx.fillRect(st.x * this.W, st.y * this.H, st.r, st.r);
        }
        ctx.globalAlpha = 1;
      }

      // Themed Aurora Borealis curtain behind Frost Glacier in Night mode!
      if (d === 'frost' && !isDay) {
        ctx.save(); ctx.globalAlpha = 0.22;
        for (let k = 0; k < 2; k++) {
          const ag = ctx.createLinearGradient(0, this.H * 0.08, 0, this.H * 0.45);
          ag.addColorStop(0, 'transparent'); ag.addColorStop(0.5, k === 0 ? '#34d399' : '#22d3ee'); ag.addColorStop(1, 'transparent');
          ctx.fillStyle = ag; ctx.beginPath(); ctx.moveTo(0, this.H * 0.22);
          for (let x = 0; x <= this.W; x += 60) {
            ctx.lineTo(x, this.H * (0.2 + k * 0.06) + Math.sin(x * 0.008 + this.time * 0.7 + k * 2) * 28);
          }
          ctx.lineTo(this.W, this.H * 0.46); ctx.lineTo(0, this.H * 0.46); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      const bobY = this.autoFloat ? Math.sin(this.time * 1.1) * 6 : 0;
      const proj = this.makeProjector(bobY);

      // Themed Lower Reflection Pool / Shadow
      const pc = proj(0, -206, 0, false);
      const poolCols = {
        study: isDay ? '#2e57b8' : 'rgba(56,189,248,0.16)',
        japanese: isDay ? '#3f8f7e' : 'rgba(244,114,182,0.18)',
        observatory: isDay ? '#4c6fa8' : 'rgba(253,224,71,0.14)',
        lighthouse: isDay ? '#2382a6' : 'rgba(56,189,248,0.22)',
        desert: isDay ? '#c9934c' : 'rgba(245,158,11,0.18)',
        frost: isDay ? '#7cc4e0' : 'rgba(103,232,249,0.24)'
      };
      ctx.beginPath(); ctx.ellipse(pc.sx, pc.sy, 94 * pc.scale, 18 * pc.scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = poolCols[d] || poolCols.study; ctx.fill();
      if (d === 'observatory' || d === 'lighthouse' || d === 'frost') {
        const ph = (this.time * 0.45) % 1;
        ctx.strokeStyle = isDay ? 'rgba(255,255,255,0.6)' : DESIGNS[d].ring;
        ctx.globalAlpha = (1 - ph) * 0.5; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(pc.sx, pc.sy, (45 + ph * 68) * pc.scale, (9 + ph * 14) * pc.scale, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Project nodes + filaments
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        const p = proj(n.bx, n.by + Math.sin(this.time * 1.35 + n.phase) * 7, n.bz, false);
        n.sx = p.sx; n.sy = p.sy; n.scale = p.scale; n.pz = p.pz;
      }
      this.drawFilaments(proj, isDay);

      // Themed Island Rock Base Palettes
      const palMap = {
        study:       { r1Day:'#9a6e4a', r2Day:'#71513b', r1N:'#3a2b23', r2N:'#211c20', grassDay:'#7ec372', grassN:'#163b27', lipDay:'#6d4a30', lipN:'#1b2b22', rimN:'rgba(52,211,153,0.35)' },
        japanese:    { r1Day:'#8d7d6e', r2Day:'#685b52', r1N:'#2b292e', r2N:'#1a191f', grassDay:'#6fb16b', grassN:'#173a2c', lipDay:'#5d4a3a', lipN:'#1b2620', rimN:'rgba(244,114,182,0.32)' },
        observatory: { r1Day:'#8e8a84', r2Day:'#676460', r1N:'#2d303c', r2N:'#1b1d28', grassDay:'#78ad7a', grassN:'#16352e', lipDay:'#686259', lipN:'#212633', rimN:'rgba(125,211,252,0.32)' },
        lighthouse:  { r1Day:'#8b8378', r2Day:'#615b54', r1N:'#2b2e38', r2N:'#191b24', grassDay:'#83ba72', grassN:'#173a32', lipDay:'#695b48', lipN:'#1e282e', rimN:'rgba(56,189,248,0.36)' },
        desert:      { r1Day:'#d4a36a', r2Day:'#a87544', r1N:'#593b22', r2N:'#362212', grassDay:'#ebd09b', grassN:'#705330', lipDay:'#c28f52', lipN:'#4a321d', rimN:'rgba(251,191,36,0.38)' },
        frost:       { r1Day:'#88b2cc', r2Day:'#527b96', r1N:'#1e3a52', r2N:'#102233', grassDay:'#eaf6fc', grassN:'#b8dceb', lipDay:'#b0d7eb', lipN:'#3b6a85', rimN:'rgba(103,232,249,0.55)' }
      };
      this.drawIslandBase(proj, isDay, palMap[d] || palMap.study);

      // Themed Main Architecture + Related Surrounding Elements!
      if (d === 'japanese') { this.drawZenSakura(proj, isDay); this.drawSurroundingsZen(proj, isDay); }
      else if (d === 'observatory') { this.drawObservatory(proj, isDay); this.drawSurroundingsObservatory(proj, isDay); }
      else if (d === 'lighthouse') { this.drawLighthouse(proj, isDay); this.drawSurroundingsLighthouse(proj, isDay); }
      else if (d === 'desert') { this.drawOasisPyramid(proj, isDay); this.drawSurroundingsDesert(proj, isDay); }
      else if (d === 'frost') { this.drawCrystalGlacier(proj, isDay); this.drawSurroundingsFrost(proj, isDay); }
      else { this.drawStudyRoom(proj, isDay); this.drawSurroundingsStudy(proj, isDay); }

      this.drawOrbs(isDay);
      this.updateLabels();
    }

    drawIslandBase(proj, isDay, pal) {
      const ink = isDay ? 'rgba(34,29,23,0.56)' : 'rgba(10,12,18,0.5)';
      const tipP = proj(TIP_W.x, TIP_W.y, TIP_W.z);
      const p0 = RING_TOP.map(p => proj(p.x, p.y, p.z));
      const p1 = RING_MID.map(p => proj(p.x, p.y, p.z));
      const faces = [];
      for (let i = 0; i < SIDES; i++) {
        const ni = (i + 1) % SIDES;
        faces.push({ pts: [p0[i], p0[ni], p1[ni], p1[i]], col: shadeHex(isDay ? pal.r1Day : pal.r1N, lightFactor(NORM_UPPER[i], isDay)), z: (p0[i].pz+p0[ni].pz+p1[ni].pz+p1[i].pz)*0.25 });
        faces.push({ pts: [p1[i], p1[ni], tipP], col: shadeHex(isDay ? pal.r2Day : pal.r2N, lightFactor(NORM_LOWER[i], isDay)), z: (p1[i].pz+p1[ni].pz+tipP.pz)*0.333 });
      }
      faces.sort((a, b) => b.z - a.z);
      for (let i = 0; i < faces.length; i++) this.poly(faces[i].pts, faces[i].col, ink, 0.75);
      const lipB = RING_GRASS_B.map(p => proj(p.x, p.y, p.z));
      const lipT = RING_GRASS_T.map(p => proj(p.x, p.y, p.z));
      for (let i = 0; i < SIDES; i++) { const ni = (i + 1) % SIDES; this.poly([lipB[i], lipB[ni], lipT[ni], lipT[i]], isDay ? pal.lipDay : pal.lipN, ink, 0.6); }
      this.poly(lipT, isDay ? pal.grassDay : pal.grassN, isDay ? '#221d17' : pal.rimN, 1.2);
    }

    // ---------- 1. STUDY ISLAND + Related Surroundings ----------
    drawStudyRoom(proj, isDay) {
      const ctx = this.ctx, ink = isDay ? 'rgba(34,29,23,0.62)' : 'rgba(10,12,18,0.5)';
      const pond = proj(-66, 13.5, 92);
      ctx.fillStyle = isDay ? '#568fd9' : '#164d80'; ctx.beginPath(); ctx.ellipse(pond.sx, pond.sy, 32*pond.scale, 14*pond.scale, 0, 0, Math.PI*2); ctx.fill();
      const lp = proj(-58, 14.5, 88); ctx.fillStyle = isDay ? '#449950' : '#22c55e'; ctx.beginPath(); ctx.ellipse(lp.sx, lp.sy, 6*lp.scale, 3*lp.scale, 0.2, 0, Math.PI*2); ctx.fill();
      this.litBox(proj, -68, 12, -68, 136, 10, 136, isDay ? '#c9935a' : '#5e3c24', isDay, ink, 0.8, isDay ? '#dfb078' : '#734b2f');
      this.litBox(proj, -82, 14, 16, 14, 6, 24, isDay ? '#c69158' : '#553720', isDay, ink, 0.6);
      this.litBox(proj, -66, 22, -66, 132, 96, 4.5, isDay ? '#567887' : '#293746', isDay, ink, 0.7);
      this.poly([proj(-24,58,-60.8), proj(24,58,-60.8), proj(24,96,-60.8), proj(-24,96,-60.8)], isDay ? '#c9e6ff' : '#152a45', isDay ? '#221d17' : '#60a5fa', 1.1);
      this.poly([proj(-56,62,-60.5), proj(-34,62,-60.5), proj(-34,86,-60.5), proj(-56,86,-60.5)], isDay ? '#f4b66a' : '#92400e', ink, 0.9);
      const clk = proj(44, 88, -59.5), cr = Math.max(4, 7 * clk.scale);
      ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(clk.sx, clk.sy, cr, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#111';
      ctx.beginPath(); ctx.moveTo(clk.sx, clk.sy); ctx.lineTo(clk.sx + Math.cos(this.clockH)*cr*0.5, clk.sy + Math.sin(this.clockH)*cr*0.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(clk.sx, clk.sy); ctx.lineTo(clk.sx + Math.cos(this.clockM)*cr*0.75, clk.sy + Math.sin(this.clockM)*cr*0.75); ctx.stroke();
      this.litBox(proj, 62, 22, -66, 4.5, 96, 132, isDay ? '#c99560' : '#70492e', isDay, ink, 0.7);
      this.litBox(proj, 42, 22, -56, 20, 86, 56, isDay ? '#8a5a32' : '#402617', isDay, ink, 0.7);
      const bc = ['#e11d48','#2563eb','#f59e0b','#059669','#7c3aed','#db2777'];
      for (let s = 0; s < 4; s++) for (let b = 0; b < 5; b++) this.litBox(proj, 40, 29+s*18, -51+b*9, 6, 12, 7, bc[(s+b)%bc.length], isDay);
      this.litBox(proj, 34, 22, 22, 22, 26, 22, isDay ? '#3b404c' : '#1b1c26', isDay, ink, 0.8);
      this.litBox(proj, 42, 48, 30, 8, 84, 8, isDay ? '#5b9bd5' : '#0ea5e9', isDay, ink, 0.7);
      this.litBox(proj, -52, 22, -54, 64, 26, 28, isDay ? '#c9935a' : '#734a2e', isDay, ink, 0.7);
      this.litBox(proj, -30, 48, -48, 32, 21, 4, '#0f172a', isDay, '#38bdf8', 1, '#1e293b');
      this.poly([proj(-24,22.8,-12), proj(40,22.8,-12), proj(40,22.8,48), proj(-24,22.8,48)], isDay ? '#c74f42' : '#7f1d1d', isDay ? '#f3d284' : '#f59e0b', 1.2);
      this.litBox(proj, -6, 22, 6, 28, 16, 26, isDay ? '#e2b54f' : '#b45309', isDay, ink, 0.7);
      this.litBox(proj, -6, 38, 26, 28, 18, 6, isDay ? '#e8c468' : '#d97706', isDay, ink, 0.7);
      const lb = proj(24,22,10), lt = proj(24,78,10);
      ctx.strokeStyle = isDay ? '#2b241c' : '#cbd5e1'; ctx.lineWidth = 2*lb.scale; ctx.beginPath(); ctx.moveTo(lb.sx, lb.sy); ctx.lineTo(lt.sx, lt.sy); ctx.stroke();
      if (!isDay) {
        const lg = ctx.createRadialGradient(lt.sx, lt.sy, 2, lt.sx, lt.sy, 92*lt.scale);
        lg.addColorStop(0, 'rgba(254,240,138,0.55)'); lg.addColorStop(0.5, 'rgba(251,146,60,0.16)'); lg.addColorStop(1, 'transparent');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lt.sx, lt.sy, 92*lt.scale, 0, Math.PI*2); ctx.fill();
      }
      ctx.fillStyle = isDay ? '#fff6cf' : '#fef08a'; ctx.beginPath(); ctx.arc(lt.sx, lt.sy, Math.max(4, 8*lt.scale), 0, Math.PI*2); ctx.fill();
      const c = [proj(-68,22,-68), proj(68,22,-68), proj(68,22,68), proj(-68,22,68), proj(-68,122,-68), proj(68,122,-68), proj(68,122,68), proj(-68,122,68)];
      this.poly([c[4],c[5],c[6],c[7]], isDay ? 'rgba(255,255,255,0.14)' : 'rgba(139,92,246,0.06)');
      ctx.strokeStyle = isDay ? '#1b1815' : 'rgba(226,232,240,0.56)'; ctx.lineWidth = isDay ? 1.8 : 1.4;
      [[0,4],[1,5],[2,6],[3,7],[4,5],[5,6],[6,7],[7,4],[0,1],[1,2],[2,3],[3,0]].forEach(([a,b]) => { ctx.beginPath(); ctx.moveTo(c[a].sx, c[a].sy); ctx.lineTo(c[b].sx, c[b].sy); ctx.stroke(); });
      this.drawMushroom(proj(46,12,96), 26, 22, isDay ? '#9f7ee3' : '#7c3aed', '#f3e8ff', isDay);
      this.drawMushroom(proj(-118,12,34), 10, 12, '#e05b5b', '#fff', isDay);
      this.drawMushroom(proj(96,12,74), 11, 14, '#f48fb1', '#fff', isDay);
      this.drawBush(proj(-104,16,-24), 17, isDay); this.drawBush(proj(104,16,-18), 19, isDay); this.drawBush(proj(-46,30,42), 12, isDay);
    }
    drawSurroundingsStudy(proj, isDay) {
      const ctx = this.ctx;
      this.drawWaterfalls(proj, isDay, '#6bb6ff', 'rgba(96,165,250,0.8)');
      // Chimney smoke
      for (let i = 0; i < this.smoke.length; i++) {
        const sp = this.smoke[i], t = (this.time*0.25+sp.t)%1, p = proj(46+sp.d*t, 138+t*60, 34);
        ctx.globalAlpha = (1-t)*0.36; ctx.fillStyle = isDay ? '#e7e5e4' : '#cbd5e1';
        ctx.beginPath(); ctx.arc(p.sx, p.sy, (4+t*11)*p.scale, 0, Math.PI*2); ctx.fill();
      }
      // Floating mossy pebbles underneath
      [[-76,-116,32,12],[68,-138,-28,10]].forEach(([x,y,z,s]) => this.litBox(proj, x-s/2, y+Math.sin(this.time+x)*5, z-s/2, s, s*0.65, s, isDay?'#8a6646':'#332924', isDay, null, 0, isDay?'#7ec372':'#1b4d34'));
      // Butterflies (Day) / Fireflies (Night)
      for (let i = 0; i < 8; i++) {
        const a = this.ambient[i].a + this.time * 0.55, p = proj(Math.cos(a)*92, 36 + Math.sin(this.time*2.6+i)*14, Math.sin(a)*92);
        ctx.globalAlpha = isDay ? 0.9 : 0.4 + 0.5 * Math.sin(this.time*4+i);
        ctx.fillStyle = isDay ? (i%2===0?'#fbbf24':'#f472b6') : '#fef08a';
        ctx.beginPath(); ctx.arc(p.sx, p.sy, (isDay?2.6:2.2)*p.scale, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // ---------- 2. ZEN SAKURA ISLAND + Related Surroundings ----------
    drawZenSakura(proj, isDay) {
      const ctx = this.ctx, ink = isDay ? 'rgba(34,29,23,0.55)' : 'rgba(10,12,18,0.5)';
      const pond = proj(-64, 13.5, 86);
      ctx.fillStyle = isDay ? '#4da3c4' : '#134e6f'; ctx.beginPath(); ctx.ellipse(pond.sx, pond.sy, 42*pond.scale, 18*pond.scale, 0, 0, Math.PI*2); ctx.fill();
      const koi = proj(-64 + Math.cos(this.time)*18, 14.5, 86 + Math.sin(this.time)*7);
      ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(koi.sx, koi.sy, 3*koi.scale, 0, Math.PI*2); ctx.fill();
      const brA = proj(-96,16,76), brM = proj(-64,28,86), brB = proj(-32,16,94);
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4*brA.scale; ctx.beginPath(); ctx.moveTo(brA.sx, brA.sy); ctx.quadraticCurveTo(brM.sx, brM.sy, brB.sx, brB.sy); ctx.stroke();

      this.litBox(proj, -50, 12, -52, 92, 10, 92, isDay ? '#d6cfc4' : '#334155', isDay, ink, 0.8);
      [{s:70,y:22,h:32,rs:102,rh:14},{s:52,y:60,h:28,rs:80,rh:13},{s:36,y:94,h:24,rs:58,rh:12}].forEach(tr => {
        const hs=tr.s/2, rh=tr.rs/2;
        this.litBox(proj, -hs-4, tr.y, -hs-6, tr.s, tr.h, tr.s, isDay?'#b91c1c':'#991b1b', isDay, ink, 0.7, '#7f1d1d');
        this.litBox(proj, -hs+6, tr.y+8, hs-7, tr.s-20, tr.h-14, 2, '#fef08a', isDay);
        const by=tr.y+tr.h-2, apex=proj(-4, by+tr.rh+6, -6);
        const rp=[proj(-rh-4,by,-rh-6), proj(rh-4,by,-rh-6), proj(rh-4,by,rh-6), proj(-rh-4,by,rh-6)];
        for (let i=0;i<4;i++) this.poly([rp[i],rp[(i+1)%4],apex], shadeHex(isDay?'#2e3440':'#1e2433', 0.9+(i%2)*0.2), ink, 0.8);
      });
      const spB=proj(-4,134,-6), spT=proj(-4,162,-6); ctx.strokeStyle='#fbbf24'; ctx.lineWidth=2.6*spB.scale; ctx.beginPath(); ctx.moveTo(spB.sx,spB.sy); ctx.lineTo(spT.sx,spT.sy); ctx.stroke();
      this.litBox(proj,66,12,52,6,48,6,'#dc2626',isDay,ink,0.6); this.litBox(proj,94,12,42,6,48,6,'#dc2626',isDay,ink,0.6); this.litBox(proj,58,56,40,48,6,20,'#b91c1c',isDay,'#1f2937',0.8);
      const sakura = (tx, tz, s) => {
        this.litBox(proj, tx-4, 12, tz-4, 8, 44*s, 8, '#6b4c3b', isDay);
        const cp = proj(tx, 64*s, tz);
        ctx.fillStyle = isDay?'#f9a8d4':'#ec4899'; ctx.beginPath(); ctx.arc(cp.sx, cp.sy, 24*s*cp.scale, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = isDay?'#fbcfe8':'#f472b6';
        ctx.beginPath(); ctx.arc(cp.sx-15*s*cp.scale, cp.sy+6*s*cp.scale, 16*s*cp.scale, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(cp.sx+16*s*cp.scale, cp.sy+5*s*cp.scale, 15*s*cp.scale, 0, Math.PI*2); ctx.fill();
      };
      sakura(-92,-16,1); sakura(88,-32,0.9);
    }
    drawSurroundingsZen(proj, isDay) {
      const ctx = this.ctx;
      this.drawWaterfalls(proj, isDay, '#7dd3fc', 'rgba(56,189,248,0.75)');
      // Floating paper spirit lanterns orbiting gently around the shrine!
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + this.time * 0.2;
        const p = proj(Math.cos(a) * 165, 32 + Math.sin(this.time * 1.4 + i) * 14, Math.sin(a) * 165);
        if (!isDay) {
          const lg = ctx.createRadialGradient(p.sx, p.sy, 1, p.sx, p.sy, 22 * p.scale);
          lg.addColorStop(0, 'rgba(253,224,71,0.5)'); lg.addColorStop(1, 'transparent');
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(p.sx, p.sy, 22 * p.scale, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(p.sx, p.sy, 4.5 * p.scale, 6 * p.scale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Swirling pink sakura blossom petals
      ctx.fillStyle = isDay ? '#f472b6' : '#fbcfe8';
      for (let i = 0; i < 20; i++) {
        const pt = this.ambient[i], ph = (this.time * pt.spd + pt.t) % 1;
        const p = proj(Math.cos(pt.a + ph * 2.2) * (60 + pt.r * 0.7), 125 - ph * 175, Math.sin(pt.a + ph * 2.2) * (60 + pt.r * 0.7));
        ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.85;
        ctx.beginPath(); ctx.ellipse(p.sx, p.sy, 3.2 * p.scale, 1.7 * p.scale, ph * 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // ---------- 3. SKY OBSERVATORY ISLAND + Related Surroundings ----------
    drawObservatory(proj, isDay) {
      const ctx = this.ctx, ink = isDay ? 'rgba(34,29,23,0.55)' : 'rgba(10,12,18,0.5)';
      this.litBox(proj, -56, 12, -56, 112, 12, 112, isDay ? '#d8d3ca' : '#334155', isDay, ink, 0.8);
      this.litBox(proj, -72, 12, -12, 16, 6, 26, isDay ? '#c7c1b7' : '#263142', isDay, ink, 0.6);
      const tower = (yB, yT, r, hex) => {
        const top = [], bot = [];
        for (let i=0;i<8;i++){const a=(i/8)*Math.PI*2; top.push(proj(Math.cos(a)*r,yT,Math.sin(a)*r)); bot.push(proj(Math.cos(a)*r,yB,Math.sin(a)*r));}
        for (let i=0;i<8;i++){const ni=(i+1)%8; this.poly([bot[i],bot[ni],top[ni],top[i]], shadeHex(hex, 0.82+(i%3)*0.12), ink, 0.6);}
      };
      tower(24,78,44,isDay?'#eae5dc':'#cbd5e1'); tower(74,80,46,isDay?'#b4832c':'#f59e0b');
      const dc = proj(0,82,0), dr = 44*dc.scale;
      const dg = ctx.createRadialGradient(dc.sx-dr*0.3, dc.sy-dr*0.35, dr*0.1, dc.sx, dc.sy, dr);
      if (isDay){dg.addColorStop(0,'#fff');dg.addColorStop(0.5,'#cbd5e1');dg.addColorStop(1,'#64748b');}
      else {dg.addColorStop(0,'#93c5fd');dg.addColorStop(0.45,'#3b5170');dg.addColorStop(1,'#1e293b');}
      ctx.fillStyle=dg; ctx.strokeStyle=isDay?'#334155':'#94a3b8'; ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.ellipse(dc.sx, dc.sy, dr, dr*0.92, 0, Math.PI, Math.PI*2); ctx.closePath(); ctx.fill(); ctx.stroke();
      const tA=proj(10,96,-8), tB=proj(58,134,-22);
      ctx.strokeStyle=isDay?'#b4832c':'#fbbf24'; ctx.lineWidth=Math.max(5,11*tA.scale); ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(tA.sx,tA.sy); ctx.lineTo(tB.sx,tB.sy); ctx.stroke();
      ctx.fillStyle='#38bdf8'; ctx.beginPath(); ctx.arc(tB.sx,tB.sy,Math.max(3,5*tB.scale),0,Math.PI*2); ctx.fill();
      const pine=(px,pz)=>{this.litBox(proj,px-3,12,pz-3,6,18,6,'#5c3c24',isDay); for(let k=0;k<3;k++){const r=20-k*5,y=26+k*18; this.poly([proj(px-r,y,pz+r*0.4),proj(px+r,y,pz-r*0.4),proj(px,y+26,pz)],isDay?'#2e6f40':'#166534',ink,0.5);}};
      pine(-96,38); pine(86,56); pine(-78,-58); pine(92,-38);
    }
    drawSurroundingsObservatory(proj, isDay) {
      const ctx = this.ctx;
      this.drawWaterfalls(proj, isDay, '#6bb6ff', 'rgba(96,165,250,0.75)');
      // Rotating golden armillary ring around dome
      ctx.strokeStyle = isDay ? '#b4832c' : '#fde047'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2 + this.time * 0.4;
        const p = proj(Math.cos(a) * 68, 98 + Math.sin(a) * 18, Math.sin(a) * 68);
        if (i === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
      // Orbiting mini-planetoids / ringed moons around the island!
      [{ r: 195, spd: 0.25, y: 80, sz: 10, col: '#93c5fd', ring: true }, { r: 175, spd: -0.32, y: 18, sz: 7, col: '#fbbf24', ring: false }, { r: 210, spd: 0.18, y: -34, sz: 8, col: '#c084fc', ring: true }].forEach((m, idx) => {
        const a = this.time * m.spd + idx * 2.1, p = proj(Math.cos(a) * m.r, m.y, Math.sin(a) * m.r);
        if (m.ring) { ctx.strokeStyle = isDay ? '#94a3b8' : '#fef08a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(p.sx, p.sy, m.sz * 1.9 * p.scale, m.sz * 0.55 * p.scale, -0.3, 0, Math.PI * 2); ctx.stroke(); }
        ctx.fillStyle = m.col; ctx.beginPath(); ctx.arc(p.sx, p.sy, m.sz * p.scale, 0, Math.PI * 2); ctx.fill();
      });
      // Shooting star streak in Night Mode
      if (!isDay) {
        const ph = (this.time * 0.22) % 1;
        if (ph < 0.25) {
          const sx = this.W * (0.15 + ph * 2.6), sy = this.H * (0.1 + ph * 0.9);
          ctx.strokeStyle = `rgba(255,255,255,${(1 - ph * 4) * 0.7})`; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 42, sy - 14); ctx.stroke();
        }
      }
    }

    // ---------- 4. LIGHTHOUSE COVE ISLAND + Related Surroundings ----------
    drawLighthouse(proj, isDay) {
      const ctx = this.ctx, ink = isDay ? 'rgba(34,29,23,0.55)' : 'rgba(10,12,18,0.5)';
      const cove = proj(-64, 13.5, 88);
      ctx.fillStyle = isDay ? '#2ea3c9' : '#0e4f6e'; ctx.beginPath(); ctx.ellipse(cove.sx, cove.sy, 42*cove.scale, 18*cove.scale, 0, 0, Math.PI*2); ctx.fill();
      this.litBox(proj, -108, 14, 70, 48, 5, 16, isDay ? '#a97b4c' : '#5e3c24', isDay, ink, 0.7);
      this.litBox(proj, -42, 12, 14, 52, 32, 42, isDay ? '#f3ece0' : '#cbd5e1', isDay, ink, 0.7);
      const crApex = proj(-16,62,35), rPts = [proj(-46,44,10), proj(14,44,10), proj(14,44,60), proj(-46,44,60)];
      for (let i=0;i<4;i++) this.poly([rPts[i],rPts[(i+1)%4],crApex], isDay?'#b91c1c':'#7f1d1d', ink, 0.7);
      [{y:12,h:28,r:28,c:'#f8fafc'},{y:40,h:26,r:24,c:'#dc2626'},{y:66,h:26,r:20,c:'#f8fafc'},{y:92,h:24,r:17,c:'#dc2626'}].forEach(sg => this.litBox(proj, 34-sg.r, sg.y, -26-sg.r, sg.r*2, sg.h, sg.r*2, sg.c, isDay, ink, 0.7));
      this.litBox(proj, 22, 116, -38, 24, 18, 24, '#fef08a', isDay, '#1e293b', 0.9);
      const roof = proj(34,148,-26), lp = proj(34,125,-26), lr = [proj(18,134,-42), proj(50,134,-42), proj(50,134,-10), proj(18,134,-10)];
      for (let i=0;i<4;i++) this.poly([lr[i],lr[(i+1)%4],roof], '#1e293b', ink, 0.6);
      // Rotating Searchlight Beam
      const ba = this.time * 0.95;
      const b1 = proj(34+Math.cos(ba-0.16)*260, 125, -26+Math.sin(ba-0.16)*260);
      const b2 = proj(34+Math.cos(ba+0.16)*260, 125, -26+Math.sin(ba+0.16)*260);
      const bg = ctx.createRadialGradient(lp.sx, lp.sy, 4, lp.sx, lp.sy, 220*lp.scale);
      bg.addColorStop(0, isDay?'rgba(253,224,71,0.34)':'rgba(254,240,138,0.52)'); bg.addColorStop(1, 'transparent');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(lp.sx, lp.sy); ctx.lineTo(b1.sx, b1.sy); ctx.lineTo(b2.sx, b2.sy); ctx.closePath(); ctx.fill();
      this.drawBush(proj(96,16,48), 16, isDay); this.drawBush(proj(-82,16,-42), 18, isDay);
    }
    drawSurroundingsLighthouse(proj, isDay) {
      const ctx = this.ctx;
      this.drawWaterfalls(proj, isDay, '#38bdf8', 'rgba(56,189,248,0.85)');
      // Circling white seagulls!
      ctx.strokeStyle = isDay ? '#334155' : '#e2e8f0'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        const a = this.time * 0.55 + i * 1.57, p = proj(Math.cos(a) * 140, 118 + Math.sin(this.time*2+i)*10, Math.sin(a) * 140);
        const flap = Math.sin(this.time * 7 + i * 2) * 4 * p.scale;
        ctx.beginPath(); ctx.moveTo(p.sx - 7 * p.scale, p.sy - flap); ctx.quadraticCurveTo(p.sx - 3 * p.scale, p.sy - 3 * p.scale, p.sx, p.sy);
        ctx.quadraticCurveTo(p.sx + 3 * p.scale, p.sy - 3 * p.scale, p.sx + 7 * p.scale, p.sy - flap); ctx.stroke();
      }
      // Bobbing glowing red & green harbor buoys around the cove!
      [[-148, -16, 90, '#f87171'], [152, -16, 60, '#34d399']].forEach(([x, y, z, col], i) => {
        const p = proj(x, y + Math.sin(this.time * 2.4 + i) * 5, z);
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.sx, p.sy, 4.5 * p.scale, 0, Math.PI * 2); ctx.fill();
        if (!isDay) {
          ctx.globalAlpha = 0.4 + 0.4 * Math.sin(this.time * 3 + i);
          ctx.beginPath(); ctx.arc(p.sx, p.sy, 11 * p.scale, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        }
      });
    }

    // ---------- 5. OASIS PYRAMID ISLAND + Related Surroundings ----------
    drawOasisPyramid(proj, isDay) {
      const ctx = this.ctx, ink = isDay ? 'rgba(62,40,18,0.52)' : 'rgba(15,10,5,0.55)';
      // Shimmering Turquoise Oasis Pool
      const oasis = proj(-64, 13.6, 86);
      ctx.fillStyle = isDay ? '#22b8cf' : '#0b7285'; ctx.beginPath(); ctx.ellipse(oasis.sx, oasis.sy, 38*oasis.scale, 17*oasis.scale, 0, 0, Math.PI*2); ctx.fill();

      // Stepped Golden Sandstone Pyramid
      const levels = [
        { s: 108, y: 12, h: 20, col: isDay ? '#e0b36c' : '#9c6e3b' },
        { s: 82,  y: 32, h: 20, col: isDay ? '#e6be7d' : '#ab7b44' },
        { s: 56,  y: 52, h: 20, col: isDay ? '#ecd094' : '#b8894e' },
        { s: 32,  y: 72, h: 18, col: isDay ? '#f0d8a3' : '#c79759' }
      ];
      levels.forEach(lv => this.litBox(proj, -lv.s/2 + 10, lv.y, -lv.s/2 - 14, lv.s, lv.h, lv.s, lv.col, isDay, ink, 0.7));
      // Glowing Turquoise Capstone Spire
      const capBase = [proj(-2,90,-26), proj(22,90,-26), proj(22,90,-2), proj(-2,90,-2)], capTop = proj(10, 120, -14);
      for (let i = 0; i < 4; i++) this.poly([capBase[i], capBase[(i+1)%4], capTop], isDay ? '#22d3ee' : '#38bdf8', '#fde047', 1);
      if (!isDay) {
        const cg = ctx.createRadialGradient(capTop.sx, capTop.sy, 2, capTop.sx, capTop.sy, 46*capTop.scale);
        cg.addColorStop(0, 'rgba(56,189,248,0.65)'); cg.addColorStop(1, 'transparent');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(capTop.sx, capTop.sy, 46*capTop.scale, 0, Math.PI*2); ctx.fill();
      }

      // Twin Carved Obelisks
      [[-84, 24], [86, 46]].forEach(([ox, oz]) => {
        this.litBox(proj, ox-6, 12, oz-6, 12, 42, 12, isDay?'#d9aa68':'#8c6239', isDay, ink, 0.6);
        const ot = proj(ox, 68, oz);
        this.poly([proj(ox-6,54,oz+6), proj(ox+6,54,oz+6), ot], '#fbbf24', ink, 0.5);
      });

      // Desert Palm Trees around oasis
      const palm = (px, pz) => {
        const a = proj(px, 12, pz), m = proj(px - 6, 44, pz + 4), b = proj(px - 2, 66, pz + 2);
        ctx.strokeStyle = '#8c6239'; ctx.lineWidth = Math.max(3, 6 * a.scale); ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.quadraticCurveTo(m.sx, m.sy, b.sx, b.sy); ctx.stroke();
        ctx.strokeStyle = isDay ? '#3c8d48' : '#15803d'; ctx.lineWidth = Math.max(2, 4 * b.scale);
        for (let f = 0; f < 5; f++) {
          const fa = (f / 5) * Math.PI * 2;
          const tip = proj(px - 2 + Math.cos(fa) * 24, 56, pz + 2 + Math.sin(fa) * 24);
          ctx.beginPath(); ctx.moveTo(b.sx, b.sy); ctx.quadraticCurveTo((b.sx+tip.sx)/2, b.sy-10*b.scale, tip.sx, tip.sy); ctx.stroke();
        }
      };
      palm(-98, 62); palm(-32, 96);
    }
    drawSurroundingsDesert(proj, isDay) {
      const ctx = this.ctx;
      // Floating carved sandstone pillar fragments orbiting beneath!
      [[-86, -108, 30, 14, 24], [74, -126, -26, 12, 20], [-20, -162, 52, 10, 18]].forEach(([x,y,z,w,h]) => {
        this.litBox(proj, x-w/2, y+Math.sin(this.time*1.3+x)*5, z-w/2, w, h, w, isDay?'#d4a36a':'#784f2a', isDay, null, 0);
      });
      // Drifting golden sand/dust motes shimmering in the air!
      ctx.fillStyle = isDay ? '#d97706' : '#fbbf24';
      for (let i = 0; i < 20; i++) {
        const pt = this.ambient[i], ph = (this.time * pt.spd + pt.t) % 1;
        const p = proj((ph - 0.5) * 340, -10 + Math.sin(ph * 6 + i) * 65 + (i % 3) * 28, Math.cos(pt.a) * 120);
        ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.65;
        ctx.beginPath(); ctx.arc(p.sx, p.sy, 2.2 * p.scale, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // ---------- 6. CRYSTAL GLACIER ISLAND + Related Surroundings ----------
    drawCrystalGlacier(proj, isDay) {
      const ctx = this.ctx, ink = isDay ? 'rgba(30,64,96,0.4)' : 'rgba(186,230,253,0.5)';
      // Frozen Mirror Lake
      const lake = proj(-62, 13.6, 86);
      ctx.fillStyle = isDay ? '#a5d8ff' : '#38bdf8'; ctx.globalAlpha = 0.72;
      ctx.beginPath(); ctx.ellipse(lake.sx, lake.sy, 40*lake.scale, 16*lake.scale, 0, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;

      // Central Giant Faceted Glacial Ice Spire
      const drawCrystal = (cx, cz, r, h, col) => {
        const top = proj(cx, 12 + h, cz);
        const base = [];
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; base.push(proj(cx + Math.cos(a) * r, 12, cz + Math.sin(a) * r)); }
        for (let i = 0; i < 6; i++) {
          const ni = (i + 1) % 6;
          this.poly([base[i], base[ni], top], shadeHex(col, 0.72 + (i % 3) * 0.22, isDay ? 0.88 : 0.8), ink, 0.9);
        }
      };
      drawCrystal(0, -10, 34, 138, isDay ? '#74c0fc' : '#22d3ee');
      drawCrystal(-36, -6, 18, 86, isDay ? '#99e9f2' : '#67e8f9');
      drawCrystal(38, 8, 20, 96, isDay ? '#a5d8ff' : '#38bdf8');
      drawCrystal(14, 34, 14, 62, isDay ? '#c5f6fa' : '#a5f3fc');

      // Frosted pine trees
      [[-86, 26], [88, 42], [-66, -54]].forEach(([px, pz]) => {
        this.litBox(proj, px-3, 12, pz-3, 6, 16, 6, '#5c4b40', isDay);
        for (let k = 0; k < 3; k++) {
          const r = 18 - k * 4, y = 24 + k * 16;
          this.poly([proj(px-r, y, pz+r*0.4), proj(px+r, y, pz-r*0.4), proj(px, y+24, pz)], isDay ? (k===2?'#eef6fc':'#4b7c74') : (k===2?'#e0f2fe':'#1d5c63'), ink, 0.5);
        }
      });
      // Glow halo around peak crystal
      if (!isDay) {
        const pk = proj(0, 122, -10);
        const pg = ctx.createRadialGradient(pk.sx, pk.sy, 4, pk.sx, pk.sy, 72*pk.scale);
        pg.addColorStop(0, 'rgba(103,232,249,0.45)'); pg.addColorStop(1, 'transparent');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(pk.sx, pk.sy, 72*pk.scale, 0, Math.PI*2); ctx.fill();
      }
    }
    drawSurroundingsFrost(proj, isDay) {
      const ctx = this.ctx;
      // Orbiting jagged floating ice shards underneath!
      [[-82, -110, 34, 14, 34], [76, -130, -28, 12, 28], [18, -166, 48, 10, 22]].forEach(([x,y,z,r,h], i) => {
        const by = y + Math.sin(this.time * 1.5 + i) * 6;
        const pT = proj(x, by + h, z), pL = proj(x-r, by, z), pR = proj(x+r, by, z), pB = proj(x, by - h * 0.6, z);
        this.poly([pT, pR, pB, pL], isDay ? '#a5d8ff' : '#22d3ee', 'rgba(255,255,255,0.6)', 0.7);
      });
      // Drifting gentle snowflakes!
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 24; i++) {
        const pt = this.ambient[i], ph = (this.time * (pt.spd * 0.9) + pt.t) % 1;
        const p = proj(Math.cos(pt.a) * pt.r + Math.sin(this.time + i) * 16, 145 - ph * 220, Math.sin(pt.a) * pt.r);
        ctx.globalAlpha = Math.sin(ph * Math.PI) * (isDay ? 0.85 : 0.75);
        ctx.beginPath(); ctx.arc(p.sx, p.sy, (1.8 + (i % 2) * 1.2) * p.scale, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // ---------- Shared Helpers ----------
    drawBush(p, r, isDay) {
      const ctx = this.ctx, s = p.scale;
      ctx.fillStyle = isDay ? '#56a15b' : '#1b5e3c';
      ctx.beginPath(); ctx.arc(p.sx, p.sy, r*0.8*s, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(p.sx-r*0.55*s, p.sy+r*0.18*s, r*0.6*s, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(p.sx+r*0.55*s, p.sy+r*0.14*s, r*0.62*s, 0, Math.PI*2); ctx.fill();
    }
    drawMushroom(base, capR, stemH, capCol, dotCol, isDay) {
      const ctx = this.ctx, s = base.scale, r = capR*s, h = stemH*s;
      ctx.fillStyle = isDay ? '#f3e7d3' : '#d6d3d1';
      ctx.beginPath(); ctx.roundRect(base.sx-r*0.26, base.sy-h, r*0.52, h, 4*s); ctx.fill();
      ctx.fillStyle = capCol;
      ctx.beginPath(); ctx.ellipse(base.sx, base.sy-h, r, r*0.68, 0, Math.PI, Math.PI*2);
      ctx.ellipse(base.sx, base.sy-h+2*s, r, r*0.22, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
      ctx.fillStyle = dotCol;
      [[-0.45,-0.28],[0.15,-0.45],[0.5,-0.2]].forEach(([dx,dy]) => { ctx.beginPath(); ctx.arc(base.sx+r*dx, base.sy-h+r*dy, Math.max(1.2, r*0.13), 0, Math.PI*2); ctx.fill(); });
    }
    drawWaterfalls(proj, isDay, dayCol, nightCol) {
      const ctx = this.ctx;
      const lT = proj(-102,2,120), lB = proj(-102,-118,120), rT = proj(138,2,46), rB = proj(138,-132,46);
      const stream = (a, b, w) => {
        ctx.strokeStyle = isDay ? dayCol : nightCol; ctx.lineWidth = Math.max(4, w*a.scale); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
        ctx.strokeStyle = 'rgba(240,249,255,0.72)'; ctx.lineWidth = Math.max(1.5, w*0.28*a.scale);
        ctx.setLineDash([8,12]); ctx.lineDashOffset = -this.time*52;
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke(); ctx.setLineDash([]);
      };
      stream(lT, lB, 13); stream(rT, rB, 14);
      ctx.fillStyle = 'rgba(240,249,255,0.75)';
      for (let i = 0; i < this.waterfallDrops.length; i++) {
        const d = this.waterfallDrops[i]; d.t = (d.t + d.speed*0.016)%1;
        const a = d.side===0?lT:rT, b = d.side===0?lB:rB;
        ctx.beginPath(); ctx.arc(a.sx+(b.sx-a.sx)*d.t+d.off*a.scale, a.sy+(b.sy-a.sy)*d.t, 1.7*a.scale, 0, Math.PI*2); ctx.fill();
      }
    }

    nodeVisible(n) { return (this.activeCategory === 'All' || n.category === this.activeCategory) && (!this.searchQuery || n.searchBlob.includes(this.searchQuery)); }
    drawFilaments(proj, isDay) {
      const ctx = this.ctx;
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i], vis = this.nodeVisible(n), ap = proj(n.anchor[0], n.anchor[1], n.anchor[2]);
        const hot = this.hoveredNode === n || this.selectedNodeId === n.id;
        ctx.globalAlpha = vis ? (hot ? 0.92 : (isDay ? 0.48 : 0.34)) : 0.05;
        ctx.strokeStyle = isDay ? '#2d261e' : (hot ? CATEGORY_META[n.category].color : '#e2e8f0'); ctx.lineWidth = hot ? 1.8 : 0.9;
        ctx.beginPath(); ctx.moveTo(ap.sx, ap.sy); ctx.quadraticCurveTo((ap.sx+n.sx)*0.5, (ap.sy+n.sy)*0.5-40*n.scale, n.sx, n.sy); ctx.stroke();
      }
      for (let i = 0; i < this.edges.length; i++) {
        const e = this.edges[i], vis = this.nodeVisible(e.a) && this.nodeVisible(e.b);
        ctx.globalAlpha = vis ? (isDay ? 0.38 : 0.5) : 0.05;
        ctx.strokeStyle = isDay ? '#4a3f30' : CATEGORY_META[e.a.category].color; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(e.a.sx, e.a.sy); ctx.quadraticCurveTo((e.a.sx+e.b.sx)*0.5, (e.a.sy+e.b.sy)*0.5-28, e.b.sx, e.b.sy); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    drawOrbs(isDay) {
      const ctx = this.ctx, ringCol = DESIGNS[this.design]?.ring || '#fef08a';
      const sorted = [...this.nodes].sort((a,b) => b.pz - a.pz);
      for (let i = 0; i < sorted.length; i++) {
        const n = sorted[i], m = CATEGORY_META[n.category], vis = this.nodeVisible(n);
        const hot = this.hoveredNode === n || this.selectedNodeId === n.id;
        const r = Math.max(6, (n.pinned ? 19 : 12) * n.scale * (hot ? 1.24 : 1));
        ctx.globalAlpha = vis ? 1 : 0.14;
        if (n.hasDandelion && vis) {
          for (let j = 0; j < 10; j++) {
            const ang = (j/10)*Math.PI*2 + this.time*0.22, d = r*2.4 + (j%2)*r*0.85;
            const sx = n.sx + Math.cos(ang)*d, sy = n.sy + Math.sin(ang)*d*0.82;
            ctx.strokeStyle = isDay ? 'rgba(38,32,24,0.34)' : 'rgba(255,255,255,0.28)'; ctx.lineWidth = 0.85;
            ctx.beginPath(); ctx.moveTo(n.sx, n.sy); ctx.lineTo(sx, sy); ctx.stroke();
            ctx.fillStyle = j%3===0 ? '#f472b6' : j%2===0 ? '#fbbf24' : m.color;
            ctx.beginPath(); ctx.arc(sx, sy, Math.max(2, 3*n.scale), 0, Math.PI*2); ctx.fill();
          }
        }
        const hg = ctx.createRadialGradient(n.sx, n.sy, r*0.2, n.sx, n.sy, r*(hot?3.1:2.3));
        hg.addColorStop(0, m.color); hg.addColorStop(0.5, shadeHex(m.color, 1, 0.26)); hg.addColorStop(1, 'transparent');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(n.sx, n.sy, r*(hot?3.1:2.3), 0, Math.PI*2); ctx.fill();
        if (n.pinned || hot) {
          ctx.save(); ctx.translate(n.sx, n.sy); ctx.rotate(-0.32);
          ctx.strokeStyle = isDay ? m.color : ringCol; ctx.lineWidth = hot ? 2 : 1.4;
          ctx.beginPath(); ctx.ellipse(0, 0, r*2.0, r*0.62, 0, 0, Math.PI*2); ctx.stroke(); ctx.restore();
        }
        const sg = ctx.createRadialGradient(n.sx-r*0.32, n.sy-r*0.32, r*0.08, n.sx, n.sy, r);
        sg.addColorStop(0, '#fff'); sg.addColorStop(0.35, m.color); sg.addColorStop(1, shadeHex(m.color, 0.52));
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(n.sx, n.sy, r, 0, Math.PI*2); ctx.fill();
        if (isDay) { ctx.strokeStyle = 'rgba(34,29,23,0.58)'; ctx.lineWidth = 1; ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    }

    updateLabels() {
      if (!this.showLabels) return;
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i], el = this.labelEls.get(n.id); if (!el) continue;
        const vis = this.nodeVisible(n);
        const show = vis && (this.target.zoom < 0.85 || n.pinned || this.selectedNodeId === n.id || this.hoveredNode === n || this.searchQuery.length > 0 || i < 5);
        const onScreen = n.sx > -20 && n.sx < this.W+20 && n.sy > 56 && n.sy < this.H-56;
        const targetOp = (show && onScreen) ? ((this.hoveredNode === n || this.selectedNodeId === n.id) ? 1 : 0.92) : 0;
        if (n._lo !== targetOp) { el.style.opacity = String(targetOp); el.style.pointerEvents = targetOp > 0 ? 'auto' : 'none'; n._lo = targetOp; }
        const sel = this.selectedNodeId === n.id;
        if (n._ls !== sel) { el.classList.toggle('selected', sel); n._ls = sel; }
        if (targetOp > 0) {
          const oy = (n.pinned ? 28 : 20) * Math.min(1.2, Math.max(0.75, n.scale));
          const tx = Math.round(n.sx*2)/2, ty = Math.round((n.sy-oy)*2)/2;
          if (Math.abs(tx - n._lx) >= 0.5 || Math.abs(ty - n._ly) >= 0.5) {
            el.style.transform = `translate(${tx}px, ${ty}px) translate(-50%, -100%)`; n._lx = tx; n._ly = ty;
          }
        }
      }
    }
  }

  global.SecondBrain3D = SecondBrain3D;
  global.SB_CATEGORIES = CATEGORY_META;
  global.SB_DESIGNS = DESIGNS;
})(window);
