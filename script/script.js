/* Phone detection (small screen, touch-first, or a phone user agent). Tablets and desktops are not phones.
   Used to skip the heavy decorative effects: the flying dragon/phoenix and the seal-stamping part of the intro. */
(function () {
    var mm = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
    var small = Math.min(window.screen ? window.screen.width : 9999, window.screen ? window.screen.height : 9999) < 700;
    window.IS_PHONE = mm("(max-width: 600px)") || (mm("(pointer: coarse)") && small) || /Android.+Mobile|iPhone|iPod|Windows Phone/i.test(navigator.userAgent);
    if (window.IS_PHONE) document.documentElement.classList.add("is-phone");
})();

document.documentElement.classList.add("scroll-ready");

function openTab(index) {
    window.location.href = index;
}

function openLink(link) {
    window.location.href = link;
}

// Toggle a collapsible detail panel
function display(nameButton, nameDiv) {
    var div = document.getElementById(nameDiv);
    if (div) div.classList.toggle("open");
}

document.addEventListener("DOMContentLoaded", function () {
    // Reveal-on-scroll + skill bar animation
    function initReveal() {
        var items = document.querySelectorAll(".reveal");
        if ("IntersectionObserver" in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (e.isIntersecting) {
                        e.target.classList.add("in-view");
                        io.unobserve(e.target);
                    }
                });
            }, { threshold: 0.15 });
            items.forEach(function (el) { io.observe(el); });
        } else {
            items.forEach(function (el) { el.classList.add("in-view"); });
        }

    }

    // Imperial jade seal (ấn tỷ): square jade body, gold bands and a coiled-dragon handle
    var SEAL_TOOL = '<svg viewBox="0 0 120 160" aria-hidden="true"><defs>' +
        '<linearGradient id="stJ" x1="0" x2="1"><stop offset="0" stop-color="#08493a"/><stop offset=".3" stop-color="#2fb894"/><stop offset=".65" stop-color="#17896d"/><stop offset="1" stop-color="#06382c"/></linearGradient>' +
        '<linearGradient id="stG" x1="0" x2="1"><stop offset="0" stop-color="#9a7428"/><stop offset=".45" stop-color="#f6e4a0"/><stop offset="1" stop-color="#a47c34"/></linearGradient></defs>' +
        // dragon handle: coiled body, head with horns, curled tail
        '<path d="M30 80 C24 52 46 38 60 50 C72 60 82 40 94 48" fill="none" stroke="url(#stJ)" stroke-width="15" stroke-linecap="round"/>' +
        '<path d="M30 80 C24 52 46 38 60 50 C72 60 82 40 94 48" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2.4" stroke-linecap="round" transform="translate(0 -3)"/>' +
        '<path d="M88 42 C92 31 107 33 110 44 C112 54 100 58 93 53 Z" fill="url(#stJ)" stroke="url(#stG)" stroke-width="1.4"/>' +
        '<path d="M94 36 C92 28 98 22 104 22 M100 38 C102 30 110 28 114 30" fill="none" stroke="url(#stG)" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="101" cy="43" r="1.8" fill="#ffd36a"/><path d="M108 49 q4 2 3 6" fill="none" stroke="url(#stG)" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M30 80 C20 80 16 70 22 66 C28 62 33 68 30 72" fill="none" stroke="url(#stJ)" stroke-width="8" stroke-linecap="round"/>' +
        // body
        '<rect x="16" y="76" width="88" height="70" rx="5" fill="url(#stJ)"/>' +
        '<rect x="16" y="76" width="88" height="7" rx="3" fill="url(#stG)"/><rect x="16" y="139" width="88" height="7" rx="3" fill="url(#stG)"/>' +
        '<rect x="23" y="88" width="74" height="46" rx="3" fill="rgba(255,255,255,.07)" stroke="rgba(246,228,160,.5)" stroke-width="1"/>' +
        '<path d="M32 100 q6 -8 12 0 t12 0 t12 0 t12 0 M32 118 q6 -8 12 0 t12 0 t12 0 t12 0" fill="none" stroke="rgba(246,228,160,.65)" stroke-width="1.3" stroke-linecap="round"/>' +
        '<rect class="ink" x="19" y="142" width="82" height="7" rx="2" fill="#d92a20"/></svg>';

    // Intro: the fan opens, an imperial seal is pressed on it, then the fan spins away
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var seen = false;
    // The opening plays on a fresh visit or a refresh, but not when moving between pages through the site's own links.
    try {
        seen = sessionStorage.getItem("skipIntro") === "1";
        sessionStorage.removeItem("skipIntro");
        var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
        if (nav && nav.type === "back_forward") seen = true;
    } catch (e) {}
    var isHome = !/t=\d+/.test(location.hash);
    if (isHome && !seen && !reduce) {
        var intro = document.createElement("div");
        intro.className = "intro";
        intro.setAttribute("aria-hidden", "true");
        intro.innerHTML = '<div class="fan-stage"><div class="fan-spin"></div></div>' +
                          '<div class="fan-title"><b>Kien PT</b><span></span></div>';
        var ph = document.querySelector(".page-head h1");
        intro.querySelector(".fan-title span").textContent = ph ? ph.textContent : "Jade Scroll · Portfolio";
        var fan = window.FanArt ? window.FanArt.make({ N: 15, paint: true }) : null;
        if (fan) intro.querySelector(".fan-spin").appendChild(fan.el);
        document.body.appendChild(intro);
        document.body.style.overflow = "hidden";
        var finished = false;
        var stage = intro.querySelector(".fan-stage");
        var OUT_AT = 2700, END_AT = 3700;
        if (fan) {
            setTimeout(function () { fan.open(); }, 500);
            setTimeout(function () { fan.paint(); }, 1800);
            if (window.SealArt && !window.IS_PHONE) {
                // seal pressed on the lower-right of the fan, leaving the red "KIÊN" print
                var spin = intro.querySelector(".fan-spin");
                var print = document.createElement("div");
                print.className = "seal-print";
                print.innerHTML = window.SealArt.svg(99);
                spin.appendChild(print);
                var tool = document.createElement("div");
                tool.className = "seal-tool";
                tool.innerHTML = SEAL_TOOL;
                stage.appendChild(tool);
                var ripple = document.createElement("div");
                ripple.className = "stamp-ripple";
                stage.appendChild(ripple);
                var shadow = document.createElement("div");
                shadow.className = "seal-shadow";
                stage.appendChild(shadow);
                // the seal comes out of the screen towards the fan (z-axis), lands, then pulls back
                setTimeout(function () { tool.classList.add("drop"); shadow.classList.add("drop"); }, 2300);
                setTimeout(function () {
                    tool.className = "seal-tool hit";
                    print.classList.add("hit");
                    ripple.classList.add("go");
                    stage.classList.add("thump");
                }, 3100);
                setTimeout(function () { tool.className = "seal-tool hit lift"; shadow.className = "seal-shadow lift"; }, 3500);
                OUT_AT = 4200; END_AT = 5200;
            }
            setTimeout(function () { stage.classList.add("out"); intro.classList.add("fan-out-all"); }, OUT_AT);
        }
        var finish = function () {
            if (finished) return;
            finished = true;
            intro.classList.add("done");
            document.body.style.overflow = "";
            initReveal();
            setTimeout(function () { intro.remove(); }, 800);
        };
        intro.addEventListener("click", finish);
        setTimeout(finish, END_AT);
    } else {
        initReveal();
    }

    // Soft golden spotlight that follows the cursor
    if (!reduce && window.matchMedia && window.matchMedia("(hover: hover)").matches) {
        var glow = document.createElement("div");
        glow.className = "cursor-glow";
        document.body.appendChild(glow);
        window.addEventListener("mousemove", function (e) {
            glow.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
        });
    }

    // Highlight active sidebar link
    var links = document.querySelectorAll(".sidebar nav a");
    var map = {};
    links.forEach(function (a) { var h = a.getAttribute("href"); if (h.charAt(0) === "#") map[h.slice(1)] = a; });
    if ("IntersectionObserver" in window) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting && map[e.target.id]) {
                    links.forEach(function (a) { a.classList.remove("active"); });
                    map[e.target.id].classList.add("active");
                }
            });
        }, { rootMargin: "-40% 0px -55% 0px" });
        Object.keys(map).forEach(function (id) {
            var s = document.getElementById(id);
            if (s) spy.observe(s);
        });
    }

    // Contact form -> opens the visitor's mail client
    var form = document.getElementById("contact-form");
    if (form) {
        form.addEventListener("submit", function (ev) {
            ev.preventDefault();
            var d = new FormData(form);
            var body = d.get("Message") + "\n\n— " + d.get("Name") + " (" + d.get("Email") + ")";
            window.location.href = "mailto:fbkienpt@mail.com?subject=" +
                encodeURIComponent(d.get("Subject")) + "&body=" + encodeURIComponent(body);
        });
    }
});
