
/* =========================================================
   THE JOURNAL — LIFE OUTSIDE THE LINES
   Rebecca Dearry
   Shared Theme System and Interactive Editorial Experience
   ========================================================= */

(function () {

    "use strict";

    const page = document.querySelector(".journal-page");

    if (!page) {
        return;
    }

    /* =====================================================
       01. SHARED LIGHT AND DARK MODE

       Supports the Journal homepage and all individual
       articles, including legacy theme buttons.
       ===================================================== */

    const themeButtons = Array.from(
        document.querySelectorAll(
            "#theme-toggle, #journal-theme-toggle"
        )
    );

    const themeStorageKey = "theme";
    const legacyThemeKey = "journal-theme";

    let currentTheme = "dark";

    function validTheme(theme) {

        return theme === "light" || theme === "dark";

    }

    function getSavedTheme() {

        try {

            const saved = localStorage.getItem(themeStorageKey);

            if (validTheme(saved)) {
                return saved;
            }

            const legacy = localStorage.getItem(legacyThemeKey);

            if (validTheme(legacy)) {
                return legacy;
            }

        } catch (error) {

            // Theme controls remain usable without storage.

        }

        return null;

    }

    function saveTheme(theme) {

        try {

            localStorage.setItem(themeStorageKey, theme);

            localStorage.setItem(legacyThemeKey, theme);

        } catch (error) {

            // Keep the current theme even if storage is blocked.

        }

    }

    function applyJournalTheme(theme, persist = true) {

        if (!validTheme(theme)) {
            theme = "dark";
        }

        currentTheme = theme;

        const isLight = theme === "light";

        document.body.classList.toggle(
            "light-mode",
            isLight
        );

        document.body.classList.toggle(
            "dark-mode",
            !isLight
        );

        document.documentElement.classList.toggle(
            "light-mode",
            isLight
        );

        document.documentElement.classList.toggle(
            "dark-mode",
            !isLight
        );

        document.documentElement.setAttribute(
            "data-theme",
            theme
        );

        document.documentElement.style.colorScheme = theme;

        themeButtons.forEach(function (button) {

            const nextTheme = isLight
                ? "Switch to dark mode"
                : "Switch to light mode";

            button.textContent = isLight ? "☾" : "☀";

            button.setAttribute(
                "aria-label",
                nextTheme
            );

            button.setAttribute(
                "aria-pressed",
                String(isLight)
            );

            button.title = nextTheme;

        });

        if (persist) {
            saveTheme(theme);
        }

    }

    function initializeTheme() {

        const savedTheme = getSavedTheme();

        if (savedTheme) {

            applyJournalTheme(savedTheme);

        } else {

            const initialTheme =
                document.body.classList.contains("light-mode")
                    ? "light"
                    : "dark";

            applyJournalTheme(initialTheme);

        }

    }

    /*
       Capture theme-button clicks before older handlers.
       This prevents Entry 001 and main.js from toggling
       the theme a second time.
    */

    document.addEventListener(

        "click",

        function (event) {

            if (!(event.target instanceof Element)) {
                return;
            }

            const button = event.target.closest(
                "#theme-toggle, #journal-theme-toggle"
            );

            if (!button) {
                return;
            }

            event.preventDefault();
            event.stopImmediatePropagation();

            const newTheme =
                currentTheme === "light"
                    ? "dark"
                    : "light";

            applyJournalTheme(newTheme);

        },

        true

    );

    /*
       Synchronize the theme between browser tabs.
    */

    window.addEventListener(

        "storage",

        function (event) {

            if (
                event.key === themeStorageKey ||
                event.key === null
            ) {

                const savedTheme = getSavedTheme();

                if (savedTheme) {

                    applyJournalTheme(savedTheme, false);

                }

            }

        }

    );

    initializeTheme();


    /* =====================================================
       02. ELEMENTS AND MOTION PREFERENCES
       ===================================================== */

    const revealElements = Array.from(
        page.querySelectorAll(".journal-reveal")
    );

    const topicCards = Array.from(
        page.querySelectorAll(".journal-topic")
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let revealObserver = null;
    let activeTopic = null;
    let highlightTimer = null;


    /* =====================================================
       03. EDITORIAL SCROLL ANIMATIONS
       ===================================================== */

    function revealAll() {

        revealElements.forEach(function (element) {

            element.classList.add("is-visible");

        });

    }

    function initializeReveals() {

        if (revealObserver) {

            revealObserver.disconnect();

            revealObserver = null;

        }

        page.classList.remove("journal-motion-ready");

        if (
            reducedMotion.matches ||
            !("IntersectionObserver" in window)
        ) {

            revealAll();

            return;

        }

        try {

            revealObserver = new IntersectionObserver(

                function (entries) {

                    entries.forEach(function (entry) {

                        if (entry.isIntersecting) {

                            entry.target.classList.add(
                                "is-visible"
                            );

                            if (revealObserver) {

                                revealObserver.unobserve(
                                    entry.target
                                );

                            }

                        }

                    });

                },

                {
                    root: null,
                    rootMargin: "0px",
                    threshold: 0.01
                }

            );

            revealElements.forEach(function (element) {

                const bounds = element.getBoundingClientRect();

                const alreadyVisible =
                    bounds.top < window.innerHeight &&
                    bounds.bottom > 0;

                const alreadyPassed =
                    bounds.bottom <= 0;

                if (alreadyVisible || alreadyPassed) {

                    element.classList.add("is-visible");

                } else if (
                    !element.classList.contains("is-visible")
                ) {

                    revealObserver.observe(element);

                }

            });

            page.classList.add("journal-motion-ready");

        } catch (error) {

            page.classList.remove("journal-motion-ready");

            revealAll();

            console.warn(
                "Journal animations are unavailable.",
                error
            );

        }

    }


    /* =====================================================
       04. MOBILE TOUCH INTERACTIONS
       ===================================================== */

    function clearTopicHighlight() {

        topicCards.forEach(function (card) {

            card.classList.remove("is-highlighted");

        });

        activeTopic = null;

        if (highlightTimer) {

            window.clearTimeout(highlightTimer);

            highlightTimer = null;

        }

    }

    function highlightTopic(card) {

        clearTopicHighlight();

        if (reducedMotion.matches) {
            return;
        }

        activeTopic = card;

        card.classList.add("is-highlighted");

        highlightTimer = window.setTimeout(

            function () {

                if (activeTopic === card) {

                    clearTopicHighlight();

                }

            },

            1100

        );

    }

    topicCards.forEach(function (card) {

        card.addEventListener(

            "pointerdown",

            function (event) {

                if (
                    event.pointerType === "touch" ||
                    event.pointerType === "pen"
                ) {

                    highlightTopic(card);

                }

            },

            {
                passive: true
            }

        );

        card.addEventListener(

            "pointercancel",

            function () {

                if (activeTopic === card) {

                    clearTopicHighlight();

                }

            }

        );

    });


    /* =====================================================
       05. KEYBOARD ACCESSIBILITY
       ===================================================== */

    page.addEventListener(

        "focusin",

        function (event) {

            if (!(event.target instanceof Element)) {
                return;
            }

            const section = event.target.closest(
                ".journal-reveal"
            );

            if (section) {

                section.classList.add("is-visible");

                if (revealObserver) {

                    revealObserver.unobserve(section);

                }

            }

        }

    );


    /* =====================================================
       06. REDUCED MOTION SUPPORT
       ===================================================== */

    function handleMotionPreferenceChange() {

        clearTopicHighlight();

        initializeReveals();

    }

    if (typeof reducedMotion.addEventListener === "function") {

        reducedMotion.addEventListener(

            "change",

            handleMotionPreferenceChange

        );

    } else if (
        typeof reducedMotion.addListener === "function"
    ) {

        reducedMotion.addListener(
            handleMotionPreferenceChange
        );

    }


    /* =====================================================
       07. ANCHOR NAVIGATION
       ===================================================== */

    function revealAnchorDestination() {

        if (!window.location.hash) {
            return;
        }

        let destinationId;

        try {

            destinationId = decodeURIComponent(
                window.location.hash.substring(1)
            );

        } catch (error) {

            return;

        }

        const destination = document.getElementById(
            destinationId
        );

        if (!destination || !page.contains(destination)) {

            return;

        }

        const section = destination.closest(
            ".journal-reveal"
        );

        if (section) {

            section.classList.add("is-visible");

            if (revealObserver) {

                revealObserver.unobserve(section);

            }

        }

    }

    window.addEventListener(

        "hashchange",

        revealAnchorDestination

    );


    /* =====================================================
       08. PAGE RESTORATION

       Keep the selected theme when navigating between
       articles or using the browser's back button.
       ===================================================== */

    window.addEventListener(

        "pageshow",

        function (event) {

            const savedTheme = getSavedTheme();

            if (savedTheme) {

                applyJournalTheme(savedTheme, false);

            }

            if (event.persisted) {

                clearTopicHighlight();

                initializeReveals();

                revealAnchorDestination();

            }

        }

    );


    /* =====================================================
       09. CLEANUP
       ===================================================== */

    document.addEventListener(

        "visibilitychange",

        function () {

            if (document.hidden) {

                clearTopicHighlight();

            } else {

                const savedTheme = getSavedTheme();

                if (savedTheme) {

                    applyJournalTheme(savedTheme, false);

                }

            }

        }

    );


    /* =====================================================
       10. INITIALIZE JOURNAL
       ===================================================== */

    initializeReveals();

    revealAnchorDestination();

    console.info(

        "The Journal — Life Outside the Lines | Initialized"

    );

    console.info(

        "Journal shared theme system | " + currentTheme

    );

})();
