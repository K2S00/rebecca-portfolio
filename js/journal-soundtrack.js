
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
        }

    };

    /* IDENTIFY THE CURRENT ENTRY */

    const match = window.location.pathname.match(
        /journal-(\d+)(?:\.html)?\/?$/i
    );

    if (!match) return;

    const entryId = match[1];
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
        "#article-content, .entry-article"
    );

    if (!article) return;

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

        player.appendChild(iframe);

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

    article.before(panel);

    console.info(
        "The B-Side | Entry " + entryId + " initialized"
    );

})();
