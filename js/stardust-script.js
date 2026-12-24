/* =========================================================
   PROJECT STARDUST - SCRIPT
   Step 2: Living base. Step 4: the stolen plans.

   All dialogue here is original. Together with the 13 lines in
   stardust-prototype.html it makes 66 transmissions.

   event  - what must happen on screen. The boards and ships
            react to it; a line never describes something that
            is not happening.
   effect - the short "what changed" note under the message.
   from / to - the schematic stages in which a conversation may
            play. 1 to 5 come before the stolen plans, 6 is their
            arrival and 7 is the finished model. Lines always
            play in order.
   guest  - only plays when the ship it announces will follow.

   Lines written with "after" belong to the time after Scarif.
   Nobody who went to Scarif may speak in them, and the page
   checks this.
   ========================================================= */

window.stardustScript = (() => {

    "use strict";

    const line = (id, sender, recipient, origin, type, text, extra) => ({
        id, sender, recipient, origin, type, text,
        phase: "recon", event: "none", ...extra
    });

    const after = (...args) => ({...line(...args), phase: "after"});

    const K = {portrait: "kleya"};
    const K2 = {portrait: "k2"};

    const transmissions = [

        /* Blue flight departs */

        line("FLIGHT-001", "Flight Control", "Blue Squadron",
            "Flight Operations", "DEPARTURE CLEARANCE",
            "Blue flight, the departure lane is open. " +
            "Three ships, standard interval.",
            {event: "depart-blue", effect: "Blue flight departing"}),

        line("MERRICK-001", "General Antoc Merrick", "Flight Control",
            "Blue Squadron", "FLIGHT REPORT",
            "Blue flight is clear of the trees. Tell the ground crew " +
            "the left strut held. I know there was money on it."),

        /* Red flight returns, then the hangar */

        line("FLIGHT-002", "Flight Control", "Red Squadron",
            "Flight Operations", "APPROACH CLEARANCE",
            "Red flight, I have you inbound. Two ships. " +
            "The corridor is yours.",
            {event: "return-red", effect: "Red flight inbound"}),

        line("FLIGHT-003", "Flight Control", "All Stations",
            "Flight Operations", "BASE NOTICE",
            "Ground crew to the west pad. And whoever parked a loader " +
            "on it, please unpark it.",
            {event: "hangar", effect: "Hangar camera on the west pad"}),

        /* Relay fault */

        line("KLEYA-010", "Kleya Marki", "Wilmon Paak",
            "Yavin IV", "EQUIPMENT FAULT",
            "Channel nine has dropped twice in the last hour. " +
            "I want it looked at before it drops a third time.",
            {event: "fault-relay", effect: "Relay fault logged", ...K}),

        line("WILMON-010", "Wilmon Paak", "Kleya Marki",
            "Technical Operations", "MAINTENANCE",
            "It's the coupling. Give me five minutes " +
            "and something to hit it with."),

        line("KLEYA-011", "Kleya Marki", "Wilmon Paak",
            "Yavin IV", "EQUIPMENT RESTORED",
            "It's holding. I heard you hit it.",
            {event: "fault-clear", effect: "Relay restored", ...K}),

        /* Radar fault */

        line("SENSOR-010", "Sensor Station", "Flight Control",
            "Tactical Tracking", "EQUIPMENT FAULT",
            "We've lost the display. Tactical is blind for a moment.",
            {event: "fault-radar", effect: "Radar display lost"}),

        line("FLIGHT-010", "Flight Control", "Sensor Station",
            "Flight Operations", "EQUIPMENT FAULT",
            "Define a moment."),

        line("SENSOR-011", "Sensor Station", "Flight Control",
            "Tactical Tracking", "EQUIPMENT RESTORED",
            "That was it. Nobody touch the blue cable.",
            {event: "fault-clear", effect: "Radar display restored"}),

        /* Course check */

        line("CASSIAN-010", "Cassian Andor", "K-2SO",
            "Flight Planning", "NAVIGATION CHECK",
            "K-2, run the approach again. Something's off.",
            {event: "course", effect: "Course plotted on radar"}),

        line("K2-010", "K-2SO", "Cassian Andor",
            "Flight Planning", "NAVIGATION CHECK",
            "I ran it again. Nothing is off. " +
            "It simply goes somewhere terrible.",
            {event: "course-bad", effect: "Course flagged", ...K2}),

        /* K-2SO and personal space */

        line("K2-020", "K-2SO", "General Davits Draven",
            "Intelligence Floor", "PERSONNEL MATTER",
            "I have been asked to stop standing behind the analysts.",
            K2),

        line("DRAVEN-020", "General Davits Draven", "K-2SO",
            "Intelligence Floor", "PERSONNEL MATTER",
            "And have you stopped?"),

        line("K2-021", "K-2SO", "General Davits Draven",
            "Intelligence Floor", "PERSONNEL MATTER",
            "I moved to the side. Their work has not improved.", K2),

        /* Unidentified contact on the remote relay */

        line("SENSOR-001", "Sensor Station", "General Davits Draven",
            "Relay 04 / Outer Sector", "SENSOR CONTACT",
            "Relay four has a contact in the outer sector. " +
            "No transponder.",
            {event: "unknown", effect: "Unidentified contact, relay 04"}),

        line("DRAVEN-010", "General Davits Draven", "Flight Control",
            "Yavin IV / Intelligence", "HOLD ORDER",
            "Hold departures. Nobody lights an engine " +
            "until I know what that is.",
            {event: "hold", effect: "Squadrons holding"}),

        line("SENSOR-002", "Sensor Station", "General Davits Draven",
            "Relay 04 / Outer Sector", "CONTACT IDENTIFIED",
            "Imperial patrol. Long range, moving away. " +
            "It never looked in our direction.",
            {event: "identified", effect: "Contact identified, hold lifted"}),

        /* Council */

        line("MOTHMA-001", "Mon Mothma", "Bail Organa",
            "Council Chamber", "COUNCIL CHANNEL",
            "The council will ask how certain we are. " +
            "What do I tell them?"),

        line("ORGANA-001", "Bail Organa", "Mon Mothma",
            "Council Chamber", "COUNCIL CHANNEL",
            "That we're certain enough to be afraid, and not " +
            "certain enough to agree on anything."),

        line("MOTHMA-002", "Mon Mothma", "Bail Organa",
            "Council Chamber", "COUNCIL CHANNEL",
            "So. The usual report."),

        /* Fuel count */

        line("HERA-010", "General Hera Syndulla", "Chopper / C1-10P",
            "Flight Deck", "SUPPLY QUERY",
            "Chop, the fuel count on the east pad is short again.",
            {event: "fuel", effect: "Fuel reserve flagged"}),

        line("CHOPPER-010", "Chopper / C1-10P", "General Hera Syndulla",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WOMP—BRRRT—WOP] Inventory adjusted. Explanation not included.",
            {event: "fault-clear", effect: "Fuel reserve corrected"}),

        /* Probable, not confirmed */

        line("ANALYST-001", "Intelligence Analyst", "Kleya Marki",
            "Verification Station", "SOURCE REVIEW",
            "Section nineteen matches a conduit layout in a labor " +
            "manifest. I'd call it confirmed.",
            {event: "verify", effect: "Section 19 under review"}),

        line("KLEYA-020", "Kleya Marki", "Intelligence Analyst",
            "Yavin IV", "SOURCE REVIEW",
            "Call it probable. People act on the word confirmed, " +
            "and then they don't come back.",
            {event: "verified", effect: "Section 19 marked probable", ...K}),

        /* The table */

        line("VEL-010", "Vel Sartha", "Kleya Marki",
            "Yavin IV", "PRIVATE CHANNEL",
            "You've been at that table since yesterday."),

        line("KLEYA-030", "Kleya Marki", "Vel Sartha",
            "Yavin IV", "PRIVATE CHANNEL",
            "So has the problem.", K),

        line("VEL-011", "Vel Sartha", "Kleya Marki",
            "Yavin IV", "PRIVATE CHANNEL",
            "Eat something. The problem will wait. It's very patient."),

        /* Nobody is saying anything */

        line("MELSHI-001", "Ruescott Melshi", "Cassian Andor",
            "Barracks", "PRIVATE CHANNEL",
            "Is it as bad as they're saying?"),

        line("CASSIAN-020", "Cassian Andor", "Ruescott Melshi",
            "Barracks", "PRIVATE CHANNEL",
            "Nobody's saying anything."),

        line("MELSHI-002", "Ruescott Melshi", "Cassian Andor",
            "Barracks", "PRIVATE CHANNEL",
            "That's what I mean."),

        /* Guesswork */

        line("WILMON-020", "Wilmon Paak", "K-2SO",
            "Technical Operations", "ENGINEERING INTELLIGENCE",
            "The middle of the model is mostly guesswork. " +
            "I want that written on it."),

        line("K2-030", "K-2SO", "Wilmon Paak",
            "Technical Operations", "ENGINEERING INTELLIGENCE",
            "It is sixty-one percent guesswork. " +
            "I was told to be encouraging, so I rounded down.", K2),

        /* Admiral and General disagree */

        line("RADDUS-010", "Admiral Raddus", "General Antoc Merrick",
            "Fleet Command", "COMMAND CHANNEL",
            "Your fighters fly my perimeter too close, General."),

        line("MERRICK-010", "General Antoc Merrick", "Admiral Raddus",
            "Blue Squadron", "COMMAND CHANNEL",
            "They fly it where the gaps are, Admiral.",
            {event: "patrol-blue", effect: "Blue patrol on perimeter"}),

        /* -------------------------------------------------
           STEP 4: the stolen plans arrive. These four are
           scheduled by js/stardust-operations.js.
           ------------------------------------------------- */

        after("DRAVEN-100", "General Davits Draven", "All Stations",
            "Relay / Scarif", "PRIORITY TRANSMISSION",
            "Clear every channel. Something is coming through " +
            "from Scarif, and it won't be sent twice.",
            {event: "plans", effect: "Stolen plans incoming"}),

        after("KLEYA-100", "Kleya Marki", "Wilmon Paak",
            "Yavin IV", "SOURCE VERIFIED",
            "These aren't fragments. Somebody stood in that vault " +
            "and sent us all of it.",
            {event: "plans-real", effect: "Source verified", ...K}),

        after("MOTHMA-100", "Mon Mothma", "All Stations",
            "Council Chamber", "COMMAND CHANNEL",
            "No word from the landing party. Keep listening. " +
            "And keep working. They would want us to."),

        after("WILMON-100", "Wilmon Paak", "All Stations",
            "Technical Operations", "ANALYSIS COMPLETE",
            "That's all ninety-six sections. And there's a way in. " +
            "Two meters wide, straight to the reactor. " +
            "Somebody left it there for us.",
            {event: "plans-complete", effect: "Plans complete"}),

        /* Ships that follow */

        after("HERA-100", "General Hera Syndulla", "Flight Control",
            "Flight Deck", "DEPARTURE NOTICE",
            "The Ghost is lifting. We'll watch the approach " +
            "while you brief your pilots.",
            {effect: "Ghost departing"}),

        after("FLIGHT-100", "Flight Control", "All Stations",
            "Flight Operations", "TRAFFIC ADVISORY",
            "Corvette crossing the sector. She's one of ours. " +
            "Everybody breathe.",
            {effect: "Corvette inbound"}),

        /* The odds */

        after("DRAVEN-110", "General Davits Draven", "Mon Mothma",
            "Council Chamber", "COUNCIL CHANNEL",
            "I've seen the odds, Senator. They aren't good."),

        after("MOTHMA-110", "Mon Mothma", "General Davits Draven",
            "Council Chamber", "COUNCIL CHANNEL",
            "They weren't good yesterday, General. " +
            "Look what's on the table."),

        /* Guesswork, corrected */

        after("WILMON-110", "Wilmon Paak", "Kleya Marki",
            "Technical Operations", "ENGINEERING INTELLIGENCE",
            "I said the middle was guesswork. " +
            "I guessed most of it wrong."),

        after("KLEYA-110", "Kleya Marki", "Wilmon Paak",
            "Yavin IV", "ENGINEERING INTELLIGENCE",
            "Good. Write that down too.", K),

        /* Volunteering */

        after("CHOPPER-100", "Chopper / C1-10P", "General Hera Syndulla",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BWAAH—WOMP—WOMP] Target located. " +
            "Astromech volunteers to ram it."),

        after("HERA-110", "General Hera Syndulla", "Chopper / C1-10P",
            "Flight Deck", "REQUEST DENIED",
            "Nobody is ramming anything, Chop."),

        /* Names */

        after("VEL-100", "Vel Sartha", "Kleya Marki",
            "Yavin IV", "PRIVATE CHANNEL",
            "Someone should write down who went."),

        after("KLEYA-120", "Kleya Marki", "Vel Sartha",
            "Yavin IV", "PRIVATE CHANNEL",
            "I already have. Every name.", K),

        /* Briefing */

        after("FLIGHT-110", "Flight Control", "Red Squadron",
            "Flight Operations", "PILOT BRIEFING",
            "All pilots to the briefing room. Bring questions. " +
            "Leave the caf outside."),

        after("SENSOR-100", "Sensor Station", "Flight Control",
            "Tactical Tracking", "SECTOR REPORT",
            "Sector is quiet. I don't trust it, but it's quiet."),

        /* Hope */

        after("VEL-110", "Vel Sartha", "Mon Mothma",
            "Yavin IV", "PRIVATE CHANNEL",
            "Yesterday this was a rumor with a hole in it."),

        after("MOTHMA-120", "Mon Mothma", "Vel Sartha",
            "Council Chamber", "PRIVATE CHANNEL",
            "Today it's a plan with one. I'll take today.")
    ];

    const conversations = [

        /* Lines already in the page */

        {ids: ["DRAVEN-001", "HERA-001"], from: 1, to: 5},
        {ids: ["CHOPPER-001", "K2-001"], from: 1, to: 5},
        {ids: ["CASSIAN-001"], from: 1, to: 3},
        {ids: ["RADDUS-001"], from: 1, to: 5},
        {ids: ["IMPERIAL-001"], from: 2, to: 5},
        {ids: ["VEL-001"], from: 1, to: 5},

        /* New */

        {ids: ["FLIGHT-001", "MERRICK-001"], from: 1, to: 5},
        {ids: ["FLIGHT-002", "FLIGHT-003"], from: 1, to: 7},
        {ids: ["KLEYA-010", "WILMON-010", "KLEYA-011"], from: 1, to: 7},
        {ids: ["SENSOR-010", "FLIGHT-010", "SENSOR-011"], from: 2, to: 7},
        {ids: ["CASSIAN-010", "K2-010"], from: 2, to: 5},
        {ids: ["K2-020", "DRAVEN-020", "K2-021"], from: 1, to: 5},
        {ids: ["SENSOR-001", "DRAVEN-010", "SENSOR-002"], from: 2, to: 5},
        {ids: ["MOTHMA-001", "ORGANA-001", "MOTHMA-002"], from: 3, to: 5},
        {ids: ["HERA-010", "CHOPPER-010"], from: 1, to: 7},
        {ids: ["ANALYST-001", "KLEYA-020"], from: 2, to: 5},
        {ids: ["VEL-010", "KLEYA-030", "VEL-011"], from: 2, to: 5},
        {ids: ["MELSHI-001", "CASSIAN-020", "MELSHI-002"], from: 3, to: 5},
        {ids: ["WILMON-020", "K2-030"], from: 4, to: 5},
        {ids: ["RADDUS-010", "MERRICK-010"], from: 1, to: 5},

        /* After the plans are complete */

        {ids: ["HERA-100"], from: 7, to: 7, guest: true},
        {ids: ["FLIGHT-100"], from: 7, to: 7, guest: true},
        {ids: ["DRAVEN-110", "MOTHMA-110"], from: 7, to: 7},
        {ids: ["WILMON-110", "KLEYA-110"], from: 7, to: 7},
        {ids: ["CHOPPER-100", "HERA-110"], from: 7, to: 7},
        {ids: ["VEL-100", "KLEYA-120"], from: 7, to: 7},
        {ids: ["FLIGHT-110", "SENSOR-100"], from: 7, to: 7},
        {ids: ["VEL-110", "MOTHMA-120"], from: 7, to: 7}
    ];

    return {

        transmissions,
        conversations,

        /* Unnamed duty posts, plus Phase A additions to the roster */

        speakers: [
            "Flight Control", "Sensor Station", "Intelligence Analyst",
            "General Antoc Merrick", "Ruescott Melshi"
        ],

        /* They went to Scarif. No lines after it. */

        lost: [
            "Cassian Andor", "K-2SO", "Jyn Erso", "Bodhi Rook",
            "Chirrut Îmwe", "Baze Malbus", "Ruescott Melshi",
            "Admiral Raddus", "General Antoc Merrick",
            "Saw Gerrera", "Galen Erso"
        ],

        recipients: ["Blue Squadron", "Red Squadron", "All Stations"]
    };
})();
