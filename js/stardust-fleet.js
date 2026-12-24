/* =========================================================
   PROJECT STARDUST - FLEET
   Step 3: Encounters

   Ship artwork, engine glow, and the few large moments that can
   happen in a visit. Becks approved every image in images/ships.

   Rebel ships cross the sky over Yavin. Imperial ships and all
   combat stay on the remote feed. Plays no audio.

   Images load when Stardust starts, never with the journal. If
   the X-wing or TIE image fails, the original drawShip() artwork
   flies instead. Any other ship simply does not appear.
   ========================================================= */

window.createStardustFleet = function (api) {

    "use strict";

    const {
        mission, $, random, clamp, desktop, base,
        still, storySpeed, handoverAt, records, hasRoom, openRecord
    } = api;

    const TAU = Math.PI * 2;

    /* About one visit in three. 1 is every visit. */

    const ghostChance = 1 / 3;

    /* Private review switch: add ?sd-fleet to the address. Every
       ship appears, one after another. Visitors never see it. */

    const parade =
        new URLSearchParams(location.search).has("sd-fleet");

    /* =====================================================
       01. ARTWORK
       width    at size 1, in the units the original X-wing uses
       engines  x, y and radius as a share of the image width,
                measured from its center
       trail    exhaust length, also a share of the width
       aim      exhaust direction in radians. 0 is straight back
       bank     how far the ship rolls
       ===================================================== */

    const RED = "245,125,113";
    const AMBER = "255,179,71";
    const BLUE = "142,196,232";

    const art = {
        xwing: {
            file: "xwing-top", width: 90, bank: .10, trail: .34,
            glow: RED, engines: [[-.486, -.110, .026], [-.486, .113, .026]]
        },
        xwingAngled: {
            file: "xwing-angled", width: 93, bank: .05, trail: .30, aim: .47,
            glow: RED, engines: [[-.349, -.202, .026], [-.179, -.274, .026]]
        },
        tie: {
            file: "tie-angled", width: 64, bank: .10, trail: 0,
            glow: RED, engines: []
        },
        ywing: {
            file: "y-wing", width: 117, bank: .05, trail: .30,
            glow: RED, engines: [[-.280, -.108, .017], [-.301, .099, .019]]
        },
        uwing: {
            file: "u-wing", width: 124, bank: .045, trail: .20,
            glow: BLUE,
            engines: [[-.495, -.089, .019], [-.435, -.012, .022],
                      [-.495, .071, .019]]
        },
        ghost: {
            file: "ghost", width: 165, bank: .045, trail: .20,
            glow: AMBER,
            engines: [[-.494, -.044, .030], [-.423, .025, .018],
                      [-.419, .087, .021]]
        },
        hammerhead: {
            file: "hammerhead", width: 262, bank: .010, trail: .13,
            glow: BLUE,
            engines: [[-.494, -.073, .024], [-.494, .001, .024],
                      [-.494, .075, .024]]
        },
        destroyer: {
            file: "star-destroyer", width: 490, bank: 0, trail: .05,
            glow: BLUE, engines: [[-.486, .081, .027]]
        }
    };

    /* Never blocks: Stardust starts whether or not these arrive. */

    function load() {

        Object.values(art).forEach(piece => {

            if (piece.ready || piece.loading) return;

            const image = new Image();

            piece.loading = true;
            image.decoding = "async";
            image.src = "images/ships/" + piece.file + ".webp";

            image.decode().then(() => {
                piece.image = image;
                piece.ready = true;
            }).catch(() => {}).finally(() => { piece.loading = false; });
        });
    }

    const ready = name => Boolean(art[name] && art[name].ready);

    /* Chosen once at launch, so a ship never changes its look in
       the middle of a flight. */

    const looks = {xwing: true, tie: true};

    const canFly = kind => Boolean(looks[kind]) || ready(kind);

    function lookFor(kind, angled) {

        const name = kind === "xwing" && angled ? "xwingAngled" : kind;

        return ready(name) ? name : ready(kind) ? kind : null;
    }

    /* Tapered and soft, like the exhaust on the original X-wing. */

    function exhaust(ctx, x, y, radius, length, aim, color) {

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(aim);

        if (length > 0) {

            const trail = ctx.createLinearGradient(-length, 0, 0, 0);
            trail.addColorStop(0, `rgba(${color},0)`);
            trail.addColorStop(.55, `rgba(${color},.08)`);
            trail.addColorStop(.85, `rgba(${color},.34)`);
            trail.addColorStop(1, `rgba(${color},.80)`);

            ctx.beginPath();
            ctx.moveTo(-length, 0);
            ctx.quadraticCurveTo(-length * .35, -radius * .7, 0, -radius);
            ctx.lineTo(0, radius);
            ctx.quadraticCurveTo(-length * .35, radius * .7, -length, 0);
            ctx.closePath();
            ctx.fillStyle = trail;
            ctx.fill();
        }

        const reach = radius * 2.6;
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
        glow.addColorStop(0, `rgba(${color},.85)`);
        glow.addColorStop(.35, `rgba(${color},.30)`);
        glow.addColorStop(1, `rgba(${color},0)`);

        ctx.beginPath();
        ctx.arc(0, 0, reach, 0, TAU);
        ctx.fillStyle = glow;
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(0, 0, radius * .42, radius * .7, 0, 0, TAU);
        ctx.fillStyle = "#fff1e4";
        ctx.fill();

        ctx.restore();
    }

    /* Engines and hull share one transform, so the glow stays on
       the nozzles when a ship banks, turns around or is resized. */

    function draw(ctx, name, x, y, size, direction, roll, idle) {

        const piece = art[name];
        const w = piece.width;
        const h = w * piece.image.naturalHeight / piece.image.naturalWidth;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size * direction, size);
        ctx.rotate(roll);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        ctx.drawImage(piece.image, -w / 2, -h / 2, w, h);

        if (!idle) {
            piece.engines.forEach(([ex, ey, er]) => exhaust(
                ctx, ex * w, ey * w, er * w,
                piece.trail * w, piece.aim || 0, piece.glow
            ));
        }

        ctx.restore();
    }

    /* Returns false when the original artwork should be used. */

    function drawVessel(ctx, ship, x, y, size) {

        if (!ship.look || !ready(ship.look)) return false;

        draw(ctx, ship.look, x, y, size, ship.direction,
            Math.sin(ship.x * 4 + (ship.phase || 0)) * art[ship.look].bank);

        return true;
    }

    function drawParked(ctx, size, direction) {

        if (!ready("xwing")) return false;

        draw(ctx, "xwing", 0, 0, size * .92, direction, 0, true);
        return true;
    }

    /* =====================================================
       02. THE REMOTE DOGFIGHT
       Positions are set by the age of the fight, which only moves
       while motion is on. Shots and one lost TIE, no Rebel losses.
       ===================================================== */

    const fightEnds = 17;

    const wave = (t, rate, from, reach) =>
        Math.sin(t * rate + from) * reach;

    /* [x, y, direction] at age t, or null when off the feed */

    const pilots = {

        tieA: t => t > 5.2 ? null :
            [-.10 + .155 * t, .34 + wave(t, 1.7, 0, .09), 1],

        tieB: t => t < 9
            ? [-.28 + .155 * t, .66 + wave(t, 1.4, 1, .08), 1]
            : [1.24 - .165 * (t - 9), .36 + wave(t, 1.5, 0, .08), -1],

        tieC: t => t < 9 ? null :
            [1.42 - .165 * (t - 9), .68 + wave(t, 1.6, 2, .07), -1],

        redA: t => t < 8.4
            ? [-.44 + .160 * t, .37 + wave(t, 1.7, -.5, .09), 1]
            : [1.02 - .170 * (t - 8.4), .52 + wave(t, 1.8, 0, .12), -1],

        redB: t => t < 9.6
            ? [-.66 + .165 * t, .63 + wave(t, 1.4, .5, .08), 1]
            : [1.66 - .190 * (t - 9.6), .55 + wave(t, 1.5, 1, .09), -1]
    };

    /* shooter, moment, color */

    const shots = [
        ["redA", 3.5, "255,132,112"], ["redA", 3.8, "255,132,112"],
        ["redB", 4.3, "255,132,112"], ["redA", 4.6, "255,132,112"],
        ["redA", 4.9, "255,132,112"], ["redB", 6.4, "255,132,112"],
        ["redB", 6.8, "255,132,112"],
        ["tieB", 10.4, "138,226,140"], ["tieB", 10.8, "138,226,140"],
        ["tieC", 11.5, "138,226,140"], ["tieB", 12.0, "138,226,140"],
        ["redB", 12.8, "255,132,112"], ["redB", 13.2, "255,132,112"],
        ["redB", 14.0, "255,132,112"]
    ];

    const lostAt = 5.2;

    function drawFight(ctx, w, h) {

        const fight = records.find(r => r.fight);

        if (!fight || fight.still) return;

        const t = fight.age || 0;

        ctx.save();
        ctx.lineCap = "round";

        shots.forEach(([who, from, color]) => {

            const age = t - from;

            if (age < 0 || age > .75) return;

            const start = pilots[who](from);

            if (!start) return;

            const x = (start[0] + start[2] * (.09 + age * .55)) * w;
            const y = start[1] * h;

            ctx.strokeStyle = `rgba(${color},.9)`;
            ctx.lineWidth = Math.max(1.2, h * .016);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + start[2] * w * .045, y);
            ctx.stroke();
        });

        /* One soft burst. It fades in place and never flashes. */

        const burst = t - lostAt;

        if (burst >= 0 && burst < 1.5) {

            const [bx, by] = pilots.tieA(lostAt);
            const fade = 1 - burst / 1.5;
            const r = h * (.08 + burst * .13);

            const cloud = ctx.createRadialGradient(
                bx * w, by * h, 0, bx * w, by * h, r);
            cloud.addColorStop(0, `rgba(255,226,180,${.75 * fade})`);
            cloud.addColorStop(.45, `rgba(240,140,90,${.45 * fade})`);
            cloud.addColorStop(1, "rgba(240,140,90,0)");
            ctx.fillStyle = cloud;
            ctx.beginPath();
            ctx.arc(bx * w, by * h, r, 0, TAU);
            ctx.fill();

            ctx.fillStyle = `rgba(196,206,212,${.8 * fade})`;

            for (let i = 0; i < 9; i++) {
                const a = i * 2.4;
                const d = h * burst * (.10 + (i % 3) * .05);
                ctx.fillRect(bx * w + Math.cos(a) * d + burst * h * .12,
                    by * h + Math.sin(a) * d, 1.8, 1.8);
            }
        }

        ctx.restore();
    }

    /* Moves ships that follow a set path. */

    function movePilots(dt) {

        records.forEach(record => {
            if (record.fight) record.age = (record.age || 0) + dt;
        });

        mission.ships.forEach(ship => {

            if (!ship.pilot || ship.still) return;

            const t = ship.record.age || 0;
            const at = t > fightEnds ? null : pilots[ship.pilot](t);

            ship.gone = t > fightEnds ||
                (ship.pilot === "tieA" && t > lostAt);

            if (at) [ship.x, ship.y, ship.direction] = at;
            else ship.x = -9;
        });
    }

    /* =====================================================
       03. LARGE MOMENTS
       One at a time, and only when there is room to finish before
       the handover. Times are in story seconds.
       ===================================================== */

    /* A ship that crosses: how fast, how many, and its words */

    const crossings = {

        uwing: {
            speed: .058, size: 1, name: "TRANSPORT",
            purpose: "DEPARTING", status: "Transport leaving with a field team"
        },
        ghost: {
            speed: .056, size: 1, name: "GHOST",
            purpose: "PATROL", status: "Light freighter passing. Friendly."
        },
        hammerhead: {
            speed: .050, size: 1, name: "CORVETTE",
            purpose: "ESCORT", status: "Hammerhead corvette crossing the sector"
        },
        destroyer: {
            speed: .085, size: 1, feed: "remote", name: "CAPITAL SHIP",
            purpose: "IMPERIAL", status: "Star Destroyer tracked by remote relay"
        }
    };

    /* Which messages bring which ship */

    const callers = {
        uwing: ["VEL-001", "CASSIAN-001"],
        hammerhead: ["RADDUS-001", "RADDUS-010"],
        ghost: ["HERA-001", "CHOPPER-001", "HERA-010", "CHOPPER-010"]
    };

    const plan = {};

    function reset() {

        Object.assign(plan, {

            /* On a lucky visit the Ghost takes the corvette's place.
               It comes early, because the schematic updates leave
               its messages no room later on. */

            guest: Math.random() < ghostChance ? "ghost" : "hammerhead",
            guestFrom: 5,
            guestUntil: 30,
            destroyerFrom: random(38, 44),
            destroyerUntil: 54,
            fightFrom: 78,
            fightUntil: 86,

            called: {},
            seen: {},
            quietUntil: 0,
            closed: false,
            ambient: 0,
            order: ["ghost", "destroyer", "fight", "hammerhead",
                    "flyby", "ywing", "uwing"]
        });

        load();
    }

    const storyTime = () => mission.time * storySpeed;

    const beforeHandover = () => storyTime() < handoverAt;

    /* Share of its screen that a ship covers */

    function span(kind, feed, size) {

        const remote = feed === "remote";

        const across = remote
            ? desktop.matches
                ? $("sd-ops-corridor").clientWidth || 320
                : innerWidth - 24
            : innerWidth;

        const zoom = remote ? .88 : desktop.matches ? 1.45 : 1;

        return art[kind].width * size * zoom / across;
    }

    const crossingTime = (kind, size) => {

        const c = crossings[kind];

        return (1.1 + span(kind, c.feed, size)) / c.speed;
    };

    /* Real seconds left, less a margin, must cover the moment. */

    const fits = seconds => parade ||
        mission.time + seconds + 2 < handoverAt / storySpeed;

    const large = () => records.some(r => r.large);

    const feedBusy = () =>
        records.some(r => r.feed === "remote") || base.feedPromised();

    const sizeOf = () => desktop.matches ? 1 : .7;

    function cross(kind) {

        const c = crossings[kind];
        const remote = c.feed === "remote";
        const size = remote ? 1 : sizeOf();

        if (!ready(kind) || !fits(crossingTime(kind, size))) return false;

        const edge = span(kind, c.feed, size) / 2 + .05;

        const record = openRecord({
            kind, count: 1, feed: c.feed || "yavin", squadron: null,
            purpose: c.purpose, status: c.status, name: c.name,
            large: kind !== "uwing",
            edge, speed: c.speed, size, steady: true,
            height: remote ? .56 : random(.34, .60)
        });

        if (!record) return false;

        plan.seen[kind] = true;

        /* Escort, on the same feed and in its own record */

        if (kind === "destroyer") {
            openRecord({
                kind: "tie", count: 2, purpose: "IMPERIAL",
                status: c.status, name: "ESCORT",
                speed: c.speed * 1.12, size: .5, steady: true,
                direction: mission.ships[mission.ships.length - 1].direction,
                height: .30, lead: .12, spread: .30
            });
        }

        return true;
    }

    function startFight() {

        if (!fits(fightEnds)) return false;

        const common = {
            feed: "remote", squadron: null, large: true, fight: true,
            status: "Rebel patrol engaged, outer sector"
        };

        /* Both sides or neither */

        if (!hasRoom(5)) return false;

        const ties = openRecord({
            ...common, kind: "tie", count: 3, purpose: "IMPERIAL",
            name: "HOSTILE 3", pilots: ["tieA", "tieB", "tieC"], size: .8
        });

        if (!ties) return false;

        openRecord({
            ...common, kind: "xwing", count: 2, purpose: "ENGAGED",
            name: "PATROL 2", pilots: ["redA", "redB"], size: .72
        });

        plan.seen.fight = true;

        mission.alertUntil = mission.time + fightEnds;
        $("sd-alert").textContent = "ELEVATED";
        $("sd-alert").style.color = "#df937f";

        return true;
    }

    /* A message was delivered. The ship follows a moment later. */

    function heard(id) {

        Object.keys(callers).forEach(kind => {

            if (!callers[kind].includes(id) || plan.seen[kind]) return;
            if (kind !== "uwing" && kind !== plan.guest) return;

            plan.called[kind] = mission.time + 5;
        });
    }

    /* Conversations that would bring a ship are preferred while
       that ship's window is open. */

    function wanted(ids) {

        if (parade || still()) return false;

        const now = storyTime();
        const guest = plan.guest;

        if (now < plan.guestFrom - 6 || now > plan.guestUntil - 8 ||
            plan.seen[guest] || plan.called[guest] || !ready(guest)) {
            return false;
        }

        return ids.some(id => callers[guest].includes(id));
    }

    function runParade() {

        if (mission.time < plan.quietUntil || large() ||
            records.includes(plan.showing)) return;

        const next = plan.order[0];

        if (["destroyer", "fight"].includes(next) &&
            records.some(r => r.feed === "remote")) return;

        const show = {
            fight: startFight,
            ywing: () => ready("ywing") && openRecord({
                kind: "ywing", count: 2, squadron: "GOLD", steady: true,
                speed: .050, status: "Gold flight, two bombers"
            }),
            flyby: () => ready("xwingAngled") && openRecord({
                kind: "xwing", count: 1, angled: true, squadron: "RED",
                steady: true, status: "Low pass over the canopy"
            })
        };

        if (!next || (show[next] ? show[next]() : cross(next))) {
            plan.order.shift();
            plan.showing = next && records[records.length - 1];
        }

        plan.quietUntil = mission.time + 1;
    }

    /* Runs with the story clock, also while motion is paused. */

    function clock() {

        if (mission.mode !== "active") return;

        /* Nothing large or remote is carried past the handover. */

        if (!parade && !plan.closed && !beforeHandover()) {

            plan.closed = true;
            plan.called = {};
            return "close";
        }

        if (still() || plan.closed) return;

        if (parade) { runParade(); return; }

        if (large()) {
            plan.quietUntil = mission.time + 4;
            return;
        }

        const now = storyTime();

        const due = (kind, from, until) => !plan.seen[kind] &&
            now >= from && now <= until && mission.time >= plan.quietUntil;

        if (due("destroyer", plan.destroyerFrom, plan.destroyerUntil) &&
            !feedBusy() && cross("destroyer")) return;

        if (due("fight", plan.fightFrom, plan.fightUntil) &&
            !feedBusy() && startFight()) return;

        const guest = plan.guest;

        if (plan.called[guest] && mission.time >= plan.called[guest]) {

            if (due(guest, plan.guestFrom, plan.guestUntil + 6) &&
                cross(guest)) return;

            if (mission.time > plan.called[guest] + 14) {
                delete plan.called[guest];
            }
        }

        if (plan.called.uwing && mission.time >= plan.called.uwing) {
            cross("uwing");
            delete plan.called.uwing;
            plan.seen.uwing = true;
        }
    }

    /* The second routine flight is the bombers and the third is
       the angled flyby. After that it is left to chance. */

    function routine() {

        plan.ambient++;

        const roll = Math.random();

        if (plan.ambient === 2 || (plan.ambient > 3 && roll < .25)) {
            if (ready("ywing") && base.squadronReady("GOLD")) return "ywing";
        }

        /* The transport also flies without a message now and then. */

        if (plan.ambient > 2 && roll > .15 && roll < .75 &&
            !plan.seen.uwing && cross("uwing")) return "flown";

        if (plan.ambient === 3 || (plan.ambient > 3 && roll > .75)) {
            if (ready("xwingAngled")) return "flyby";
        }

        return "patrol";
    }

    return {
        parade, reset, canFly, lookFor, drawVessel, drawParked, drawFight,
        movePilots, heard, wanted, clock, routine, beforeHandover,
        get plan() { return plan; },
        get art() { return art; }
    };
};
