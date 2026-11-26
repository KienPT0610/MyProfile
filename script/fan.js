/* ==========================================================
   Folding fan (quạt xếp): intro, rotating mandala, scroll fan.
   FanArt.make() builds an SVG fan whose blades open from the pivot.
   ========================================================== */
(function () {
    'use strict';
    var NS = 'http://www.w3.org/2000/svg', PI = Math.PI, uid = 0;
    var PX = 200, PY = 250;

    function pt(r, a) { return [PX + r * Math.sin(a), PY - r * Math.cos(a)]; }
    function f(n) { return Math.round(n * 100) / 100; }
    function xy(p) { return f(p[0]) + ' ' + f(p[1]); }

    function make(o) {
        o = o || {};
        var N = o.N || 15, spread = o.spread || PI * 0.94, step = spread / (N - 1);
        var r0 = 64, R = 222, id = 'fan' + (++uid), i, html = '';
        var ha = step * 0.53;

        html += '<defs>' +
            '<linearGradient id="' + id + 'p" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#0a3a2c" stop-opacity=".22"/>' +
            '<stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient>' +
            '<linearGradient id="' + id + 'r" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#082a21"/>' +
            '<stop offset=".5" stop-color="#1d7a5f"/><stop offset="1" stop-color="#082a21"/></linearGradient>' +
            '<radialGradient id="' + id + 'g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2c4"/><stop offset="1" stop-color="#b8892e"/></radialGradient>';
        var half = spread / 2 + step * 0.5, a1 = pt(r0, -half), a2 = pt(R, -half), a3 = pt(R, half), a4 = pt(r0, half);
        html += '<clipPath id="' + id + 'c"><path d="M' + xy(a1) + ' L' + xy(a2) + ' A' + R + ' ' + R + ' 0 0 1 ' + xy(a3) + ' L' + xy(a4) +
            ' A' + r0 + ' ' + r0 + ' 0 0 0 ' + xy(a1) + 'Z"/></clipPath></defs>';

        // blades
        for (i = 0; i < N; i++) {
            var ang = (i - (N - 1) / 2) * step, deg = f(ang * 180 / PI);
            var p1 = pt(r0, -ha), p2 = pt(R, -ha), p3 = pt(R, ha), p4 = pt(r0, ha);
            var d = 'M' + xy(p1) + ' L' + xy(p2) + ' A' + R + ' ' + R + ' 0 0 1 ' + xy(p3) + ' L' + xy(p4) + 'Z';
            html += '<g class="bl" data-a="' + deg + '" style="--r:' + deg + 'deg;--i:' + i + '">' +
                '<path d="' + d + '" fill="' + (i % 2 ? '#e3ebcc' : '#ebf1d6') + '"/>' +
                '<path d="' + d + '" fill="url(#' + id + 'p)"/>' +
                '<path d="M' + xy(p1) + ' L' + xy(p2) + '" stroke="rgba(20,70,50,.35)" stroke-width="1" fill="none"/>' +
                '<rect x="196" y="' + (PY - r0 - 8) + '" width="8" height="' + (r0 + 8 + 22) + '" rx="3" fill="url(#' + id + 'r)"/>' +
                '<rect x="199" y="' + (PY - r0 - 4) + '" width="2" height="' + (r0 + 4 + 16) + '" fill="#d6b26e" opacity=".7"/>' +
                '</g>';
        }
        // guards (outer ribs)
        [-1, N].forEach(function (gi) {
            var ang = (gi - (N - 1) / 2) * step, deg = f(ang * 180 / PI);
            html += '<g class="bl guard" data-a="' + deg + '" style="--r:' + deg + 'deg;--i:' + (gi < 0 ? 0 : N) + '">' +
                '<path d="M194 ' + (PY + 24) + ' L192 ' + (PY - R - 8) + ' Q200 ' + (PY - R - 16) + ' 208 ' + (PY - R - 8) + ' L206 ' + (PY + 24) + ' Q200 ' + (PY + 31) + ' 194 ' + (PY + 24) + 'Z" ' +
                'fill="url(#' + id + 'r)" stroke="#d6b26e" stroke-width="1.2"/>' +
                '<path d="M200 ' + (PY + 20) + ' L200 ' + (PY - R - 6) + '" stroke="#d6b26e" stroke-width="1.4" opacity=".8"/></g>';
        });
        html += '<circle cx="' + PX + '" cy="' + PY + '" r="8" fill="url(#' + id + 'g)"/><circle cx="' + PX + '" cy="' + PY + '" r="3" fill="#0a3a2c"/>';

        // painting (bamboo · orchid · plum), only on the big fan
        if (o.paint) {
            var ring = function (r, c, w, dash) {
                var s = pt(r, -half + 0.02), e = pt(r, half - 0.02);
                return '<path d="M' + xy(s) + ' A' + r + ' ' + r + ' 0 0 1 ' + xy(e) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
            };
            html += '<g class="paint" clip-path="url(#' + id + 'c)">' +
                '<circle cx="214" cy="84" r="24" fill="#fff6d2" opacity=".75"/>' +
                '<g stroke-linecap="round" fill="none">' +
                '<path d="M136 214 V118 M151 210 V92 M166 214 V126" stroke="#1f7a5c" stroke-width="4.4"/>' +
                '<path d="M131 192h10M131 160h10M131 136h10M146 182h10M146 150h10M146 118h10M161 192h10M161 160h10" stroke="#0e4a38" stroke-width="2"/>' +
                '<path d="M226 214 C214 176 238 142 266 108 M232 214 C236 164 256 132 292 122 M222 214 C206 180 196 152 190 122" stroke="#2f9c7a" stroke-width="3.4"/>' +
                '<path d="M304 222 C292 196 310 170 298 140 S314 112 322 92 M299 176 C312 168 322 170 334 158 M300 152 C288 146 280 134 276 122" stroke="#4a2c24" stroke-width="4"/></g>' +
                '<g fill="#2c9a78" opacity=".92">' +
                '<path d="M136 146q-28 -10 -36 -32q24 4 36 32z M151 114q24 -14 44 -10q-18 20 -44 10z M151 134q-26 -6 -38 -26q24 0 38 26z M166 156q28 -12 40 -34q-26 6 -40 34z M136 170q-22 4 -34 -6q20 -8 34 6z"/></g>' +
                '<g fill="#f6dfe6"><circle cx="250" cy="112" r="6"/><circle cx="262" cy="102" r="5"/><circle cx="240" cy="124" r="5"/><circle cx="196" cy="116" r="5"/></g>' +
                '<g fill="#e2566c"><circle cx="298" cy="138" r="6.5"/><circle cx="318" cy="100" r="6"/><circle cx="332" cy="158" r="5.5"/><circle cx="278" cy="124" r="5.5"/><circle cx="308" cy="118" r="5"/></g>' +
                '<g fill="#ffd36a"><circle cx="298" cy="138" r="2"/><circle cx="318" cy="100" r="2"/><circle cx="332" cy="158" r="1.8"/><circle cx="278" cy="124" r="1.8"/><circle cx="308" cy="118" r="1.6"/></g>' +
                '<rect x="250" y="190" width="18" height="18" rx="2" fill="#b4281e" transform="rotate(-4 259 199)"/>' +
                '<text x="259" y="203" text-anchor="middle" font-family="Cinzel,serif" font-size="9" fill="#ffe9e4" transform="rotate(-4 259 199)">KP</text>' +
                ring(R - 8, '#b8892e', 2) + ring(R - 14, '#b8892e', 1, '2 5') + ring(r0 + 16, '#b8892e', 2) + ring(r0 + 24, '#b8892e', 1, '2 5') +
                '</g>';
        }

        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', o.view || '0 0 400 300');
        svg.setAttribute('class', 'fan' + (o.mini ? ' mini' : ''));
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = html;
        var blades = svg.querySelectorAll('.bl');

        return {
            el: svg,
            open: function () { svg.classList.add('open'); },
            paint: function () { svg.classList.add('painted'); },
            set: function (v) {                      // v: 0 (closed) .. 1 (fully open)
                for (var k = 0; k < blades.length; k++) {
                    blades[k].style.transform = 'rotate(' + (parseFloat(blades[k].getAttribute('data-a')) * v) + 'deg)';
                }
            }
        };
    }

    /* ----- decorative mandala of sector fans ----- */
    function mandala() {
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '-210 -210 420 420');
        svg.setAttribute('class', 'mandala');
        svg.setAttribute('aria-hidden', 'true');
        function sector(r1, r2, a) {
            var p = function (r, t) { return f(r * Math.sin(t)) + ' ' + f(-r * Math.cos(t)); };
            var d = 'M' + p(r1, -a) + ' L' + p(r2, -a) + ' A' + r2 + ' ' + r2 + ' 0 0 1 ' + p(r2, a) + ' L' + p(r1, a) + ' A' + r1 + ' ' + r1 + ' 0 0 0 ' + p(r1, -a) + 'Z';
            var ribs = '', k;
            for (k = 1; k < 6; k++) { var t = -a + (2 * a) * k / 6; ribs += 'M' + p(r1, t) + ' L' + p(r2, t) + ' '; }
            return '<path d="' + d + '"/><path d="' + ribs + '" opacity=".55"/><path d="M' + p(r2 - 9, -a) + ' A' + (r2 - 9) + ' ' + (r2 - 9) + ' 0 0 1 ' + p(r2 - 9, a) + '" opacity=".7"/>';
        }
        var A = '', B = '', k;
        for (k = 0; k < 12; k++) A += '<g transform="rotate(' + k * 30 + ')">' + sector(96, 196, 0.34) + '</g>';
        for (k = 0; k < 8; k++) B += '<g transform="rotate(' + (k * 45 + 22) + ')">' + sector(44, 88, 0.4) + '</g>';
        svg.innerHTML = '<g class="mA" fill="rgba(47,184,148,.05)" stroke="rgba(224,196,116,.42)" stroke-width="1">' + A + '</g>' +
            '<g class="mB" fill="rgba(224,196,116,.05)" stroke="rgba(159,232,201,.4)" stroke-width="1">' + B + '</g>' +
            '<circle r="30" fill="none" stroke="rgba(224,196,116,.35)" stroke-dasharray="2 6"/>';
        return svg;
    }

    window.FanArt = { make: make, mandala: mandala };

    function ready(fn) {
        if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn);
    }
    ready(function () {
        var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

        /* hero: slowly rotating ring of fans behind the portrait */
        var portrait = document.querySelector('.portrait');
        if (portrait) portrait.insertBefore(mandala(), portrait.firstChild);

        /* back-to-top button becomes a fan that opens and spins as you scroll */
        var tt = document.querySelector('.to-top');
        if (tt) {
            var mf = make({ N: 7, spread: PI * 0.9, mini: true, view: '34 16 332 300' });
            var wrap = document.createElement('span');
            wrap.className = 'fan-btn'; wrap.appendChild(mf.el);
            tt.innerHTML = ''; tt.appendChild(wrap);
            var tick = false;
            var upd = function () {
                tick = false;
                var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
                var pr = max > 0 ? h.scrollTop / max : 0;
                mf.set(0.2 + 0.8 * pr);
                wrap.style.transform = 'rotate(' + (reduce ? 0 : pr * 540) + 'deg)';
            };
            window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
            upd();
        }
    });
})();
