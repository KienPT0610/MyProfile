(function () {
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var hoverable = window.matchMedia && matchMedia("(hover: hover)").matches;

    function ready(fn) {
        if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn);
    }

    ready(function () {
        var body = document.body;

        /* ---- scroll progress + back-to-top ---- */
        var bar = document.createElement("div");
        bar.className = "progress";
        body.appendChild(bar);
        var topBtn = document.createElement("button");
        topBtn.className = "to-top";
        topBtn.setAttribute("aria-label", "Back to top");
        topBtn.innerHTML = '<i class="fa fa-angle-up"></i>';
        topBtn.onclick = function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); };
        body.appendChild(topBtn);
        var ticking = false;
        function onScroll() {
            var h = document.documentElement;
            var max = h.scrollHeight - h.clientHeight;
            bar.style.transform = "scaleX(" + (max > 0 ? h.scrollTop / max : 0) + ")";
            topBtn.classList.toggle("show", h.scrollTop > 500);
            ticking = false;
        }
        window.addEventListener("scroll", function () {
            if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
        }, { passive: true });
        onScroll();

        /* ---- page leave transition for internal links ---- */
        document.addEventListener("click", function (e) {
            var a = e.target.closest && e.target.closest("a[href]");
            if (!a || a.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey) return;
            var href = a.getAttribute("href");
            if (!href || href.charAt(0) === "#" || /^(https?:|mailto:|tel:)/.test(href)) return;
            if (href.indexOf(".html") === -1) return;
            if (href.split("#")[0] === location.pathname.split("/").pop()) return;
            e.preventDefault();
            try { sessionStorage.setItem("skipIntro", "1"); } catch (err) {}
            body.classList.add("page-leave");
            setTimeout(function () { location.href = href; }, 320);
        });
        // bfcache: undo the fade when coming back with the browser button
        window.addEventListener("pageshow", function () { body.classList.remove("page-leave"); });

        /* ---- extra reveal styles on existing markup ---- */
        document.querySelectorAll(".cards, .skill-groups, .project-list, .stats").forEach(function (el) {
            el.classList.add("stagger");
            el.classList.remove("reveal");
            el.querySelectorAll(":scope > .reveal").forEach(function (c) { c.classList.remove("reveal"); });
        });
        var ab = document.querySelectorAll(".about-grid > .reveal");
        if (ab[0]) ab[0].classList.add("from-left");
        if (ab[1]) ab[1].classList.add("from-right");
        var cg = document.querySelectorAll(".contact-grid > .reveal");
        if (cg[0]) cg[0].classList.add("from-left");
        if (cg[1]) cg[1].classList.add("from-right");
        document.querySelectorAll(".portrait").forEach(function (el) { el.classList.add("zoom"); });

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add("in-view"); io.unobserve(en.target); }
            });
        }, { threshold: 0.12 });
        document.querySelectorAll(".stagger, .rule").forEach(function (el) { io.observe(el); });

        /* ---- animated counters ---- */
        var cio = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                cio.unobserve(en.target);
                var el = en.target, txt = el.textContent, n = parseInt(txt, 10), suffix = txt.replace(/[0-9]/g, "");
                if (isNaN(n) || reduce) return;
                var t0 = performance.now(), dur = 1800;
                (function tick(t) {
                    var p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 4);
                    el.textContent = Math.round(n * eased) + suffix;
                    if (p < 1) requestAnimationFrame(tick);
                })(t0);
            });
        }, { threshold: 0.6 });
        document.querySelectorAll(".stat strong").forEach(function (el) { cio.observe(el); });

        /* ---- typing effect for hero role ---- */
        var role = document.querySelector(".hero .role");
        if (role && !reduce) {
            var phrases = [role.textContent.trim(), "Competitive Programmer", "Smart Contract Developer", "Web Enthusiast"];
            role.textContent = "";
            role.classList.add("typed");
            role.style.minHeight = "1.5em";
            var pi = 0, ci = 0, del = false;
            (function type() {
                var full = phrases[pi];
                ci += del ? -1 : 1;
                role.textContent = full.slice(0, ci);
                var wait = del ? 35 : 80;
                if (!del && ci === full.length) { wait = 1800; del = true; }
                else if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; wait = 400; }
                setTimeout(type, wait);
            })();
        }

        /* ---- scroll cue on hero ---- */
        var hero = document.querySelector(".hero");
        if (hero) {
            var cue = document.createElement("a");
            cue.className = "scroll-cue";
            cue.href = "#about";
            cue.innerHTML = "<i></i>Scroll";
            hero.appendChild(cue);
        }

        /* ---- 3D tilt, magnetic buttons, parallax ---- */
        if (hoverable && !reduce) {
            document.querySelectorAll(".card, .project-detail").forEach(function (el) {
                var isImg = el.tagName === "IMG";
                var host = isImg ? el.parentElement : el;
                el.classList.add("tilt");
                if (!isImg) {
                    var g = document.createElement("span");
                    g.className = "glare";
                    el.appendChild(g);
                }
                var max = el.classList.contains("project-detail") ? 3 : 8;
                host.addEventListener("mousemove", function (e) {
                    var r = host.getBoundingClientRect();
                    var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
                    el.style.setProperty("--gx", x * 100 + "%");
                    el.style.setProperty("--gy", y * 100 + "%");
                    el.style.transition = "transform .08s";
                    el.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * max) + "deg) rotateY(" +
                        ((x - 0.5) * max * 1.4) + "deg) translateY(-4px)";
                });
                host.addEventListener("mouseleave", function () {
                    el.style.transition = "transform .5s ease";
                    el.style.transform = "";
                });
            });

            document.querySelectorAll(".btn, .socials a").forEach(function (b) {
                b.addEventListener("mousemove", function (e) {
                    var r = b.getBoundingClientRect();
                    var dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
                    var dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
                    b.style.transform = "translate(" + dx + "px," + dy + "px)";
                });
                b.addEventListener("mouseleave", function () { b.style.transform = ""; });
            });

            var portrait = document.querySelector(".portrait");
            if (portrait) {
                window.addEventListener("mousemove", function (e) {
                    var x = (e.clientX / innerWidth - 0.5) * 14, y = (e.clientY / innerHeight - 0.5) * 14;
                    portrait.style.translate = x + "px " + y + "px";
                });
            }
        }

        /* ---- ripple on buttons ---- */
        document.querySelectorAll(".btn, .card .link").forEach(function (b) {
            b.style.position = "relative";
            b.style.overflow = "hidden";
            b.addEventListener("click", function (e) {
                var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2;
                var rp = document.createElement("span");
                rp.className = "ripple";
                rp.style.cssText = "width:" + s + "px;height:" + s + "px;left:" + (e.clientX - r.left - s / 2) +
                    "px;top:" + (e.clientY - r.top - s / 2) + "px";
                b.appendChild(rp);
                setTimeout(function () { rp.remove(); }, 650);
            });
        });

        if (reduce) return;

        /* ---- click sparkles ---- */
        document.addEventListener("click", function (e) {
            for (var i = 0; i < 10; i++) {
                var s = document.createElement("span");
                s.className = "spark";
                var a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 50;
                s.style.left = e.clientX + "px";
                s.style.top = e.clientY + "px";
                s.style.setProperty("--dx", Math.cos(a) * d + "px");
                s.style.setProperty("--dy", Math.sin(a) * d + "px");
                body.appendChild(s);
                (function (n) { setTimeout(function () { n.remove(); }, 850); })(s);
            }
        });

        /* ---- floating gold dust (canvas) ---- */
        var c = document.createElement("canvas");
        c.id = "dust";
        body.insertBefore(c, body.firstChild);
        var ctx = c.getContext("2d"), W, H, P = [];
        function size() { W = c.width = innerWidth; H = c.height = innerHeight; }
        size();
        window.addEventListener("resize", size);
        for (var i = 0; i < 55; i++) {
            P.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.8 + 0.4,
                vx: (Math.random() - 0.5) * 0.25, vy: -(Math.random() * 0.35 + 0.1), p: Math.random() * 6.28 });
        }
        ctx.fillStyle = "#ecd6a6";
        ctx.shadowColor = "#d6b26e";
        ctx.shadowBlur = 8;
        (function draw() {
            ctx.clearRect(0, 0, W, H);
            P.forEach(function (p) {
                p.x += p.vx; p.y += p.vy; p.p += 0.02;
                if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
                if (p.x < -5) p.x = W + 5;
                if (p.x > W + 5) p.x = -5;
                ctx.globalAlpha = 0.25 + (Math.sin(p.p) + 1) * 0.25;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, 6.283);
                ctx.fill();
            });
            requestAnimationFrame(draw);
        })();
    });
})();
