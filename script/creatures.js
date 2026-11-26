/* ==========================================================
   Dragon & phoenix — skeleton-driven creatures drawn on a canvas.
   Each creature is a chain of spine points that follows a steered head,
   so the body coils naturally. A director makes them sweep across the
   sky, circle the pearl and twist around each other.
   ========================================================== */
(function () {
    'use strict';
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var PI = Math.PI, TAU = PI * 2, cos = Math.cos, sin = Math.sin, hyp = Math.hypot, atan2 = Math.atan2;
    var min = Math.min, max = Math.max, pow = Math.pow, abs = Math.abs;

    function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function sm(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
    function wrap(a) { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; }
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function rgb(c, k, a) {
        return 'rgba(' + (min(255, c[0] * k) | 0) + ',' + (min(255, c[1] * k) | 0) + ',' + (min(255, c[2] * k) | 0) + ',' + (a == null ? 1 : a) + ')';
    }

    var cv, ctx, W, H, DPR, S = 1, C = { x: 0, y: 0 };
    var hashT = /t=(\d+)/.exec(location.hash);
    var start = 0, last = 0;

    function resize() {
        DPR = min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth; H = window.innerHeight;
        cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
        S = clamp(min(W, H * 1.7) / 1250, 0.55, 1.3);
        C.x = W * (W < 700 ? 0.5 : 0.6); C.y = H * 0.46;
    }

    /* ---------------------------------------------------------
       Chains (whiskers, crest plumes, tail feathers)
       --------------------------------------------------------- */
    function Chain(n, sp, anchor, o) {
        this.n = n; this.sp = sp; this.anchor = anchor; this.o = o; this.p = [];
        for (var i = 0; i < n; i++) this.p.push({ x: -5e3, y: -5e3 });
    }
    Chain.prototype.reset = function () {
        var a = this.anchor();
        for (var i = 0; i < this.n; i++) { this.p[i].x = a.x; this.p[i].y = a.y; }
    };
    Chain.prototype.update = function (dt, time) {
        var a = this.anchor(), p = this.p, sp = this.sp * S, o = this.o;
        p[0].x = a.x; p[0].y = a.y;
        for (var i = 1; i < this.n; i++) {
            var q = p[i - 1], r = p[i];
            var dx = q.x - r.x, dy = q.y - r.y, d = hyp(dx, dy) || 1;
            r.x = q.x - dx / d * sp; r.y = q.y - dy / d * sp;
            var k = i / this.n;
            var wob = sin(time * o.f + i * o.ph + o.s) * o.amp * k * S * dt * 60;
            r.x += -dy / d * wob; r.y += dx / d * wob;
            if (o.spread) { r.x += -dy / d * o.spread * k * S * dt * 60; r.y += dx / d * o.spread * k * S * dt * 60; }
            r.y -= (o.rise || 0) * k * S * dt * 60;
        }
    };

    /* ---------------------------------------------------------
       Creature: steered head + follow-the-leader spine
       --------------------------------------------------------- */
    function Creature(cfg) {
        this.cfg = cfg; this.n = cfg.n; this.pts = [];
        this.tx = []; this.ty = []; this.nx = []; this.ny = []; this.w = []; this.s = [];
        for (var i = 0; i < this.n; i++) {
            this.pts.push({ x: -5e3, y: -5e3, z: 0 });
            this.tx.push(1); this.ty.push(0); this.nx.push(0); this.ny.push(-1); this.w.push(1); this.s.push(1);
        }
        this.h = { x: -5e3, y: -5e3, a: 0, v: 0, z: 0 };
        this.alive = false; this.pending = null; this.cur = null; this.leaving = false;
        this.phase = Math.random() * 6; this.flip = 1; this.ha = 0; this.chains = [];
    }
    Creature.prototype.spawn = function (x, y, a) {
        var sp = this.cfg.sp * S, h = this.h;
        h.x = x; h.y = y; h.a = a; h.v = this.cfg.vmin * S; h.z = 0;
        for (var i = 0; i < this.n; i++) {
            var p = this.pts[i]; p.x = x - cos(a) * i * sp; p.y = y - sin(a) * i * sp; p.z = 0;
        }
        this.geom();
        this.hx = x; this.hy = y; this.ha = a;
        for (var c = 0; c < this.chains.length; c++) this.chains[c].reset();
        this.alive = true;
    };
    Creature.prototype.isOff = function (m) {
        for (var i = 0; i < this.n; i++) {
            var p = this.pts[i];
            if (p.x > -m && p.x < W + m && p.y > -m && p.y < H + m) return false;
        }
        return true;
    };
    Creature.prototype.step = function (dt, tx, ty, tz) {
        var h = this.h, cfg = this.cfg, i;
        var dx = tx - h.x, dy = ty - h.y, d = hyp(dx, dy) + 1e-6;
        h.a += clamp(wrap(atan2(dy, dx) - h.a), -cfg.turn * dt, cfg.turn * dt);
        var vt = clamp(d * 1.8, cfg.vmin * S, cfg.vmax * S);
        h.v += (vt - h.v) * min(1, dt * 2);
        h.x += cos(h.a) * h.v * dt; h.y += sin(h.a) * h.v * dt;
        h.z += (tz - h.z) * min(1, dt * 2.5);
        this.phase += dt * cfg.undF * TAU * (0.55 + 0.45 * h.v / (cfg.vmax * S));
        var w = sin(this.phase) * cfg.undA * S;
        var p0 = this.pts[0];
        p0.x = h.x - sin(h.a) * w; p0.y = h.y + cos(h.a) * w; p0.z = h.z;
        var sp = cfg.sp * S;
        for (i = 1; i < this.n; i++) {
            var a = this.pts[i - 1], b = this.pts[i];
            var ddx = a.x - b.x, ddy = a.y - b.y, dd = hyp(ddx, ddy) || 1;
            b.x = a.x - ddx / dd * sp; b.y = a.y - ddy / dd * sp;
            b.z += (a.z - b.z) * min(1, dt * cfg.zl);
        }
        for (i = 1; i < this.n - 1; i++) {      // soften kinks
            var A = this.pts[i - 1], B = this.pts[i], D = this.pts[i + 1];
            B.x = (A.x + 2 * B.x + D.x) / 4; B.y = (A.y + 2 * B.y + D.y) / 4;
        }
        this.geom();
        var s0 = this.s[0];
        var tgt = s0 > 0.15 ? 1 : s0 < -0.15 ? -1 : (this.flip >= 0 ? 1 : -1);
        this.flip += clamp(tgt - this.flip, -dt * 4, dt * 4);
        this.ha = atan2(this.ty[0], this.tx[0]);
        this.hx = this.pts[0].x; this.hy = this.pts[0].y;
    };
    Creature.prototype.geom = function () {
        var n = this.n, P = this.pts, i;
        for (i = 0; i < n; i++) {
            var a = P[max(i - 1, 0)], b = P[min(i + 1, n - 1)];
            var tx = a.x - b.x, ty = a.y - b.y, l = hyp(tx, ty) || 1;
            tx /= l; ty /= l;
            this.tx[i] = tx; this.ty[i] = ty; this.nx[i] = ty; this.ny[i] = -tx;
            this.s[i] = clamp(-this.ny[i] * 2.2, -1, 1);
            this.w[i] = this.cfg.width(i / (n - 1)) * S;
        }
        for (var pass = 0; pass < 2; pass++)
            for (i = 1; i < n - 1; i++) this.s[i] = (this.s[i - 1] + 2 * this.s[i] + this.s[i + 1]) / 4;
    };
    // local head coordinates -> world
    Creature.prototype.hw = function (lx, ly) {
        var ca = cos(this.ha), sa = sin(this.ha), y = ly * this.flip, k = S * (this.cfg.hs || 1);
        return { x: this.hx + (lx * ca - y * sa) * k, y: this.hy + (lx * sa + y * ca) * k };
    };

    /* ---------------------------------------------------------
       Palettes
       --------------------------------------------------------- */
    var DC = { dark0: [16, 66, 108], dark1: [36, 118, 160], mid0: [36, 120, 150], mid1: [92, 196, 198],
               belly: [250, 244, 222], hi: [206, 246, 238], gold: [255, 198, 74], horn0: [222, 168, 66], horn1: [255, 242, 196],
               fl0: [255, 104, 36], fl1: [255, 228, 110] };
    var PC = { dorsal: [236, 96, 48], belly: [255, 214, 120], gold: [255, 200, 86], orange: [248, 140, 52],
               red: [220, 56, 44], teal: [52, 198, 172], blue: [34, 124, 196], stem: [40, 176, 150] };

    /* ---------------------------------------------------------
       Dragon
       --------------------------------------------------------- */
    var round = Math.round;

    var dragon = new Creature({
        n: 62, sp: 10.5, vmin: 90, vmax: 340, turn: 1.8, undA: 15, undF: 0.8, zl: 7, hs: 1.35,
        width: function (u) {
            var f = (0.6 + 0.4 * sm(0, 0.1, u)) * (1 - 0.82 * pow(u, 0.85));
            return 30 * f + 1.5;
        }
    });
    dragon.chains = [
        new Chain(20, 10, function () { return dragon.hw(90, -6); }, { f: 3.0, ph: 0.5, s: 0, amp: 6, rise: 0.4 }),
        new Chain(20, 10, function () { return dragon.hw(86, -1); }, { f: 2.6, ph: 0.45, s: 2, amp: 5.5, rise: 0.3 }),
        new Chain(12, 9, function () { return dragon.hw(78, 14); }, { f: 3.4, ph: 0.7, s: 4, amp: 4.5, rise: -0.2 })
    ];
    // flame tuft streaming from the tip of the tail
    function dragonTail(off) {
        return function () {
            var i = dragon.n - 1;
            return { x: dragon.pts[i].x - dragon.tx[i] * 62 * S + dragon.nx[i] * off * S,
                     y: dragon.pts[i].y - dragon.ty[i] * 62 * S + dragon.ny[i] * off * S };
        };
    }
    dragon.tuft = [[-11, -0.12, 0.2, 14], [-5.5, -0.06, 1.3, 18], [0, 0, 2.4, 22], [5.5, 0.06, 3.5, 18], [11, 0.12, 4.6, 14]].map(function (t) {
        return new Chain(t[3], 9, dragonTail(t[0]), { f: 1.5, ph: 0.2, s: t[2], amp: 1.1, spread: t[1], rise: 0 });
    });
    dragon.chains = dragon.chains.concat(dragon.tuft);

    function drawLeg(px, py, vx, vy, tx, ty, ph, k, sh, time) {
        var L1 = 34 * S * k, L2 = 30 * S * k, sw = sin(time * 2.4 + ph);
        var d1x = vx * 0.8 - tx * (0.5 + 0.25 * sw), d1y = vy * 0.8 - ty * (0.5 + 0.25 * sw);
        var l = hyp(d1x, d1y) || 1; d1x /= l; d1y /= l;
        var kx = px + d1x * L1, ky = py + d1y * L1;
        var d2x = vx * 0.45 + tx * (0.75 - 0.3 * sw), d2y = vy * 0.45 + ty * (0.75 - 0.3 * sw);
        l = hyp(d2x, d2y) || 1; d2x /= l; d2y /= l;
        var fx = kx + d2x * L2, fy = ky + d2y * L2, c;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        // golden flame tuft at the elbow
        ctx.fillStyle = rgb(DC.fl0, sh, 0.9);
        ctx.beginPath(); ctx.moveTo(kx - tx * 6 * S, ky - ty * 6 * S);
        ctx.quadraticCurveTo(kx + d1x * 14 * S - tx * 12 * S, ky + d1y * 14 * S - ty * 12 * S, kx - tx * 30 * S + d1x * 6 * S, ky - ty * 30 * S + d1y * 6 * S);
        ctx.quadraticCurveTo(kx - tx * 14 * S, ky - ty * 14 * S, kx + tx * 4 * S, ky + ty * 4 * S); ctx.fill();
        ctx.strokeStyle = rgb(DC.dark1, sh); ctx.lineWidth = 15 * S * k;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(kx, ky); ctx.stroke();
        ctx.lineWidth = 10 * S * k;
        ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.strokeStyle = rgb(DC.mid1, sh, 0.55); ctx.lineWidth = 3 * S;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
        for (c = -1; c <= 2; c++) {                                    // golden talons
            var a = atan2(d2y, d2x) + (c - 0.5) * 0.55, ex = fx + cos(a) * 17 * S * k, ey = fy + sin(a) * 17 * S * k;
            ctx.fillStyle = rgb(DC.gold, sh);
            ctx.beginPath(); ctx.moveTo(fx + cos(a + 1.57) * 3.2 * S, fy + sin(a + 1.57) * 3.2 * S);
            ctx.quadraticCurveTo(fx + cos(a - 0.45) * 11 * S * k, fy + sin(a - 0.45) * 11 * S * k, ex, ey);
            ctx.quadraticCurveTo(fx + cos(a + 0.2) * 9 * S * k, fy + sin(a + 0.2) * 9 * S * k, fx + cos(a - 1.57) * 3.2 * S, fy + sin(a - 1.57) * 3.2 * S);
            ctx.closePath(); ctx.fill();
        }
    }

    function drawDragonHead(cr, time) {
        ctx.save();
        ctx.translate(cr.hx, cr.hy); ctx.rotate(cr.ha); ctx.scale(S * cr.cfg.hs, S * cr.cfg.hs * cr.flip);
        var sh = 0.74 + 0.26 * (cr.h.z * 0.5 + 0.5), g, i;
        var jaw = 0.12 + 0.07 * sin(time * 2.1);
        ctx.lineCap = 'round';

        // far horn
        ctx.save(); ctx.translate(8, 8); ctx.scale(0.86, 0.86); ctx.globalAlpha = 0.7;
        ctx.fillStyle = rgb(DC.horn0, sh * 0.8);
        ctx.beginPath(); ctx.moveTo(6, -22); ctx.bezierCurveTo(-20, -40, -60, -62, -104, -74);
        ctx.bezierCurveTo(-64, -52, -34, -34, -4, -12); ctx.closePath(); ctx.fill(); ctx.restore();

        // flowing mane: many fine teal strands
        for (i = 0; i < 14; i++) {
            var bx = -6 - i * 3.4, by = -22 + i * 1.6, w1 = sin(time * 3.0 + i * 0.6) * 9, len = 56 + (i % 4) * 14;
            ctx.strokeStyle = i % 3 === 0 ? rgb(DC.horn1, sh, 0.9) : rgb(mix(DC.mid1, DC.dark1, (i % 5) / 5), sh, 0.95);
            ctx.lineWidth = 2.6 - i * 0.08;
            ctx.beginPath(); ctx.moveTo(bx, by);
            ctx.bezierCurveTo(bx - len * 0.3, by - 14 + w1, bx - len * 0.7, by + 6 - w1, bx - len, by - 10 + w1 * 1.3); ctx.stroke();
        }

        // main horn (long, cream → gold)
        g = ctx.createLinearGradient(6, -22, -104, -74);
        g.addColorStop(0, rgb(DC.horn0, sh)); g.addColorStop(1, rgb(DC.horn1, sh));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(6, -22); ctx.bezierCurveTo(-20, -40, -60, -62, -104, -74);
        ctx.bezierCurveTo(-64, -52, -34, -34, -4, -12); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-34, -46); ctx.bezierCurveTo(-48, -60, -62, -84, -70, -96);
        ctx.bezierCurveTo(-58, -78, -46, -64, -28, -40); ctx.closePath(); ctx.fill();

        // ear fin
        g = ctx.createLinearGradient(-6, 0, -66, 8);
        g.addColorStop(0, rgb(DC.mid1, sh, 0.95)); g.addColorStop(1, rgb(DC.fl0, sh, 0.55));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(-6, 0); ctx.bezierCurveTo(-26, -18, -52, -12, -72, 10);
        ctx.bezierCurveTo(-50, 8, -30, 12, -8, 12); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = rgb(DC.hi, sh, 0.55); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-10, 3); ctx.lineTo(-56, -2); ctx.moveTo(-10, 6); ctx.lineTo(-60, 5); ctx.moveTo(-10, 9); ctx.lineTo(-54, 10); ctx.stroke();

        // mouth interior + lower jaw
        ctx.save(); ctx.translate(28, 10); ctx.rotate(jaw); ctx.translate(-28, -10);
        ctx.fillStyle = rgb([130, 24, 34], sh);
        ctx.beginPath(); ctx.moveTo(30, 9); ctx.lineTo(98, 7); ctx.lineTo(98, 14); ctx.lineTo(30, 18); ctx.closePath(); ctx.fill();
        g = ctx.createLinearGradient(0, 8, 0, 28);
        g.addColorStop(0, rgb(DC.dark1, sh)); g.addColorStop(1, rgb(DC.belly, sh));
        ctx.fillStyle = g; ctx.strokeStyle = rgb(DC.gold, sh, 0.9); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(30, 9); ctx.bezierCurveTo(52, 10, 76, 7, 98, 7);
        ctx.bezierCurveTo(101, 17, 82, 27, 58, 27); ctx.bezierCurveTo(44, 27, 32, 23, 22, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fffaf0';
        for (i = 0; i < 4; i++) { var tx = 90 - i * 14; ctx.beginPath(); ctx.moveTo(tx, 8); ctx.lineTo(tx - 3, 8); ctx.lineTo(tx - 1.5, 2); ctx.closePath(); ctx.fill(); }
        ctx.strokeStyle = rgb([214, 56, 66], sh); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(40, 14); ctx.quadraticCurveTo(70, 18 + sin(time * 5) * 3, 94, 12); ctx.stroke();
        ctx.restore();

        // skull / upper jaw
        g = ctx.createLinearGradient(0, -32, 0, 12);
        g.addColorStop(0, rgb([104, 206, 214], sh)); g.addColorStop(0.5, rgb(DC.mid0, sh)); g.addColorStop(1, rgb(DC.dark0, sh));
        ctx.fillStyle = g; ctx.strokeStyle = rgb(DC.gold, sh, 0.95); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-26, -4); ctx.bezierCurveTo(-24, -24, 6, -32, 34, -26);
        ctx.bezierCurveTo(56, -22, 74, -20, 92, -14); ctx.bezierCurveTo(104, -11, 110, -4, 102, 0);
        ctx.bezierCurveTo(94, 4, 84, 2, 74, 5); ctx.lineTo(34, 10);
        ctx.bezierCurveTo(10, 14, -16, 12, -30, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fffaf0';
        ctx.beginPath(); ctx.moveTo(78, 4); ctx.lineTo(86, 3); ctx.lineTo(81, 17); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(62, 6); ctx.lineTo(67, 6); ctx.lineTo(64, 13); ctx.closePath(); ctx.fill();
        // head scales
        ctx.strokeStyle = rgb(DC.horn1, sh, 0.5); ctx.lineWidth = 1.1;
        for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-4 + i * 12, -14 + (i % 2) * 5, 5.5, PI * 0.8, PI * 1.8); ctx.stroke(); }
        // cheek spines (flame)
        ctx.fillStyle = rgb(DC.fl0, sh);
        for (i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(4 - i * 9, 8 + i); ctx.lineTo(-8 - i * 9, 20 + i); ctx.lineTo(-3 - i * 9, 4 + i); ctx.closePath(); ctx.fill(); }
        // nostril
        ctx.fillStyle = rgb([6, 40, 56], sh);
        ctx.beginPath(); ctx.ellipse(93, -8, 3.2, 2, -0.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = rgb(DC.gold, sh); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(90, -12); ctx.bezierCurveTo(96, -20, 104, -16, 100, -11); ctx.stroke();
        // brow (fierce)
        g = ctx.createLinearGradient(10, -20, 52, -20);
        g.addColorStop(0, rgb(DC.horn1, sh)); g.addColorStop(1, rgb(DC.horn0, sh));
        ctx.strokeStyle = g; ctx.lineWidth = 4.6;
        ctx.beginPath(); ctx.moveTo(6, -14); ctx.quadraticCurveTo(26, -34, 54, -20); ctx.stroke();
        // eye
        g = ctx.createRadialGradient(29, -13, 0, 29, -13, 10);
        g.addColorStop(0, '#fff3a8'); g.addColorStop(0.5, '#ffb62e'); g.addColorStop(1, '#e0561c');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(17, -11); ctx.quadraticCurveTo(28, -26, 42, -14); ctx.quadraticCurveTo(28, -6, 17, -11); ctx.fill();
        ctx.fillStyle = '#1b0a06';
        ctx.beginPath(); ctx.ellipse(30, -13, 1.7, 5.2, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.beginPath(); ctx.arc(33, -16, 1.5, 0, TAU); ctx.fill();
        ctx.restore();
    }

    function buildDragon(cr, items, time) {
        var n = cr.n, P = cr.pts, sp = cr.cfg.sp * S, iL1 = round(n * 0.2), iL2 = round(n * 0.58);
        function seg(i) {
            items.push({ k: P[i].z + (n - i) * 1e-4, f: function () {
                var u = i / (n - 1), p = P[i], q = P[i + 1], w0 = cr.w[i], w1 = cr.w[i + 1];
                var n0x = cr.nx[i], n0y = cr.ny[i], n1x = cr.nx[i + 1], n1y = cr.ny[i + 1];
                var tx = cr.tx[i], ty = cr.ty[i], s = cr.s[i], as = abs(s), d = s >= 0 ? 1 : -1;
                var sh = 0.72 + 0.28 * (p.z * 0.5 + 0.5);
                var dk = mix(DC.dark0, DC.dark1, pow(u, 0.7)), md = mix(DC.mid0, DC.mid1, pow(u, 0.9));
                var D = mix(md, dk, as), B = mix(md, DC.belly, as), G = mix(md, DC.gold, as);
                var mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, mw = (w0 + w1) / 2, mnx = (n0x + n1x) / 2, mny = (n0y + n1y) / 2;
                var g = ctx.createLinearGradient(mx + mnx * mw, my + mny * mw, mx - mnx * mw, my - mny * mw);
                if (s >= 0) {
                    g.addColorStop(0, rgb(D, sh)); g.addColorStop(0.55, rgb(md, sh)); g.addColorStop(0.6, rgb(G, sh));
                    g.addColorStop(0.66, rgb(B, sh)); g.addColorStop(1, rgb(B, sh));
                } else {
                    g.addColorStop(0, rgb(B, sh)); g.addColorStop(0.34, rgb(B, sh)); g.addColorStop(0.4, rgb(G, sh));
                    g.addColorStop(0.45, rgb(md, sh)); g.addColorStop(1, rgb(D, sh));
                }
                ctx.beginPath();
                ctx.moveTo(p.x + n0x * w0, p.y + n0y * w0); ctx.lineTo(q.x + n1x * w1, q.y + n1y * w1);
                ctx.lineTo(q.x - n1x * w1, q.y - n1y * w1); ctx.lineTo(p.x - n0x * w0, p.y - n0y * w0); ctx.closePath();
                ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.stroke();

                if (w0 > 4) {                                   // big overlapping scales on the back
                    var ang = atan2(ty, tx), r = max(2.5, w0 * 0.46), fade = clamp(0.35 + as * 0.65, 0, 1);
                    for (var j = 0; j < 3; j++) {
                        var off = d * ((-0.15 + j * 0.36 + ((i & 1) ? 0.18 : 0)) * w0);
                        var cx = p.x + n0x * off, cy = p.y + n0y * off;
                        ctx.beginPath(); ctx.arc(cx, cy, r, ang + PI / 2, ang + PI * 1.5);
                        ctx.fillStyle = 'rgba(0,30,54,' + (0.16 * sh * fade) + ')'; ctx.fill();
                        ctx.strokeStyle = 'rgba(255,230,160,' + (0.5 * sh * fade) + ')'; ctx.lineWidth = 1.1; ctx.stroke();
                    }
                }
                if (as > 0.25) {                                // belly plate ribs
                    var bs = -d, bx0 = p.x + n0x * bs * w0 * 0.42, by0 = p.y + n0y * bs * w0 * 0.42;
                    ctx.strokeStyle = 'rgba(176,128,60,' + (0.55 * as * sh) + ')'; ctx.lineWidth = 1.1;
                    ctx.beginPath(); ctx.moveTo(bx0, by0);
                    ctx.quadraticCurveTo(p.x + n0x * bs * w0 * 0.7 - tx * sp * 0.5, p.y + n0y * bs * w0 * 0.7 - ty * sp * 0.5, p.x + n0x * bs * w0, p.y + n0y * bs * w0);
                    ctx.stroke();
                }
                var st = max(0, (as - 0.15) / 0.85);
                if (i >= 1 && st > 0 && w0 > 2) {              // flame fin along the back
                    var fx = p.x + n0x * d * w0, fy = p.y + n0y * d * w0;
                    var hgt = (8 + w0 * 1.0) * st * (1 + 0.18 * sin(time * 6 + i * 0.7)) * (1 + u * 0.45);
                    var tipx = fx + n0x * d * hgt - tx * sp * 2.8, tipy = fy + n0y * d * hgt - ty * sp * 2.8;
                    var fg = ctx.createLinearGradient(fx, fy, tipx, tipy);
                    fg.addColorStop(0, rgb(DC.fl0, sh, 0.96)); fg.addColorStop(1, rgb(DC.fl1, sh, 0.9));
                    ctx.fillStyle = fg;
                    ctx.beginPath(); ctx.moveTo(fx + tx * sp * 0.9, fy + ty * sp * 0.9);
                    ctx.quadraticCurveTo(fx + n0x * d * hgt * 0.7 + tx * sp * 0.2, fy + n0y * d * hgt * 0.7 + ty * sp * 0.2, tipx, tipy);
                    ctx.quadraticCurveTo(fx + n0x * d * hgt * 0.15 - tx * sp * 1.2, fy + n0y * d * hgt * 0.15 - ty * sp * 1.2, fx - tx * sp * 0.9, fy - ty * sp * 0.9);
                    ctx.closePath(); ctx.fill();
                }
                if ((i === iL1 || i === iL2) && as > 0.3) {     // legs
                    var vs = -d, k = sm(0.25, 0.75, as);
                    drawLeg(p.x + n0x * vs * w0 * 0.6, p.y + n0y * vs * w0 * 0.6, n0x * vs, n0y * vs, tx, ty, i * 0.8, k, sh, time);
                }
            } });
        }
        for (var i = 0; i < n - 1; i++) seg(i);
        var hk = P[0].z + (n + 3) * 1e-4;
        for (var c = 0; c < 3; c++) (function (ch, idx) {
            items.push({ k: hk - 0.0004, f: function () {
                var sh = 0.75 + 0.25 * (cr.h.z * 0.5 + 0.5);
                ctx.lineCap = 'round';
                for (var j = 0; j < ch.n - 1; j++) {
                    var k = j / (ch.n - 1);
                    ctx.beginPath(); ctx.moveTo(ch.p[j].x, ch.p[j].y); ctx.lineTo(ch.p[j + 1].x, ch.p[j + 1].y);
                    ctx.lineWidth = lerp(idx === 2 ? 3.2 : 3.8, 0.7, k) * S;
                    ctx.strokeStyle = rgb(mix(DC.horn1, DC.gold, k), sh, 0.95 - 0.5 * k); ctx.stroke();
                }
            } });
        })(cr.chains[c], c);
        // tail: leaf-shaped fin + streaming flame tuft, tucked just behind the last scales
        var tkz = P[n - 1].z - 0.002;
        items.push({ k: tkz, f: function () {
            var e = P[n - 1], a = P[n - 3], dx = e.x - a.x, dy = e.y - a.y, l = hyp(dx, dy) || 1, sh = 0.74 + 0.26 * (e.z * 0.5 + 0.5);
            dx /= l; dy /= l;
            var px = -dy, py = dx, L = 74 * S, Wd = 24 * S;
            var g = ctx.createLinearGradient(e.x, e.y, e.x + dx * L, e.y + dy * L);
            g.addColorStop(0, rgb(DC.mid0, sh)); g.addColorStop(0.5, rgb(DC.mid1, sh, 0.92)); g.addColorStop(1, rgb(DC.fl0, sh, 0.85));
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(e.x + px * 5 * S, e.y + py * 5 * S);
            ctx.bezierCurveTo(e.x + dx * L * 0.35 + px * Wd, e.y + dy * L * 0.35 + py * Wd, e.x + dx * L * 0.8 + px * Wd * 0.5, e.y + dy * L * 0.8 + py * Wd * 0.5, e.x + dx * L, e.y + dy * L);
            ctx.bezierCurveTo(e.x + dx * L * 0.8 - px * Wd * 0.5, e.y + dy * L * 0.8 - py * Wd * 0.5, e.x + dx * L * 0.35 - px * Wd, e.y + dy * L * 0.35 - py * Wd, e.x - px * 5 * S, e.y - py * 5 * S);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = rgb(DC.horn1, sh, 0.7); ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + dx * L * 0.95, e.y + dy * L * 0.95);
            for (var r = -2; r <= 2; r += 4) { ctx.moveTo(e.x + dx * L * 0.15, e.y + dy * L * 0.15); ctx.quadraticCurveTo(e.x + dx * L * 0.5 + px * r * Wd * 0.25, e.y + dy * L * 0.5 + py * r * Wd * 0.25, e.x + dx * L * 0.8 + px * r * Wd * 0.22, e.y + dy * L * 0.8 + py * r * Wd * 0.22); }
            ctx.stroke();
        } });
        cr.tuft.forEach(function (ch, idx) {
            items.push({ k: tkz - 0.0005, f: function () {
                var sh = 0.76 + 0.24 * (P[n - 1].z * 0.5 + 0.5);
                ctx.lineCap = 'round';
                for (var j = 0; j < ch.n - 1; j++) {
                    var u = j / (ch.n - 1), wd = (2 + 9 * pow(sin(PI * clamp(u * 1.05, 0, 1)), 0.9)) * S * (idx === 2 ? 1.25 : 1);
                    var col = mix(DC.fl0, DC.fl1, u);
                    ctx.beginPath(); ctx.moveTo(ch.p[j].x, ch.p[j].y); ctx.lineTo(ch.p[j + 1].x, ch.p[j + 1].y);
                    ctx.lineWidth = wd; ctx.strokeStyle = rgb(col, sh, 0.92 - 0.35 * u); ctx.stroke();
                    ctx.lineWidth = max(1, wd * 0.22); ctx.strokeStyle = 'rgba(255,250,214,' + 0.6 * (1 - u) * sh + ')';
                    ctx.beginPath(); ctx.moveTo(ch.p[j].x, ch.p[j].y); ctx.lineTo(ch.p[j + 1].x, ch.p[j + 1].y); ctx.stroke();
                }
            } });
        });
        items.push({ k: hk, f: function () { drawDragonHead(cr, time); } });
    }

    /* ---------------------------------------------------------
       Phoenix
       --------------------------------------------------------- */
    var phoenix = new Creature({
        n: 22, sp: 9.5, vmin: 110, vmax: 460, turn: 2.5, undA: 6, undF: 1.4, zl: 9, hs: 1.5,
        width: function (u) { return 3 + 21 * pow(sin(PI * clamp((u - 0.03) / 0.9, 0, 1)), 0.8); }
    });
    function tailAnchor(off) {
        return function () {
            var i = phoenix.n - 1;
            return { x: phoenix.pts[i].x + phoenix.nx[i] * off * S, y: phoenix.pts[i].y + phoenix.ny[i] * off * S };
        };
    }
    var TAILS = [[-17, -0.2, 0.4], [-8.5, -0.1, 1.5], [0, 0, 0.1], [8.5, 0.1, 2.4], [17, 0.2, 3.2]];
    phoenix.tails = TAILS.map(function (t) {
        return new Chain(30, 11, tailAnchor(t[0]), { f: 1.5, ph: 0.22, s: t[2], amp: 1.6, spread: t[1], rise: 0 });
    });
    phoenix.crests = [
        new Chain(11, 9, function () { return phoenix.hw(-2, -9); }, { f: 3.2, ph: 0.6, s: 0, amp: 4.5, rise: 0.6 }),
        new Chain(13, 9, function () { return phoenix.hw(2, -10); }, { f: 2.8, ph: 0.5, s: 1.6, amp: 4.2, rise: 0.7 }),
        new Chain(10, 9, function () { return phoenix.hw(-5, -7); }, { f: 3.6, ph: 0.7, s: 3.1, amp: 4.8, rise: 0.4 })
    ];
    phoenix.chains = phoenix.tails.concat(phoenix.crests);

    function drawFeather(R, Tp, wf, bendx, bendy, cA, cB, sh, al) {
        var dx = Tp.x - R.x, dy = Tp.y - R.y, l = hyp(dx, dy) || 1, px = -dy / l, py = dx / l;
        var mx = R.x + dx * 0.55 + bendx, my = R.y + dy * 0.55 + bendy;
        var g = ctx.createLinearGradient(R.x, R.y, Tp.x, Tp.y);
        g.addColorStop(0, rgb(cA, sh, al)); g.addColorStop(1, rgb(cB, sh, al));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(R.x + px * wf * 0.5, R.y + py * wf * 0.5);
        ctx.quadraticCurveTo(mx + px * wf * 0.95, my + py * wf * 0.95, Tp.x + bendx * 0.6, Tp.y + bendy * 0.6);
        ctx.quadraticCurveTo(mx - px * wf * 0.85, my - py * wf * 0.85, R.x - px * wf * 0.5, R.y - py * wf * 0.5);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,248,214,' + (0.4 * al) + ')'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(R.x, R.y); ctx.quadraticCurveTo(mx, my, Tp.x + bendx * 0.6, Tp.y + bendy * 0.6); ctx.stroke();
    }

    function drawWing(cr, near, time) {
        var iW = round(cr.n * 0.36), p = cr.pts[iW], tx = cr.tx[iW], ty = cr.ty[iW], s = clamp(cr.s[iW] * 1.3, -1, 1);
        var upx = cr.nx[iW] * s, upy = cr.ny[iW] * s;
        var sh = (0.72 + 0.28 * (p.z * 0.5 + 0.5)) * (near ? 1 : 0.8), al = near ? 0.96 : 0.74;
        var ph = time * TAU * 1.35 + (near ? 0 : 0.8), K = 11, k;
        var sx = p.x + upx * cr.w[iW] * 0.5, sy = p.y + upy * cr.w[iW] * 0.5;
        function dir(g) { return { x: -tx * cos(g) + upx * sin(g), y: -ty * cos(g) + upy * sin(g) }; }
        function ang(k, extra) { return 0.45 + 0.85 * sin(ph - extra - k * 0.09) - k * 0.115; }
        for (k = K - 1; k >= 0; k--) {                                           // long teal flight feathers
            var d = dir(ang(k, 0)), L = (176 - k * 9) * S, R = { x: sx + d.x * 12 * S, y: sy + d.y * 12 * S };
            drawFeather(R, { x: R.x + d.x * L, y: R.y + d.y * L }, 15 * S, -tx * L * 0.12, -ty * L * 0.12,
                mix(PC.teal, PC.stem, k / K), mix(PC.blue, PC.teal, (K - k) / (K * 1.6)), sh, al);
        }
        for (k = 8; k >= 0; k--) {                                               // orange coverts
            var d2 = dir(ang(k, 0.16) - 0.04), L2 = (112 - k * 8) * S, R2 = { x: sx + d2.x * 10 * S, y: sy + d2.y * 10 * S };
            drawFeather(R2, { x: R2.x + d2.x * L2, y: R2.y + d2.y * L2 }, 16 * S, -tx * L2 * 0.1, -ty * L2 * 0.1,
                PC.gold, mix(PC.orange, PC.red, k / 9), sh, al);
        }
        for (k = 6; k >= 0; k--) {                                               // small cream feathers at the shoulder
            var d3 = dir(ang(k, 0.3) - 0.1), L3 = (60 - k * 5) * S, R3 = { x: sx + d3.x * 6 * S, y: sy + d3.y * 6 * S };
            drawFeather(R3, { x: R3.x + d3.x * L3, y: R3.y + d3.y * L3 }, 14 * S, -tx * L3 * 0.08, -ty * L3 * 0.08,
                [255, 238, 170], PC.orange, sh, al);
        }
    }

    function drawPhoenixHead(cr, time) {
        ctx.save();
        ctx.translate(cr.hx, cr.hy); ctx.rotate(cr.ha); ctx.scale(S * cr.cfg.hs, S * cr.cfg.hs * cr.flip);
        var sh = 0.76 + 0.24 * (cr.h.z * 0.5 + 0.5), g;
        ctx.fillStyle = rgb(PC.red, sh);
        ctx.beginPath(); ctx.ellipse(7, 9, 3, 5, 0.3, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(13, 8, 2.4, 4, 0.1, 0, TAU); ctx.fill();
        g = ctx.createRadialGradient(0, -3, 1, 2, 0, 16);
        g.addColorStop(0, rgb([255, 236, 160], sh)); g.addColorStop(1, rgb([246, 150, 56], sh));
        ctx.fillStyle = g; ctx.strokeStyle = rgb([255, 244, 200], sh, 0.8); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(2, -1, 15, 10.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = rgb(PC.teal, sh, 0.5);
        ctx.beginPath(); ctx.ellipse(3, 3.5, 7.5, 3.6, 0.15, 0, TAU); ctx.fill();
        ctx.fillStyle = rgb([255, 168, 70], sh);
        ctx.beginPath(); ctx.moveTo(14, -5); ctx.quadraticCurveTo(28, -5, 40, 4); ctx.quadraticCurveTo(26, 3, 14, 3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = rgb([224, 104, 40], sh);
        ctx.beginPath(); ctx.moveTo(14, 3); ctx.quadraticCurveTo(26, 4, 32, 7); ctx.quadraticCurveTo(22, 8, 14, 6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 1.6;                        // calm closed-lid eye like the reference
        ctx.beginPath(); ctx.moveTo(2, -4); ctx.quadraticCurveTo(7, -8, 11, -3); ctx.stroke();
        ctx.restore();
    }

    function buildPhoenix(cr, items, time) {
        var n = cr.n, P = cr.pts, iW = round(n * 0.36), i;
        var tk = P[n - 1].z - 0.003, sh0 = 0.74 + 0.26 * (P[n - 1].z * 0.5 + 0.5);
        cr.tails.forEach(function (ch, idx) {
            items.push({ k: tk, f: function () {
                ctx.lineCap = 'round';
                for (var j = 0; j < ch.n - 1; j++) {
                    var u = j / (ch.n - 1), wd = (2 + 11 * pow(sin(PI * clamp(u * 1.02, 0, 1)), 1.2)) * S;
                    var col = mix(PC.stem, PC.teal, u);
                    ctx.beginPath(); ctx.moveTo(ch.p[j].x, ch.p[j].y); ctx.lineTo(ch.p[j + 1].x, ch.p[j + 1].y);
                    ctx.lineWidth = wd; ctx.strokeStyle = rgb(col, sh0, 0.96); ctx.stroke();
                    ctx.lineWidth = max(1, wd * 0.18); ctx.strokeStyle = 'rgba(236,255,230,' + 0.55 * sh0 + ')';
                    ctx.beginPath(); ctx.moveTo(ch.p[j].x, ch.p[j].y); ctx.lineTo(ch.p[j + 1].x, ch.p[j + 1].y); ctx.stroke();
                }
                // peacock eye at the tip, crowned with flame
                var e = ch.p[ch.n - 1], pr = ch.p[ch.n - 3], dx = e.x - pr.x, dy = e.y - pr.y, l = hyp(dx, dy) || 1;
                dx /= l; dy /= l;
                var px = -dy, py = dx, fl = ctx.createLinearGradient(e.x, e.y, e.x + dx * 36 * S, e.y + dy * 36 * S);
                fl.addColorStop(0, rgb(PC.red, sh0)); fl.addColorStop(0.6, rgb(PC.orange, sh0)); fl.addColorStop(1, rgb([255, 226, 110], sh0, 0.9));
                ctx.fillStyle = fl;
                ctx.beginPath(); ctx.moveTo(e.x + px * 8 * S, e.y + py * 8 * S);
                ctx.quadraticCurveTo(e.x + dx * 16 * S + px * 12 * S, e.y + dy * 16 * S + py * 12 * S, e.x + dx * 38 * S, e.y + dy * 38 * S);
                ctx.quadraticCurveTo(e.x + dx * 16 * S - px * 10 * S, e.y + dy * 16 * S - py * 10 * S, e.x - px * 8 * S, e.y - py * 8 * S);
                ctx.closePath(); ctx.fill();
                var rings = [[10.5, PC.red], [8, PC.gold], [5.6, PC.blue], [2.6, [10, 36, 90]]];
                for (var r = 0; r < rings.length; r++) {
                    ctx.fillStyle = rgb(rings[r][1], sh0); ctx.beginPath(); ctx.ellipse(e.x, e.y, rings[r][0] * S, rings[r][0] * S * 1.2, atan2(dy, dx) + PI / 2, 0, TAU); ctx.fill();
                }
                ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(e.x - 1.5 * S, e.y - 2 * S, 1.1 * S, 0, TAU); ctx.fill();
            } });
        });
        items.push({ k: P[iW].z - 0.02, f: function () { drawWing(cr, false, time); } });
        function seg(i) {
            items.push({ k: P[i].z + (n - i) * 1e-4, f: function () {
                var u = i / (n - 1), p = P[i], q = P[i + 1], w0 = cr.w[i], w1 = cr.w[i + 1];
                var n0x = cr.nx[i], n0y = cr.ny[i], n1x = cr.nx[i + 1], n1y = cr.ny[i + 1], s = cr.s[i];
                var sh = 0.74 + 0.26 * (p.z * 0.5 + 0.5);
                var back = mix(PC.dorsal, PC.orange, u), bel = PC.belly, midc = mix(back, bel, 0.5);
                var cA = s >= 0 ? mix(midc, back, s) : mix(midc, bel, -s);
                var cB = s >= 0 ? mix(midc, bel, s) : mix(midc, back, -s);
                var mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, mw = (w0 + w1) / 2, mnx = (n0x + n1x) / 2, mny = (n0y + n1y) / 2;
                var g = ctx.createLinearGradient(mx + mnx * mw, my + mny * mw, mx - mnx * mw, my - mny * mw);
                g.addColorStop(0, rgb(cA, sh)); g.addColorStop(1, rgb(cB, sh));
                ctx.beginPath();
                ctx.moveTo(p.x + n0x * w0, p.y + n0y * w0); ctx.lineTo(q.x + n1x * w1, q.y + n1y * w1);
                ctx.lineTo(q.x - n1x * w1, q.y - n1y * w1); ctx.lineTo(p.x - n0x * w0, p.y - n0y * w0); ctx.closePath();
                ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.stroke();
                if (w0 > 5) {
                    var ang = atan2(cr.ty[i], cr.tx[i]), r = max(2.5, w0 * 0.36);
                    ctx.strokeStyle = 'rgba(255,246,206,' + 0.42 * sh + ')'; ctx.lineWidth = 1;
                    ctx.beginPath();
                    for (var j = -1; j <= 1; j++) {
                        var off = (j * 0.6 + ((i & 1) ? 0.3 : 0)) * w0, cx = p.x + n0x * off, cy = p.y + n0y * off;
                        ctx.moveTo(cx + cos(ang + PI / 2) * r, cy + sin(ang + PI / 2) * r);
                        ctx.arc(cx, cy, r, ang + PI / 2, ang + PI * 1.5);
                    }
                    ctx.stroke();
                }
            } });
        }
        for (i = 0; i < n - 1; i++) seg(i);
        items.push({ k: P[iW].z + 0.02, f: function () { drawWing(cr, true, time); } });
        var hk = P[0].z + (n + 3) * 1e-4;
        cr.crests.forEach(function (ch, idx) {
            items.push({ k: hk - 0.0004, f: function () {
                var sh = 0.78 + 0.22 * (cr.h.z * 0.5 + 0.5), cols = [PC.red, PC.orange, PC.gold];
                ctx.lineCap = 'round';
                for (var j = 0; j < ch.n - 1; j++) {
                    var k = j / (ch.n - 1);
                    ctx.beginPath(); ctx.moveTo(ch.p[j].x, ch.p[j].y); ctx.lineTo(ch.p[j + 1].x, ch.p[j + 1].y);
                    ctx.lineWidth = lerp(4, 0.7, k) * S; ctx.strokeStyle = rgb(mix(cols[idx], PC.gold, k * 0.7), sh, 0.95); ctx.stroke();
                }
            } });
        });
        items.push({ k: hk, f: function () { drawPhoenixHead(cr, time); } });
    }

    /* ---------------------------------------------------------
       Pearl + sparkles
       --------------------------------------------------------- */
    var pearl = { x: -500, y: -500, a: 0 }, parts = [];
    function drawPearl(time) {
        if (pearl.a < 0.02) return;
        var x = pearl.x, y = pearl.y, r = (13 + sin(time * 3) * 1.5) * S, a = pearl.a;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        var g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
        g.addColorStop(0, 'rgba(210,255,235,' + 0.85 * a + ')'); g.addColorStop(0.35, 'rgba(80,225,180,' + 0.35 * a + ')'); g.addColorStop(1, 'rgba(80,225,180,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, TAU); ctx.fill();
        g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,255,248,' + a + ')'); g.addColorStop(1, 'rgba(120,240,200,' + 0.9 * a + ')');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.lineCap = 'round'; ctx.lineWidth = 2.2 * S;
        for (var k = 0; k < 5; k++) {
            var an = time * 1.8 + k * TAU / 5;
            ctx.strokeStyle = 'rgba(190,255,230,' + 0.55 * a + ')';
            ctx.beginPath(); ctx.moveTo(x + cos(an) * r * 1.05, y + sin(an) * r * 1.05);
            ctx.quadraticCurveTo(x + cos(an - 0.35) * r * 2, y + sin(an - 0.35) * r * 2, x + cos(an - 0.9) * r * 2.4, y + sin(an - 0.9) * r * 2.4);
            ctx.stroke();
        }
        ctx.restore();
    }
    function emit(x, y, col) {
        if (parts.length > 170) return;
        parts.push({ x: x, y: y, vx: (Math.random() - 0.5) * 36, vy: (Math.random() - 0.5) * 36 - 8, l: 0, m: 0.7 + Math.random() * 0.9, r: 1 + Math.random() * 2.2, c: col });
    }
    function drawParts(dt) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (var i = parts.length - 1; i >= 0; i--) {
            var p = parts[i]; p.l += dt;
            if (p.l >= p.m) { parts.splice(i, 1); continue; }
            p.x += p.vx * dt; p.y += p.vy * dt;
            var a = 1 - p.l / p.m;
            ctx.fillStyle = 'rgba(' + p.c[0] + ',' + p.c[1] + ',' + p.c[2] + ',' + (a * 0.85) + ')';
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * S * (0.5 + a * 0.6), 0, TAU); ctx.fill();
        }
        ctx.restore();
    }

    /* ---------------------------------------------------------
       Director: sweeps, the ring dance around the pearl, the twisting helix
       --------------------------------------------------------- */
    var LOOP = 104;
    var ACTS = {
        d: [{ t0: 3.5, t1: 19, kind: 'sweep' }, { t0: 30, t1: 60, kind: 'dance' }, { t0: 74, t1: 98, kind: 'helix' }],
        p: [{ t0: 12, t1: 28, kind: 'sweep' }, { t0: 30, t1: 60, kind: 'dance' }, { t0: 74, t1: 98, kind: 'helix' }]
    };

    function spawnPoint(who, kind) {
        if (kind === 'sweep') return who === 'd' ? { x: -0.16 * W, y: 0.82 * H, a: -0.45 } : { x: 1.16 * W, y: 0.2 * H, a: PI + 0.45 };
        if (kind === 'dance') return who === 'd' ? { x: 0.12 * W, y: -0.24 * H, a: PI * 0.45 } : { x: 1.2 * W, y: 1.0 * H, a: PI * 1.25 };
        return { x: -0.2 * W, y: 0.5 * H, a: 0 };
    }
    function ringAt(who, tl) {
        var t = tl - 30, p = who === 'p';
        var th = 0.6 * t + (p ? 2.3 : 0);
        var Rb = min(W * 0.31, H * 0.45), R = Rb * (0.8 + 0.25 * cos(t * 0.42 + (p ? 1.2 : 0)));
        var tau = p ? -0.5 : 0.5, ex = R * cos(th), ey = R * 0.52 * sin(th);
        return { x: C.x + ex * cos(tau) - ey * sin(tau), y: C.y + ex * sin(tau) + ey * cos(tau), z: sin(th) };
    }
    function targetOf(cr, who, act, tl) {
        var h = cr.h;
        if (cr.leaving) return { x: h.x + cos(h.a) * 1500, y: h.y + sin(h.a) * 1500, z: 0 };
        if (act.kind === 'sweep') {
            var u = clamp((tl - act.t0) / (act.t1 - act.t0), 0, 1.3) + 0.08;
            if (who === 'd') return { x: lerp(-0.1 * W, 1.3 * W, u), y: H * (0.70 - 0.46 * u) + H * 0.12 * sin(u * TAU * 2), z: 0 };
            return { x: lerp(1.1 * W, -0.3 * W, u), y: H * (0.22 + 0.44 * u) + H * 0.1 * sin(u * TAU * 1.7 + 1), z: 0 };
        }
        if (act.kind === 'dance') {
            var rp = ringAt(who, tl + 0.75), b = sm(act.t1 - 9, act.t1 - 4.5, tl);
            var ex = who === 'd' ? { x: -0.4 * W, y: -0.3 * H } : { x: 1.4 * W, y: 1.35 * H };
            return { x: lerp(rp.x, ex.x, b), y: lerp(rp.y, ex.y, b), z: rp.z * (1 - b) };
        }
        var uu = clamp((tl - act.t0) / (act.t1 - act.t0), 0, 1.3) + (who === 'p' ? 0.1 : 0.05);
        var ph = uu * TAU * 2.6 + (who === 'p' ? PI : 0);
        return { x: lerp(-0.25 * W, 1.35 * W, uu), y: 0.5 * H + 0.2 * H * sin(ph), z: cos(ph) };
    }
    function manage(cr, who, tl, dt) {
        var acts = ACTS[who], win = null, k;
        for (k = 0; k < acts.length; k++) if (tl >= acts[k].t0 && tl < acts[k].t1) win = acts[k];
        if (win && cr.cur !== win && cr.pending !== win) cr.pending = win;
        if (cr.pending && (!cr.alive || cr.isOff(60))) {
            var a = cr.pending, sp = spawnPoint(who, a.kind);
            cr.pending = null; cr.cur = a; cr.leaving = false; cr.spawn(sp.x, sp.y, sp.a);
        }
        if (!cr.alive || !cr.cur) return;
        var act = cr.cur;
        if (!cr.leaving && ((act.kind === 'dance' ? tl >= act.t1 - 4.5 : tl >= act.t1) || tl < act.t0)) cr.leaving = true;
        var t = targetOf(cr, who, act, tl);
        cr.step(dt, t.x, t.y, t.z);
        if (cr.leaving && cr.isOff(80)) cr.alive = false;
    }

    /* ---------------------------------------------------------
       Frame
       --------------------------------------------------------- */
    var items = [];
    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) { last = now; return; }
        var dt = min(0.066, (now - last) / 1000); last = now;
        if (dt <= 0) return;
        var el = (now - start) / 1000, tl = el % LOOP;

        manage(dragon, 'd', tl, dt);
        manage(phoenix, 'p', tl, dt);

        // pearl: centre of the dance, otherwise just ahead of the dragon
        var inDance = dragon.alive && dragon.cur && dragon.cur.kind === 'dance' && !dragon.leaving;
        var pt = inDance ? { x: C.x, y: C.y + sin(el * 1.3) * 8 * S }
            : { x: dragon.h.x + cos(dragon.h.a) * 150 * S, y: dragon.h.y + sin(dragon.h.a) * 150 * S };
        var rate = min(1, dt * (inDance ? 2.2 : 6));
        pearl.x += (pt.x - pearl.x) * rate; pearl.y += (pt.y - pearl.y) * rate;
        pearl.a += ((dragon.alive ? 1 : 0) - pearl.a) * min(1, dt * 2);

        var i;
        if (phoenix.alive) { for (i = 0; i < phoenix.chains.length; i++) phoenix.chains[i].update(dt, el); }
        if (dragon.alive) { for (i = 0; i < dragon.chains.length; i++) dragon.chains[i].update(dt, el); }

        if (phoenix.alive && Math.random() < 0.7) { var q = phoenix.tails[2].p[round(Math.random() * 24)]; emit(q.x, q.y, [255, 214, 120]); }
        if (dragon.alive && Math.random() < 0.5) { var pp = dragon.pts[round(Math.random() * 40)]; emit(pp.x, pp.y, [140, 255, 214]); }

        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.globalAlpha = 0.97;
        items.length = 0;
        if (dragon.alive) buildDragon(dragon, items, el);
        if (phoenix.alive) buildPhoenix(phoenix, items, el);
        items.push({ k: 0, f: function () { drawPearl(el); } });
        items.sort(function (a, b) { return a.k - b.k; });
        for (i = 0; i < items.length; i++) items[i].f();
        ctx.globalAlpha = 1;
        drawParts(dt);
    }

    function init() {
        cv = document.createElement('canvas');
        cv.id = 'fly'; cv.setAttribute('aria-hidden', 'true');
        document.body.appendChild(cv);
        ctx = cv.getContext('2d');
        resize();
        window.addEventListener('resize', resize);
        var t0 = hashT ? +hashT[1] : 0;
        start = performance.now() - t0 * 1000; last = performance.now();
        requestAnimationFrame(frame);
    }
    if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
