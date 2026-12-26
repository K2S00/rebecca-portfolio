/* =========================================================
   PROJECT STARDUST - LIVING BASE
   Step 2: conversation order, operations boards, equipment
   faults and the hangar camera.

   The boards only ever read the shared event records kept by
   stardust-operations.js. No audio. No interaction required.
   ========================================================= */

window.createStardustBase = function (api) {

    "use strict";

    const {mission, $, random, clamp, choose, desktop,
           reducedMotion, drawFighter, conversations, library} = api;

    let ops = null;

    const still = () => mission.paused || reducedMotion.matches;

    const make = (tag, cls, text) => {
        const element = document.createElement(tag);
        if (cls) element.className = cls;
        if (text !== undefined) element.textContent = text;
        return element;
    };

    /* =====================================================
       01. CONVERSATION ORDER
       ===================================================== */

    let played = new Set();
    let last = -1;

    /* Reading time for a line before the next one follows. */

    const hold = text => clamp(3.6 + text.length * .052, 6.5, 10);

    /* A conversation is only offered when every one of its lines
       passed the page's approval check. */

    const complete = conversation =>
        conversation.ids.every(id => library().has(id));

    const lengthOf = ids => ids.reduce(
        (sum, id) => sum + hold(library().get(id).text), 0
    );

    /* Picks a conversation that suits the current stage, has not
       been heard yet, and will finish before the next schematic
       update is due. Returns null when it is better to wait. */

    function nextConversation(stage, timeLeft) {

        /* Nobody talks over the names. */

        if (ops.simulation && !ops.simulating) return null;

        const eligible = index => {
            const c = conversations[index];
            return complete(c) &&
                stage >= c.from && stage <= c.to && index !== last &&
                Boolean(c.sim) === ops.simulation &&
                (!c.recorded || mayRecord()) &&
                (!c.guest || ops.wanted(c.ids));
        };

        const all = conversations.map((_, i) => i).filter(eligible);

        if (all.every(i => played.has(i))) {
            all.forEach(i => played.delete(i));
        }

        const ready = all.filter(i => !played.has(i) &&
            lengthOf(conversations[i].ids) <= timeLeft + 2);

        /* A flight cannot be ordered while departures are held or
           while its own squadron is still in the air. */

        const open = ready.filter(i =>
            conversations[i].ids.every(id => canRun(library().get(id))));

        /* Better a familiar conversation than a silent base. */

        if (!open.length) {

            open.push(...all.filter(i =>
                lengthOf(conversations[i].ids) <= timeLeft + 2 &&
                conversations[i].ids.every(id => canRun(library().get(id)))));
        }

        if (!open.length) return null;

        /* One that brings an approaching ship comes first. In the
           last stretch before the plans arrive, K-2SO and Chopper or
           Jyn always get a word in. */

        const calling = open.filter(i => ops.wanted(conversations[i].ids));

        const key = i => conversations[i].key;

        const parting = stage === 5 && ![...played].some(key)
            ? open.filter(key) : [];

        last = choose(unheard(calling.length ? calling
            : parting.length ? parting : open));
        played.add(last);
        remember(last);

        return [...conversations[last].ids];
    }

    /* Conversations heard on earlier visits wait until the others
       have had a turn. Works without storage too. */

    const HEARD = "stardust-heard";
    let past = new Set();

    try {
        past = new Set(JSON.parse(localStorage.getItem(HEARD)) || []);
    } catch (e) {}

    const nameOf = i => conversations[i].ids[0];

    function unheard(list) {

        const fresh = list.filter(i => !past.has(nameOf(i)));

        if (fresh.length) return fresh;

        list.forEach(i => past.delete(nameOf(i)));
        return list;
    }

    function remember(i) {

        past.add(nameOf(i));

        try {
            localStorage.setItem(HEARD, JSON.stringify([...past]));
        } catch (e) {}
    }

    /* One more recording in a visit, after the channel has been
       busy for a while. */

    const recordings = () =>
        [...played].filter(i => conversations[i].recorded).length;

    const mayRecord = () => !recordings() && [...played].filter(i =>
        conversations[i].from === 7 && !conversations[i].sim).length >= 3;

    const lastRecorded = () =>
        last >= 0 && Boolean(conversations[last].recorded);

    const flights = {
        "depart-blue": "BLUE", "patrol-blue": "BLUE",
        "return-red": "RED", "xwing": "PHOENIX", "fleet": "RED"
    };

    const flightSize = {
        "depart-blue": 3, "patrol-blue": 2,
        "return-red": 2, "xwing": 3, "fleet": 2
    };

    function canRun(message) {

        const squadron = flights[message.event];

        if (squadron) {
            return readiness(squadron) === "READY" &&
                ops.hasRoom(flightSize[message.event]) &&
                ops.records.filter(
                    r => r.feed === "yavin" && !r.large).length < 2;
        }

        if (["unknown", "imperial"].includes(message.event)) {
            return ops.hasRoom(1) &&
                !ops.records.some(r => r.feed === "remote");
        }

        /* The camera is announced, so it must be free to show. */

        if (message.event === "hangar") {
            return !ops.records.some(r => r.feed === "remote");
        }

        if (message.event.startsWith("fault-") &&
            message.event !== "fault-clear") return !state.fault;

        return true;
    }

    /* =====================================================
       02. BASE STATE
       ===================================================== */

    const state = {};

    function reset() {

        played = new Set();
        last = -1;

        Object.assign(state, {
            fault: null,
            faultUntil: 0,
            hold: 0,
            course: null,
            courseUntil: 0,
            page: 0,
            pageUntil: 0,
            pinnedUntil: 0,
            hangarFrom: 0,
            hangarUntil: 0,
            hangarCalled: 0,
            nextHangar: 26,
            flights: [],
            log: [],
            rest: {},
            needles: [.62, .48, .8]
        });

        $("sd-ops-effect").textContent = "";

        log("Night watch on station");
        showPage(0);
        render();
    }

    function log(text) {

        const s = Math.floor(mission.time);

        state.log.unshift({
            at: String(Math.floor(s / 60)).padStart(2, "0") + ":" +
                String(s % 60).padStart(2, "0"),
            text
        });

        state.log.length = Math.min(state.log.length, 5);
    }

    /* Squadron readiness follows real flights. */

    const squadrons = ["RED", "BLUE", "GOLD", "PHOENIX"];

    function readiness(name) {

        if (ops.records.some(r => r.squadron === name)) return "AIRBORNE";

        /* Blue Squadron went to Scarif. */

        if (name === "BLUE" && ops.stage > 5) return "AWAY";
        if (state.hold) return "HOLDING";
        if ((state.rest[name] || 0) > mission.time) return "REFUELING";
        return "READY";
    }

    /* Called by the shared records when a flight opens or ends. */

    let serial = 14;

    function flightOpened(record) {

        serial = serial >= 98 ? 11 : serial + random(1, 4) | 0;

        record.code = record.name ? record.name
            : record.feed === "remote"
            ? "CONTACT " + serial
            : record.squadron + " " + record.count;

        state.flights.unshift(record);
        state.flights.length = Math.min(state.flights.length, 4);

        log(record.feed === "remote"
            ? "Relay 04: contact acquired"
            : record.code + ": radar contact");

        showPage(1, 9);
    }

    function flightClosed(record) {

        record.closed = true;

        if (record.feed === "yavin" && record.squadron) {
            state.rest[record.squadron] = mission.time + 14;
        }

        log(record.feed === "remote"
            ? "Relay 04: contact lost"
            : record.code + ": " + (record.purpose === "RETURNING"
                ? "on deck" : "clear of sector"));
    }

    function flightState(record) {

        if (record.closed) {
            return record.feed === "remote" ? "OUT OF RANGE" :
                record.purpose === "RETURNING" ? "ON DECK" : "CLEAR";
        }

        const visible = mission.ships.some(ship =>
            ship.record === record && ship.x > 0 && ship.x < 1);

        if (visible) record.seen = true;

        return visible ? "IN VIEW" :
            record.seen ? "LEAVING" : "RADAR ONLY";
    }

    /* =====================================================
       03. EVENTS
       Returns undefined when the event is not handled here,
       true when it happened and false when it could not.
       ===================================================== */

    /* A flight is only announced if it really launched. */

    function launch(flight, announce, setStatus) {

        if (!ops.openRecord(flight)) return false;

        setStatus(announce);
        return true;
    }

    function applyEvent(event, {setStatus}) {

        switch (event) {

            case "none":
                return true;

            case "depart-blue":
                return launch({
                    kind: "xwing", count: 3, squadron: "BLUE",
                    purpose: "DEPARTING",
                    status: "Blue flight departing, three ships"
                }, "Blue flight cleared for departure.", setStatus);

            case "patrol-blue":
                return launch({
                    kind: "xwing", count: 2, squadron: "BLUE",
                    purpose: "PATROL",
                    status: "Blue patrol on the perimeter"
                }, "Perimeter patrol under discussion.", setStatus);

            case "return-red":
                return launch({
                    kind: "xwing", count: 2, squadron: "RED",
                    purpose: "RETURNING",
                    status: "Red flight returning, two ships"
                }, "Red flight cleared to approach.", setStatus);

            case "hangar":
                /* Cuts to the hangar at once, even while the flight
                   it is waiting for is still in the sky. */

                if (ops.records.some(r => r.feed === "remote")) return false;

                state.hangarCalled = mission.time + 12;
                state.nextHangar = mission.time + random(34, 55);
                setStatus("West pad being cleared.");
                return true;

            case "fault-relay":
                startFault("relay", 40);
                setStatus("Channel nine unstable. Repair under way.");
                return true;

            case "fault-radar":
                startFault("radar", 30);
                setStatus("Tactical display lost.");
                return true;

            case "fuel":
                startFault("fuel", 40);
                setStatus("Fuel count under review.");
                return true;

            case "fault-clear":
                clearFault();
                setStatus("Equipment restored. Operations normal.");
                return true;

            case "course":
                state.course = "plotted";
                state.courseUntil = mission.time + 24;
                setStatus("Approach course under review.");
                return true;

            case "course-bad":
                state.course = "flagged";
                state.courseUntil = mission.time + 12;
                setStatus("Course flagged as unfavorable.");
                return true;

            case "unknown":
                return launch({
                    kind: "tie", unknown: true,
                    purpose: "UNIDENTIFIED",
                    status: "Unidentified contact, relay 04"
                }, "Unidentified contact in the outer sector.", setStatus);

            case "hold":
                state.hold = mission.time + 30;
                log("All departures holding");
                showPage(2, 10);
                setStatus("Departures on hold.");
                return true;

            case "identified":
                ops.records.forEach(record => {
                    if (record.unknown) {
                        record.unknown = false;
                        record.purpose = "IMPERIAL";
                        record.status =
                            "Imperial patrol leaving relay range";
                    }
                });
                state.hold = 0;
                log("Hold lifted");
                showPage(2, 9);
                setStatus("Contact identified. Hold lifted.");
                return true;

            case "verify":
                log("Section 19: under review");
                showPage(4, 10);
                setStatus("Source comparison in progress.");
                return true;

            case "plans":
                log("Scarif relay: plans incoming");
                showPage(4, 12);
                ops.setStage(6);
                setStatus("Stolen plans incoming from Scarif.");
                return true;

            case "plans-real":
                log("Source verified: Scarif archive");
                setStatus("Plans verified against the archive.");
                return true;

            case "plans-complete":
                log("All 96 sections complete");
                showPage(4, 12);
                ops.setStage(7);
                setStatus("Plans complete. Weakness found.");
                return true;

            case "verified":
                log("Section 19: marked PROBABLE");
                showPage(4, 10);
                setStatus("Section 19 marked probable.");
                return true;
        }

        return undefined;
    }

    /* Ends anything a conversation left open. Used when it is cut
       short, and when the mission is aborted. */

    function standDown() {

        clearFault();
        state.hold = 0;
        state.course = null;
        state.hangarCalled = 0;
        state.hangarUntil = 0;
    }

    function startFault(kind, limit) {

        state.fault = kind;
        state.faultUntil = mission.time + limit;

        if (kind === "relay") $("sd-network-meter").style.width = "24%";

        log({
            relay: "Fault: relay channel 9",
            radar: "Fault: tactical display",
            fuel: "Fuel count short, east pad"
        }[kind]);

        showPage(3, 14);
    }

    function clearFault() {

        if (!state.fault) return;

        if (state.fault === "relay") {
            $("sd-network-meter").style.width = "88%";
        }

        log({
            relay: "Relay channel 9 restored",
            radar: "Tactical display restored",
            fuel: "Fuel count corrected"
        }[state.fault]);

        state.fault = null;
        showPage(3, 8);
    }

    /* =====================================================
       04. OPERATIONS DESK
       One panel that turns to the board that matters.
       ===================================================== */

    const titles = [
        "MISSION STATUS", "FLIGHT BOARD", "SQUADRON READINESS",
        "BASE EQUIPMENT", "OPERATIONS LOG"
    ];

    const lights = [
        ["POWER", null], ["RELAY 9", "relay"], ["RADAR", "radar"],
        ["CIPHER", null], ["FUEL", "fuel"], ["COOLANT", null]
    ];

    const pages = titles.map((_, i) => $("sd-ops-page-" + i));

    lights.forEach(([name, fault]) => {

        const item = make("span", "sd-ops-light", name);
        item.dataset.fault = fault || "";
        $("sd-ops-lights").append(item);
    });

    function showPage(index, seconds) {

        state.page = index;
        state.pageUntil = mission.time + (seconds || 9);

        if (seconds) state.pinnedUntil = state.pageUntil;

        pages.forEach((page, i) => { page.hidden = i !== index; });

        $("sd-ops-desk-title").textContent = titles[index];
    }

    const keys = new WeakMap();

    /* Rebuilds a board only when its contents have changed. */

    function fill(container, rows, build) {

        const key = JSON.stringify(rows);

        if (keys.get(container) === key) return;

        keys.set(container, key);
        container.replaceChildren(...rows.map(build));
    }

    function render() {

        const flightRows = state.flights.length
            ? state.flights.map(record => [
                record.code,
                record.purpose || "PATROL",
                flightState(record)
            ])
            : [["NO TRAFFIC", "", "SKY CLEAR"]];

        const buildFlight = row => {
            const element = make("div", "sd-ops-row");
            row.forEach(text => element.append(make("span", "", text)));
            element.classList.toggle("sd-ops-alert",
                ["UNIDENTIFIED", "IMPERIAL"].includes(row[1]));
            return element;
        };

        const squadRows = squadrons.map(name => [name, readiness(name)]);

        const buildSquad = ([name, status]) => {
            const element = make("div", "sd-ops-row");
            element.dataset.status = status;
            element.append(make("span", "", name),
                           make("span", "sd-ops-chip", status));
            return element;
        };

        /* The desk on desktop, the COMMS drawer on phones */

        fill($("sd-ops-flights"), flightRows, buildFlight);
        fill($("sd-ops-squadrons"), squadRows, buildSquad);
        fill($("sd-ops-drawer-flights"), flightRows.slice(0, 2), buildFlight);
        fill($("sd-ops-drawer-squadrons"), squadRows, buildSquad);

        fill($("sd-ops-log"), state.log.map(e => [e.at, e.text]),
            ([at, text]) => {
                const element = make("div", "sd-ops-row");
                element.append(make("span", "", at), make("span", "", text));
                return element;
            });

        document.querySelectorAll(".sd-ops-light").forEach(light => {
            light.classList.toggle("sd-ops-fault",
                Boolean(state.fault) &&
                light.dataset.fault === state.fault);
        });
    }

    /* Analog gauges: power, coolant, signal */

    function drawGauges() {

        const canvas = $("sd-ops-gauges");
        const surface = pages[3].hidden ? null : api.canvasSurface(canvas);

        if (!surface) return;

        const {ctx, w, h} = surface;
        const names = ["POWER", "COOLANT", "SIGNAL"];
        const r = Math.min(w / 7, h * .62);

        names.forEach((name, i) => {

            const x = w * (i + .5) / 3;
            const y = h * .74;

            const face = ctx.createRadialGradient(x, y - r * .4, 2, x, y, r);
            face.addColorStop(0, "#d9d2b8");
            face.addColorStop(1, "#a59c7f");

            ctx.beginPath();
            ctx.arc(x, y, r, Math.PI, 0);
            ctx.closePath();
            ctx.fillStyle = face;
            ctx.fill();
            ctx.strokeStyle = "#5c6b68";
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(x, y, r * .8, Math.PI, Math.PI * 1.22);
            ctx.strokeStyle = "#b0453b";
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.strokeStyle = "#2b3230";
            ctx.lineWidth = .9;

            for (let k = 0; k <= 8; k++) {

                const a = Math.PI + k * Math.PI / 8;

                ctx.beginPath();
                ctx.moveTo(x + Math.cos(a) * r * .74, y + Math.sin(a) * r * .74);
                ctx.lineTo(x + Math.cos(a) * r * .88, y + Math.sin(a) * r * .88);
                ctx.stroke();
            }

            const a = Math.PI + Math.PI * state.needles[i];

            ctx.strokeStyle = "#7b1f1a";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8);
            ctx.stroke();

            ctx.fillStyle = "#2b3230";
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, 7);
            ctx.fill();

            ctx.font = "9px monospace";
            ctx.fillStyle = "#f4efe2";
            ctx.textAlign = "center";
            ctx.fillText(name, x, h - 2);
        });
    }

    /* =====================================================
       05. HANGAR CAMERA
       Shown in the flight panel only while the sky is empty.
       ===================================================== */

    /* Crew walk set loops around the pads: centre, reach, pace. */

    const crew = [
        {x: .27, y: .50, rx: .125, ry: .43, pace: .16, from: .4, tone: "#c98a45"},
        {x: .73, y: .50, rx: .125, ry: .43, pace: -.13, from: 2.2, tone: "#b9b3a0"},
        {x: .50, y: .50, rx: .055, ry: .34, pace: .21, from: 4.1, tone: "#c98a45"},
        {x: .50, y: .52, rx: .42, ry: .41, pace: .07, from: 1.3, tone: "#8f9f92"},
        {x: .27, y: .50, rx: .13, ry: .40, pace: -.10, from: 5.2, tone: "#b9b3a0"}
    ];

    /* Called by a message: shown at once. Otherwise only while the
       sky is empty. The remote feed always comes first. */

    const hangarOpen = () =>
        !ops.records.some(r => r.feed === "remote") &&
        (state.hangarCalled > mission.time ||
            (state.hangarUntil > mission.time && !ops.records.length));

    /* An overhead camera, because the approved X-wing artwork is
       drawn from above. */

    function drawHangar(ctx, w, h) {

        const k = h / 136;
        const time = still() ? 0 : mission.time;

        /* Worn deck plates */

        const deck = ctx.createLinearGradient(0, 0, w, h);
        deck.addColorStop(0, "#3a403b");
        deck.addColorStop(.5, "#4a4f47");
        deck.addColorStop(1, "#2c322e");
        ctx.fillStyle = deck;
        ctx.fillRect(0, 0, w, h);

        const plate = 30 * k;

        for (let y = 0, row = 0; y < h; y += plate, row++) {

            for (let x = -(row % 2) * plate * .8, n = 0; x < w;
                 x += plate * 1.6, n++) {

                const wear = (row * 7 + n * 13) % 5;

                ctx.fillStyle = wear < 2 ? "#ffffff07" : "#0000000d";
                ctx.fillRect(x, y, plate * 1.6 - 1, plate - 1);
                ctx.strokeStyle = "#1f242080";
                ctx.lineWidth = .8;
                ctx.strokeRect(x, y, plate * 1.6, plate);
            }
        }

        /* Oil stains and scorch marks */

        [[.19, .34, 17], [.35, .72, 12], [.81, .66, 19], [.62, .24, 11]]
            .forEach(([x, y, size]) => {

                const stain = ctx.createRadialGradient(
                    w * x, h * y, 0, w * x, h * y, size * k);

                stain.addColorStop(0, "#0d110f77");
                stain.addColorStop(1, "#0d110f00");
                ctx.fillStyle = stain;
                ctx.fillRect(w * x - size * k, h * y - size * k,
                    size * k * 2, size * k * 2);
            });

        /* Taxi line and painted pads */

        ctx.setLineDash([9 * k, 6 * k]);
        ctx.strokeStyle = "#cfa24f77";
        ctx.lineWidth = 1.6 * k;
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
        ctx.setLineDash([]);

        for (const x of [.27, .73]) {

            ctx.strokeStyle = "#d8d2bd66";
            ctx.lineWidth = 2 * k;
            ctx.beginPath();
            ctx.arc(w * x, h / 2, 51 * k, .25, Math.PI * 2 - .4);
            ctx.stroke();

            ctx.strokeStyle = "#a8504699";
            ctx.lineWidth = 1.2 * k;
            ctx.beginPath();
            ctx.arc(w * x, h / 2, 46 * k, .9, Math.PI * 2 - .1);
            ctx.stroke();
        }

        /* Crates, a fuel cart and its hose */

        const crate = (x, y, cw, ch, tone) => {

            ctx.fillStyle = "#0a0d0b77";
            ctx.fillRect(x + 2 * k, y + 2.5 * k, cw, ch);

            const lid = ctx.createLinearGradient(x, y, x + cw, y + ch);
            lid.addColorStop(0, tone);
            lid.addColorStop(1, "#38352b");
            ctx.fillStyle = lid;
            ctx.fillRect(x, y, cw, ch);
            ctx.strokeStyle = "#d9cfae55";
            ctx.lineWidth = .7;
            ctx.strokeRect(x + .5, y + .5, cw - 1, ch - 1);
            ctx.beginPath();
            ctx.moveTo(x, y + ch / 2);
            ctx.lineTo(x + cw, y + ch / 2);
            ctx.stroke();
        };

        ctx.strokeStyle = "#1a1f1c";
        ctx.lineWidth = 2 * k;
        ctx.beginPath();
        ctx.moveTo(w * .5, h * .84);
        ctx.bezierCurveTo(w * .42, h * 1.02, w * .36, h * .62,
            w * .3, h * .64);
        ctx.stroke();

        crate(w * .5 - 10 * k, h * .78, 21 * k, 13 * k, "#a8763b");
        crate(w * .04, h * .12, 13 * k, 13 * k, "#7f8a72");
        crate(w * .04 + 15 * k, h * .12, 13 * k, 13 * k, "#8b7a55");
        crate(w * .04 + 5 * k, h * .12 + 15 * k, 15 * k, 11 * k, "#6e7b78");
        crate(w * .93, h * .74, 13 * k, 17 * k, "#8b7a55");

        /* The X-wing, parked with its engines off. When the original
           artwork stands in, only its exhaust trail is clipped. */

        [[.27, 1, .06], [.73, -1, -.05]].forEach(([x, direction, turn]) => {

            const size = 1.08 * k;

            ctx.save();
            ctx.translate(w * x, h / 2);
            ctx.rotate(turn);

            const shade = ctx.createRadialGradient(
                3 * k, 5 * k, 4 * k, 3 * k, 5 * k, 46 * k);
            shade.addColorStop(0, "#050806aa");
            shade.addColorStop(1, "#05080600");
            ctx.fillStyle = shade;
            ctx.fillRect(-50 * k, -48 * k, 105 * k, 105 * k);

            const parked = ops.drawParked(ctx, size, direction);

            ctx.beginPath();
            ctx.rect((direction > 0 ? -33 : -48) * size, -45 * size,
                81 * size, 90 * size);
            ctx.clip();

            if (!parked) {
                drawFighter(ctx, {type: "xwing", direction, x: 0, phase: 0},
                    0, 0, size);
            }

            ctx.restore();
        });

        /* Crew from above: shadow, shoulders, helmet */

        crew.forEach(member => {

            const a = member.from + member.pace * time;
            const x = w * (member.x + member.rx * Math.cos(a));
            const y = h * (member.y + member.ry * Math.sin(a));
            const facing = a + Math.sign(member.pace) * Math.PI / 2;

            ctx.save();
            ctx.translate(x, y);
            ctx.fillStyle = "#04070577";
            ctx.beginPath();
            ctx.ellipse(1.8 * k, 2.4 * k, 3.6 * k, 2.6 * k, .6, 0, 7);
            ctx.fill();
            ctx.rotate(facing);
            ctx.fillStyle = member.tone;
            ctx.beginPath();
            ctx.ellipse(0, 0, 1.7 * k, 3.3 * k, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = "#e5dfcc";
            ctx.beginPath();
            ctx.arc(.3 * k, 0, 1.5 * k, 0, 7);
            ctx.fill();
            ctx.restore();
        });

        /* Work lamps, one of them unreliable during a fault */

        [[.27, .5], [.73, .5], [.5, .16]].forEach(([x, y], i) => {

            const dim = state.fault && i === 2 ? .25 : 1;

            const pool = ctx.createRadialGradient(
                w * x, h * y, 0, w * x, h * y, 78 * k);

            pool.addColorStop(0, `rgba(255,232,170,${.17 * dim})`);
            pool.addColorStop(1, "rgba(255,232,170,0)");
            ctx.fillStyle = pool;
            ctx.fillRect(0, 0, w, h);
        });

        const edge = ctx.createRadialGradient(
            w / 2, h / 2, h * .5, w / 2, h / 2, w * .62);
        edge.addColorStop(0, "#00000000");
        edge.addColorStop(1, "#000000a8");
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = "#07100ecc";
        ctx.fillRect(0, 0, 124, 15);
        ctx.font = "9px monospace";
        ctx.fillStyle = "#f4efe2";
        ctx.fillText("CAM 2 / HANGAR DECK", 6, 11);
    }

    /* =====================================================
       06. RADAR EXTRAS
       ===================================================== */

    /* Replaces the radar picture while the display is down. */

    function drawRadarFault(ctx, w, h) {

        if (state.fault !== "radar") return false;

        for (let i = 0; i < 170; i++) {
            ctx.fillStyle = "rgba(160,205,185," + (Math.random() * .22) + ")";
            ctx.fillRect(still() ? (i * 97) % w : Math.random() * w,
                still() ? (i * 61) % h : Math.random() * h, 3, 1);
        }

        ctx.textAlign = "center";
        ctx.font = "bold 12px monospace";
        ctx.fillStyle = "#f3d449";
        ctx.fillText("SIGNAL LOST", w / 2, h / 2 - 2);
        ctx.font = "9px monospace";
        ctx.fillStyle = "#f4efe2";
        ctx.fillText("REPAIR IN PROGRESS", w / 2, h / 2 + 13);
        ctx.textAlign = "start";

        return true;
    }

    function drawCourse(ctx, cx, cy, r) {

        if (!state.course) return;

        const flagged = state.course === "flagged";

        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = flagged ? "#f0a35c" : "#c2e5d8";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(cx + r * .55, cy - r * .05,
            cx + r * .62, cy - r * .64);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeRect(cx + r * .62 - 4, cy - r * .64 - 4, 8, 8);

        if (r > 62) {
            ctx.font = "9px monospace";
            ctx.fillStyle = ctx.strokeStyle;
            ctx.fillText(flagged ? "HOSTILE" : "COURSE",
                cx + r * .18, cy - r * .74);
        }

        ctx.restore();
    }

    /* =====================================================
       07. CLOCK
       ===================================================== */

    function clock(dt) {

        const t = mission.time;

        /* Pause Motion also stops these countdowns. The lines that
           end them still arrive. Reduced motion is not a pause, so
           there they run as normal. */

        if (mission.paused && !reducedMotion.matches) {

            state.faultUntil += dt;
            state.courseUntil += dt;
            if (state.hold) state.hold += dt;
        }

        /* A fault or hold can never outlive its limit, even if the
           conversation that would clear it is interrupted. */

        if (state.fault && t >= state.faultUntil) clearFault();
        if (state.hold && t >= state.hold) state.hold = 0;
        if (state.course && t >= state.courseUntil) state.course = null;

        /* Boards turn by themselves, except while motion is off. */

        if (t >= state.pageUntil && !still()) {
            showPage((state.page + 1) % titles.length);
        }

        if (t >= state.nextHangar && !ops.records.length) {
            state.hangarUntil = t + 15;
            state.nextHangar = t + random(34, 55);
        }

        const target = [
            .62 + .05 * Math.sin(t * .4),
            .48 + .06 * Math.sin(t * .27 + 2),
            state.fault === "relay" ? .1 : .8 + .04 * Math.sin(t * .6)
        ];

        state.needles = state.needles.map((value, i) => still()
            ? target[i]
            : value + (target[i] - value) * Math.min(1, dt * 2.4));

        render();
    }

    return {
        connect(value) { ops = value; },
        nextConversation, lastRecorded, hold, canRun, applyEvent, standDown, reset, clock,
        flightOpened, flightClosed, drawGauges, drawHangar, hangarOpen,
        drawRadarFault, drawCourse,

        radarDown: () => state.fault === "radar",

        /* No routine launch while departures are held, or while a
           conversation is about to order a flight of its own. */

        /* A called hangar view, or a queued line that will need the
           remote feed. */

        feedPromised: () => state.hangarCalled > mission.time ||
            state.hold > 0 ||
            mission.queue.some(id => ["unknown", "identified", "imperial",
                "hangar"].includes(library().get(id).event)),

        /* Not airborne, holding or refueling. */

        squadronReady: name => readiness(name) === "READY",

        skyReserved: () => state.hold > 0 ||
            mission.queue.some(id => flights[library().get(id).event]),

        showEffect: text => { $("sd-ops-effect").textContent = text || ""; },
        get state() { return state; }
    };
};
