/* =========================================================
   PROJECT STARDUST - OPERATIONS MODULE
   Step 1: Foundation

   One shared record drives ships, radar, flight status and
   the remote feed, so none of them can report something that
   is not happening. Also owns the Phase A schematic stages.

   Loaded by stardust-prototype.html, which passes in its own
   mission state and helpers. Plays no audio and never touches
   the journal, the B-Side player or the Living Zine.
   ========================================================= */

window.createStardustOperations = function (api) {

    "use strict";

    const {
        mission, $, random, clamp,
        desktop, reducedMotion, canvasSurface, drawFighter, base
    } = api;

    const TAU = Math.PI * 2;

    /* Private review switch: add ?sd-test to the address.
       Shows TEST NEXT and runs the story five times faster. */

    const testing =
        new URLSearchParams(location.search).has("sd-test");

    const storySpeed = testing ? 5 : 1;

    $("sd-next-signal").hidden = !testing;

    const still = () =>
        mission.paused || reducedMotion.matches;

    function setText(id, text) {

        const element = $(id);

        if (element && element.textContent !== text) {
            element.textContent = text;
        }
    }

    /* =====================================================
       01. PHASE A SCHEMATIC STAGES

       coverage is the share of surface sections resolved.
       It never reaches 1: the complete plans do not exist
       for the Rebellion until after Scarif.

       Story clock: Scarif handover at 1:45, vulnerability
       analysis complete at 2:30 (both arrive in Step 4). The
       channel is already kept clear for the handover.
       ===================================================== */

    const stages = [
        null,
        {
            at: 0, coverage: .30, integrity: 12,
            title: "UNIDENTIFIED STRUCTURE",
            model: "UNIDENTIFIED",
            diameter: "UNKNOWN",
            describe: "Incomplete wireframe of an unidentified Imperial structure"
        },
        {
            at: 20, coverage: .56, integrity: 27,
            message: "KLEYA-002",
            title: "SPHERICAL STRUCTURE",
            model: "SHAPE CONFIRMED",
            diameter: "EST. 120-200 KM",
            describe: "Partial wireframe of a large spherical Imperial structure"
        },
        {
            at: 40, coverage: .74, integrity: 41,
            message: "WILMON-002",
            title: "SURFACE ANOMALY",
            model: "WEAPON SUSPECTED",
            diameter: "EST. 160 KM",
            describe: "Partial wireframe showing a large dish in the northern hemisphere"
        },
        {
            at: 60, coverage: .86, integrity: 56,
            message: "WILMON-001",
            title: "INTERNAL ANALYSIS",
            model: "PARTLY INFERRED",
            diameter: "EST. 160 KM",
            describe: "Partial wireframe with an unverified cross-section"
        },
        {
            at: 80, coverage: .94, integrity: 68,
            message: "KLEYA-003",
            title: "CONSOLIDATED MODEL",
            model: "INCOMPLETE",
            diameter: "EST. 160 KM",
            describe: "Consolidated wireframe with some sections still unresolved"
        }
    ];

    const lastStage = stages.length - 1;
    const handoverAt = 105;

    /* Seconds into stage 4 when the cross-section opens. */

    const sectionFrom = 4;

    const intel = {
        stage: 1,
        stageAt: 0,
        coverage: 0,
        spinFrom: 0,
        spinBase: 0
    };

    /* Surface sections. A fixed seed keeps the same pattern
       on every visit, so the gaps close in a planned order. */

    const LAT = 8;
    const LON = 12;

    const dish = {
        x: .46,
        y: .44,
        z: Math.sqrt(1 - .46 ** 2 - .44 ** 2)
    };

    function sphere(lat, lon) {

        return {
            x: Math.cos(lat) * Math.sin(lon),
            y: Math.sin(lat),
            z: Math.cos(lat) * Math.cos(lon)
        };
    }

    function towardDish(p) {
        return p.x * dish.x + p.y * dish.y + p.z * dish.z;
    }

    const sections = (() => {

        let seed = 1977;

        const next = () => {
            seed = (seed * 16807) % 2147483647;
            return seed / 2147483647;
        };

        const list = [];

        for (let i = 0; i < LAT; i++) {

            for (let j = 0; j < LON; j++) {

                const centre = sphere(
                    -Math.PI / 2 + (i + .5) * Math.PI / LAT,
                    (j + .5) * TAU / LON
                );

                list.push({centre, order: next()});
            }
        }

        /* Even spacing, so coverage matches the real count. */

        [...list]
            .sort((a, b) => a.order - b.order)
            .forEach((section, rank) => {
                section.order = (rank + .5) / list.length;
            });

        /* The area around the dish stays dark until stage 3. */

        list.forEach(section => {

            if (towardDish(section.centre) > Math.cos(.5)) {
                section.order = clamp(section.order, .60, .72);
            }
        });

        return list;
    })();

    function sectionAt(p) {

        const lat = Math.asin(clamp(p.y, -1, 1));
        const lon = (Math.atan2(p.x, p.z) + TAU) % TAU;

        return sections[
            Math.min(LAT - 1,
                Math.floor((lat + Math.PI / 2) / Math.PI * LAT)) * LON +
            Math.min(LON - 1, Math.floor(lon / TAU * LON))
        ];
    }

    /* Point objects are cached by the page, so each point's
       section is worked out once instead of every frame. */

    const orderCache = new WeakMap();

    function orderOf(p) {

        let order = orderCache.get(p);

        if (order === undefined) {
            order = sectionAt(p).order;
            orderCache.set(p, order);
        }

        return order;
    }

    const resolvedCount = () =>
        sections.filter(s => s.order <= intel.coverage).length;

    function setStage(number) {

        if (number <= intel.stage) return;

        const angle = viewAngle();

        intel.stage = number;
        intel.stageAt = mission.time;
        intel.spinFrom = mission.angle;
        intel.spinBase = angle;

        mission.integrity = stages[number].integrity;
        mission.highlighted = true;
        mission.highlightUntil = mission.time + 12;

        showStage();
    }

    function showStage() {

        const stage = stages[intel.stage];

        setText("sd-integrity", mission.integrity + "%");
        setText("sd-ops-model", stage.model);
        setText("sd-ops-diameter", stage.diameter);

        ["sd-hologram", "sd-mini-holo"].forEach(id => {
            $(id).setAttribute("aria-label", stage.describe);
        });
    }

    /* The Rebels only have partial angles until stage 5, so the
       model rocks in place. The consolidated model rotates. */

    function viewAngle() {

        return intel.stage < 5
            ? -.42 + .5 * Math.sin(mission.angle * 1.1)
            : intel.spinBase + mission.angle - intel.spinFrom;
    }

    const stageAge = () => mission.time - intel.stageAt;

    /* What the page's hologram renderer may draw right now. */

    function schematic(isIntro) {

        if (isIntro) {

            return {
                stage: 1,
                angle: -.42 + .5 * Math.sin(mission.angle * 1.1),
                dish: 0,
                hidden: p => orderOf(p) > stages[1].coverage,
                title: "SIGNAL FRAGMENT",
                state: "DATA DAMAGED",
                count: "SECTIONS UNRESOLVED",
                section: false
            };
        }

        const age = stageAge();

        const cycle =
            intel.stage === 4 ? [age - sectionFrom, 32, 14] :
            intel.stage === 5 ? [age - 10, 40, 12] : null;

        return {
            stage: intel.stage,
            angle: viewAngle(),

            dish: intel.stage < 3 ? 0 :
                  intel.stage > 3 || still() ? 1 :
                  clamp((age - 5) / 4, 0, 1),

            hidden: p => orderOf(p) > intel.coverage,

            title: stages[intel.stage].title,

            state: mission.highlighted
                ? "INTELLIGENCE UPDATE"
                : "PARTIAL RECONSTRUCTION",

            count: "SECTIONS " + resolvedCount() +
                "/" + sections.length,

            section: Boolean(cycle) &&
                cycle[0] >= 0 && cycle[0] % cycle[1] < cycle[2]
        };
    }

    /* Markers drawn over the wireframe: new sections, gaps,
       the scan line, measurements and the dish outline. */

    function drawAnnotations(ctx, view) {

        const {project, R, cx, cy, w, h, info, isIntro} = view;

        const coverage =
            isIntro ? stages[1].coverage : intel.coverage;

        ctx.save();
        ctx.font = "9px monospace";

        sections.forEach((section, index) => {

            const p = project(section.centre);

            if (p.z < .3) return;

            const gap = section.order > coverage;

            const fresh = !isIntro && !gap &&
                mission.highlighted && intel.stage > 1 &&
                section.order > stages[intel.stage - 1].coverage;

            if (fresh) {

                ctx.fillStyle = "#ee438a";
                ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);

            } else if (gap) {

                ctx.strokeStyle = "#f3d44988";
                ctx.lineWidth = .7;
                ctx.beginPath();
                ctx.moveTo(p.x - 3, p.y);
                ctx.lineTo(p.x + 3, p.y);
                ctx.moveTo(p.x, p.y - 3);
                ctx.lineTo(p.x, p.y + 3);
                ctx.stroke();

                if (w > 260 && p.z > .6 &&
                    (info.stage === 5 || index % 3 === 0)) {

                    ctx.fillStyle = "#f3d449aa";
                    ctx.fillText(
                        info.stage === 5 ? "UNRESOLVED" : "?",
                        p.x + 6, p.y + 3
                    );
                }
            }
        });

        /* Intermittent scan, more frequent while less is known */

        const period = info.stage < 3 ? 6 : 13;
        const clock = isIntro ? mission.introTime / 1000 : mission.time;
        const sweep = (clock % period) / 2.2;

        if (sweep < 1 && !still()) {

            const y = cy - R + sweep * R * 2;
            const half = Math.sqrt(
                Math.max(0, R * R - (y - cy) ** 2)
            );

            ctx.strokeStyle = "#d2f5e6aa";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cx - half, y);
            ctx.lineTo(cx + half, y);
            ctx.stroke();
        }

        /* Measurement bracket once the shape is confirmed */

        if (info.stage >= 2 && w > 190) {

            const x = Math.min(w - 5, cx + R * 1.32);

            ctx.strokeStyle = "#f3d44999";
            ctx.lineWidth = .8;
            ctx.beginPath();
            ctx.moveTo(x - 5, cy - R);
            ctx.lineTo(x, cy - R);
            ctx.lineTo(x, cy + R);
            ctx.lineTo(x - 5, cy + R);
            ctx.stroke();
        }

        /* Dashed outline, then the dish itself fades in */

        const mark = project(dish);

        if (info.stage === 3 && mark.z > .22) {

            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = "#ee438a";
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(mark.x, mark.y, R * .38, 0, TAU);
            ctx.stroke();
            ctx.setLineDash([]);

            if (w > 190) {

                ctx.fillStyle = "#f4efe2";
                ctx.fillText(
                    info.dish < 1 ? "DEPRESSION" : "FOCUSING ARRAY?",
                    clamp(mark.x - 28, 4, w - 90),
                    Math.max(26, mark.y - R * .38 - 5)
                );
            }
        }

        ctx.restore();
    }

    /* Flat cross-section. Everything inside is an estimate and
       is labelled that way. It shows no exhaust port or shaft. */

    function drawSection(ctx, w, h) {

        const R = Math.min(w, h) * .365;
        const cx = w / 2;
        const cy = h / 2;
        const roomy = w > 260;

        const draw = clamp((stageAge() - sectionFrom) / 3, 0, 1);
        const amount = still() ? 1 : draw;

        ctx.save();

        ctx.strokeStyle = "#b2ded1";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, R, -Math.PI / 2,
            -Math.PI / 2 + TAU * amount);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.clip();

        /* Decks, with unverified runs left dashed */

        for (let i = 1; i < 16; i++) {

            const y = cy - R + i * R / 8;
            const guessed = i % 3 === 0 || (i > 6 && i < 10);

            ctx.setLineDash(guessed ? [3, 6] : []);
            ctx.strokeStyle = guessed ? "#8fcac255" : "#8fcac299";
            ctx.lineWidth = .7;
            ctx.beginPath();
            ctx.moveTo(cx - R, y);
            ctx.lineTo(cx - R + R * 2 * amount, y);
            ctx.stroke();
        }

        ctx.setLineDash([]);

        for (const x of [-.62, -.34, .34, .62]) {

            ctx.strokeStyle = "#77aaa066";
            ctx.beginPath();
            ctx.moveTo(cx + x * R, cy - R);
            ctx.lineTo(cx + x * R, cy + R);
            ctx.stroke();
        }

        /* Dish profile */

        ctx.fillStyle = "#0a252c";
        ctx.strokeStyle = "#c2e5d8";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(cx + R * .86, cy - R * .62, R * .36, 0, TAU);
        ctx.fill();
        ctx.stroke();

        /* Inferred power source */

        ctx.fillStyle = "#0b1d23";
        ctx.fillRect(cx - R * .2, cy - R * .24, R * .4, R * .48);

        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = "#f3d449bb";
        ctx.strokeRect(cx - R * .2, cy - R * .24, R * .4, R * .48);
        ctx.setLineDash([]);

        ctx.restore();

        ctx.save();
        ctx.font = "10px monospace";
        ctx.fillStyle = "#f3d449";
        ctx.fillText("CROSS-SECTION / INFERRED", 5, 13);
        ctx.fillStyle = "#f4efe2";
        ctx.fillText("INTERNAL LAYOUT UNVERIFIED", 5, h - 17);
        ctx.fillStyle = "#f3d449";
        ctx.fillText("3 SOURCES CROSS-REFERENCED", 5, h - 5);

        if (roomy) {

            ctx.font = "9px monospace";
            ctx.fillStyle = "#f4efe2";
            ctx.textAlign = "center";
            ctx.fillText("POWER?", cx, cy + 3);
        }

        ctx.restore();
    }

    /* =====================================================
       02. SHARED EVENT RECORDS

       feed "yavin":  Rebel traffic in the sky over the base.
       feed "remote": activity seen through a distant relay.
       Imperial ships may only ever use the remote feed.
       ===================================================== */

    const records = [];

    /* Ship artwork and the large moments. See js/stardust-fleet.js.
       The original drawShip() artwork is never altered. It flies
       whenever the new X-wing or TIE image is not available. */

    const imperial = new Set(["tie", "destroyer"]);

    const fleet = window.createStardustFleet({
        mission, $, random, clamp, desktop, base,
        still, storySpeed, handoverAt, records,
        hasRoom: count => hasRoom(count),
        openRecord: flight => openRecord(flight)
    });

    const shipLimit = () => desktop.matches ? 16 : 9;

    /* One limit for every ship on every feed. */

    const hasRoom = count =>
        mission.ships.length + count <= shipLimit();

    const onFeed = feed =>
        mission.ships.filter(ship => ship.feed === feed);

    const remoteActive = () =>
        records.some(record => record.feed === "remote");

    function openRecord({
        kind, count = 1, feed = "yavin", status,
        squadron = "PHOENIX", purpose = "PATROL", unknown = false,
        name, large = false, fight = false, angled = false,
        pilots, size, edge = .65, steady = false, height,
        speed: pace, direction: heading, lead, spread
    }) {

        if (mission.mode !== "active" || document.hidden) return null;

        if (!fleet.canFly(kind)) return null;

        if (imperial.has(kind)) {
            feed = "remote";
            squadron = null;
        }

        if (!hasRoom(count)) return null;

        const record = {
            kind, feed, status, count, squadron, purpose, unknown,
            name, large, fight,
            opened: mission.time,

            /* With motion off, the radar contact and status
               still show, then clear on their own. */

            still: still()
        };

        const mobile = !desktop.matches;
        const direction = heading || (Math.random() > .5 ? 1 : -1);

        const speed = pace ||
            (mobile ? random(.050, .075) : random(.045, .065));

        const look = fleet.lookFor(kind, angled);

        /* The angled X-wing points down, so it flies down. */

        const dive = look === "xwingAngled" ? .62 : 0;

        const baseY = dive ? random(.02, .12) : height || random(.30, .70);
        const phase = random(0, TAU);
        const side = Math.random() > .5 ? 1 : 0;

        /* Loose spacing, height and banking, so a squadron never
           looks like one ship stamped several times. */

        let trail = lead !== undefined ? lead
            : edge < .65 ? edge - .01 : .2;

        for (let i = 0; i < count; i++) {

            if (i) trail += kind === "ywing" ? .16 : random(.09, .16);

            mission.ships.push({
                record, feed, type: kind, look, dive, edge, steady,
                pilot: pilots && pilots[i],
                direction, side, speed,
                phase: phase + (i ? random(-.55, .55) : 0),
                still: record.still,

                x: record.still
                    ? .3 + i * .12
                    : direction === 1
                        ? -trail
                        : 1 + trail,

                y: clamp(
                    baseY + (i - (count - 1) / 2) * (spread || .17) +
                        (count > 1 ? random(-.025, .025) : 0),
                    dive ? .02 : .1, .9
                ),

                size: size ||
                    (mobile ? random(.62, .78) : random(.85, 1.12))
            });
        }

        /* Ships on a set path start on it. */

        if (fight) fleet.movePilots(0);

        records.push(record);

        base.flightOpened(record);

        refresh();

        return record;
    }

    function moveShips(dt) {

        mission.ships.forEach(ship => {

            if (ship.still || ship.pilot) return;

            ship.x += ship.speed * ship.direction * dt;
            ship.y += ship.speed * ship.dive * dt;
        });

        fleet.movePilots(dt);
    }

    function clearFinished() {

        mission.ships = mission.ships.filter(ship => ship.still
            ? mission.time - ship.record.opened < 18
            : ship.pilot ? !ship.gone
            : ship.direction > 0
                ? ship.x < 1 + ship.edge : ship.x > -ship.edge
        );

        for (let i = records.length - 1; i >= 0; i--) {

            if (!mission.ships.some(s => s.record === records[i])) {
                base.flightClosed(records.splice(i, 1)[0]);
            }
        }
    }

    /* Radar, counters, status and feed labels all read from
       the same records. */

    function refresh() {

        const feed = remoteActive() ? "remote" : "yavin";

        mission.contacts = onFeed(feed).map(ship => {

            const x = (ship.x - .5) * 1.25;
            const y = (ship.y - .5) * 1.1;

            return {
                a: Math.atan2(y, x),
                r: Math.hypot(x, y),
                hostile: imperial.has(ship.type) && !ship.record.unknown,
                unknown: ship.record.unknown
            };

        /* Ships join the radar one by one as they come into
           range, instead of piling up on its outer edge. */

        }).filter(contact => contact.r <= .95);

        /* No count while the tactical display is down. */

        setText("sd-contacts", base.radarDown()
            ? "--"
            : String(mission.contacts.length).padStart(2, "0"));

        const current =
            records.find(r => r.feed === "remote") ||
            records[records.length - 1];

        if (current) {
            setText("sd-flight-status", current.status);
        } else {
            setText("sd-flight-status", mission.flightUntil
                ? mission.flightNote : "Monitoring Yavin sector");
        }

        const hangar = base.hangarOpen();

        setText("sd-ops-feed", feed === "remote"
            ? "REMOTE SENSOR FEED"
            : hangar ? "HANGAR DECK" : "FLIGHT CORRIDOR");

        if (hangar) {
            setText("sd-flight-status", "Camera on the west pad");
        }

        setText("sd-ops-feed-source", feed === "remote"
            ? "Relay 04 // Outer sector" : "External observation // 02");

        $("sd-ops-corridor").classList.toggle(
            "sd-ops-remote", feed === "remote"
        );
    }

    /* =====================================================
       03. DRAWING
       ===================================================== */

    function drawVessel(ctx, ship, x, y, size) {

        if (ship.still) return;

        if (!fleet.drawVessel(ctx, ship, x, y, size)) {
            drawFighter(ctx, ship, x, y, size);
        }
    }

    /* Heavy ships hold their line. Set paths carry their own. */

    const sway = ship => ship.pilot ? 0 :
        Math.sin(ship.x * 4 + (ship.phase || 0)) *
            (ship.steady ? .012 : .065);

    /* Ships have their own layer so Light Side, which fades the
       stars, no longer fades the ships with them. */

    function drawSky() {

        const surface = canvasSurface($("sd-ops-traffic"));

        if (!surface) return;

        const {ctx, w, h} = surface;

        /* Imperial ships are never drawn over Yavin. */

        const ships = onFeed("yavin");

        if (!ships.length && (desktop.matches || !remoteActive())) return;

        if (!desktop.matches) {

            /* Phones and tablets: the open strip of sky below
               the journal. It sits behind the player and takes
               no taps. */

            const top =
                $("reader").getBoundingClientRect().bottom;

            const strip = h - top;

            if (strip < 60) return;

            ctx.beginPath();
            ctx.rect(0, top, w, strip);
            ctx.clip();

            if (remoteActive()) {
                drawPhoneFeed(ctx, w, top, strip);
                return;
            }

            ships.forEach(ship => drawVessel(
                ctx, ship, ship.x * w,
                top + strip * (.12 + (ship.y + sway(ship) * .5) * .76),
                ship.size * Math.min(1, strip / 200)
            ));

            return;
        }

        /* Desktop: ships cross the whole sky and pass behind the
           translucent journal instead of stopping at its edge. */

        ships.forEach(ship => drawVessel(
            ctx, ship, ship.x * w,
            h * (.14 + (ship.y + sway(ship)) * .74),
            ship.size * 1.45
        ));
    }

    function drawFeed(ctx, w, h) {

        if (base.hangarOpen()) {
            base.drawHangar(ctx, w, h);
            return;
        }

        const remote = remoteActive();

        /* Fitted to the panel, so big ships stay in the picture. */

        if (!remote) {
            onFeed("yavin").forEach(ship => drawVessel(
                ctx, ship, ship.x * w, (ship.y + sway(ship)) * h,
                ship.size * .88 * (ship.record.large ? .8 : 1)
            ));
            return;
        }

        drawRemote(ctx, w, h);
    }

    function drawRemote(ctx, w, h) {

        onFeed("remote").forEach(ship => drawVessel(
            ctx, ship, ship.x * w,
            (ship.y + sway(ship)) * h, ship.size * .88
        ));

        fleet.drawFight(ctx, w, h);

        ctx.fillStyle = "#df8f7c10";

        for (let y = 0; y < h; y += 4) {
            ctx.fillRect(0, y, w, 1);
        }

        /* Always readable, even with a warship behind it */

        ctx.fillStyle = "#050d10d9";
        ctx.fillRect(0, 0, 146, 18);

        ctx.font = "9px monospace";
        ctx.fillStyle = "#e9a090";
        ctx.textAlign = "left";
        ctx.fillText("REMOTE / NOT YAVIN SECTOR", 6, 13);
    }

    /* Phones have no flight panel, so the remote feed opens in the
       strip of sky below the journal while something is on it. */

    function drawPhoneFeed(ctx, w, top, strip) {

        const height = Math.min(120, strip - 16);

        if (height < 60) return;

        const width = w - 24;
        const y = top + (strip - height) / 2;

        ctx.save();
        ctx.translate(12, y);
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.fillStyle = "#050d10";
        ctx.fill();
        ctx.clip();

        drawRemote(ctx, width, height);

        ctx.strokeStyle = "#df8f7c88";
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, width, height);
        ctx.restore();
    }

    /* =====================================================
       04. CLOCK
       ===================================================== */

    /* The next schematic message, once its time has come. */

    function dueStageMessage() {

        const next = intel.stage + 1;

        return next <= lastStage &&
            mission.time * storySpeed >= stages[next].at
                ? stages[next].message : null;
    }

    /* Seconds until the next fixed story moment: a schematic
       message or the handover. Conversations must end by then. */

    function timeToStage() {

        const next = intel.stage + 1;
        const at = next > lastStage ? handoverAt : stages[next].at;
        const left = at / storySpeed - mission.time;

        return next > lastStage && left < -1 ? Infinity : left;
    }

    /* Runs even when motion is paused. */

    function clock(dt) {

        const target = stages[intel.stage].coverage;

        intel.coverage = still()
            ? target
            : Math.min(target, intel.coverage + dt * .035);

        clearFinished();

        /* The channel is cleared at the handover, even if a flight
           was held up by Pause Motion. */

        if (fleet.clock() === "close") {
            closeFlights(record => record.large || record.feed === "remote");
        }

        refresh();
    }

    function ambientTraffic() {

        if (fleet.parade) return;

        if (mission.time < mission.nextAmbientShip) return;

        /* Let fighters already over the base clear first, then
           try again shortly so the sky never stays empty long.
           The remote feed doesn't block. */

        const busy = records.some(record =>
            record.feed === "yavin" && record.kind === "xwing" &&
            mission.time - record.opened < 16);

        if (busy || still() || base.skyReserved()) {

            mission.nextAmbientShip = mission.time + 2;
            return;
        }

        mission.nextAmbientShip = mission.time + random(20, 36);

        /* Only a squadron that is on the ground can launch. */

        const ready = ["RED", "BLUE", "PHOENIX"]
            .filter(base.squadronReady);

        if (!ready.length) {

            mission.nextAmbientShip = mission.time + 2;
            return;
        }

        const flight = fleet.routine();

        if (flight === "flown") return;

        if (flight === "ywing") {
            openRecord({
                kind: "ywing", count: 2, squadron: "GOLD",
                purpose: "PATROL", steady: true,
                speed: desktop.matches ? .044 : .055,
                status: "Gold flight, two bombers in the corridor"
            });
            return;
        }

        if (flight === "flyby") {
            openRecord({
                kind: "xwing", count: 1, angled: true, steady: true,
                squadron: ready[Math.floor(Math.random() * ready.length)],
                purpose: "PATROL",
                status: "Low pass over the canopy"
            });
            return;
        }

        const pair = Math.random() > .6;
        const returning = Math.random() > .6;

        openRecord({
            kind: "xwing",
            count: pair ? 2 : 1,
            squadron: ready[Math.floor(Math.random() * ready.length)],
            purpose: returning ? "RETURNING" : "PATROL",
            status: returning
                ? "Patrol returning to base"
                : "Routine patrol in the corridor"
        });
    }

    function reset() {

        records.length = 0;
        mission.ships = [];
        mission.contacts = [];

        intel.stage = 1;
        intel.stageAt = 0;
        intel.coverage = reducedMotion.matches
            ? stages[1].coverage : .12;

        mission.integrity = stages[1].integrity;

        fleet.reset();
        showStage();
        refresh();
    }

    /* Every open flight is closed on the boards too, once each,
       so none is left listed after its ships are gone. */

    function clearShips() {

        closeFlights(() => true);
        refresh();
    }

    function closeFlights(ending) {

        const closing = records.filter(ending);

        mission.ships = mission.ships.filter(
            ship => !closing.includes(ship.record));

        closing.forEach(record => {
            records.splice(records.indexOf(record), 1);
            base.flightClosed(record);
        });
    }

    return {
        testing, schematic, drawAnnotations, drawSection,
        setStage, dueStageMessage, timeToStage, hasRoom, openRecord, moveShips,
        ambientTraffic, clock, refresh, reset, clearShips,
        drawSky, drawFeed, fleet,
        heard: fleet.heard, wanted: fleet.wanted,
        drawParked: fleet.drawParked,
        get stage() { return intel.stage; },
        get coverage() { return intel.coverage; },
        get records() { return records; }
    };
};
