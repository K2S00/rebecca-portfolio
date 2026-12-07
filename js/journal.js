
/* =========================================================
   THE JOURNAL — LIFE OUTSIDE THE LINES
   Becky Dearry
   Interactive Editorial Experience
   ========================================================= */

(function () {

    "use strict";

    const page = document.querySelector(".journal-page");

    if (!page) {
        return;
    }


    /* =====================================================
       01. ELEMENTS AND PREFERENCES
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
       02. EDITORIAL SCROLL ANIMATIONS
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

                            revealObserver.unobserve(
                                entry.target
                            );

                        }

                    });

                },

                {
                    root: null,
                    rootMargin: "0px 0px 0px 0px",
                    threshold: 0.01
                }

            );


            revealElements.forEach(function (element) {

                const bounds =
                    element.getBoundingClientRect();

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
       03. MOBILE TOUCH INTERACTIONS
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
       04. KEYBOARD ACCESSIBILITY
       ===================================================== */

    page.addEventListener(

        "focusin",

        function (event) {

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
       05. REDUCED MOTION SUPPORT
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
       06. ANCHOR NAVIGATION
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

        const destination =
            document.getElementById(destinationId);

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
       07. PAGE RESTORATION
       ===================================================== */

    window.addEventListener(

        "pageshow",

        function (event) {

            if (event.persisted) {

                clearTopicHighlight();
                initializeReveals();
                revealAnchorDestination();

            }

        }

    );


    /* =====================================================
       08. CLEANUP
       ===================================================== */

    document.addEventListener(

        "visibilitychange",

        function () {

            if (document.hidden) {

                clearTopicHighlight();

            }

        }

    );


    /* =====================================================
       09. INITIALIZE JOURNAL
       ===================================================== */

    initializeReveals();

    revealAnchorDestination();

    console.info(
        "The Journal — Life Outside the Lines | Initialized"
    );

})();
