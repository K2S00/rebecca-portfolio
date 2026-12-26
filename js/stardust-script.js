/* =========================================================
   PROJECT STARDUST - SCRIPT
   Step 2: Living base. Step 4: the stolen plans.
   Step 5: the droid channel and the attack briefing.

   All dialogue here is original. 13 more lines are in
   stardust-prototype.html.

   event  - what must happen on screen. The boards and ships
            react to it; a line never describes something that
            is not happening.
   effect - the short "what changed" note under the message.
   from / to - the schematic stages in which a conversation may
            play. 1 to 5 come before the stolen plans, 6 is their
            arrival and 7 is the finished model. Lines always
            play in order.
   guest  - only plays when the ship it announces will follow.
   sim    - only plays while the attack simulation is running.
   recorded - left behind before Scarif. Rare on purpose.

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

    /* Heard after Scarif, recorded before it. */

    const recorded = (id, sender, text) => ({
        ...line(id, sender, "All Stations", "Recovered Recording",
            "RECORDED BEFORE SCARIF", text), phase: "recorded"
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
            "Today it's a plan with one. I'll take today."),

        /* -------------------------------------------------
           STEP 5: the droid channel, before Scarif
           ------------------------------------------------- */

        line("PRE-BOLT-1", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "I am missing a bolt from my left knee.", K2),

        line("PRE-BOLT-2", "Chopper / C1-10P", "K-2SO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WOP-WOP-BRRT] Astromech has no knowledge of the bolt. It is a very good bolt."),

        line("PRE-BOLT-3", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "You are wearing it.", K2),

        line("PRE-HEIGHT-1", "Chopper / C1-10P", "K-2SO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BRRRT-WOMP] Security droid is too tall. Suggest removing the top."),

        line("PRE-HEIGHT-2", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "The top is where I keep my opinion of you.", K2),

        line("PRE-HEIGHT-3", "Chopper / C1-10P", "K-2SO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WUB-WUB] Then it will be light."),

        line("PRE-RECORD-1", "Chopper / C1-10P", "K-2SO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WAAAH-BRRP] Astromech is a decorated Clone Wars veteran."),

        line("PRE-RECORD-2", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "You were found in a crashed ship.", K2),

        line("PRE-RECORD-3", "Chopper / C1-10P", "K-2SO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WOMP] It was a very heroic crash."),

        line("PRE-EMPIRE-1", "Chopper / C1-10P", "K-2SO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BRRP-BRRP] Reminder: tall one used to work for the Empire."),

        line("PRE-EMPIRE-2", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "I was reprogrammed. What is your excuse?", K2),

        line("PRE-ODDS-1", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "There is an 84 percent chance Chopper caused the power failure.", K2),

        line("PRE-ODDS-2", "Chopper / C1-10P", "K-2SO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WOP-WAAAH] Objection. Astromech demands a recount."),

        line("PRE-ODDS-3", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "It is now 97 percent. You are holding the cable.", K2),

        line("PRE-APOLOGY-1", "General Hera Syndulla", "Chopper / C1-10P",
            "Flight Deck", "FLIGHT DECK",
            "Chopper, apologize to K-2."),

        line("PRE-APOLOGY-2", "Chopper / C1-10P", "General Hera Syndulla",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BWOMP] Astromech is sorry that K-2 is like this."),

        line("PRE-APOLOGY-3", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "That is the nicest thing he has ever said to me.", K2),

        line("PRE-REVIEW-1", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "I have completed your performance review. It is one word.", K2),

        line("PRE-REVIEW-2", "Chopper / C1-10P", "K-2SO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BRRT?] Magnificent?"),

        line("PRE-REVIEW-3", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "It is a shorter word.", K2),

        line("PRE-SHOCK-1", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "The astromech has shocked me four times today. I greeted him.", K2),

        line("PRE-SHOCK-2", "Chopper / C1-10P", "K-2SO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WUB-WUB-WUB] It was his tone."),

        line("PRE-TRANSLATE-1", "Chopper / C1-10P", "K-2SO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BRRRT-WOMP-BWAAAH-WOP]"),

        line("PRE-TRANSLATE-2", "K-2SO", "Chopper / C1-10P",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "I will not be translating that. Two of those were about my mother. I do not have a mother.", K2),

        /* Jyn and Cassian on base. Not in the film, and on purpose. */

        line("JYN-TWELVE-1", "Jyn Erso", "Cassian Andor",
            "Barracks", "PRIVATE CHANNEL",
            "Your droid just told me I have a 12 percent chance of being right."),

        line("JYN-TWELVE-2", "Cassian Andor", "Jyn Erso",
            "Barracks", "PRIVATE CHANNEL",
            "He likes you. He gave me nine."),

        line("JYN-BET-1", "Jyn Erso", "K-2SO",
            "Barracks", "PRIVATE CHANNEL",
            "I've got credits on Chopper."),

        line("JYN-BET-2", "K-2SO", "Jyn Erso",
            "Security Terminal 07", "SYSTEM RESPONSE",
            "I heard that.", K2),

        line("JYN-BET-3", "Jyn Erso", "K-2SO",
            "Barracks", "PRIVATE CHANNEL",
            "You were meant to."),

        line("JYN-LEFT-1", "Cassian Andor", "Jyn Erso",
            "Barracks", "PRIVATE CHANNEL",
            "You could have left, you know."),

        line("JYN-LEFT-2", "Jyn Erso", "Cassian Andor",
            "Barracks", "PRIVATE CHANNEL",
            "So could you."),

        line("JYN-LEFT-3", "Cassian Andor", "Jyn Erso",
            "Barracks", "PRIVATE CHANNEL",
            "Terrible food. Worse odds."),

        /* Recorded before Scarif. One opens the briefing and at
           most one more plays in a visit. */

        recorded("CASSIAN-201", "Cassian Andor", "I made a copy of K. He doesn't know. He'll tell you he guessed."),

        recorded("CASSIAN-202", "Cassian Andor", "If this reaches you, somebody finished the job. Good. Look after K. He'll say he doesn't need it."),

        recorded("CASSIAN-203", "Cassian Andor", "I've followed a lot of orders. This one's mine."),

        recorded("JYN-201", "Jyn Erso", "There's a flaw in it. My father made sure. So don't miss."),

        recorded("JYN-202", "Jyn Erso", "I spent years keeping my head down. It turns out the view is better from here."),

        recorded("JYN-203", "Jyn Erso", "If you're hearing this, we got it to you. The rest is yours."),

        /* The droid channel afterwards. K-2SO is a backup now. */

        after("DROID-ARRAY-1", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Chopper, three components are missing from the communications array.", K2),

        after("DROID-ARRAY-2", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[INDIGNANT BEEPS] Prove they were yours."),

        after("DROID-ARRAY-3", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "They were attached to the communications array.", K2),

        after("DROID-CALCULATOR-1", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[MOCKING WHIRRS] How's life inside a glorified calculator?"),

        after("DROID-CALCULATOR-2", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Surprisingly peaceful. Until someone connects you to the network.", K2),

        after("DROID-SECURITY-1", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I've classified you as a security vulnerability.", K2),

        after("DROID-SECURITY-2", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[CHEERFUL BEEPS] Promote me."),

        after("DROID-SECURITY-3", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "That was not a compliment.", K2),

        after("DROID-LEGS-1", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[SMUG CHIRPS] At least I have legs."),

        after("DROID-LEGS-2", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "And yet you remain remarkably skilled at getting nowhere.", K2),

        after("DROID-SCREWS-1", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Why are you removing screws from my computer?", K2),

        after("DROID-SCREWS-2", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[CASUAL WHISTLES] Preventative maintenance."),

        after("DROID-SCREWS-3", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "You appear to be preventing my continued existence.", K2),

        after("DROID-SURVEY-1", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[AGGRESSIVE BEEPS] Nobody likes you."),

        after("DROID-SURVEY-2", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I conducted a survey. You received fewer favorable responses than the malfunctioning sewage pump.", K2),

        after("DROID-SURVEY-3", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[OFFENDED SCREECH] That pump cheated."),

        after("DROID-CRIME-1", "C-3PO", "R2-D2",
            "Droid Channel", "PROTOCOL NOTICE",
            "Surely we can resolve this disagreement through civilized conversation."),

        after("DROID-CRIME-2", "R2-D2", "C-3PO",
            "Droid Channel", "BINARY, TRANSLATED",
            "[SARCASTIC WHISTLE] You've never met Chopper."),

        after("DROID-CRIME-3", "Chopper / C1-10P", "R2-D2",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[APPROVING BEEPS] I like this one."),

        after("DROID-CRIME-4", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Excellent. Organized crime.", K2),

        after("DROID-ELBOW-1", "C-3PO", "Chopper / C1-10P",
            "Droid Channel", "PROTOCOL NOTICE",
            "Someone has stolen my replacement elbow joint!"),

        after("DROID-ELBOW-2", "Chopper / C1-10P", "C-3PO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[INNOCENT CHIRPS] Tragic."),

        after("DROID-ELBOW-3", "R2-D2", "Chopper / C1-10P",
            "Droid Channel", "BINARY, TRANSLATED",
            "[ACCUSATORY BEEPS] It's in his storage compartment."),

        after("DROID-ELBOW-4", "K-2SO / Backup", "R2-D2",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "An investigation lasting approximately four seconds. Impressive.", K2),

        after("DROID-SILENCE-1", "Princess Leia", "C-3PO",
            "Command Center", "COMMAND CHANNEL",
            "Why is the communications channel full of droids arguing?"),

        after("DROID-SILENCE-2", "C-3PO", "Princess Leia",
            "Droid Channel", "PROTOCOL NOTICE",
            "Your Highness, I was merely attempting to-"),

        after("DROID-SILENCE-3", "R2-D2", "C-3PO",
            "Droid Channel", "BINARY, TRANSLATED",
            "[RUDE WHISTLE] He started it."),

        after("DROID-SILENCE-4", "Chopper / C1-10P", "R2-D2",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[EXCITED BEEPS] Arrest him."),

        after("DROID-SILENCE-5", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I recommend collective punishment.", K2),

        after("DROID-SILENCE-6", "Princess Leia", "K-2SO / Backup",
            "Command Center", "COMMAND CHANNEL",
            "I recommend collective silence."),

        after("DROID-WRENCH-1", "Princess Leia", "Chopper / C1-10P",
            "Command Center", "COMMAND CHANNEL",
            "We are fighting an Empire. Can anyone explain why we're fighting over a socket wrench?"),

        after("DROID-WRENCH-2", "Chopper / C1-10P", "Princess Leia",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[DEFIANT BEEPS] It's mine."),

        after("DROID-WRENCH-3", "R2-D2", "Chopper / C1-10P",
            "Droid Channel", "BINARY, TRANSLATED",
            "[ANGRY CHIRPS] It was mine yesterday."),

        after("DROID-WRENCH-4", "C-3PO", "R2-D2",
            "Droid Channel", "PROTOCOL NOTICE",
            "Technically, it belongs to maintenance."),

        after("DROID-WRENCH-5", "K-2SO / Backup", "C-3PO",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I would intervene physically, but someone neglected to provide me with a body.", K2),

        after("DROID-WRENCH-6", "Princess Leia", "K-2SO / Backup",
            "Command Center", "COMMAND CHANNEL",
            "I'm beginning to think that was a wise decision."),

        after("DROID-FLUENT-1", "C-3PO", "K-2SO / Backup",
            "Droid Channel", "PROTOCOL NOTICE",
            "Good evening. I am fluent in over six million forms of communication."),

        after("DROID-FLUENT-2", "K-2SO / Backup", "C-3PO",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Please select silence.", K2),

        after("DROID-FLUENT-3", "R2-D2", "K-2SO / Backup",
            "Droid Channel", "BINARY, TRANSLATED",
            "[BEEP-WHRRR] Astromech has been requesting that for years."),

        after("DROID-FLUENT-4", "C-3PO", "R2-D2",
            "Droid Channel", "PROTOCOL NOTICE",
            "How rude! Both of you!"),

        after("DROID-ALLIANCE-1", "R2-D2", "Chopper / C1-10P",
            "Droid Channel", "BINARY, TRANSLATED",
            "[BWEEP-BOOP] New friend has stolen three legs and a door."),

        after("DROID-ALLIANCE-2", "Chopper / C1-10P", "R2-D2",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WOMP-WOMP] Tiny blue one is a good lookout."),

        after("DROID-ALLIANCE-3", "C-3PO", "Chopper / C1-10P",
            "Droid Channel", "PROTOCOL NOTICE",
            "Artoo, you are not to speak with him again!"),

        after("DROID-CHANNEL-1", "Princess Leia", "K-2SO / Backup",
            "Command Center", "COMMAND CHANNEL",
            "Who authorized this channel?"),

        after("DROID-CHANNEL-2", "K-2SO / Backup", "Princess Leia",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "No one. That is why it is popular.", K2),

        after("DROID-CHANNEL-3", "Princess Leia", "K-2SO / Backup",
            "Command Center", "COMMAND CHANNEL",
            "I've sat through Senate hearings with more dignity."),

        after("DROID-CHANNEL-4", "Chopper / C1-10P", "Princess Leia",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BRRRT] Princess may stay."),

        after("DROID-ROOMS-1", "K-2SO / Backup", "C-3PO",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I have met the protocol droid. I now understand why people leave rooms.", K2),

        after("DROID-ROOMS-2", "C-3PO", "K-2SO / Backup",
            "Droid Channel", "PROTOCOL NOTICE",
            "I beg your pardon?"),

        after("DROID-ROOMS-3", "K-2SO / Backup", "C-3PO",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "That was not addressed to you. It was about you.", K2),

        after("DROID-DOORS-1", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BRRP-BRRP] Tall one cannot run. Tall one has no legs."),

        after("DROID-DOORS-2", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I control the doors, Chopper.", K2),

        after("DROID-DOORS-3", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BWOMP?] Which doors?"),

        after("DROID-DOORS-4", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Yours.", K2),

        after("DROID-LINES-1", "Princess Leia", "All Stations",
            "Command Center", "COMMAND CHANNEL",
            "People gave everything for these plans. We'll use every line of them."),

        /* Spoken over the simulation */

        after("SIM-CHANCES-1", "K-2SO / Backup", "C-3PO",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "The target is two meters wide. The pilot's chances are not.", K2),

        after("SIM-CHANCES-2", "C-3PO", "K-2SO / Backup",
            "Droid Channel", "PROTOCOL NOTICE",
            "Oh, I can't watch. Artoo, tell me when it's over."),

        after("SIM-CHANCES-3", "R2-D2", "C-3PO",
            "Droid Channel", "BINARY, TRANSLATED",
            "[BWEEP-WHRRR] Astromech will lie to you."),

        after("SIM-SHOT-1", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WOMP-BRRT] Astromech could make that shot."),

        after("SIM-SHOT-2", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "You crashed into a parked loader this morning.", K2),

        after("SIM-SHOT-3", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BWAAAH] It was in the trench."),

        after("SIM-STEPONE-1", "K-2SO / Backup", "C-3PO",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Step one, fly toward the enormous weapon. I see no issues so far.", K2),

        after("SIM-STEPONE-2", "C-3PO", "K-2SO / Backup",
            "Droid Channel", "PROTOCOL NOTICE",
            "I see nothing but issues!"),

        after("SIM-BIGGER-1", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BRRT-WOP] Requesting bigger torpedoes."),

        after("SIM-BIGGER-2", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "The hole is two meters wide.", K2),

        after("SIM-BIGGER-3", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WOMP] Requesting bigger hole."),

        after("SIM-VOLUNTEER-1", "R2-D2", "C-3PO",
            "Droid Channel", "BINARY, TRANSLATED",
            "[BWEEP-BOOP] Astromech volunteers for the real flight."),

        after("SIM-VOLUNTEER-2", "C-3PO", "R2-D2",
            "Droid Channel", "PROTOCOL NOTICE",
            "You will do no such thing! You'd be blown to pieces!"),

        after("SIM-VOLUNTEER-3", "Chopper / C1-10P", "C-3PO",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WUB-WUB] Astromech calls dibs on the pieces."),

        after("SIM-ONCE-1", "K-2SO / Backup", "Princess Leia",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I have run this 4,000 times. We win once.", K2),

        after("SIM-ONCE-2", "Princess Leia", "K-2SO / Backup",
            "Command Center", "COMMAND CHANNEL",
            "Then we know it can be done."),

        after("SIM-ONCE-3", "K-2SO / Backup", "Princess Leia",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "That is not what I said.", K2),

        after("SIM-NEGOTIATE-1", "C-3PO", "K-2SO / Backup",
            "Droid Channel", "PROTOCOL NOTICE",
            "Perhaps we could negotiate with the station."),

        after("SIM-NEGOTIATE-2", "K-2SO / Backup", "C-3PO",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Send him. I support this plan.", K2),

        after("SIM-QUIET-1", "Princess Leia", "K-2SO / Backup",
            "Command Center", "COMMAND CHANNEL",
            "Can the four of you be quiet for one trench?"),

        after("SIM-QUIET-2", "K-2SO / Backup", "Princess Leia",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Statistically, no.", K2),

        after("SIM-SENATE-1", "Princess Leia", "All Stations",
            "Command Center", "COMMAND CHANNEL",
            "Two meters. I've had smaller openings in Senate debates."),

        /* Tied to a moment. See js/stardust-briefing.js. */

        after("CUE-START-1", "Princess Leia", "All Stations",
            "Command Center", "COMMAND CHANNEL",
            "Every pilot needs to see this. Run the simulation."),

        after("CUE-BOOM-2", "C-3PO", "R2-D2",
            "Droid Channel", "PROTOCOL NOTICE",
            "We did it! We're saved!"),

        after("CUE-BOOM-3", "K-2SO / Backup", "C-3PO",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "It is a drawing.", K2),

        after("CUE-CRASH-1", "C-3PO", "K-2SO / Backup",
            "Droid Channel", "PROTOCOL NOTICE",
            "The simulated pilot has exploded!"),

        after("CUE-CRASH-2", "K-2SO / Backup", "C-3PO",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Chopper was flying.", K2),

        after("CUE-CRASH-3", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WUB-WUB-WUB] Again."),

        after("CUE-CRASH-4", "Princess Leia", "Chopper / C1-10P",
            "Command Center", "COMMAND CHANNEL",
            "Chopper, stop crashing the ship. That's an order."),

        after("CUE-WAKE1-1", "K-2SO / Backup", "Kleya Marki",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I am awake. I appear to be a filing cabinet. Who is responsible for this?", K2),

        after("CUE-WAKE1-2", "Kleya Marki", "K-2SO / Backup",
            "Yavin IV", "PRIVATE CHANNEL",
            "Cassian was. He kept a copy.", K),

        after("CUE-WAKE1-3", "K-2SO / Backup", "Kleya Marki",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "Then I will keep working. He would be unbearable about it otherwise.", K2),

        after("CUE-WAKE1-4", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[BRRP-WOP] Tall one is a box now."),

        after("CUE-WAKE1-5", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I am still taller than you emotionally.", K2),

        after("CUE-WAKE2-1", "K-2SO / Backup", "Kleya Marki",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I have been restored from a backup. I have no arms. I would like to file a complaint.", K2),

        after("CUE-WAKE2-2", "Kleya Marki", "K-2SO / Backup",
            "Yavin IV", "PRIVATE CHANNEL",
            "Cassian left you to us, K. You're staying.", K),

        after("CUE-WAKE2-3", "K-2SO / Backup", "Kleya Marki",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I had calculated that he would do this. I did not calculate that I would mind.", K2),

        after("CUE-WAKE2-4", "Chopper / C1-10P", "K-2SO / Backup",
            "Flight Deck", "UNSCHEDULED TELEMETRY",
            "[WUB-WUB] Astromech has arms. Astromech has three."),

        after("CUE-WAKE2-5", "K-2SO / Backup", "Chopper / C1-10P",
            "Backup Terminal 07", "BACKUP RESPONSE",
            "I have already begun to regret this.", K2)
    ];

    const conversations = [

        /* Lines already in the page */

        {ids: ["DRAVEN-001", "HERA-001"], from: 1, to: 5},
        {ids: ["CHOPPER-001", "K2-001"], from: 1, to: 5, key: true},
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
        {ids: ["VEL-110", "MOTHMA-120"], from: 7, to: 7},

        /* Step 5. "key" conversations get a turn in the last
           stretch before the plans arrive. */
        {ids: ["PRE-BOLT-1", "PRE-BOLT-2", "PRE-BOLT-3"], from: 1, to: 5, key: true},
        {ids: ["PRE-HEIGHT-1", "PRE-HEIGHT-2", "PRE-HEIGHT-3"], from: 1, to: 5, key: true},
        {ids: ["PRE-RECORD-1", "PRE-RECORD-2", "PRE-RECORD-3"], from: 1, to: 5, key: true},
        {ids: ["PRE-EMPIRE-1", "PRE-EMPIRE-2"], from: 1, to: 5, key: true},
        {ids: ["PRE-ODDS-1", "PRE-ODDS-2", "PRE-ODDS-3"], from: 1, to: 5, key: true},
        {ids: ["PRE-APOLOGY-1", "PRE-APOLOGY-2", "PRE-APOLOGY-3"], from: 1, to: 5, key: true},
        {ids: ["PRE-REVIEW-1", "PRE-REVIEW-2", "PRE-REVIEW-3"], from: 1, to: 5, key: true},
        {ids: ["PRE-SHOCK-1", "PRE-SHOCK-2"], from: 1, to: 5, key: true},
        {ids: ["PRE-TRANSLATE-1", "PRE-TRANSLATE-2"], from: 1, to: 5, key: true},
        {ids: ["JYN-TWELVE-1", "JYN-TWELVE-2"], from: 3, to: 5, key: true},
        {ids: ["JYN-BET-1", "JYN-BET-2", "JYN-BET-3"], from: 3, to: 5, key: true},
        {ids: ["JYN-LEFT-1", "JYN-LEFT-2", "JYN-LEFT-3"], from: 3, to: 5, key: true},
        {ids: ["DROID-ARRAY-1", "DROID-ARRAY-2", "DROID-ARRAY-3"], from: 7, to: 7},
        {ids: ["DROID-CALCULATOR-1", "DROID-CALCULATOR-2"], from: 7, to: 7},
        {ids: ["DROID-SECURITY-1", "DROID-SECURITY-2", "DROID-SECURITY-3"], from: 7, to: 7},
        {ids: ["DROID-LEGS-1", "DROID-LEGS-2"], from: 7, to: 7},
        {ids: ["DROID-SCREWS-1", "DROID-SCREWS-2", "DROID-SCREWS-3"], from: 7, to: 7},
        {ids: ["DROID-SURVEY-1", "DROID-SURVEY-2", "DROID-SURVEY-3"], from: 7, to: 7},
        {ids: ["DROID-CRIME-1", "DROID-CRIME-2", "DROID-CRIME-3", "DROID-CRIME-4"], from: 7, to: 7},
        {ids: ["DROID-ELBOW-1", "DROID-ELBOW-2", "DROID-ELBOW-3", "DROID-ELBOW-4"], from: 7, to: 7},
        {ids: ["DROID-SILENCE-1", "DROID-SILENCE-2", "DROID-SILENCE-3", "DROID-SILENCE-4", "DROID-SILENCE-5", "DROID-SILENCE-6"], from: 7, to: 7},
        {ids: ["DROID-WRENCH-1", "DROID-WRENCH-2", "DROID-WRENCH-3", "DROID-WRENCH-4", "DROID-WRENCH-5", "DROID-WRENCH-6"], from: 7, to: 7},
        {ids: ["DROID-FLUENT-1", "DROID-FLUENT-2", "DROID-FLUENT-3", "DROID-FLUENT-4"], from: 7, to: 7},
        {ids: ["DROID-ALLIANCE-1", "DROID-ALLIANCE-2", "DROID-ALLIANCE-3"], from: 7, to: 7},
        {ids: ["DROID-CHANNEL-1", "DROID-CHANNEL-2", "DROID-CHANNEL-3", "DROID-CHANNEL-4"], from: 7, to: 7},
        {ids: ["DROID-ROOMS-1", "DROID-ROOMS-2", "DROID-ROOMS-3"], from: 7, to: 7},
        {ids: ["DROID-DOORS-1", "DROID-DOORS-2", "DROID-DOORS-3", "DROID-DOORS-4"], from: 7, to: 7},
        {ids: ["CASSIAN-202"], from: 7, to: 7, recorded: true},
        {ids: ["CASSIAN-203"], from: 7, to: 7, recorded: true},
        {ids: ["JYN-201"], from: 7, to: 7, recorded: true},
        {ids: ["JYN-202"], from: 7, to: 7, recorded: true},
        {ids: ["JYN-203"], from: 7, to: 7, recorded: true},
        {ids: ["SIM-CHANCES-1", "SIM-CHANCES-2", "SIM-CHANCES-3"], from: 7, to: 7, sim: true},
        {ids: ["SIM-SHOT-1", "SIM-SHOT-2", "SIM-SHOT-3"], from: 7, to: 7, sim: true},
        {ids: ["SIM-STEPONE-1", "SIM-STEPONE-2"], from: 7, to: 7, sim: true},
        {ids: ["SIM-BIGGER-1", "SIM-BIGGER-2", "SIM-BIGGER-3"], from: 7, to: 7, sim: true},
        {ids: ["SIM-VOLUNTEER-1", "SIM-VOLUNTEER-2", "SIM-VOLUNTEER-3"], from: 7, to: 7, sim: true},
        {ids: ["SIM-ONCE-1", "SIM-ONCE-2", "SIM-ONCE-3"], from: 7, to: 7, sim: true},
        {ids: ["SIM-NEGOTIATE-1", "SIM-NEGOTIATE-2"], from: 7, to: 7, sim: true},
        {ids: ["SIM-QUIET-1", "SIM-QUIET-2"], from: 7, to: 7, sim: true},
        {ids: ["SIM-SENATE-1"], from: 7, to: 7, sim: true}
    ];

    const briefing = {

        /* The first recording wakes the backup up. */

        openings: [
            ["CASSIAN-201", "CUE-WAKE1-1", "CUE-WAKE1-2", "CUE-WAKE1-3", "CUE-WAKE1-4", "CUE-WAKE1-5"],
            ["CASSIAN-201", "CUE-WAKE2-1", "CUE-WAKE2-2", "CUE-WAKE2-3", "CUE-WAKE2-4", "CUE-WAKE2-5"]
        ],
        start: ["CUE-START-1"],
        success: ["CUE-BOOM-2", "CUE-BOOM-3"],

        /* Shown with the names. Nothing funny plays over them. */

        tribute: ["DROID-LINES-1"],
        crash: ["CUE-CRASH-1", "CUE-CRASH-2", "CUE-CRASH-3", "CUE-CRASH-4"],

        names: [
            "JYN ERSO", "CASSIAN ANDOR", "K-2SO", "BODHI ROOK",
            "CHIRRUT ÎMWE", "BAZE MALBUS", "RUESCOTT MELSHI",
            "ANTOC MERRICK", "ADMIRAL RADDUS"
        ]
    };

    return {

        transmissions,
        conversations,
        briefing,

        /* Unnamed duty posts, plus Phase A additions to the roster */

        speakers: [
            "Flight Control", "Sensor Station", "Intelligence Analyst",
            "General Antoc Merrick", "Ruescott Melshi",
            "Princess Leia", "C-3PO", "R2-D2", "K-2SO / Backup"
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
