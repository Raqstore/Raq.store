(function () {
  'use strict';

  const canvas = document.getElementById('networkCanvas');
  if (!canvas || !canvas.getContext) return;

  // Dot-matrix world map (equirectangular, latitude 84N .. 58S), generated from Natural Earth land data.
  const LAND_MASK = 'AAAAAAAAAPwAH/4AAAAAAAAAAAAAAAAAAAAAAAAAAD/+f//++AAAAAAAAAAAAAAAAAAAAAAAAAH/4P///8AAPsAAAAAA8AAAAAAAAAAAAAYDF4////+AAAyAAAAAAAAAAAAAAAAAAACdnMAAP///gAAAAAAHgAD/4ADgAAAAAAAB4AEAAAf//wAAAAAAMAAP/4AAAAAAAAAAA//dPsAH//0AAAAAAGAwf///8HwAAAAfAAAH45/8A//8AAAAeAAAd///////+AD/////////////////+AB/9EQAAAAAAAAAD/////////////////AAHgAIAAAAAAAAAM/////////////////AwcAAAAAAAAAAAAAEP//////IDQD4AAAAfv/////////////+AP//////AHAAcAAAAfz////////////l8AA+g////gB4AAAAAAH8D///////////xgAADAA///8Af4AAAABAOD//////////wAwAABAAH///4H/AAAAAQFD//////////wA8AAAAAB////z/8AAAAbBH//////////8AOAAAAAAH///+//gAAAE7////////////8BAAAAAAB//////oAAAAZ////////////9AAAAAAAAL////9HAAAAB/////////////AAAAAAAAB/////wIAAAAf//+/////////kAAAAAAAAf/////AAAAAH+/zfH///////wAAAAAAAAH////4AAAAAZ838Dz///////4YAAAAAAAB////+AAAAAH8GfMeP//////wAAAAAAAAAf///+AAAAAB8AGf/z/////+4CAAAAAAAAD////AAAAAAfAIn/4//////GBAAAAAAAAA////wAAAAAAPwAr///////4wwAAAAAAAAH///4AAAAAA/8AA///////+JwAAAAAAAAAf//8AAAAAAf/wAf///////ggAAAAAAAAAF//+AAAAAAH//f////////8AAAAAAAAAAAv+QgAAAAAD/////v//////AAAAAAAAAAAN/AIAAAAAB////v5//////gAAAAAAAAAAAfwAAAAAAA////5/h/////wAAAAAAAAAAAJ8AAAAAAAf////f/A////5AAAAAAAAAAAAfAGAAAAAH////z/4P/n/4AAAAAAABAAAAHwgYAAAAB////+/8A/w/gAAAAAAAAAAAAA+4BgAAAAf////n+AH4P4BAAAAAAAAAAAAB+AAAAAAH////8+AB8D/AQAAAAAAAAAAAAB8AAAAAD/////vAAcAP4EAAAAAAAAAAAAAHAAAAAAf////+AADgB+BAAAAAAAAAAAAAAgUAAAAH/////EAAwAHAAAAAAAAAAAAAAAEP8AAAA//////AAOAAgCAAAAAAAAAAAAAAX/gAAAH/////wAAgBAAwAAAAAAAAAAAAAB//AAAA/H///4AAAAIDEAAAAAAAAAAAAAAf/8AAAAAf//8AAAAaBgAAAAAAAAAAAAAAP//AAAAAH//+AAAADQ8AAAAAAAAAAAAAAD//wAAAAB///AAAAAYeYAAAAAAAAAAAAAB///gAAAAf//gAAAADHsGAAAAAAAAAAAAAf///AAAAD//wAAAAAY7O+CAAAAAAAAAAAH///8AAAAf/8AAAAACAgD4gAAAAAAAAAAB////gAAAH//AAAAAAUAAfCAAAAAAAAAAAP///4AAAB//wAAAAAAVIDQAAAAAAAAAAAB///8AAAAf/8AAAAAAAAABAAAAAAAAAAAAf//+AAAAD//AAAAAAAADEAAAAAAAAAAAAD///AAAAB//4QAAAAAALxAAAAAAAAAAAAAf//wAAAAf/8MAAAAAAH8YAAAAAAAAAAAAD//8AAAAH/+OAAAAAAD/+AAAAAAAAAAAAAf//AAAAB//BgAAAAAB//wAAAAAAAAAAAAH//gAAAAP/w4AAAAAD//+AAAAAAAAAAAAB//4AAAAD/8OAAAAAB///wAAAAAAAAAAAAf/wAAAAA/+DAAAAAAf//+AAAAAAAAAAAAH/4AAAAAP/AAAAAAAH///gAAAAAAAAAAAD/+AAAAAB/wAAAAAAA///4AAAAAAAAAAAA//AAAAAAP4AAAAAAAP//+AAAAAAAAAAAAP/gAAAAAD8AAAAAAAD+f/gAAAAAAAAAAAD/wAAAAAA8AAAAAAAA+BfwAAAAAAAAAAAA/wAAAAAAAAAAAAAAAAAH8ACAAAAAAAAAAf8AAAAAAAAAAAAAAAAAA+AAQAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAB+AAAAAAAAAAAAAAAAAAAgABAAAAAAAAAAPAAAAAAAAAAAAAAAAAAAEABAAAAAAAAAAHwAAAAAAAAAAAAAAAAAAAABgAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAA+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
  const MAP_COLS = 200;
  const MAP_ROWS = 79;
  const LAT_MAX = 84;
  const LAT_MIN = -58;
  const MAP_ASPECT = 360 / (LAT_MAX - LAT_MIN);

  // Global P2P backbone nodes.
  const NODES = [
    { name: 'New York', lon: -74.01, lat: 40.71, hub: true },
    { name: 'San Francisco', lon: -122.42, lat: 37.77, hub: true },
    { name: 'Los Angeles', lon: -118.24, lat: 34.05 },
    { name: 'Toronto', lon: -79.38, lat: 43.65 },
    { name: 'Mexico City', lon: -99.13, lat: 19.43 },
    { name: 'Sao Paulo', lon: -46.63, lat: -23.55, hub: true },
    { name: 'Buenos Aires', lon: -58.38, lat: -34.60 },
    { name: 'London', lon: -0.13, lat: 51.51, hub: true },
    { name: 'Paris', lon: 2.35, lat: 48.86 },
    { name: 'Frankfurt', lon: 8.68, lat: 50.11, hub: true },
    { name: 'Madrid', lon: -3.70, lat: 40.42 },
    { name: 'Lisbon', lon: -9.14, lat: 38.72 },
    { name: 'Rome', lon: 12.50, lat: 41.90 },
    { name: 'Stockholm', lon: 18.07, lat: 59.33 },
    { name: 'Reykjavik', lon: -21.94, lat: 64.15 },
    { name: 'Moscow', lon: 37.62, lat: 55.76 },
    { name: 'Istanbul', lon: 28.98, lat: 41.01 },
    { name: 'Cairo', lon: 31.24, lat: 30.04 },
    { name: 'Lagos', lon: 3.38, lat: 6.52 },
    { name: 'Nairobi', lon: 36.82, lat: -1.29 },
    { name: 'Johannesburg', lon: 28.05, lat: -26.20 },
    { name: 'Dubai', lon: 55.27, lat: 25.20, hub: true },
    { name: 'Mumbai', lon: 72.88, lat: 19.08 },
    { name: 'Bangkok', lon: 100.50, lat: 13.76 },
    { name: 'Singapore', lon: 103.82, lat: 1.35, hub: true },
    { name: 'Jakarta', lon: 106.85, lat: -6.21 },
    { name: 'Hong Kong', lon: 114.17, lat: 22.32, hub: true },
    { name: 'Shanghai', lon: 121.47, lat: 31.23 },
    { name: 'Beijing', lon: 116.41, lat: 39.90 },
    { name: 'Seoul', lon: 126.98, lat: 37.57 },
    { name: 'Tokyo', lon: 139.69, lat: 35.68, hub: true },
    { name: 'Sydney', lon: 151.21, lat: -33.87, hub: true },
    { name: 'Auckland', lon: 174.76, lat: -36.85 },
    { name: 'Honolulu', lon: -157.86, lat: 21.31 },
    { name: 'Anchorage', lon: -149.90, lat: 61.22 }
  ];

  // P2P links between nodes.
  const EDGES = [
    ['New York', 'London'], ['New York', 'San Francisco'], ['New York', 'Toronto'],
    ['New York', 'Sao Paulo'], ['New York', 'Madrid'], ['San Francisco', 'Tokyo'],
    ['San Francisco', 'Honolulu'], ['San Francisco', 'Los Angeles'], ['Los Angeles', 'Mexico City'],
    ['Toronto', 'London'], ['Mexico City', 'Sao Paulo'], ['Buenos Aires', 'Sao Paulo'],
    ['Buenos Aires', 'Madrid'], ['Sao Paulo', 'Lisbon'], ['London', 'Frankfurt'],
    ['London', 'Paris'], ['London', 'Madrid'], ['London', 'Reykjavik'], ['London', 'Lagos'],
    ['Frankfurt', 'Moscow'], ['Frankfurt', 'Istanbul'], ['Paris', 'Rome'], ['Madrid', 'Lisbon'],
    ['Stockholm', 'Moscow'], ['Stockholm', 'London'], ['Moscow', 'Beijing'],
    ['Istanbul', 'Dubai'], ['Cairo', 'Dubai'], ['Cairo', 'Lagos'], ['Lagos', 'Nairobi'],
    ['Nairobi', 'Johannesburg'], ['Johannesburg', 'Dubai'], ['Dubai', 'Mumbai'],
    ['Mumbai', 'Singapore'], ['Singapore', 'Hong Kong'], ['Singapore', 'Jakarta'],
    ['Singapore', 'Sydney'], ['Bangkok', 'Hong Kong'], ['Hong Kong', 'Shanghai'],
    ['Hong Kong', 'Tokyo'], ['Shanghai', 'Beijing'], ['Beijing', 'Seoul'],
    ['Seoul', 'Tokyo'], ['Tokyo', 'Sydney'], ['Sydney', 'Auckland'],
    ['Sydney', 'Jakarta'], ['Honolulu', 'Tokyo'], ['Anchorage', 'Tokyo'],
    ['Anchorage', 'San Francisco'], ['Reykjavik', 'New York'], ['Bangkok', 'Singapore']
  ];

  const mapDots = (function () {
    const raw = atob(LAND_MASK);
    const bytesPerRow = Math.ceil(MAP_COLS / 8);
    const dots = [];
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const byte = raw.charCodeAt(r * bytesPerRow + (c >> 3));
        if (byte & (1 << (7 - (c & 7)))) {
          dots.push({ x: (c + 0.5) / MAP_COLS, y: (r + 0.5) / MAP_ROWS });
        }
      }
    }
    return dots;
  })();

  const nodeByName = {};
  NODES.forEach(function (node, index) {
    node.index = index;
    node.x = (node.lon + 180) / 360;
    node.y = (LAT_MAX - node.lat) / (LAT_MAX - LAT_MIN);
    nodeByName[node.name] = node;
  });

  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  const rng = mulberry32(20180618);

  const edges = EDGES.map(function (pair) {
    const a = nodeByName[pair[0]];
    const b = nodeByName[pair[1]];
    let dlon = b.lon - a.lon;
    if (dlon > 180) dlon -= 360;
    if (dlon < -180) dlon += 360;
    const packetCount = rng() < 0.45 ? 2 : 1;
    const packets = [];
    for (let i = 0; i < packetCount; i++) {
      packets.push({
        offset: rng(),
        speed: 0.05 + rng() * 0.075,
        size: 1.25 + rng() * 1.15,
        reverse: rng() < 0.3
      });
    }
    return {
      ax: a.x,
      ay: a.y,
      bx: a.x + dlon / 360,
      by: b.y,
      bend: 0.10 + rng() * 0.14,
      phase: rng(),
      packets: packets
    };
  });

  NODES.forEach(function (node) {
    node.phase = rng();
    node.speed = 0.12 + rng() * 0.16;
    node.radius = node.hub ? 2.5 : 1.7;
  });

  function WorldNetworkEffect(targetCanvas) {
    this.canvas = targetCanvas;
    this.ctx = targetCanvas.getContext('2d');
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.mapCanvas = document.createElement('canvas');
    this.raf = null;
    this.isVisible = true;
    this.time = 0;
    this.lastTime = 0;
    this.reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    this.layout();
    this.bindEvents();
    this.drawFrame(0);

    if (!this.reducedMotion) {
      this.loop = this.loop.bind(this);
      this.raf = requestAnimationFrame(this.loop);
    }
  }

  WorldNetworkEffect.prototype.bindEvents = function () {
    const self = this;
    let resizeTimer = null;

    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        self.layout();
        self.drawFrame(self.reducedMotion ? 0 : self.time);
      }, 120);
    });

    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(function (entries) {
        self.isVisible = entries[0].isIntersecting;
        if (self.isVisible && !self.reducedMotion && !self.raf) {
          self.lastTime = performance.now();
          self.raf = requestAnimationFrame(self.loop);
        }
      }, { threshold: 0 });
      this.observer.observe(this.canvas);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && self.isVisible && !self.raf && !self.reducedMotion) {
        self.lastTime = performance.now();
        self.raf = requestAnimationFrame(self.loop);
      }
    });
  };

  WorldNetworkEffect.prototype.layout = function () {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = this.dpr;
    this.vw = vw;
    this.vh = vh;

    this.canvas.width = Math.round(vw * dpr);
    this.canvas.height = Math.round(vh * dpr);

    let mapW, mapH;
    if (vw < 700) {
      mapW = Math.max(vw * 1.45, 430);
      mapH = mapW / MAP_ASPECT;
      const maxMapH = vh * 0.62;
      if (mapH > maxMapH) {
        mapH = maxMapH;
        mapW = mapH * MAP_ASPECT;
      }
    } else {
      mapW = Math.min(vw * 0.9, 1760);
      mapH = mapW / MAP_ASPECT;
      const maxMapH = vh * 0.8;
      if (mapH > maxMapH) {
        mapH = maxMapH;
        mapW = mapH * MAP_ASPECT;
      }
    }

    this.mapW = mapW;
    this.mapH = mapH;
    this.mapX = (vw - mapW) / 2;
    this.mapY = Math.max(40, vh * 0.46 - mapH / 2);

    this.renderMapLayer();
  };

  WorldNetworkEffect.prototype.renderMapLayer = function () {
    const mapCanvas = this.mapCanvas;
    const dpr = this.dpr;
    const w = Math.max(1, Math.round(this.mapW * dpr));
    const h = Math.max(1, Math.round(this.mapH * dpr));
    mapCanvas.width = w;
    mapCanvas.height = h;

    const mctx = mapCanvas.getContext('2d');
    if (!mctx) return;
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mctx.clearRect(0, 0, this.mapW, this.mapH);

    const cellW = this.mapW / MAP_COLS;
    const cellH = this.mapH / MAP_ROWS;
    const radius = Math.max(0.6, Math.min(cellW, cellH) * 0.17);

    // Soft halo under the continent dots.
    mctx.fillStyle = 'rgba(126, 152, 190, 0.10)';
    mctx.beginPath();
    for (let i = 0; i < mapDots.length; i++) {
      const dot = mapDots[i];
      const x = dot.x * this.mapW;
      const y = dot.y * this.mapH;
      const glow = radius * 2.1;
      mctx.moveTo(x + glow, y);
      mctx.arc(x, y, glow, 0, Math.PI * 2);
    }
    mctx.fill();

    mctx.fillStyle = 'rgba(156, 178, 214, 0.42)';
    mctx.beginPath();
    for (let i = 0; i < mapDots.length; i++) {
      const dot = mapDots[i];
      const x = dot.x * this.mapW;
      const y = dot.y * this.mapH;
      mctx.moveTo(x + radius, y);
      mctx.arc(x, y, radius, 0, Math.PI * 2);
    }
    mctx.fill();
  };

  WorldNetworkEffect.prototype.pointOnCurve = function (x1, y1, cx, cy, x2, y2, t) {
    const mt = 1 - t;
    return {
      x: mt * mt * x1 + 2 * mt * t * cx + t * t * x2,
      y: mt * mt * y1 + 2 * mt * t * cy + t * t * y2
    };
  };

  WorldNetworkEffect.prototype.loop = function (now) {
    this.raf = null;
    if (!this.isVisible || document.hidden || this.reducedMotion) return;
    const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000);
    this.lastTime = now;
    this.time += dt;
    this.drawFrame(this.time);
    this.raf = requestAnimationFrame(this.loop);
  };

  WorldNetworkEffect.prototype.drawFrame = function (time) {
    const ctx = this.ctx;
    if (!ctx) return;
    const dpr = this.dpr;
    const vw = this.vw;
    const vh = this.vh;
    const mx = this.mapX;
    const my = this.mapY;
    const mw = this.mapW;
    const mh = this.mapH;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    ctx.drawImage(this.mapCanvas, mx, my, mw, mh);

    ctx.save();
    ctx.beginPath();
    ctx.rect(mx, 0, mw, vh);
    ctx.clip();

    const toX = function (nx) { return mx + nx * mw; };
    const toY = function (ny) { return my + ny * mh; };

    // Links + travelling data packets.
    for (let e = 0; e < edges.length; e++) {
      const edge = edges[e];
      const x1 = toX(edge.ax);
      const y1 = toY(edge.ay);
      const x2 = toX(edge.bx);
      const y2 = toY(edge.by);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      let nx = -dy / len;
      let ny = dx / len;
      if (ny > 0) {
        nx = -nx;
        ny = -ny;
      }
      const bend = len * edge.bend;
      const cx = (x1 + x2) / 2 + nx * bend;
      const cy = (y1 + y2) / 2 + ny * bend;
      const pulse = 0.5 + 0.5 * Math.sin((time * 0.5 + edge.phase) * Math.PI * 2);

      for (let k = -1; k <= 1; k++) {
        const shift = k * mw;
        const minX = Math.min(x1, x2, cx) + shift;
        const maxX = Math.max(x1, x2, cx) + shift;
        if (maxX < mx - 2 || minX > mx + mw + 2) continue;

        ctx.beginPath();
        ctx.moveTo(x1 + shift, y1);
        ctx.quadraticCurveTo(cx + shift, cy, x2 + shift, y2);
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = 'rgba(216, 177, 90, 0.13)';
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x1 + shift, y1);
        ctx.quadraticCurveTo(cx + shift, cy, x2 + shift, y2);
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = 'rgba(232, 197, 71, ' + (0.12 + 0.12 * pulse).toFixed(3) + ')';
        ctx.stroke();

        for (let p = 0; p < edge.packets.length; p++) {
          const packet = edge.packets[p];
          let t = (time * packet.speed + packet.offset) % 1;
          if (packet.reverse) t = 1 - t;
          const pos = this.pointOnCurve(x1 + shift, y1, cx + shift, cy, x2 + shift, y2, t);
          const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
          const alpha = 0.25 + 0.75 * fade;
          const size = packet.size * (0.8 + 0.4 * fade);

          ctx.beginPath();
          ctx.arc(pos.x, pos.y, size * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(232, 197, 71, ' + (0.14 * alpha).toFixed(3) + ')';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 232, 160, ' + (0.92 * alpha).toFixed(3) + ')';
          ctx.fill();
        }
      }
    }

    // Glowing nodes with expanding pulse rings.
    for (let i = 0; i < NODES.length; i++) {
      const node = NODES[i];
      const px = toX(node.x);
      const py = toY(node.y);
      const phase = (time * node.speed + node.phase) % 1;
      const ringRadius = (node.hub ? 4 : 3) + phase * (node.hub ? 18 : 11);
      const ringAlpha = (1 - phase) * (node.hub ? 0.42 : 0.26);

      ctx.beginPath();
      ctx.arc(px, py, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(232, 197, 71, ' + ringAlpha.toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();

      const glowRadius = node.hub ? 9 : 6;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, glowRadius);
      grad.addColorStop(0, 'rgba(255, 221, 128, 0.55)');
      grad.addColorStop(0.45, 'rgba(232, 197, 71, 0.22)');
      grad.addColorStop(1, 'rgba(232, 197, 71, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = node.hub ? 'rgba(255, 236, 179, 0.98)' : 'rgba(240, 206, 118, 0.9)';
      ctx.fill();
    }

    ctx.restore();
  };

  new WorldNetworkEffect(canvas);
})();
