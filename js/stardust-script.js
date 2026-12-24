/* =========================================================
   PROJECT STARDUST - PHASE A SCRIPT
   Step 2: Living base

   All dialogue here is original. Together with the 13 lines in
   stardust-prototype.html it makes 48 transmissions.

   event  - what must happen on screen. The boards and ships
            react to it; a line never describes something that
            is not happening.
   effect - the short "what changed" note under the message.
   from / to - the schematic stages (1 to 5) in which a
            conversation may play. Lines always play in order.
   ========================================================= */

window.stardustScript = (() => {

    "use strict";

    const line = (id, sender, recipient, origin, type, text, extra) => ({
        id, sender, recipient, origin, type, text,
        phase: "recon", event: "none", ...extra
    });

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
            {event: "patrol-blue", effect: "Blue patrol on perimeter"})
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
        {ids: ["FLIGHT-002", "FLIGHT-003"], from: 1, to: 5},
        {ids: ["KLEYA-010", "WILMON-010", "KLEYA-011"], from: 1, to: 5},
        {ids: ["SENSOR-010", "FLIGHT-010", "SENSOR-011"], from: 2, to: 5},
        {ids: ["CASSIAN-010", "K2-010"], from: 2, to: 5},
        {ids: ["K2-020", "DRAVEN-020", "K2-021"], from: 1, to: 5},
        {ids: ["SENSOR-001", "DRAVEN-010", "SENSOR-002"], from: 2, to: 5},
        {ids: ["MOTHMA-001", "ORGANA-001", "MOTHMA-002"], from: 3, to: 5},
        {ids: ["HERA-010", "CHOPPER-010"], from: 1, to: 5},
        {ids: ["ANALYST-001", "KLEYA-020"], from: 2, to: 5},
        {ids: ["VEL-010", "KLEYA-030", "VEL-011"], from: 2, to: 5},
        {ids: ["MELSHI-001", "CASSIAN-020", "MELSHI-002"], from: 3, to: 5},
        {ids: ["WILMON-020", "K2-030"], from: 4, to: 5},
        {ids: ["RADDUS-010", "MERRICK-010"], from: 1, to: 5}
    ];

    return {

        transmissions,
        conversations,

        /* Unnamed duty posts, plus Phase A additions to the roster */

        speakers: [
            "Flight Control", "Sensor Station", "Intelligence Analyst",
            "General Antoc Merrick", "Ruescott Melshi"
        ],

        recipients: ["Blue Squadron", "Red Squadron", "All Stations"]
    };
})();
