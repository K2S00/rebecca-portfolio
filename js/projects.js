/* ======================================================
   REBECCA DEARRY — THE INVENTOR'S MIND
   Projects & Portfolio
   Interactive functionality
   ====================================================== */

(function () {

    "use strict";

    function initializePortfolio() {

        const page = document.querySelector(".p-page");

        if (!page) return;

        initializeProjectDemos();
        initializeImageGallery();

    }


    /* ==================================================
       01. APPROVED APPLICATION LINKS
       ================================================== */

    const approvedApplications = new Set([

        "https://chronic-care-companion-demo.rdearry.workers.dev/",

        "https://health-companion.rdearry.workers.dev/",

        "https://clinical-learning-studio.rdearry.workers.dev/",

        "https://odd-bonus-1863.rdearry.workers.dev/",

        "https://bitter-heart-b136.rdearry.workers.dev/",

        "https://billowing-voice-efc1.rdearry.workers.dev/",

        "https://polished-frost-c050.rdearry.workers.dev/"

    ]);


    /* ==================================================
       02. INTERACTIVE PROJECT DEMONSTRATIONS
       ================================================== */

    function initializeProjectDemos() {

        const buttons = document.querySelectorAll(
            ".p-demo-button"
        );

        buttons.forEach(function (button) {

            const url = button.dataset.url;

            const containerId = button.getAttribute(
                "aria-controls"
            );

            const container = document.getElementById(
                containerId
            );

            if (!container || !approvedApplications.has(url)) {
                return;
            }

            const project = button.closest(".p-project");

            const heading = project
                ? project.querySelector("h2")
                : null;

            const projectName = heading
                ? heading.textContent.trim()
                : "Project";

            button.hidden = false;

            button.setAttribute("aria-expanded", "false");

            button.textContent = "Interactive demonstration";

            button.addEventListener("click", function () {

                const isOpen =
                    button.getAttribute("aria-expanded") === "true";

                if (isOpen) {

                    closeDemo(button, container);

                } else {

                    openDemo(
                        button,
                        container,
                        url,
                        projectName
                    );

                }

            });

        });

    }


    /* ==================================================
       03. OPEN AN EMBEDDED APPLICATION
       ================================================== */

    function openDemo(
        button,
        container,
        url,
        projectName
    ) {

        container.replaceChildren();

        const toolbar = document.createElement("div");

        toolbar.className = "p-demo-toolbar";


        const heading = document.createElement("strong");

        heading.textContent =
            projectName + " — Live Demonstration";


        const externalLink = document.createElement("a");

        externalLink.href = url;

        externalLink.target = "_blank";

        externalLink.rel = "noopener noreferrer";

        externalLink.textContent =
            "Open full application ↗";


        toolbar.appendChild(heading);

        toolbar.appendChild(externalLink);


        /* Helpful information for embedded applications */

        const instructions = document.createElement("p");

        instructions.className = "p-demo-message";

        instructions.textContent =
            "Explore the application below. For the best " +
            "experience, particularly on mobile devices, " +
            "you may prefer to open the full application " +
            "in a separate browser tab. Use sample information only.";


        /* Create the embedded application on demand */

        const frame = document.createElement("iframe");

        frame.title = projectName + " interactive demonstration";

        frame.setAttribute(
            "sandbox",
            "allow-scripts allow-same-origin allow-forms"
        );

        frame.setAttribute("allowfullscreen", "");

        frame.referrerPolicy = "no-referrer";

        frame.src = url;


        /* Permanent fallback instructions */

        const fallback = document.createElement("p");

        fallback.className = "p-demo-status";

        fallback.textContent =
            "If the application does not appear, your browser " +
            "or the application may restrict embedded content. " +
            "Use the full application link above. Embedded " +
            "sessions may not share saved progress with the " +
            "standalone application. Closing this demonstration " +
            "will end the embedded session.";


        container.appendChild(toolbar);

        container.appendChild(instructions);

        container.appendChild(frame);

        container.appendChild(fallback);

        container.hidden = false;

        button.setAttribute("aria-expanded", "true");

        button.textContent = "Close demonstration";


        /* Allow visitors to see the demonstration */

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        container.scrollIntoView({

            behavior: reducedMotion ? "auto" : "smooth",

            block: "nearest"

        });

    }


    /* ==================================================
       04. CLOSE AN EMBEDDED APPLICATION
       ================================================== */

    function closeDemo(button, container) {

        /* Removing the iframe stops the embedded session
           and releases its browser resources. */

        container.replaceChildren();

        container.hidden = true;

        button.setAttribute("aria-expanded", "false");

        button.textContent = "Interactive demonstration";

        button.focus({

            preventScroll: true

        });

    }


    /* ==================================================
       05. NEON MERIDIAN IMAGE GALLERY
       ================================================== */

    function initializeImageGallery() {

        const dialog = document.getElementById(
            "p-lightbox"
        );

        const previewImage = document.getElementById(
            "p-lightbox-image"
        );

        const previewCaption = document.getElementById(
            "p-lightbox-caption"
        );

        const closeButton = document.querySelector(
            ".p-lightbox-close"
        );

        const galleryLinks = document.querySelectorAll(
            ".p-gallery-image"
        );


        /* Older browsers retain normal image links. */

        if (

            !dialog ||

            !previewImage ||

            !previewCaption ||

            !closeButton ||

            typeof dialog.showModal !== "function"

        ) {

            return;

        }


        let previousFocus = null;

        let previousOverflow = "";


        galleryLinks.forEach(function (link) {

            link.addEventListener("click", function (event) {

                /* Preserve normal browser shortcuts. */

                if (

                    event.ctrlKey ||

                    event.metaKey ||

                    event.shiftKey ||

                    event.altKey

                ) {

                    return;

                }

                const originalImage = link.querySelector("img");

                if (!originalImage || dialog.open) return;

                event.preventDefault();


                const figure = link.closest("figure");

                const caption = figure
                    ? figure.querySelector("figcaption")
                    : null;


                previousFocus = link;

                previewImage.src = link.href;

                previewImage.alt = originalImage.alt;

                previewCaption.textContent = caption
                    ? caption.textContent.trim()
                    : originalImage.alt;


                previousOverflow = document.body.style.overflow;

                dialog.showModal();

                document.body.style.overflow = "hidden";

                closeButton.focus();

            });

        });


        /* Close with the X button */

        closeButton.addEventListener("click", function () {

            dialog.close();

        });


        /* Close by clicking outside the image viewer */

        dialog.addEventListener("click", function (event) {

            if (event.target !== dialog) return;

            const bounds = dialog.getBoundingClientRect();

            const outside =

                event.clientX < bounds.left ||

                event.clientX > bounds.right ||

                event.clientY < bounds.top ||

                event.clientY > bounds.bottom;

            if (outside) {

                dialog.close();

            }

        });


        /* Restore normal page behavior after closing.
           This also handles the Escape key. */

        dialog.addEventListener("close", function () {

            document.body.style.overflow = previousOverflow;

            previewImage.removeAttribute("src");

            previewImage.alt = "";

            previewCaption.textContent = "";

            if (previousFocus) {

                previousFocus.focus({

                    preventScroll: true

                });

            }

            previousFocus = null;

        });

    }


    /* ==================================================
       06. INITIALIZE WHEN THE DOCUMENT IS READY
       ================================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializePortfolio,

            { once: true }

        );

    } else {

        initializePortfolio();

    }

})();