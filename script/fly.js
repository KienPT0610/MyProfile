/* Scenery (mountains, moon, clouds) and jade-scroll sections */
(function () {
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

    function ready(fn) {
        if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn);
    }

    /* ---------- Scenery ---------- */
    var CLOUD = '<path d="M0,40 C-2,24 16,16 28,24 C30,6 56,2 66,18 C82,10 100,22 94,38 C106,40 108,58 92,58 H14 C-4,58 -8,44 0,40Z" ' +
        'fill="rgba(159,232,201,.06)" stroke="#9fe8c9" stroke-width="1.4"/>' +
        '<path d="M30,34 c-4,-8 8,-12 12,-4 c3,6 -6,10 -9,5 M60,36 c-3,-7 8,-10 11,-3 c3,6 -5,9 -8,4" fill="none" stroke="#9fe8c9" stroke-width="1.2"/>';

    function cloud(y, scale, dur, begin) {
        return '<g transform="translate(0 ' + y + ')"><g><animateTransform attributeName="transform" type="translate" ' +
            'from="-400 0" to="1900 0" dur="' + dur + 's" begin="' + begin + 's" repeatCount="indefinite"/>' +
            '<g transform="scale(' + scale + ')">' + CLOUD + '</g></g></g>';
    }

    var SCENERY =
        '<div class="moon"></div>' +
        '<svg class="clouds" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">' +
        cloud(120, 2.2, 120, -20) + cloud(300, 1.5, 95, -60) + cloud(520, 2.8, 150, -90) + cloud(700, 1.8, 110, -40) +
        '</svg>' +
        '<svg class="mts" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice">' +
        '<defs>' +
        '<linearGradient id="mg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fcaa3" stop-opacity=".30"/><stop offset="1" stop-color="#04140f" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="mg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2aa384" stop-opacity=".42"/><stop offset="1" stop-color="#04140f" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="mg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#127a60" stop-opacity=".6"/><stop offset="1" stop-color="#04140f" stop-opacity=".9"/></linearGradient>' +
        '</defs>' +
        '<path fill="url(#mg1)" d="M0,260 C100,120 220,120 320,230 S520,190 640,180 S860,250 980,150 S1200,90 1300,190 S1500,200 1600,140 V420 H0Z"/>' +
        '<path fill="url(#mg2)" d="M0,320 C120,220 260,230 380,300 S620,250 760,270 S1000,330 1120,230 S1380,190 1500,280 S1560,290 1600,270 V420 H0Z"/>' +
        '<path fill="url(#mg3)" d="M0,380 C140,320 300,340 460,370 S760,340 900,370 S1200,320 1360,350 S1540,360 1600,350 V420 H0Z"/>' +
        '</svg>';

    ready(function () {
        var body = document.body;

        /* scenery behind everything */
        var sc = document.createElement("div");
        sc.id = "scenery";
        sc.setAttribute("aria-hidden", "true");
        sc.innerHTML = SCENERY;
        body.insertBefore(sc, body.firstChild);

        /* sections -> jade scrolls */
        var CN = { about: "I", skills: "II", experience: "III", projects: "IV", project: "IV", contact: "V" };
        var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "");
        var secs = document.querySelectorAll(".section");
        // red seal: rough-edged square with a broken outer frame, "KIÊN" carved in white (2 x 2 grid)
        function sealSVG(i) {
            var id = "stamp" + i;
            return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="' + id + '" x="-8%" y="-8%" width="116%" height="116%">' +
                '<feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="' + (3 + i) + '" result="n1"/>' +
                '<feDisplacementMap in="SourceGraphic" in2="n1" scale="3.4" xChannelSelector="R" yChannelSelector="G" result="w"/>' +
                '<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="' + (9 + i) + '" result="n2"/>' +
                '<feColorMatrix in="n2" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 4.5" result="m"/>' +
                '<feComposite in="w" in2="m" operator="in"/></filter></defs>' +
                '<g filter="url(#' + id + ')">' +
                '<rect x="3.5" y="3.5" width="93" height="93" rx="3" fill="none" stroke="#d92a20" stroke-width="2.4" stroke-dasharray="30 5 44 4 12 9 56 6 26 8 38 5 20 7"/>' +
                '<rect x="13" y="13" width="74" height="74" rx="5" fill="#d92a20"/>' +
                '<g fill="#fff3ea" font-family="Cinzel, Georgia, serif" font-weight="700" font-size="33" text-anchor="middle">' +
                '<text x="32" y="44">K</text><text x="68" y="44">I</text><text x="32" y="79">Ê</text><text x="68" y="79">N</text></g></g></svg>';
        }
        window.SealArt = { svg: sealSVG };
        var ROT = [-5, 3, -3, 4, -6];
        secs.forEach(function (s, idx) {
            var key = s.id || page;
            s.setAttribute("data-cn", CN[key] || "I");
            ["t", "b"].forEach(function (c) {
                var r = document.createElement("i");
                r.className = "roller " + c;
                s.appendChild(r);
            });
            var seal = document.createElement("div");
            seal.className = "seal-stamp";
            seal.style.setProperty("--rot", ROT[idx % ROT.length] + "deg");
            seal.innerHTML = sealSVG(idx);
            s.appendChild(seal);
        });
        if ("IntersectionObserver" in window && !reduce) {
            var so = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (en.isIntersecting) { en.target.classList.add("open"); so.unobserve(en.target); }
                });
            }, { threshold: 0.06 });
            secs.forEach(function (s) { so.observe(s); });
        } else {
            secs.forEach(function (s) { s.classList.add("open"); });
        }

    });
})();
