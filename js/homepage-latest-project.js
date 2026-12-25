"use strict";

/*
 * Homepage latest project announcement.
 * Reads the existing Projects publication log.
 * Features new projects for up to 30 calendar days.
 */

(async () => {
    const section = document.getElementById(
        "homepage-latest-project"
    );

    if (!section) return;

    try {
        const response = await fetch("projects.html", {
            cache: "no-cache"
        });

        if (!response.ok) return;

        const html = await response.text();

        const doc = new DOMParser().parseFromString(
            html,
            "text/html"
        );

        const now = new Date();

        const today = Date.UTC(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
        );

        const entries = Array.from(
            doc.querySelectorAll(
                "#project-updates > a.p-release-row"
            )
        ).map(row => {
            const time = row.querySelector("time[datetime]");
            const title = row.querySelector("strong");
            const description = row.querySelector("small");
            const href = row.getAttribute("href");

            if (!time || !title || !href) return null;

            const date = time.getAttribute("datetime");

            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                return null;
            }

            const timestamp = Date.parse(
                date + "T00:00:00Z"
            );

            return {
                timestamp,
                image: row.getAttribute("data-image") || "",
                imageAlt: row.getAttribute("data-image-alt") || "",
                imageWidth: Number(row.getAttribute("data-image-width")),
                imageHeight: Number(row.getAttribute("data-image-height")),
                age: (today - timestamp) / 86400000,
                isNew: /\bnew\b/i.test(time.textContent),
                title: title.textContent.trim(),
                description: description
                    ? description.textContent.trim()
                    : "",
                href
            };
        }).filter(entry =>
            entry &&
            entry.isNew &&
            Number.isFinite(entry.age) &&
            entry.age >= 0 &&
            entry.age <= 30 &&
            entry.href.startsWith("#")
        ).sort((a, b) =>
            b.timestamp - a.timestamp
        );

        const latest = entries[0];

        if (!latest) return;

        const dateLabel = new Intl.DateTimeFormat(
            "en-US",
            {
                month: "long",
                day: "numeric",
                year: "numeric",
                timeZone: "UTC"
            }
        ).format(new Date(latest.timestamp));

        document.getElementById(
            "homepage-project-date"
        ).textContent =
            "LATEST PROJECT / " + dateLabel.toUpperCase();

        document.getElementById(
            "homepage-project-title"
        ).textContent = latest.title;

        document.getElementById(
            "homepage-project-description"
        ).textContent = latest.description;

        document.getElementById(
            "homepage-project-link"
        ).setAttribute(
            "href",
            "projects.html" + latest.href
        );

        // Optional image. Without one, the tile stays text only.
        if (/^images\/[\w.-]+$/.test(latest.image)) {
            const imageLink = document.createElement("a");
            const image = document.createElement("img");

            imageLink.className = "home-project-image";
            imageLink.href = "projects.html" + latest.href;

            image.alt = latest.imageAlt || latest.title;
            image.decoding = "async";

            if (latest.imageWidth > 0 && latest.imageHeight > 0) {
                image.width = latest.imageWidth;
                image.height = latest.imageHeight;
            }

            image.addEventListener("error", () => {
                imageLink.remove();
                section.classList.remove("has-project-image");
            });

            image.src = latest.image;
            imageLink.appendChild(image);
            section.prepend(imageLink);
            section.classList.add("has-project-image");
        }

        section.hidden = false;

    } catch (error) {
        console.warn(
            "Latest project announcement unavailable.",
            error
        );
    }
})();
