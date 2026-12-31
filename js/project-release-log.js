"use strict";

/*
 * Portfolio publication log
 * Maximum seven recent announcements.
 * Archive announcements older than 30 calendar days.
 * Preserve original content and project destinations.
 */

(() => {
    const MAX_VISIBLE = 7;
    const MAX_AGE_DAYS = 30;
    const DAY_MS = 86400000;

    function initializeReleaseLog() {
        const log = document.getElementById("project-updates");

        if (!log || log.dataset.archiveReady === "true") return;
        if (log.classList.contains("p-release-columns")) return;

        const archive = log.querySelector(".p-release-archive");
        const details = archive && archive.closest("details");

        if (!archive || !details) return;

        const now = new Date();

        const today = Date.UTC(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
        );

        const entries = Array.from(log.children)
            .filter(element =>
                element.matches("a.p-release-row")
            )
            .map((row, index) => {
                const time = row.querySelector("time[datetime]");
                const date = time
                    ? time.getAttribute("datetime")
                    : "";

                const timestamp = /^\d{4}-\d{2}-\d{2}$/.test(date)
                    ? Date.parse(date + "T00:00:00Z")
                    : NaN;

                return { row, timestamp, index };
            });

        entries.sort((a, b) => {
            const aDate = Number.isFinite(a.timestamp)
                ? a.timestamp : -Infinity;

            const bDate = Number.isFinite(b.timestamp)
                ? b.timestamp : -Infinity;

            if (aDate === bDate) return a.index - b.index;

            return bDate - aDate;
        });

        let visibleCount = 0;
        const archived = [];

        entries.forEach(entry => {
            const age = (today - entry.timestamp) / DAY_MS;

            const eligible =
                Number.isFinite(age) &&
                age >= 0 &&
                age <= MAX_AGE_DAYS &&
                visibleCount < MAX_VISIBLE;

            if (eligible) {
                log.insertBefore(entry.row, details);
                visibleCount++;
            } else {
                archived.push(entry.row);
            }
        });

        if (archived.length) {
            const history = document.createElement("div");

            history.className = "p-release-history";

            archived.forEach(row => history.appendChild(row));

            details.insertBefore(history, archive);
        }

        if (visibleCount === 0) {
            const message = document.createElement("p");

            message.textContent =
                "No project announcements in the past 30 days. Explore earlier updates below.";

            log.insertBefore(message, details);
        }

        log.dataset.archiveReady = "true";
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializeReleaseLog,
            { once: true }
        );
    } else {
        initializeReleaseLog();
    }
})();
