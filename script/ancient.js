/* ==========================================================
   Ancient-style icon set + the always-open round-fan navigation.
   - AncientIcons: line-art SVG icons (pavilion, scroll, sword, ...)
   - The sidebar becomes a full-height round fan (disc + moon ring +
     auspicious clouds) with the menu icons laid along its arc.
   - Font Awesome glyphs used on the page are swapped for the set.
   ========================================================== */
(function () {
    'use strict';
    var PI = Math.PI;

    var ICONS = {
        pavilion: '<path d="M3 16c7-1 12-5 17-11 5 6 10 10 17 11-4 1-8 0-11-3l-6-5-6 5c-3 3-7 4-11 3z"/><path d="M9 24c5-1 8-4 11-8 3 4 6 7 11 8"/><path d="M12 24v11M28 24v11M20 22v13M5 35h30M8 38h24M20 5V2"/>',
        scroll: '<path d="M10 9h20M10 31h20"/><circle cx="9" cy="9" r="2.4"/><circle cx="31" cy="9" r="2.4"/><circle cx="9" cy="31" r="2.4"/><circle cx="31" cy="31" r="2.4"/><path d="M12 9v22M28 9v22M16 15h8M16 20h8M16 25h5"/>',
        sword: '<path d="M20 2l3 22h-6z"/><path d="M11 24h18M11 24c0 4 3 4 5 2M29 24c0 4-3 4-5 2"/><path d="M20 26v8"/><circle cx="20" cy="36" r="2"/><path d="M20 38v2"/>',
        slips: '<rect x="6" y="5" width="5" height="28" rx="1"/><rect x="12.5" y="5" width="5" height="28" rx="1"/><rect x="19" y="5" width="5" height="28" rx="1"/><rect x="25.5" y="5" width="5" height="28" rx="1"/><path d="M4 13h28M4 25h28M34 25v9"/>',
        seal: '<path d="M14 14c-1-5 2-9 6-9s7 4 6 9"/><path d="M9 14h22v15H9z"/><path d="M15 19h10M15 24h6"/><path d="M7 33h26M10 36h20"/>',
        letter: '<path d="M5 11h30v19H5z"/><path d="M5 11l15 12 15-12"/><circle cx="20" cy="23" r="3.2"/>',
        compass: '<circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="9"/><path d="M20 5v6M20 29v6M5 20h6M29 20h6"/><path d="M20 12l3 8-3 8-3-8z"/>',
        brush: '<path d="M31 4l5 5-14 16-6-6z"/><path d="M16 19c-5 0-8 3-8 8 0 3-2 5-4 6 6 2 14 1 16-6"/><path d="M26 10l4 4"/>',
        globe: '<circle cx="20" cy="20" r="15"/><path d="M7 25c3-2 5-6 8-5s3 5 6 3 4-6 8-4 3 4 5 3M10 14c3 0 4-3 7-2s3 4 6 2"/>',
        knot: '<path d="M20 4l5 7-5 7-5-7z"/><path d="M20 18l5 7-5 7-5-7z"/><path d="M13 11H8v14h5M27 11h5v14h-5"/><path d="M20 32v6"/>',
        pagoda: '<path d="M20 3v4"/><path d="M12 12c4-1 6-3 8-5 2 2 4 4 8 5z"/><path d="M10 20c5-1 8-3 10-6 2 3 5 5 10 6z"/><path d="M8 29c6-1 10-4 12-7 2 3 6 6 12 7z"/><path d="M13 29v7M27 29v7M6 37h28"/>',
        bell: '<path d="M20 4v4"/><path d="M10 28c0-8 3-16 10-16s10 8 10 16z"/><path d="M8 28h24M17 31a3 3 0 006 0"/>',
        lantern: '<path d="M20 3v4"/><path d="M12 12c0-3 16-3 16 0 3 8 3 14 0 20-6 3-10 3-16 0-3-6-3-12 0-20z"/><path d="M13 20h14M13 26h14"/><path d="M16 34v5M20 34v5M24 34v5"/>',
        download: '<path d="M20 5v18M13 17l7 7 7-7"/><path d="M8 31h24M8 35h24"/>',
        crane: '<path d="M4 20l16-12 6 10 10-2-10 12-6-4-4 8-2-9z"/><path d="M20 8l-2 12"/>'
    };

    var FA = {
        'fa-user-circle-o': 'scroll', 'fa-user': 'scroll', 'fa-gears': 'compass', 'fa-cogs': 'compass', 'fa-gear': 'compass',
        'fa-file-code-o': 'slips', 'fa-graduation-cap': 'slips', 'fa-code': 'brush', 'fa-paint-brush': 'brush',
        'fa-globe': 'globe', 'fa-link': 'knot', 'fa-sitemap': 'pagoda', 'fa-map-marker': 'lantern', 'fa-phone': 'bell',
        'fa-envelope': 'letter', 'fa-download': 'download', 'fa-paper-plane': 'crane', 'fa-briefcase': 'seal', 'fa-home': 'pavilion'
    };
    var NAV = { Home: 'pavilion', About: 'scroll', Skills: 'sword', Experience: 'slips', Projects: 'seal', Contact: 'letter' };

    function svg(name) {
        return '<svg viewBox="0 0 40 40" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
    }
    window.AncientIcons = { svg: svg, names: ICONS };

    /* ---------- swap Font Awesome glyphs for the ancient set ---------- */
    function swapIcons() {
        document.querySelectorAll('i.fa').forEach(function (el) {
            if (el.closest('.sidebar')) return;
            var key = null;
            el.classList.forEach(function (c) { if (FA[c]) key = FA[c]; });
            if (!key) return;
            el.className = 'aicon';
            el.innerHTML = svg(key);
        });
    }

    /* ---------- cloud ornament (xiangyun): overlapping round lobes, each with a scroll
       curl, a flat base and long tapering S-shaped wisps. Pure line-art. ---------- */
    var LINE = '#f0dfa8', TH = 2.6;
    // lobes: cx, cy, r, curl start (deg), curl direction
    var LOBES = [[38, 86, 17, 150, 1], [72, 70, 31, 200, -1], [112, 44, 38, 160, 1], [156, 62, 32, 330, -1], [188, 86, 17, 20, 1]];

    function spiral(cx, cy, r, s0, dir) {
        var pts = [], N = 46, turns = 1.3, i;
        for (i = 0; i <= N; i++) {
            var t = i / N, th = s0 * PI / 180 + dir * t * turns * 2 * PI, ro = r * (0.8 - 0.6 * Math.pow(t, 0.85));
            pts.push((cx + ro * Math.cos(th)).toFixed(1) + ' ' + (cy + ro * Math.sin(th)).toFixed(1));
        }
        return 'M' + pts.join(' L');
    }
    // tapering wisp: a sine wave that thins to a point and hooks upward at the tip
    function wisp(x0, y0, dx, amp, freq, ph, h0, rise, hook) {
        var up = [], dn = [], N = 34, i;
        for (i = 0; i <= N; i++) {
            var t = i / N, k = Math.max(0, (t - 0.7) / 0.3);
            var x = x0 + dx * t, y = y0 - rise * t + amp * Math.sin(freq * t * 2 * PI + ph) - hook * k * k, h = h0 * Math.pow(1 - t, 0.8);
            up.push([x, y - h]); dn.push([x, y + h]);
        }
        var d = 'M' + up.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L');
        d += ' L' + dn.reverse().map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L') + ' Z';
        return d;
    }
    var TAIL_R = wisp(196, 92, 175, 13, 0.95, 0.3, 11, 14, 22);
    var TAIL_L = wisp(30, 94, -125, 10, 1.1, 1.0, 9, 8, 18);

    function cloudArt(bg) {
        var st = ' stroke-linecap="round" stroke-linejoin="round"', shapes = '', fills = '', curls = '', i;
        for (i = 0; i < LOBES.length; i++) {
            var L = LOBES[i];
            shapes += '<circle cx="' + L[0] + '" cy="' + L[1] + '" r="' + L[2] + '" fill="' + LINE + '" stroke="' + LINE + '" stroke-width="' + (TH * 2) + '"/>';
            fills += '<circle cx="' + L[0] + '" cy="' + L[1] + '" r="' + L[2] + '" fill="' + bg + '"/>';
            curls += '<path d="' + spiral(L[0], L[1], L[2], L[3], L[4]) + '"/>';
        }
        return '<path class="tl" d="' + TAIL_L + '" fill="' + bg + '" stroke="' + LINE + '" stroke-width="' + TH + '"' + st + '/>' +
            '<path class="tr" d="' + TAIL_R + '" fill="' + bg + '" stroke="' + LINE + '" stroke-width="' + TH + '"' + st + '/>' +
            shapes + fills +
            '<g fill="none" stroke="' + LINE + '" stroke-width="' + (TH * 0.9) + '"' + st + '>' + curls + '</g>';
    }
    // cloud centred on (x, y); flip mirrors it so the tails point the other way
    function cloud(x, y, sc, rot, flip, cls, bg) {
        return '<g class="drift ' + cls + '"><g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot + ') scale(' + (flip ? -sc : sc) + ' ' + sc + ') translate(-122 -64)">' + cloudArt(bg) + '</g></g>';
    }

    /* ---------- round-fan navigation ---------- */
    function build() {
        var side = document.querySelector('.sidebar');
        if (!side) return;
        var anchors = Array.prototype.slice.call(side.querySelectorAll('nav a'));
        anchors.forEach(function (a) {
            var label = a.textContent.trim();
            a.innerHTML = '<span class="ico">' + svg(NAV[label] || 'seal') + '</span><span class="lb">' + label + '</span>';
            a.setAttribute('aria-label', label);
        });

        var face = document.createElement('div');
        face.className = 'fan-face';
        side.insertBefore(face, side.firstChild);
        var deco = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        deco.setAttribute('class', 'fan-deco');
        deco.setAttribute('aria-hidden', 'true');
        side.insertBefore(deco, face.nextSibling);

        function layout() {
            var vw = window.innerWidth, vh = window.innerHeight;
            if (vw <= 600) { document.documentElement.style.removeProperty('--sidebar'); return; }
            var R = (vh - 28) / 2, V = Math.max(128, Math.min(200, vw * 0.14)), cx = V - R, cy = vh / 2, rr = R - 74;
            document.documentElement.style.setProperty('--sidebar', (V - 8) + 'px');

            face.style.width = face.style.height = (2 * R) + 'px';
            face.style.left = (cx - R) + 'px'; face.style.top = (cy - R) + 'px';

            var tm = Math.min(0.74, Math.acos(Math.min(1, (46 - cx) / rr)));
            var gap = rr * 2 * tm / 5;
            side.classList.toggle('compact', gap < 70);
            anchors.forEach(function (a, i) {
                var th = tm * ((i - 2.5) / 2.5);
                a.style.left = (cx + rr * Math.cos(th)).toFixed(1) + 'px';
                a.style.top = (cy + rr * Math.sin(th)).toFixed(1) + 'px';
            });

            var a1 = -0.86, tx = cx + R * Math.cos(a1), ty = cy + R * Math.sin(a1);
            deco.setAttribute('width', V + 190); deco.setAttribute('height', vh);
            deco.setAttribute('viewBox', '0 0 ' + (V + 190) + ' ' + vh);
            deco.innerHTML =
                '<defs><linearGradient id="fdg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e8b8"/><stop offset=".5" stop-color="#d6b26e"/><stop offset="1" stop-color="#a47c34"/></linearGradient>' + '</defs>' +
                '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R - 3) + '" fill="none" stroke="url(#fdg)" stroke-width="3"/>' +
                '<circle cx="' + (cx + 4) + '" cy="' + cy + '" r="' + (R - 12) + '" fill="none" stroke="rgba(224,196,116,.55)" stroke-width="1"/>' +
                '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rr + 40) + '" fill="none" stroke="rgba(224,196,116,.22)" stroke-width="1" stroke-dasharray="2 7"/>' +
                '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rr - 40) + '" fill="none" stroke="rgba(224,196,116,.22)" stroke-width="1" stroke-dasharray="2 7"/>' +
                '<g>' +
                cloud(tx + 46, ty + 2, 0.6, -6, false, 'a', 'rgba(5,34,27,.97)') + cloud(tx + 140, ty + 62, 0.38, -2, false, 'b', 'rgba(5,34,27,.97)') +
                cloud(tx + 46, 2 * cy - ty - 2, 0.6, 6, false, 'c', 'rgba(5,34,27,.97)') + cloud(tx + 140, 2 * cy - ty - 62, 0.38, 2, false, 'd', 'rgba(5,34,27,.97)') +
                '</g>';
        }
        layout();
        window.addEventListener('resize', layout);
        side.classList.add('ready');
    }

    /* ---------- avatar: crescent moon ring + floating clouds (viewBox 0..100 = the portrait box) ---------- */
    function portraitRing() {
        var p = document.querySelector('.portrait');
        if (!p) return;
        var el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        el.setAttribute('class', 'portrait-ring');
        el.setAttribute('viewBox', '-22 -22 144 144');
        el.setAttribute('aria-hidden', 'true');
        function orbit(vals, dur) {
            return '<animateTransform attributeName="transform" type="rotate" values="' + vals + '" dur="' + dur + 's" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>';
        }
        var sparks = '', i, bg = 'rgba(4,22,17,.97)';
        for (i = 0; i < 9; i++) {
            var ang = (i * 40 + 12) * PI / 180, rad = 56 + (i % 2 ? 2 : 0);
            sparks += '<circle class="tw" style="animation-delay:' + (-i * 0.7).toFixed(1) + 's" cx="' + (50 + rad * Math.cos(ang)).toFixed(2) + '" cy="' + (50 + rad * Math.sin(ang)).toFixed(2) + '" r="' + (0.45 + (i % 3) * 0.2).toFixed(2) + '" fill="#fff3c4"/>';
        }
        // crescent ring: outer circle minus an off-centre inner circle -> thickness varies like the reference
        var R = 54, rin = 51.9, ox = 1.35, oy = -1.35;
        var ringPath = 'M' + (50 - R) + ' 50 a' + R + ' ' + R + ' 0 1 0 ' + (2 * R) + ' 0 a' + R + ' ' + R + ' 0 1 0 ' + (-2 * R) + ' 0 Z ' +
            'M' + (50 + ox - rin) + ' ' + (50 + oy) + ' a' + rin + ' ' + rin + ' 0 1 0 ' + (2 * rin) + ' 0 a' + rin + ' ' + rin + ' 0 1 0 ' + (-2 * rin) + ' 0 Z';
        el.innerHTML =
            '<defs><linearGradient id="prg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6ebc2"/><stop offset=".55" stop-color="#e3c77c"/><stop offset="1" stop-color="#c39a45"/></linearGradient></defs>' +
            '<path class="ring-main" d="' + ringPath + '" fill="url(#prg)" fill-rule="evenodd"/>' + sparks +
            '<g>' + orbit('-2.5 50 50;3.5 50 50;-2.5 50 50', 16) +
            cloud(67, -1, 0.165, 8, false, 'a', bg) + cloud(100, 31, 0.1, 22, false, 'b', bg) + '</g>' +
            '<g>' + orbit('2.5 50 50;-3.5 50 50;2.5 50 50', 19) +
            cloud(43, 102, 0.165, -4, true, 'c', bg) + cloud(-1, 69, 0.1, -22, true, 'd', bg) + '</g>';
        p.appendChild(el);
    }

    window.AncientIcons.cloud = cloud;
    function init() { build(); swapIcons(); portraitRing(); }
    if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
