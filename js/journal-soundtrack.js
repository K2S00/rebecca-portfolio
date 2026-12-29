
/* ==========================================
   THE B-SIDE
   Shared Journal Soundtrack Engine
   Rebecca Dearry
   ========================================== */

(function () {
    "use strict";

    /* ======================================
       SOUNDTRACK LIBRARY
       ====================================== */

    const soundtracks = {

        "007": {
            title: "Built on Grit",
            readingMinutes: 15,
            spotifyUrl: "https://open.spotify.com/playlist/4JvV7ck0pmZwzV5fwKQRgd",
            durationSeconds: 1022,
            note: ""
        },

        "006": {
            title: "Ambition Beyond the Job Description",
            readingMinutes: 6,
            spotifyUrl: "https://open.spotify.com/playlist/7ksa5FO0kOJzKeZqMAmybr",
            durationSeconds: 714,
            note: ""
        },


        "001": {
            title: "More Than One Thing",
            readingMinutes: 5,
            spotifyUrl: "https://open.spotify.com/playlist/7rfqX4Om80e6YcBCi0Mg4b",
            durationSeconds: 747,
            note: "Much like the person who wrote this entry, this soundtrack refuses to commit to a single genre."
        },

        "002": {
            title: "In Defense of Failure",
            readingMinutes: 6,
            spotifyUrl: "https://open.spotify.com/playlist/6MO3PcLKCNBPTeZ1fwyrHX",
            durationSeconds: 691,
            note: "A little vulnerability, a little heartache, and a reminder to appreciate what matters along the way."
        },

        "003": {
            title: "Not Everything Needs to Be Gamified",
            readingMinutes: 7,
            spotifyUrl: "https://open.spotify.com/playlist/2MADWImadFyaYBgpnooFhn",
            durationSeconds: 855,
            note: "A little electronic chaos, a little existential reflection, and a reminder that our actions should reflect our intentions."
        },

        "004": {
            title: "Treat Yo' Self",
            readingMinutes: 6,
            spotifyUrl: "https://open.spotify.com/playlist/5oqaGWslkCopcRLpORVkHY",
            durationSeconds: 871,
            note: "Work hard. Play hard. Close the laptop. Make the memories. The projects will still be there tomorrow."
        },

        "005": {
            title: "Rebellions Are Built on Hope",
            readingMinutes: 7,
            spotifyUrl: "https://open.spotify.com/playlist/0pRt36DVZqfNNjSffIctmE",
            durationSeconds: 1326,
            note: "Ten years of Rogue One, impossible odds, unlikely heroes, and my favorite sarcastic droid."
        }

    };

    /* IDENTIFY THE CURRENT ENTRY */

    const pathname = window.location.pathname;

    const journalMatch = pathname.match(
        /journal-(\d+)(?:\.html)?\/?$/i
    );

    const entryId = journalMatch
        ? journalMatch[1]
        : (/(?:^|\/)stardust-prototype(?:\.html)?\/?$/i.test(pathname) ? "005" : null);

    if (!entryId) return;

    const soundtrack = soundtracks[entryId];

    if (!soundtrack) return;

    /* PREVIEW MODE */

    const previewMode = new URLSearchParams(
        window.location.search
    ).get("bside") === "1";

    /* VALIDATE SPOTIFY LINKS */

    function parseSpotifyUrl(value) {
        if (!value) return null;

        try {
            const url = new URL(value);

            if (
                url.protocol !== "https:" ||
                url.hostname !== "open.spotify.com"
            ) {
                return null;
            }

            const match = url.pathname.match(
                /(?:^|\/)(track|playlist)\/([a-zA-Z0-9]{22})\/?$/
            );

            if (!match) return null;

            const type = match[1];
            const id = match[2];

            return {
                type,
                id,
                url: `https://open.spotify.com/${type}/${id}`,
                embed: `https://open.spotify.com/embed/${type}/${id}`
            };

        } catch {
            return null;
        }
    }

    const spotify = parseSpotifyUrl(
        soundtrack.spotifyUrl
    );

    if (!spotify && !previewMode) return;

    /* FIND THE ARTICLE CONTENT */

    const article = document.querySelector(
        "#article-content, .entry-article, .journal-article-prose"
    );

        // Preserve Stardust's independent article structure.
    const stardustCoverAvailable =
        entryId === "005" &&
        document.querySelector(".j005-cover");

    if (!article && !stardustCoverAvailable) return;

    if (document.querySelector(".journal-bside")) {
        return;
    }

    /* FORMAT SOUNDTRACK DURATION */

    function formatDuration(seconds) {
        if (
            !Number.isFinite(seconds) ||
            seconds <= 0
        ) {
            return null;
        }

        const total = Math.round(seconds);
        const minutes = Math.floor(total / 60);
        const remainder = total % 60;

        return `${minutes} min ${String(remainder).padStart(2, "0")} sec`;
    }

    const duration = formatDuration(
        soundtrack.durationSeconds
    );

    const target =
        `${Math.max(1, soundtrack.readingMinutes - 1)}` +
        `\u2013${soundtrack.readingMinutes + 1} min`;

    /* CREATE THE COMPONENT */

    const panel = document.createElement("aside");

    panel.className = "journal-bside";
    panel.id = "the-bside";

    panel.setAttribute(
        "aria-labelledby",
        "bside-title"
    );

    panel.innerHTML = `
        <div class="bside-heading">
            <div class="bside-record"
                 aria-hidden="true"></div>

            <div>
                <p class="bside-kicker">
                    The Journal / Soundtrack Series
                </p>

                <h2 class="bside-title" id="bside-title">
                    THE B-SIDE.
                </h2>

                <p class="bside-tagline">
                    Good words deserve good music.
                </p>
            </div>
        </div>

        <div class="bside-meta">
            <div class="bside-stat">
                <span>Estimated reading time</span>
                <strong>
                    ~ ${soundtrack.readingMinutes} min
                </strong>
            </div>

            <div class="bside-stat">
                <span>
                    ${spotify
                        ? "Approx. soundtrack duration"
                        : "Soundtrack target"}
                </span>

                <strong>
                    ${duration || (
                        spotify
                            ? "See Spotify"
                            : target
                    )}
                </strong>
            </div>
        </div>

        <p class="bside-note"></p>

        <div class="bside-player"></div>

        <div class="bside-footer">
            <span>
                Selected by Becky.
                Read at your own pace.
            </span>
        </div>
    `;

    /* PERSONAL EDITORIAL NOTE */

    const note = panel.querySelector(".bside-note");

    if (soundtrack.note.trim()) {
        note.textContent = soundtrack.note;
    } else {
        note.textContent =
            "An optional soundtrack to accompany this entry.";
    }

    /* CREATE THE SPOTIFY PLAYER */

    const player = panel.querySelector(
        ".bside-player"
    );

    if (spotify) {

        const iframe = document.createElement("iframe");

        iframe.src = spotify.embed;
        iframe.title = `Spotify soundtrack for ${soundtrack.title}`;

        iframe.height = spotify.type === "playlist"
            ? "352"
            : "152";

        iframe.loading = "lazy";

        iframe.setAttribute(
            "allow",
            "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        );

        iframe.setAttribute(
            "allowfullscreen",
            ""
        );

        const boombox = document.createElement("div");
boombox.className = "bside-boombox";

const handle = document.createElement("div");
handle.className = "bside-boombox-handle";
handle.setAttribute("aria-hidden", "true");

function createSpeaker(side) {
    const speaker = document.createElement("div");

    speaker.className = "bside-speaker bside-speaker-" + side;
    speaker.setAttribute("aria-hidden", "true");

    speaker.innerHTML = `
        <svg viewBox="0 0 120 120" focusable="false">

            <!-- Yellow highlighter ring -->

            <path
                d="M60 10 C87 7 110 31 109 59
                   C112 89 87 110 59 108
                   C29 112 10 86 11 59
                   C8 31 33 9 60 10 Z"
                fill="none"
                stroke="#f4d538"
                stroke-width="10"
                stroke-linecap="round"
                stroke-linejoin="round"
            />

            <!-- Imperfect outer pencil strokes -->

            <g fill="none"
               stroke="currentColor"
               stroke-linecap="round"
               stroke-linejoin="round">

                <path
                    d="M61 5 C89 5 115 29 114 59
                       C116 90 91 115 59 114
                       C27 116 4 90 6 58
                       C3 29 29 4 61 5 Z"
                    stroke-width="2.2"
                />

                <path
                    d="M55 8 C86 2 113 35 111 62
                       C114 92 83 113 57 111
                       C27 115 6 83 8 56
                       C7 31 31 8 55 8"
                    stroke-width="1"
                    opacity=".65"
                />

                <path
                    d="M61 21 C84 19 101 39 99 61
                       C102 83 81 101 59 99
                       C35 101 20 80 21 58
                       C20 35 39 19 61 21 Z"
                    stroke-width="2.4"
                />

                <!-- Rough speaker mesh -->

                <g stroke-width="1.5" opacity=".85">
                    <path d="M29 40 L81 90"/>
                    <path d="M39 29 L92 80"/>
                    <path d="M50 24 L97 67"/>
                    <path d="M25 51 L70 97"/>
                    <path d="M25 66 L54 98"/>
                    <path d="M65 24 L97 53"/>

                    <path d="M28 74 L74 28"/>
                    <path d="M38 88 L88 38"/>
                    <path d="M51 97 L97 51"/>
                    <path d="M24 59 L59 23"/>
                    <path d="M67 97 L97 67"/>
                </g>

                <path d="M11 34 L17 24"
                      stroke-width="1.3"/>

                <path d="M101 94 L111 82"
                      stroke-width="1.3"/>

                <path d="M21 100 L29 105"
                      stroke-width="1"/>

            </g>

        </svg>
    `;

    return speaker;
}

// B-SIDE ZINE ARTWORK V3

boombox.insertAdjacentHTML("afterbegin", `
    <svg class="bside-zine-frame"
         viewBox="0 0 700 400"
         preserveAspectRatio="none"
         aria-hidden="true"
         focusable="false">

        <g fill="none"
           stroke="currentColor"
           stroke-linecap="round"
           stroke-linejoin="round">

            <path
                d="M8 8 L113 5 L245 9
                   L380 5 L530 8 L692 4
                   L696 104 L692 241 L695 390
                   L544 394 L407 390 L261 395
                   L126 390 L5 394 L9 274
                   L5 151 Z"
                stroke-width="2.2"
                vector-effect="non-scaling-stroke"
            />

            <path
                d="M4 12 L151 9 L301 6
                   L490 10 L695 8
                   L691 170 L698 391
                   L503 397 L321 392 L8 398
                   L3 211 L8 12"
                stroke-width="1"
                opacity=".7"
                vector-effect="non-scaling-stroke"
            />

            <path d="M9 29 L690 24"
                  stroke-width="1"
                  opacity=".5"
                  vector-effect="non-scaling-stroke"/>

            <!-- Corner pencil hatching -->

            <g stroke-width="1.4" opacity=".8">
                <path d="M16 49 L34 32"/>
                <path d="M21 57 L44 35"/>
                <path d="M33 57 L51 39"/>

                <path d="M651 48 L673 31"/>
                <path d="M664 53 L684 36"/>

                <path d="M15 368 L35 347"/>
                <path d="M23 380 L46 356"/>
                <path d="M36 381 L53 365"/>

                <path d="M651 378 L675 353"/>
                <path d="M666 382 L685 362"/>
            </g>

            <path
                d="M1 398 L172 396 L351 399
                   L526 397 L699 395"
                stroke-width="1.3"
                opacity=".7"
                vector-effect="non-scaling-stroke"
            />

        </g>
    </svg>

    <svg class="bside-zine-handle"
         viewBox="0 0 280 60"
         aria-hidden="true"
         focusable="false">

        <path
            d="M12 54 L37 9 L242 7 L269 53"
            fill="none"
            stroke="#ed2d85"
            stroke-width="12"
            stroke-linejoin="round"
            stroke-linecap="round"
        />

        <g fill="none"
           stroke="currentColor"
           stroke-linejoin="round"
           stroke-linecap="round">

            <path
                d="M5 55 L31 4 L247 2 L276 55"
                stroke-width="2.4"
            />

            <path
                d="M19 55 L43 16 L236 14 L262 55"
                stroke-width="2"
            />

            <path
                d="M8 53 L35 2 L245 5 L275 52"
                stroke-width="1"
                opacity=".7"
            />

            <path d="M51 7 L60 14 M70 5 L79 14
                     M197 5 L206 12 M219 4 L227 13"
                  stroke-width="1"
                  opacity=".65"/>

        </g>

    </svg>
`);

boombox.appendChild(handle);
boombox.appendChild(createSpeaker("left"));
boombox.appendChild(iframe);
boombox.appendChild(createSpeaker("right"));

player.appendChild(boombox);

// B-SIDE FLOATING PLAYER V1

const playerSlot = document.createElement("div");
playerSlot.className = "bside-player-slot";

iframe.before(playerSlot);
playerSlot.appendChild(iframe);

const originalHeight =
    spotify.type === "playlist" ? 352 : 152;

playerSlot.style.minHeight =
    originalHeight + "px";
playerSlot.style.overflowAnchor = "none";

const dockMessage = document.createElement("p");

dockMessage.className = "bside-dock-message";
dockMessage.textContent =
    "Your soundtrack is following you.";

dockMessage.hidden = true;

playerSlot.appendChild(dockMessage);

if (!playerSlot.querySelector(".bside-floating-shell")) {
    const miniShell = document.createElement("div");
    miniShell.className = "bside-floating-shell";
    miniShell.setAttribute("aria-hidden", "true");

    miniShell.innerHTML = `
        <div class="bside-floating-handle"></div>
        <div class="bside-floating-speaker bside-floating-speaker-left"></div>
        <div class="bside-floating-speaker bside-floating-speaker-right"></div>
    `;

    playerSlot.appendChild(miniShell);
}

let playerIsFloating = false;
let dockCheckPending = false;

// Support Stardust's independent scrolling reader.
const readerScrollContainer =
    document.querySelector("#reader");

// Determine the actual visible top edge of the reader.
function getScrollViewportTop() {

    if (
        readerScrollContainer &&
        readerScrollContainer.scrollHeight >
            readerScrollContainer.clientHeight + 1
    ) {
        return readerScrollContainer
            .getBoundingClientRect().top;
    }

    return 0;
}

function updateFloatingPlayer() {

    if (!playerSlot.isConnected) return;

    const bounds =
        playerSlot.getBoundingClientRect();

    const scrollViewportTop =
        getScrollViewportTop();

    const shouldFloat =
        bounds.bottom < scrollViewportTop;

    if (shouldFloat === playerIsFloating) {
        return;
    }

    playerIsFloating = shouldFloat;

    // Keep the SAME Spotify iframe alive.
    iframe.classList.toggle(
        "bside-floating-iframe",
        shouldFloat
    );

    playerSlot.classList.toggle(
        "bside-slot-floating",
        shouldFloat
    );

    dockMessage.hidden = !shouldFloat;
}

function scheduleDockCheck() {

    if (dockCheckPending) return;

    dockCheckPending = true;

    window.requestAnimationFrame(function () {

        updateFloatingPlayer();

        dockCheckPending = false;
    });
}

// Listen to Stardust's actual scrolling container.
if (readerScrollContainer) {

    readerScrollContainer.addEventListener(
        "scroll",
        scheduleDockCheck,
        { passive: true }
    );
}

// Retain normal browser scrolling support.
window.addEventListener(
    "scroll",
    scheduleDockCheck,
    { passive: true }
);

window.addEventListener(
    "resize",
    scheduleDockCheck,
    { passive: true }
);

window.addEventListener(
    "pageshow",
    scheduleDockCheck
);

window.requestAnimationFrame(
    updateFloatingPlayer
);



        const link = document.createElement("a");

        link.className = "bside-link";
        link.href = spotify.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Open in Spotify \u2197";

        panel.querySelector(
            ".bside-footer"
        ).appendChild(link);

    } else {

        const placeholder = document.createElement("div");

        placeholder.className = "bside-preview";

        placeholder.textContent =
            "Development preview: no soundtrack has been selected for this entry yet.";

        player.appendChild(placeholder);
    }

    /* INSERT BETWEEN COVER ART AND ARTICLE */

    const cover = document.querySelector(".j005-cover");

    if (entryId === "005" && cover) {
        cover.after(panel);
    } else {
        article.before(panel);
    }

    console.info(
        "The B-Side | Entry " + entryId + " initialized"
    );

})();
