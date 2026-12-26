/* =========================================================
   PROJECT STARDUST - ATTACK BRIEFING
   Step 5: a wireframe simulation of the run on the station.

   Plays once by itself after the plans are complete, inside the
   schematic that is already on screen. Watch only. Phones also
   show it in the strip of sky below the journal. Plays no audio.

   All artwork is drawn here from lines. The pilot is never named.

   Review address: add ?sd-briefing to start at the finished plans.
   ========================================================= */

window.createStardustBriefing = function (api) {

    "use strict";

    const {mission, clamp, still, storySpeed, complete, age, briefing} = api;

    const TAU = Math.PI * 2;
    const GREEN = "125,245,160";
    const AMBER = "243,212,73";
    const RED = "245,125,113";

    /* Seconds into the simulation at which each part begins. */

    const at = {dive: 9, trench: 18, shot: 32, shaft: 36, boom: 41,
        names: 55, end: 67};

    /* When Chopper is flying, it ends here instead. */

    const crash = {boom: 27, end: 35};

    /* Quiet time after the plans are complete, before the first
       recording plays. */

    const openAfter = 11;

    const review =
        new URLSearchParams(location.search).has("sd-briefing");

    /* Remembers the number of runs, so the odds keep rising from
       one visit to the next. Works without storage too. */

    const KEY = "stardust-runs";
    let runs = 0;

    try { runs = Number(localStorage.getItem(KEY)) || 0; } catch (e) {}

    const sim = {};

    function reset() {

        Object.assign(sim, {
            running: false, from: 0, hijacked: false, count: 0,
            opened: false, played: false, ended: false, named: false,
            opening: briefing.openings[
                Math.floor(Math.random() * briefing.openings.length)]
        });

        buttons();
    }

    const time = () => mission.time - sim.from;
    const boomAt = () => sim.hijacked ? crash.boom : at.boom;
    const endAt = () => sim.hijacked ? crash.end : at.end;

    /* The journal opens with a 97.6 percent chance of failure, so
       the first run has 2.4 percent. */

    const odds = () => Math.min(97.6, 2.4 + (runs - 1) * 3.4).toFixed(1);

    function start() {

        sim.running = true;
        sim.from = mission.time;
        sim.played = true;
        sim.ended = false;
        sim.named = false;
        sim.count++;

        /* Chopper takes the controls on the first replay, and on
           every third one after that. */

        sim.hijacked = sim.count % 3 === 2;

        if (!sim.hijacked) {
            runs++;
            try { localStorage.setItem(KEY, runs); } catch (e) {}
        }

        buttons();
    }

    function stop() {
        sim.running = false;
        buttons();
    }

    function clock() {
        if (sim.running && time() >= endAt()) stop();
    }

    /* Lines that belong to a moment. Must not change anything,
       because the page asks more than once. */

    function cue() {

        if (!complete()) return null;

        if (!sim.opened && age() >= openAfter / storySpeed) {
            return sim.opening;
        }

        if (sim.opened && !sim.played) return briefing.start;

        if (sim.running && !sim.ended && time() >= boomAt()) {
            return sim.hijacked ? briefing.crash : briefing.success;
        }

        if (sim.running && !sim.hijacked && !sim.named &&
            time() >= at.names) return briefing.tribute;

        return null;
    }

    function heard(id) {

        if (id === sim.opening[0]) sim.opened = true;
        if (id === briefing.start[0] && !sim.running) start();

        if (id === briefing.tribute[0]) sim.named = true;

        if (id === briefing.crash[0] || id === briefing.success[0]) {
            sim.ended = true;
        }
    }

    /* Seconds free for conversation. Infinity when nothing is due. */

    function timeLeft() {

        if (!complete()) return Infinity;
        if (!sim.opened) return openAfter / storySpeed - age();
        if (!sim.running) return Infinity;

        return sim.ended ? endAt() - time() : boomAt() - time();
    }

    /* Skip and replay. One button in each layout. */

    const controls = [...document.querySelectorAll("[data-sd-briefing]")];

    function buttons() {

        controls.forEach(button => {

            const floating = button.dataset.sdBriefing === "sky";

            button.hidden = floating ? !sim.running : !sim.played;
            button.textContent = sim.running ? "SKIP SIM" : "REPLAY SIM";
        });
    }

    controls.forEach(button => button.addEventListener("click", () => {

        if (mission.mode !== "active" || !sim.played) return;

        const restart = !sim.running;

        mission.queue = [];
        mission.nextSignal = mission.time + (restart ? 1.5 : 3);

        if (restart) start(); else stop();

        api.redraw();
    }));

    /* =====================================================
       DRAWING
       ===================================================== */

    /* With motion off, one still picture for each part. */

    const stills = [4, 14, 26, 34, 38.5, 43, 58];

    function frameTime() {

        const t = time();

        if (!still()) return t;
        if (sim.hijacked) return t < crash.boom ? 22 : crash.boom + 1.5;

        return [...stills].reverse().find(s => t >= partOf(s)) || stills[0];
    }

    const partOf = s =>
        [at.names, at.boom, at.shaft, at.shot, at.trench, at.dive, 0]
            .find(start => s >= start);

    const ink = (rgb, a) => `rgba(${rgb},${clamp(a, 0, 1)})`;

    function stroke(ctx, points, colour, width = 1) {

        ctx.beginPath();
        points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1])
            : ctx.moveTo(p[0], p[1]));
        ctx.strokeStyle = colour;
        ctx.lineWidth = width;
        ctx.stroke();
    }

    function ring(ctx, x, y, r, colour, width = 1) {

        ctx.beginPath();
        ctx.arc(x, y, Math.max(0, r), 0, TAU);
        ctx.strokeStyle = colour;
        ctx.lineWidth = width;
        ctx.stroke();
    }

    function dot(ctx, x, y, r, colour) {

        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fillStyle = colour;
        ctx.fill();
    }

    /* A repeatable number between 0 and 1. */

    const noise = n => {
        const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
        return v - Math.floor(v);
    };

    /* A fighter seen from behind: body and four open wings. */

    function fighter(ctx, x, y, s, roll, colour) {

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(roll);

        [[-1, -.52], [1, -.52], [-1, .52], [1, .52]].forEach(([i, j]) => {
            stroke(ctx, [[i * s * .16, j * s * .2], [i * s, j * s]],
                colour, 1.4);
            ring(ctx, i * s * .36, j * s * .42, s * .1, colour, 1.2);
            stroke(ctx, [[i * s, j * s - s * .07],
                [i * s, j * s + s * .07]], colour, 1.8);
        });

        ring(ctx, 0, 0, s * .16, colour, 1.4);
        ctx.restore();
    }

    /* Wireframe station. broken spreads the pieces outwards. */

    function station(ctx, cx, cy, r, angle, colour, alpha, broken = 0) {

        const point = (lat, lon) => {
            const x = Math.cos(lat) * Math.sin(lon + angle);
            const y = Math.sin(lat);
            const z = Math.cos(lat) * Math.cos(lon + angle);
            return {x, y: y * .96 - z * .22, z: z * .96 + y * .22};
        };

        const piece = (a, b, n, strong) => {

            const push = broken * (.5 + noise(n) * 1.9);
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            const front = (a.z + b.z) / 2 > 0;

            stroke(ctx, [
                [cx + (a.x + mx * push) * r, cy + (a.y + my * push) * r],
                [cx + (b.x + mx * push) * r, cy + (b.y + my * push) * r]
            ], ink(colour, alpha * (front ? strong ? 1 : .62 : .14)),
            strong ? 1.5 : .8);
        };

        let n = 0;

        for (let i = -4; i <= 4; i++) {
            const lat = i * Math.PI / 10;
            for (let k = 0; k < 28; k++) {
                piece(point(lat, k * TAU / 28),
                    point(lat, (k + 1) * TAU / 28), n++, i === 0);
            }
        }

        for (let k = 0; k < 14; k++) {
            for (let i = -5; i < 5; i++) {
                piece(point(i * Math.PI / 10, k * TAU / 14),
                    point((i + 1) * Math.PI / 10, k * TAU / 14), n++);
            }
        }
    }

    /* 1. The approach */

    function approach(ctx, w, h, t) {

        const s = Math.min(w, h);
        const p = clamp(t / at.dive, 0, 1);
        const cx = w * .62, cy = h * .5;
        const r = s * (.24 + .10 * p * p);

        station(ctx, cx, cy, r, t * .16, GREEN, clamp(t / 1.2, 0, 1));

        const path = q => [
            w * .06 + (cx - r * .55 - w * .06) * q,
            h * .84 - Math.sin(q * Math.PI * .5) * (h * .84 - cy + r * .1)
        ];

        const reach = clamp((t - 1.5) / 6.5, 0, 1);
        const flown = [];

        for (let q = 0; q <= 1.001; q += .04) flown.push(path(q));

        ctx.setLineDash([3, 5]);
        stroke(ctx, flown, ink(AMBER, .5));
        ctx.setLineDash([]);

        const [x, y] = path(reach);

        dot(ctx, x, y, 2.6, ink(AMBER, 1));
        ring(ctx, x, y, 5 + t * 6 % 9, ink(AMBER, .7 - t * 6 % 9 / 14));
    }

    /* 2. Down to the surface, under the guns */

    function dive(ctx, w, h, t) {

        const p = clamp(t / (at.trench - at.dive), 0, 1);
        const horizon = h * (.62 - .24 * p);
        const cx = w / 2;
        const depth = h - horizon;
        const near = z => horizon + depth * 1.05 / z;
        const run = t * 1.7;

        stroke(ctx, [[0, horizon], [w, horizon]], ink(GREEN, .9), 1.2);

        for (let i = 0; i < 13; i++) {
            const z = 1 + i - run % 1;
            if (z < .95) continue;
            stroke(ctx, [[0, near(z)], [w, near(z)]],
                ink(GREEN, .75 / Math.sqrt(z)));
        }

        for (let i = -12; i <= 12; i++) {
            stroke(ctx, [[cx + i * w * .018, horizon],
                [cx + i * w * .24, h]], ink(GREEN, .32));
        }

        /* Towers, with fire going up from some of them */

        for (let i = 11; i >= 0; i--) {

            const id = Math.floor(run) + i;
            const z = 1 + i - run % 1;

            if (z < 1.05) continue;

            const side = noise(id) > .5 ? 1 : -1;
            const x = cx + side * w * (.16 + noise(id + 50) * .5) / z * 1.3;
            const y = near(z);
            const a = w * .055 / z, tall = h * (.2 + noise(id + 9) * .22) / z;
            const c = ink(GREEN, .95 / Math.sqrt(z));

            stroke(ctx, [[x - a, y], [x - a, y - tall], [x + a, y - tall],
                [x + a, y]], c, 1.2);
            stroke(ctx, [[x + a, y - tall], [x + a * 1.6, y - tall * .9],
                [x + a * 1.6, y - tall * .08]], c);

            if (noise(id + 3) > .45) {
                const q = (t * 1.9 + noise(id)) % 1;
                const tx = cx - side * w * .1, ty = h * .1;
                const line = k => [x + (tx - x) * k,
                    y - tall + (ty - y + tall) * k];
                stroke(ctx, [line(q), line(Math.min(1, q + .12))],
                    ink(RED, .95), 1.6);
            }
        }

        fighter(ctx, cx + Math.sin(t * 1.3) * w * .07,
            h * (.3 + .2 * p), Math.min(w, h) * .085,
            Math.sin(t * 1.3 + 1) * .3, ink(AMBER, 1));
    }

    /* 3 and 4. The trench, then the shot */

    function trench(ctx, w, h, t, shot) {

        const cx = w / 2 + (still() ? 0 : Math.sin(t * .9) * w * .02);
        const cy = h * .44;
        const far = 15;
        const run = t * 5.2;

        const face = z => ({
            l: cx - w * .5 / z, r: cx + w * .5 / z,
            top: cy - h * .3 / z, floor: cy + h * .62 / z
        });

        const a = face(1), b = face(far);

        [["l", "floor"], ["r", "floor"], ["l", "top"], ["r", "top"]]
            .forEach(([x, y]) => stroke(ctx, [[a[x], a[y]], [b[x], b[y]]],
                ink(GREEN, .95), 1.3));

        [.33, .66].forEach(q => {
            const x = f => f.l + (f.r - f.l) * q;
            const y = f => f.top + (f.floor - f.top) * q;
            stroke(ctx, [[x(a), a.floor], [x(b), b.floor]], ink(GREEN, .4));
            stroke(ctx, [[a.l, y(a)], [b.l, y(b)]], ink(GREEN, .35));
            stroke(ctx, [[a.r, y(a)], [b.r, y(b)]], ink(GREEN, .35));
        });

        for (let i = far; i >= 0; i--) {

            const z = 1 + i - run % 1;

            if (z < 1 || z > far) continue;

            const f = face(z), id = Math.floor(run) + i;
            const c = ink(GREEN, .9 / Math.sqrt(z) + .06);

            stroke(ctx, [[f.l, f.top], [f.l, f.floor], [f.r, f.floor],
                [f.r, f.top]], c);

            /* Machinery on the walls */

            if (id % 3 === 0) {
                const g = face(z + .55);
                const side = noise(id) > .5 ? "l" : "r";
                const lo = .2 + noise(id + 7) * .3;
                const y = (k, q) => k.top + (k.floor - k.top) * q;
                stroke(ctx, [[f[side], y(f, lo)], [g[side], y(g, lo)],
                    [g[side], y(g, lo + .28)], [f[side], y(f, lo + .28)],
                    [f[side], y(f, lo)]], c, 1.3);
            }
        }

        /* The port, two meters wide, at the end */

        const end = (b.floor + b.top) / 2;
        const grow = shot === null ? 1 : 1 + clamp(shot / 4, 0, 1) * 1.6;
        const port = Math.min(w, h) * .014 * grow;

        ring(ctx, cx, end, port, ink(AMBER, 1), 1.6);

        const s = Math.min(w, h) *
            (.16 - .085 * clamp((t - 2) / 10, 0, 1)) * grow;

        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j]) => stroke(ctx, [
            [cx + i * s, end + j * s * .5], [cx + i * s, end + j * s],
            [cx + i * s * .5, end + j * s]], ink(AMBER, .9), 1.4));

        const size = Math.min(w, h) * .095;
        const wild = sim.hijacked ? 2.6 : 1;
        const x = cx + Math.sin(t * 1.5 * wild) * w * .05 * wild;
        const y = h * .72 + Math.sin(t * 2.1) * h * .02 * wild;

        fighter(ctx, x, y, size, Math.sin(t * 1.5 * wild + 1.2) * .22 * wild,
            ink(sim.hijacked ? RED : AMBER, 1));

        if (shot === null) return;

        /* Two torpedoes, out and then down into the port */

        const q = clamp((shot - .8) / 2.4, 0, 1);

        if (q <= 0) return;

        [-1, 1].forEach(side => {
            for (let k = 0; k < 6; k++) {
                const u = clamp(q - k * .035, 0, 1);
                const px = x + side * size * .4 * (1 - u) + (cx - x) * u;
                const py = y + (end - y) * u - Math.sin(u * Math.PI) * h * .1;
                dot(ctx, px, py, (3.4 - k * .45) * (1 - u * .45),
                    ink(RED, 1 - k * .16));
            }
        });
    }

    /* 5. Down the shaft, seen from the side */

    function shaft(ctx, w, h, t) {

        const s = Math.min(w, h), r = s * .37, cx = w / 2, cy = h * .52;

        ring(ctx, cx, cy, r, ink(GREEN, .95), 1.5);

        [.82, .62, .42].forEach(q => {
            ctx.setLineDash([4, 5]);
            ring(ctx, cx, cy, r * q, ink(GREEN, .35));
            ctx.setLineDash([]);
        });

        stroke(ctx, [[cx - r, cy], [cx + r, cy]], ink(GREEN, .4));

        const gap = s * .013, core = r * .17;

        [-1, 1].forEach(i => stroke(ctx,
            [[cx + i * gap, cy - r], [cx + i * gap, cy - core]],
            ink(AMBER, .9), 1.2));

        const p = clamp(t / 4.2, 0, 1);
        const beat = still() ? .5 : .5 + .5 * Math.sin(t * 7);

        ring(ctx, cx, cy, core, ink(RED, .95), 1.6);
        dot(ctx, cx, cy, core * (.35 + .25 * beat), ink(RED, .35 + .4 * p));

        const y = cy - r * 1.1 + (r * 1.1 - core * .4) * p;

        dot(ctx, cx - gap * .5, y, 2.2, ink(RED, 1));
        dot(ctx, cx + gap * .5, y - 5, 2.2, ink(RED, 1));
    }

    /* 6. The end of it. Slow, and never a full-screen flash. */

    function boom(ctx, w, h, t) {

        const s = Math.min(w, h), cx = w / 2, cy = h * .5;
        const p = clamp(t / 13, 0, 1), out = 1 - (1 - p) ** 2;

        station(ctx, cx, cy, s * .33, .8 + t * .05, GREEN,
            1 - p * .9, out * 1.5);

        ring(ctx, cx, cy, s * .75 * out, ink(AMBER, .9 * (1 - p)), 2);
        ring(ctx, cx, cy, s * .5 * out, ink(RED, .8 * (1 - p)), 1.5);
        dot(ctx, cx, cy, s * .16 * (1 - p) * clamp(t * 2, 0, 1),
            ink("255,226,180", .55 * (1 - p)));
    }

    function crashed(ctx, w, h, t) {

        const s = Math.min(w, h), cx = w * .56, cy = h * .6;
        const p = clamp(t / 3, 0, 1);

        for (let i = 0; i < 26; i++) {
            const a = noise(i) * TAU, d = s * (.06 + noise(i + 40) * .5) * p;
            const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
            const l = s * .035;
            stroke(ctx, [[x, y], [x + Math.cos(a + p * 4) * l,
                y + Math.sin(a + p * 4) * l]], ink(AMBER, 1 - p * .75), 1.5);
        }

        ring(ctx, cx, cy, s * .34 * p, ink(RED, 1 - p), 1.6);
    }

    function names(ctx, w, h, t) {

        const list = briefing.names;
        const size = clamp(Math.min(w / 21, h / (list.length + 5.5)), 7, 14);
        const gap = size * 1.32;
        const top = h / 2 - gap * (list.length - 1) / 2 + size * .8;

        ctx.save();
        ctx.textAlign = "center";
        ctx.globalAlpha = still() ? 1 : clamp((at.end - at.names - t) / 1.2, 0, 1);

        ctx.font = `${size * .82}px monospace`;
        ctx.fillStyle = ink(AMBER, still() ? 1 : clamp(t, 0, 1));
        ctx.fillText("BECAUSE OF THEM", w / 2, top - gap * 1.35);

        ctx.font = `${size}px monospace`;

        list.forEach((name, i) => {
            ctx.fillStyle = ink("244,239,226",
                still() ? 1 : clamp((t - .5 - i * .35) / .8, 0, 1));
            ctx.fillText(name, w / 2, top + i * gap);
        });

        ctx.restore();
    }

    function label(ctx, text, x, y, align, colour) {
        ctx.textAlign = align;
        ctx.fillStyle = colour;
        ctx.fillText(text, x, y);
    }

    /* Returns false when the ordinary schematic should be drawn. */

    function draw(ctx, w, h, small = false) {

        if (!sim.running) return false;

        const t = frameTime();
        const failed = sim.hijacked && t >= crash.boom;

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.clip();
        ctx.lineJoin = "round";
        ctx.fillStyle = "#04100bf2";
        ctx.fillRect(0, 0, w, h);

        let title;

        if (failed) {
            title = "SIMULATION FAILED";
            crashed(ctx, w, h, t - crash.boom);
        } else if (t < at.dive) {
            title = "1/5 APPROACH";
            approach(ctx, w, h, t);
        } else if (t < at.trench) {
            title = "2/5 STAY LOW";
            dive(ctx, w, h, t - at.dive);
        } else if (t < at.shot) {
            title = "3/5 THE TRENCH";
            trench(ctx, w, h, t - at.trench, null);
        } else if (t < at.shaft) {
            title = "4/5 TAKE THE SHOT";
            trench(ctx, w, h, t - at.trench, t - at.shot);
        } else if (t < at.boom) {
            title = "5/5 REACTOR SHAFT";
            shaft(ctx, w, h, t - at.shaft);
        } else {
            title = "SIMULATION COMPLETE";
            if (t < at.names) boom(ctx, w, h, t - at.boom);
            else names(ctx, w, h, t - at.names);
        }

        /* Old screen lines, then the labels */

        ctx.fillStyle = "#00000038";
        for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);

        if (w > 190 && h > 105) {

            ctx.font = "10px monospace";
            if (t < at.names) {

                ctx.fillStyle = "#04100bcc";
                ctx.fillRect(0, 0, w, 17);

                label(ctx, title, 6, 12, "left",
                    failed ? ink(RED, 1) : ink(AMBER, 1));

                ctx.fillStyle = "#04100bcc";
                ctx.fillRect(0, h - 17, w, 17);

                label(ctx, "ODDS " + (sim.hijacked ? "0.0" : odds()) + "%",
                    w - 6, 12, "right", ink(GREEN, 1));

                label(ctx, sim.hijacked ? "PILOT: C1-10P (UNAUTHORIZED)"
                    : w < 240 ? "PILOT: T.B.D." : "PILOT: TO BE DETERMINED",
                    6, h - 6, "left", ink("244,239,226", 1));

                if (t >= at.trench && t < at.shot && !failed &&
                    w > 265 && !small) {
                    const left = Math.round((1 - (t - at.trench) /
                        (at.shot - at.trench)) * 420) * 100;
                    label(ctx, left.toLocaleString("en-US") + " M",
                        w - 6, h - 6, "right", ink(AMBER, 1));
                }
            }
        }

        ctx.restore();
        return true;
    }

    return {
        review, reset, clock, cue, heard, timeLeft, draw,
        get running() { return sim.running; },
        get ended() { return sim.ended; },
        get settled() { return sim.played && !sim.running; }
    };
};
