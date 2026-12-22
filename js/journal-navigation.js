(() => {
    "use strict";

    const header = document.getElementById(
        "journal-portfolio-header"
    );

    if (!header) return;

    const button = header.querySelector(
        ".journal-menu-toggle"
    );

    const nav = document.getElementById(
        "journal-portfolio-nav"
    );

    if (!button || !nav) return;

    function setMenu(open) {
        nav.classList.toggle("is-open", open);
        button.setAttribute("aria-expanded", String(open));
        button.setAttribute(
            "aria-label",
            open ? "Close navigation" : "Open navigation"
        );
    }

    button.addEventListener("click", () => {
        setMenu(button.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" &&
            nav.classList.contains("is-open")) {
            setMenu(false);
            button.focus();
        }
    });

    document.addEventListener("click", (event) => {
        if (!header.contains(event.target)) {
            setMenu(false);
        }
    });

    nav.addEventListener("click", (event) => {
        if (event.target.closest("a")) {
            setMenu(false);
        }
    });

    window.matchMedia("(max-width: 900px)")
        .addEventListener("change", () => setMenu(false));

    // Close the menu whenever Stardust enters its mission.
    const observer = new MutationObserver(() => {
        if (document.body.classList.contains("sd-active")) {
            setMenu(false);
        }
    });

    observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"]
    });

    header.classList.add("nav-ready");
    setMenu(false);
})();