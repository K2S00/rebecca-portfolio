
"use strict";

/* ==========================================
   REBECCA DEARRY, RN
   ABOUT ME — INTERACTIVE ART GALLERY
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const root = document.documentElement;

    const themeButton =
        document.getElementById("theme");

    const arcadeButton =
        document.getElementById("arcade");

    const viewer =
        document.getElementById("viewer");

    const viewerImage =
        document.getElementById("viewer-image");

    const viewerTitle =
        document.getElementById("viewer-title");

    const closeViewer =
        document.getElementById("close-viewer");

    let lastArtwork = null;

    /* ==========================================
       SAFE LOCAL STORAGE
       ========================================== */

    function readPreference(key) {

        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }

    }

    function savePreference(key, value) {

        try {
            localStorage.setItem(key, value);
        } catch {
            // Continue without saved preferences.
        }

    }

    /* ==========================================
       LIGHT AND DARK MODE
       ========================================== */

    function setTheme(theme) {

        root.dataset.theme = theme;

        const isLight = theme === "light";

        if (themeButton) {

            themeButton.textContent = isLight
                ? "Dark mode"
                : "Light mode";

            themeButton.setAttribute(
                "aria-pressed",
                String(isLight)
            );

            themeButton.setAttribute(
                "aria-label",
                isLight
                    ? "Switch to dark mode"
                    : "Switch to light mode"
            );

        }

        savePreference(
            "rebecca-about-theme",
            theme
        );

    }

    const savedTheme =
        readPreference("rebecca-about-theme");

    setTheme(
        savedTheme === "light"
            ? "light"
            : "dark"
    );

    if (themeButton) {

        themeButton.addEventListener("click", () => {

            const nextTheme =
                root.dataset.theme === "dark"
                    ? "light"
                    : "dark";

            setTheme(nextTheme);

        });

    }

    /* ==========================================
       OPTIONAL RETRO ARCADE MODE
       OFF BY DEFAULT
       ========================================== */

    root.classList.remove("arcade");

    if (arcadeButton) {

        arcadeButton.textContent = "Arcade: off";

        arcadeButton.setAttribute(
            "aria-pressed",
            "false"
        );

        arcadeButton.addEventListener("click", () => {

            const arcadeOn =
                root.classList.toggle("arcade");

            arcadeButton.textContent = arcadeOn
                ? "Arcade: on"
                : "Arcade: off";

            arcadeButton.setAttribute(
                "aria-pressed",
                String(arcadeOn)
            );

        });

    }

    /* ==========================================
       ORIGINAL ARTWORK VIEWER
       ========================================== */

    const artworkLinks =
        document.querySelectorAll("[data-art]");

    artworkLinks.forEach(link => {

        const image =
            link.querySelector("img");

        const missing =
            link.querySelector(".missing");

        const zoom =
            link.querySelector(".zoom");

        if (!image) {
            return;
        }

        /* Handle missing artwork gracefully */

        function handleMissingImage() {

            image.hidden = true;

            if (missing) {
                missing.hidden = false;
            }

            if (zoom) {
                zoom.hidden = true;
            }

            link.classList.add("artwork-unavailable");

            link.setAttribute(
                "aria-disabled",
                "true"
            );

            link.removeAttribute("href");

            link.style.cursor = "default";

        }

        image.addEventListener(
            "error",
            handleMissingImage
        );

        if (
            image.complete &&
            image.naturalWidth === 0
        ) {
            handleMissingImage();
        }

        /* Open artwork at full available size */

        link.addEventListener("click", event => {

            if (
                link.classList.contains(
                    "artwork-unavailable"
                )
            ) {

                event.preventDefault();
                return;

            }

            if (
                !viewer ||
                !viewerImage ||
                !viewerTitle ||
                typeof viewer.showModal !== "function"
            ) {
                return;
            }

            if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            event.preventDefault();

            lastArtwork = link;

            viewerImage.src = link.href;

            viewerImage.alt = image.alt;

            viewerTitle.textContent =
                image.alt || "Artwork";

            viewer.showModal();

            document.body.style.overflow = "hidden";

        });

    });

    /* Close artwork viewer */

    if (closeViewer && viewer) {

        closeViewer.addEventListener("click", () => {

            viewer.close();

        });

    }

    /* Close by clicking outside the dialog */

    if (viewer) {

        viewer.addEventListener("click", event => {

            if (event.target !== viewer) {
                return;
            }

            const bounds =
                viewer.getBoundingClientRect();

            const outside =
                event.clientX < bounds.left ||
                event.clientX > bounds.right ||
                event.clientY < bounds.top ||
                event.clientY > bounds.bottom;

            if (outside) {
                viewer.close();
            }

        });

        /* Restore page when viewer closes */

        viewer.addEventListener("close", () => {

            document.body.style.overflow = "";

            if (viewerImage) {
                viewerImage.removeAttribute("src");
            }

            if (lastArtwork) {

                lastArtwork.focus({
                    preventScroll: true
                });

            }

        });

    }

    /* ==========================================
       EXPANDABLE STORIES
       ========================================== */

    const storyDetails =
        document.querySelectorAll(".story details");

    storyDetails.forEach(details => {

        const summary =
            details.querySelector("summary");

        if (!summary) {
            return;
        }

        details.addEventListener("toggle", () => {

            summary.textContent = details.open
                ? "Close story"
                : "Read my story";

        });

    });

    /* ==========================================
       SUBTLE SCROLL ANIMATIONS
       ========================================== */

    const stories =
        document.querySelectorAll(".story");

    const reducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    if (
        "IntersectionObserver" in window &&
        !reducedMotion
    ) {

        const revealObserver =
            new IntersectionObserver(entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "reveal"
                        );

                        revealObserver.unobserve(
                            entry.target
                        );

                    }

                });

            }, {
                threshold: 0.12
            });

        stories.forEach(story => {

            revealObserver.observe(story);

        });

    }

    /* ==========================================
       ACTIVE CHAPTER NAVIGATION
       ========================================== */

    const chapterLinks =
        document.querySelectorAll(".chapters a");

    const sections =
        document.querySelectorAll(
            "#intro, .story, #favorites"
        );

    function activateChapter(id) {

        chapterLinks.forEach(link => {

            const active =
                link.hash === "#" + id;

            link.classList.toggle(
                "active",
                active
            );

            if (active) {

                link.setAttribute(
                    "aria-current",
                    "location"
                );

            } else {

                link.removeAttribute(
                    "aria-current"
                );

            }

        });

    }

    function updateChapter() {

        const marker =
            window.innerHeight * 0.35;

        let current = "intro";

        sections.forEach(section => {

            const bounds =
                section.getBoundingClientRect();

            if (bounds.top <= marker) {

                current = section.id;

            }

        });

        const nearBottom =
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 30;

        if (nearBottom) {
            current = "favorites";
        }

        activateChapter(current);

    }

    let scrollScheduled = false;

    window.addEventListener("scroll", () => {

        if (!scrollScheduled) {

            scrollScheduled = true;

            window.requestAnimationFrame(() => {

                updateChapter();

                scrollScheduled = false;

            });

        }

    }, {
        passive: true
    });

    window.addEventListener(
        "resize",
        updateChapter
    );

    chapterLinks.forEach(link => {

        link.addEventListener("click", () => {

            activateChapter(
                link.hash.substring(1)
            );

        });

    });

    updateChapter();

});
