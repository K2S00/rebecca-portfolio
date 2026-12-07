
/* =========================================
   LIVING ANATOMY
   Rebecca Dearry — My Vision
   Continuous Neural Network
   ========================================= */

(() => {

    'use strict';

    const page = document.querySelector('.vision-page');

    if (!page) return;

    const field = page.querySelector('.v-neural-field');

    const canvas = document.createElement('canvas');

    canvas.setAttribute('aria-hidden', 'true');

    field.append(canvas);

    const ctx = canvas.getContext('2d');

    const reduced = matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    const toggle = document.querySelector('#v-effects');

    let enabled = true;

    try {

        enabled = localStorage.getItem(
            'vision-neural-effects'
        ) !== 'off';

    } catch (_) {}


    /* =====================================
       ANIMATION VARIABLES
       ===================================== */

    let width = 0;
    let height = 0;
    let pageHeight = 0;
    let targetY = 0;
    let dpr = 1;

    let edges = [];
    let cells = [];

    let raf = 0;
    let lastActivity = 0;
    let pointer = null;
    let lastFrame = 0;

    let ink = '#7b6449';
    let glow = '#b56c1d';
    let core = '#f9d18c';


    const running = () =>
        enabled &&
        !reduced.matches &&
        !document.hidden;


    /* =====================================
       THEME AND ANIMATION CONTROLS
       ===================================== */

    function syncTheme() {

        const s = getComputedStyle(page);

        ink = s.getPropertyValue(
            '--v-neuron'
        ).trim() || ink;

        glow = s.getPropertyValue(
            '--v-glow'
        ).trim() || glow;

        core = document.body.classList.contains(
            'light-mode'
        )
            ? '#ffe1a5'
            : '#fff0c4';

        requestDraw();

    }


    function sync() {

        toggle.textContent = reduced.matches
            ? 'Neural effects: reduced motion'
            : `Neural effects: ${enabled ? 'on' : 'off'}`;

        toggle.setAttribute(
            'aria-pressed',
            String(enabled && !reduced.matches)
        );

        toggle.disabled = reduced.matches;

        lastActivity = performance.now();

        requestDraw();

    }


    toggle.hidden = false;

    toggle.addEventListener('click', () => {

        enabled = !enabled;

        try {

            localStorage.setItem(
                'vision-neural-effects',
                enabled ? 'on' : 'off'
            );

        } catch (_) {}

        sync();

    });


    if (reduced.addEventListener) {

        reduced.addEventListener('change', sync);

    } else {

        reduced.addListener(sync);

    }


    document.addEventListener(
        'visibilitychange',
        sync
    );


    /* =====================================
       ORGANIC NEURAL GEOMETRY
       ===================================== */

    const rand = (i) => {

        const n =
            Math.sin(i * 127.1 + 311.7) *
            43758.5453123;

        return n - Math.floor(n);

    };


    const mix = (a, b, t) =>
        a + (b - a) * t;


    /* CREATE CURVED NEURAL CONNECTIONS */

    function addEdge(a, b, seed, main = false) {

        const dx = b.x - a.x;
        const dy = b.y - a.y;

        const sway =
            (rand(seed) - .5) *
            Math.min(
                main ? 190 : 90,
                Math.hypot(dx, dy) * .83
            );

        const p = {

            x: a.x + dx * .30 + sway,

            y: a.y + dy * .34

        };

        const q = {

            x: a.x + dx * .70 - sway * .85,

            y: a.y + dy * .70

        };

        const path = new Path2D();

        path.moveTo(a.x, a.y);

        path.bezierCurveTo(
            p.x,
            p.y,
            q.x,
            q.y,
            b.x,
            b.y
        );

        edges.push({

            a,
            b,
            p,
            q,
            path,
            main,

            min: Math.min(
                a.y,
                b.y,
                p.y,
                q.y
            ) - 12,

            max: Math.max(
                a.y,
                b.y,
                p.y,
                q.y
            ) + 12,

            seed

        });

    }


    /* CREATE ORGANIC DENDRITE BRANCHES */

    function twig(
        x,
        y,
        angle,
        len,
        depth,
        seed
    ) {

        const a = { x, y };

        const b = {

            x: x + Math.cos(angle) * len,

            y: y + Math.sin(angle) * len

        };

        addEdge(a, b, seed);

        if (depth > 0) {

            twig(

                b.x,

                b.y,

                angle - .36 -
                rand(seed + 2) * .42,

                len * (
                    .49 + rand(seed + 3) * .2
                ),

                depth - 1,

                seed + 17

            );

            twig(

                b.x,

                b.y,

                angle + .37 +
                rand(seed + 4) * .48,

                len * (
                    .45 + rand(seed + 5) * .22
                ),

                depth - 1,

                seed + 31

            );

        }

    }


    /* CREATE NEURON CELL BODIES */

    function soma(p, seed, large = false) {

        const r = large
            ? 7
            : 3 + rand(seed) * 3.5;

        const branches = large
            ? 9
            : 5 + Math.floor(rand(seed + 9) * 3);

        cells.push({

            ...p,
            r,
            seed,
            large

        });

        for (let j = 0; j < branches; j++) {

            const ang =

                j * 2 * Math.PI / branches +

                rand(seed + j) * .45;

            twig(

                p.x,

                p.y,

                ang,

                (large ? 29 : 15) +

                rand(seed + j + 8) *
                (large ? 23 : 26),

                2,

                seed * 17 + j * 41

            );

        }

    }


    /* =====================================
       BUILD THE CONTINUOUS NETWORK
       ===================================== */

    function rebuild() {

        width = page.clientWidth;

        pageHeight = page.scrollHeight;

        height = Math.min(

            window.innerHeight + 100,

            pageHeight

        );

        dpr = Math.min(

            devicePixelRatio || 1,

            1.6

        );

        if (!width || !height) return;


        canvas.width = Math.ceil(width * dpr);

        canvas.height = Math.ceil(height * dpr);

        canvas.style.width = width + 'px';

        canvas.style.height = height + 'px';


        edges = [];
        cells = [];


        /* FIND THE FINAL CONVERGENCE POINT */

        const close = page.querySelector(
            '.v-convergence'
        );

        targetY =

            close.getBoundingClientRect().top -

            page.getBoundingClientRect().top +

            close.offsetHeight * .50;


        const compact = width < 700;

        const margin = compact

            ? 24

            : Math.max(

                46,

                (
                    width -
                    Math.min(850, width * .76)
                ) / 2 * .60

            );


        const spacing = compact
            ? 235
            : 285;


        const target = {

            x: width * .5,

            y: targetY

        };


        /* CREATE CONNECTED PATHWAYS
           THROUGH THE ENTIRE MANUSCRIPT */

        for (let side = 0; side < 2; side++) {

            let previous = null;

            const start = 60 + side * 80;

            let i = 0;


            for (

                let y = start;

                y < targetY - 155;

                y += spacing * (
                    .65 + rand(i + side * 283) * .68
                ),

                i++

            ) {

                const seed =

                    11 + i * 53 + side * 427;


                const offset =

                    (rand(seed + 5) - .5) *

                    (
                        compact
                            ? 39
                            : margin * 1.55
                    );


                const p = {

                    x: side

                        ? width - margin + offset

                        : margin + offset,

                    y

                };


                soma(p, seed);


                if (previous) {

                    addEdge(
                        previous,
                        p,
                        seed,
                        true
                    );

                }


                previous = p;


                /* SECONDARY NEURAL BRANCHES */

                if (i % 3 !== 0) {

                    const s = {

                        x: side

                            ? width -
                              margin *
                              (compact ? 2.2 : 2.0)

                            : margin *
                              (compact ? 2.2 : 2.0),

                        y:

                            y + 45 +
                            rand(seed + 4) * 65

                    };


                    addEdge(p, s, seed + 111);

                    soma(s, seed + 112);

                }

            }


            /* GUIDE PATHWAYS TOWARD
               THE FINAL CONVERGENCE */

            if (previous) {

                const near = {

                    x: side

                        ? width * .72

                        : width * .28,

                    y: targetY - 47

                };


                addEdge(
                    previous,
                    near,
                    800 + side,
                    true
                );


                soma(near, 800 + side);


                addEdge(
                    near,
                    target,
                    900 + side,
                    true
                );

            }

        }


        /* FINAL CONVERGENCE NEURON */

        soma(target, 991, true);


        for (let j = 0; j < 5; j++) {

            const a = (j + 1) * Math.PI / 6;

            const p = {

                x:

                    target.x +

                    Math.cos(a) *
                    Math.min(70, width * .18),

                y:

                    target.y +

                    Math.sin(a) * 44

            };

            addEdge(target, p, 1000 + j);

        }


        requestDraw();

    }


    /* =====================================
       SIGNAL MOVEMENT
       ===================================== */

    function point(e, t) {

        const z = 1 - t;

        return {

            x:

                z * z * z * e.a.x +

                3 * z * z * t * e.p.x +

                3 * z * t * t * e.q.x +

                t * t * t * e.b.x,

            y:

                z * z * z * e.a.y +

                3 * z * z * t * e.p.y +

                3 * z * t * t * e.q.y +

                t * t * t * e.b.y

        };

    }


    function stroke(
        e,
        color,
        alpha,
        weight
    ) {

        ctx.globalAlpha = alpha;

        ctx.strokeStyle = color;

        ctx.lineWidth = weight;

        ctx.stroke(e.path);

    }


    function requestDraw() {

        if (!raf) {

            raf = requestAnimationFrame(frame);

        }

    }


    /* =====================================
       DRAW THE LIVING MANUSCRIPT
       ===================================== */

    function frame(now) {

        raf = 0;

        if (!ctx || !width) return;


        const active = running();

        const rect = page.getBoundingClientRect();


        const top = Math.max(

            0,

            Math.min(

                pageHeight - height,

                -rect.top - 50

            )

        );


        const viewY =

            -rect.top +

            window.innerHeight * .52;


        if (

            rect.bottom < 0 ||

            rect.top > window.innerHeight

        ) return;


        /* LIMIT FRAME RATE FOR PERFORMANCE */

        if (active && now - lastFrame < 27) {

            requestDraw();

            return;

        }


        lastFrame = now;


        canvas.style.transform =

            `translateY(${top}px)`;


        ctx.setTransform(
            dpr, 0, 0, dpr, 0, 0
        );

        ctx.clearRect(
            0, 0, width, height
        );

        ctx.translate(0, -top);

        ctx.lineCap = 'round';

        ctx.lineJoin = 'round';


        const band = Math.max(

            180,

            window.innerHeight * .39

        );


        const fresh = Math.max(

            0,

            1 - (now - lastActivity) / 2300

        );


        /* =================================
           NEURAL ACTIVATION

           Responds to scrolling, desktop
           mouse movement and mobile touch.
           ================================= */

        const activation = (x, y, seed) => {

            if (!active) return 0;


            const focus = Math.exp(

                -Math.pow(

                    (y - viewY) / band,

                    2

                )

            );


            const ambient =

                .10 +

                .15 * (

                    .5 +

                    .5 * Math.sin(

                        now * .0012 + seed

                    )

                );


            const proximity = pointer

                ? Math.exp(

                    -Math.pow(

                        Math.hypot(

                            x - pointer.x,

                            y - pointer.y

                        ) / 115,

                        2

                    )

                ) *

                Math.max(

                    0,

                    1 -
                    (now - pointer.t) / 1600

                )

                : 0;


            const final =

                Math.exp(

                    -Math.pow(

                        (viewY - targetY) /
                        (band * .72),

                        2

                    )

                ) *

                Math.exp(

                    -Math.pow(

                        (y - targetY) / 150,

                        2

                    )

                );


            return Math.min(

                .9,

                focus * (

                    ambient + fresh * .55

                ) +

                proximity * .63 +

                final * .55

            );

        };


        /* =================================
           DRAW NEURAL PATHWAYS
           ================================= */

        for (const e of edges) {

            if (

                e.max < top ||

                e.min > top + height

            ) continue;


            /* VINTAGE INK FOUNDATION */

            stroke(

                e,

                ink,

                e.main ? .24 : .30,

                e.main ? 1.00 : .66

            );


            const mid = point(e, .5);


            const a = activation(

                mid.x,

                mid.y,

                e.seed

            );


            if (a < .10) continue;


            /* SOFT AMBER ILLUMINATION */

            stroke(

                e,

                glow,

                a * (e.main ? .52 : .32),

                e.main ? 2.0 : 1.15

            );


            /* TRAVELING NEURAL SIGNALS */

            if (e.main) {

                const t = (

                    (

                        now * .00034 +

                        e.seed * .017

                    ) % 1 + 1

                ) % 1;


                const p = point(e, t);


                const radius = 7 + 5 * a;


                const g = ctx.createRadialGradient(

                    p.x,

                    p.y,

                    0,

                    p.x,

                    p.y,

                    radius

                );


                g.addColorStop(0, core);

                g.addColorStop(.19, glow);

                g.addColorStop(.52, '#c8894426');

                g.addColorStop(1, 'transparent');


                ctx.globalAlpha = a * .83;

                ctx.fillStyle = g;


                ctx.fillRect(

                    p.x - radius,

                    p.y - radius,

                    2 * radius,

                    2 * radius

                );

            }

        }


        /* =================================
           DRAW ANATOMICAL NEURON CELLS
           ================================= */

        for (const p of cells) {

            if (

                p.y < top - 65 ||

                p.y > top + height + 65

            ) continue;


            ctx.globalAlpha = .42;

            ctx.strokeStyle = ink;

            ctx.fillStyle = ink;

            ctx.lineWidth = .8;


            ctx.beginPath();


            for (let k = 0; k < 9; k++) {

                const a =

                    k * Math.PI * 2 / 9;


                const r = p.r * (

                    .75 +

                    rand(p.seed + k) * .55

                );


                const x =

                    p.x + Math.cos(a) * r;


                const y =

                    p.y + Math.sin(a) * r;


                k

                    ? ctx.lineTo(x, y)

                    : ctx.moveTo(x, y);

            }


            ctx.closePath();

            ctx.stroke();


            ctx.globalAlpha = .14;

            ctx.fill();


            const a = activation(

                p.x,

                p.y,

                p.seed

            );


            /* ILLUMINATE NEURON NUCLEI */

            if (a > .08) {

                const radius = p.large

                    ? 35

                    : 15;


                const g = ctx.createRadialGradient(

                    p.x,

                    p.y,

                    0,

                    p.x,

                    p.y,

                    radius

                );


                g.addColorStop(0, core);

                g.addColorStop(.17, glow);

                g.addColorStop(1, 'transparent');


                ctx.globalAlpha = a * .78;

                ctx.fillStyle = g;


                ctx.fillRect(

                    p.x - radius,

                    p.y - radius,

                    radius * 2,

                    radius * 2

                );

            }

        }


        ctx.globalAlpha = 1;


        /* PAUSE ANIMATION AFTER INACTIVITY
           TO CONSERVE MOBILE BATTERY */

        if (

            active &&

            (

                fresh > 0 ||

                pointer && now - pointer.t < 1600

            )

        ) {

            requestDraw();

        }

    }


    /* =====================================
       DESKTOP AND MOBILE INTERACTION
       ===================================== */

    function activity() {

        lastActivity = performance.now();

        requestDraw();

    }


    /* SCROLL ACTIVATION
       Works on desktop AND mobile. */

    window.addEventListener(

        'scroll',

        activity,

        { passive: true }

    );


    window.addEventListener(

        'resize',

        rebuild,

        { passive: true }

    );


    /* DESKTOP MOUSE ACTIVATION */

    page.addEventListener(

        'pointermove',

        e => {

            if (

                e.pointerType === 'mouse' &&

                running()

            ) {

                pointer = {

                    x:

                        e.clientX -

                        page.getBoundingClientRect().left,

                    y:

                        e.clientY -

                        page.getBoundingClientRect().top,

                    t: performance.now()

                };

                activity();

            }

        },

        { passive: true }

    );


    /* MOBILE TOUCH ACTIVATION */

    page.addEventListener(

        'pointerdown',

        e => {

            if (running()) {

                pointer = {

                    x:

                        e.clientX -

                        page.getBoundingClientRect().left,

                    y:

                        e.clientY -

                        page.getBoundingClientRect().top,

                    t: performance.now()

                };

                activity();

            }

        },

        { passive: true }

    );


    page.addEventListener(

        'pointerleave',

        () => {

            pointer = null;

            requestDraw();

        }

    );


    /* RECALCULATE NETWORK WHEN PAGE
       CONTENT EXPANDS OR CHANGES SIZE */

    if ('ResizeObserver' in window) {

        new ResizeObserver(rebuild).observe(page);

    }


    /* SYNCHRONIZE WITH LIGHT AND DARK MODE */

    new MutationObserver(syncTheme).observe(

        document.body,

        {

            attributes: true,

            attributeFilter: ['class']

        }

    );


    /* =====================================
       ACTIVE CHAPTER NAVIGATION
       ===================================== */

    const links = [

        ...page.querySelectorAll(
            '.v-index-links a'
        )

    ];


    if ('IntersectionObserver' in window) {

        const observer = new IntersectionObserver(

            entries => {

                for (const e of entries) {

                    if (e.isIntersecting) {

                        links.forEach(a => {

                            if (

                                a.hash ===
                                '#' + e.target.id

                            ) {

                                a.setAttribute(

                                    'aria-current',

                                    'location'

                                );

                            } else {

                                a.removeAttribute(

                                    'aria-current'

                                );

                            }

                        });

                    }

                }

            },

            {

                rootMargin:

                    '-10% 0px -55% 0px'

            }

        );


        page.querySelectorAll(

            '.v-observe[id]'

        ).forEach(s => observer.observe(s));

    }


    /* =====================================
       EXPAND AND COLLAPSE CHAPTERS
       ===================================== */

    const details = [

        ...page.querySelectorAll('.v-details')

    ];


    const expand = document.querySelector(
        '#v-expand'
    );


    function updateExpand() {

        expand.textContent = details.every(

            d => d.open

        )

            ? 'Collapse all'

            : 'Expand all';

    }


    expand.hidden = false;


    expand.addEventListener('click', () => {

        const open = !details.every(

            d => d.open

        );


        details.forEach(

            d => d.open = open

        );


        updateExpand();

    });


    details.forEach(d => {

        d.addEventListener('toggle', () => {

            updateExpand();

            rebuild();

        });

    });


    /* =====================================
       FUTURE PORTFOLIO PAGES

       Avoid broken links while Projects
       and Contact are under development.
       ===================================== */

    const status = document.querySelector(
        '#v-link-status'
    );


    page.querySelectorAll(

        '[data-future]'

    ).forEach(a => {

        a.addEventListener(

            'click',

            async e => {

                if (

                    e.metaKey ||

                    e.ctrlKey ||

                    e.shiftKey ||

                    e.altKey

                ) return;


                e.preventDefault();


                if (location.protocol !== 'file:') {

                    try {

                        const r = await fetch(

                            a.href,

                            { method: 'HEAD' }

                        );


                        if (r.ok) {

                            location.href = a.href;

                            return;

                        }

                    } catch (_) {}

                }


                status.textContent =

                    'This page is still being developed. ' +

                    'My résumé is available on the portfolio.';

            }

        );

    });


    /* =====================================
       INITIALIZE LIVING ANATOMY
       ===================================== */

    rebuild();

    syncTheme();

    sync();

})();
