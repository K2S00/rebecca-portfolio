
// ========================================
// REBECCA DEARRY — PERSONAL WEBSITE
// Interactive Features
// ========================================


// 01. HOMEPAGE AND NAVIGATION MOUSE EFFECTS

const interactiveAreas =
    document.querySelectorAll(".hero, header");

interactiveAreas.forEach((area) => {

    area.addEventListener("pointermove", (event) => {

        if (event.pointerType !== "mouse") return;

        const bounds = area.getBoundingClientRect();

        const x = event.clientX - bounds.left;
        const y = event.clientY - bounds.top;

        area.style.setProperty("--mouse-x", `${x}px`);
        area.style.setProperty("--mouse-y", `${y}px`);

        area.classList.add("spotlight-active");

    });

    area.addEventListener("pointerleave", () => {

        area.classList.remove("spotlight-active");

    });

});


// 02. FULL PAGE RESUME MOUSE EFFECT

const resumePage =
    document.querySelector(".resume-page");

if (resumePage) {

    document.body.classList.add("resume-view");

    function hideResumeSpotlight() {

        document.body.classList.remove(
            "resume-spotlight-active"
        );

    }

    document.addEventListener("pointermove", (event) => {

        if (event.pointerType !== "mouse") {

            hideResumeSpotlight();
            return;

        }

        if (
            event.target instanceof Element &&
            event.target.closest("header")
        ) {

            hideResumeSpotlight();
            return;

        }

        document.body.style.setProperty(
            "--resume-mouse-x",
            `${event.clientX}px`
        );

        document.body.style.setProperty(
            "--resume-mouse-y",
            `${event.clientY}px`
        );

        document.body.classList.add(
            "resume-spotlight-active"
        );

    });

    document.documentElement.addEventListener(
        "pointerleave",
        hideResumeSpotlight
    );

    window.addEventListener(
        "blur",
        hideResumeSpotlight
    );

}


// 03. LIGHT AND DARK MODE

const themeToggle =
    document.querySelector("#theme-toggle");

function applyTheme(theme) {

    const isLight = theme === "light";

    document.body.classList.toggle(
        "light-mode",
        isLight
    );

    if (themeToggle) {

        themeToggle.textContent =
            isLight ? "☾" : "☀";

        const nextTheme = isLight
            ? "Switch to dark mode"
            : "Switch to light mode";

        themeToggle.setAttribute(
            "aria-label",
            nextTheme
        );

        themeToggle.title = nextTheme;

    }

}


// 04. REMEMBER THE SELECTED THEME

let savedTheme = "dark";

try {

    savedTheme =
        localStorage.getItem("theme") || "dark";

} catch (error) {

    // Dark mode remains the default.

}

applyTheme(savedTheme);


// 05. THEME BUTTON INTERACTION

if (themeToggle) {

    themeToggle.addEventListener("click", () => {

        const isLight =
            document.body.classList.contains("light-mode");

        const newTheme =
            isLight ? "dark" : "light";

        applyTheme(newTheme);

        try {

            localStorage.setItem("theme", newTheme);

        } catch (error) {

            // Theme still works without browser storage.

        }

    });

}


// 06. MOBILE NAVIGATION

const menuToggle =
    document.querySelector("#menu-toggle");

const mainNav =
    document.querySelector("#main-nav");

const siteHeader =
    document.querySelector("header");

if (menuToggle && mainNav && siteHeader) {

    const compactScreen =
        window.matchMedia("(max-width: 900px)");

    function setMenu(open) {

        mainNav.classList.toggle("is-open", open);

        menuToggle.setAttribute(
            "aria-expanded",
            String(open)
        );

        menuToggle.setAttribute(
            "aria-label",
            open
                ? "Close navigation"
                : "Open navigation"
        );

    }

    menuToggle.addEventListener("click", () => {

        const isOpen =
            menuToggle.getAttribute("aria-expanded")
                === "true";

        setMenu(!isOpen);

    });

    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            mainNav.classList.contains("is-open")
        ) {

            setMenu(false);
            menuToggle.focus();

        }

    });

    document.addEventListener("click", (event) => {

        if (!siteHeader.contains(event.target)) {

            if (
                mainNav.classList.contains("is-open") &&
                mainNav.contains(document.activeElement)
            ) {

                menuToggle.focus();

            }

            setMenu(false);

        }

    });

    mainNav.addEventListener("click", (event) => {

        if (
            event.target instanceof Element &&
            event.target.closest("a")
        ) {

            setMenu(false);

        }

    });

    compactScreen.addEventListener("change", () => {

        if (
            compactScreen.matches &&
            mainNav.contains(document.activeElement)
        ) {

            menuToggle.focus();

        }

        setMenu(false);

    });

    siteHeader.classList.add("nav-enhanced");

    setMenu(false);

}


// 07. RESUME DOWNLOAD AND PRINT BUTTONS

const resumeHeading =
    document.querySelector(".resume-heading");

if (
    resumeHeading &&
    !document.querySelector("#resume-actions")
) {

    const resumeActions =
        document.createElement("div");

    resumeActions.id = "resume-actions";
    resumeActions.className = "buttons";


    // DOWNLOAD PDF BUTTON

    const downloadButton =
        document.createElement("a");

    downloadButton.className =
        "button primary-button";

    downloadButton.href =
        "assets/documents/Rebecca_Dearry_Master_Resume.pdf";

    downloadButton.download =
        "Rebecca_Dearry_Master_Resume.pdf";

    downloadButton.textContent =
        "↓ Download Résumé (PDF)";

    downloadButton.title =
        "Download Rebecca Dearry's professional résumé";


    // PRINT RESUME BUTTON

    const printButton =
        document.createElement("button");

    printButton.type = "button";

    printButton.className =
        "button primary-button";

    printButton.textContent =
        "Print Résumé";

    printButton.title =
        "Open printer-friendly résumé";

    printButton.addEventListener("click", () => {

        window.print();

    });


    // ADD BOTH BUTTONS

    resumeActions.appendChild(downloadButton);
    resumeActions.appendChild(printButton);

    resumeHeading.appendChild(resumeActions);

}


// ========================================
// 08. GLOBAL INTELLECTUAL PROPERTY FOOTER
// ========================================

function addIntellectualPropertyFooter() {

    if (document.querySelector(".ip-footer")) {

        return;

    }

    const ipFooter =
        document.createElement("footer");

    ipFooter.className = "ip-footer";

    ipFooter.setAttribute(
        "aria-label",
        "Intellectual property notice"
    );

    ipFooter.innerHTML = `

        <div class="ip-footer-content">

            <a class="ip-footer-title"
               href="intellectual-property.html">

                Intellectual Property &amp;
                Independent Development Notice

            </a>

            <p class="ip-footer-description">

                Original projects, designs, software,
                and product development materials
                are protected to the extent permitted
                by applicable intellectual property laws.

            </p>

            <p class="ip-footer-copyright">

                &copy; 2026 Rebecca Dearry.
                All rights reserved.

            </p>

        </div>

    `;

    document.body.appendChild(ipFooter);

}


// ========================================
// 09. INDIVIDUAL PROJECT OWNERSHIP NOTICES
// ========================================

function addProjectOwnershipNotices() {

    const projects = document.querySelectorAll(
        "article.p-project"
    );

    projects.forEach((project) => {

        // Remove previous ownership notices so
        // every project has exactly one notice.

        project.querySelectorAll(
            ".project-ownership"
        ).forEach((notice) => {

            notice.remove();

        });


        // Additional wording for commercial projects.

        const commercialProject =
            project.id === "little-companion" ||
            project.id === "pino";


        // Create the ownership notice.

        const ownershipNotice =
            document.createElement("aside");

        ownershipNotice.className =
            "project-ownership";

        ownershipNotice.setAttribute(
            "aria-label",
            "Project ownership and intellectual property"
        );

        ownershipNotice.innerHTML = `

            <p class="project-ownership-label">

                Independent Development / 2026

            </p>

            <p>

                <strong>Rebecca Dearry, RN</strong><br>

                Independent, AI-assisted development.

            </p>

            <p>

                Rights reserved in original materials
                to the extent legally held. Public
                demonstration does not grant a license
                to protected materials. Third-party
                rights remain unaffected.

            </p>

            ${commercialProject ? `

                <p>

                    Additional nonpublic technical
                    specifications, implementation
                    strategies and product development
                    materials may be available under
                    a separate written non-disclosure
                    and non-use agreement.

                </p>

            ` : ""}

            <p>

                &copy; 2026 Rebecca Dearry.
                All rights reserved.

            </p>

            <p>

                <a href="intellectual-property.html">

                    Intellectual Property &amp;
                    Independent Development Notice

                </a>

            </p>

        `;


        project.appendChild(ownershipNotice);

    });

}


// ========================================
// 10. INITIALIZE INTELLECTUAL PROPERTY
// FEATURES
// ========================================

function initializeIntellectualProperty() {

    addIntellectualPropertyFooter();

    addProjectOwnershipNotices();

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeIntellectualProperty,
        { once: true }
    );

} else {

    initializeIntellectualProperty();

}


// ========================================
// END OF INTERACTIVE FEATURES
// ========================================
