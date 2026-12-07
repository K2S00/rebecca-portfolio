
/* =========================================================
   CONTACT — IN FULL BLOOM
   Rebecca Dearry, RN

   Living Typography
   Organic Watercolor Animation
   ========================================================= */

(function () {

    "use strict";

    const page = document.querySelector(".contact-page");

    if (!page) return;

    const stage = page.querySelector(".contact-stage");
    const artwork = page.querySelector(".contact-artwork");
    const growth = page.querySelector(".contact-growth");
    const name = page.querySelector(".contact-name");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (!stage || !artwork || !growth || !name) return;

    const SVG_NS = "http://www.w3.org/2000/svg";

    const duration = 4800;

    let started = false;
    let finished = false;
    let frameId = null;
    let loadingTimer = null;

    let layers = [];
    let branches = [];
    let startTime = null;
    let origin = null;


    /* =====================================================
       01. ANIMATION UTILITIES
       ===================================================== */

    function clamp(value, min, max) {

        return Math.max(min, Math.min(max, value));

    }

    function progress(time, delay, length) {

        return clamp(
            (time - delay) / length,
            0,
            1
        );

    }

    function ease(value) {

        return value * value * (3 - 2 * value);

    }

    function easeOut(value) {

        return 1 - Math.pow(1 - value, 3);

    }

    function svgElement(tag, attributes) {

        const element = document.createElementNS(
            SVG_NS,
            tag
        );

        Object.entries(attributes).forEach(
            function ([key, value]) {

                element.setAttribute(key, value);

            }
        );

        return element;

    }


    /* =====================================================
       02. ORIGINAL PAINTING — FLOWER POSITIONS
       ===================================================== */

    /*
       Coordinates correspond to regions in the original
       watercolor painting.

       The painting itself is never modified.
    */

    const blooms = [

        {
            x: 0.14,
            y: 0.28,
            radius: 0.20,
            delay: 850
        },

        {
            x: 0.43,
            y: 0.09,
            radius: 0.13,
            delay: 1350
        },

        {
            x: 0.27,
            y: 0.65,
            radius: 0.13,
            delay: 1550
        },

        {
            x: 0.77,
            y: 0.64,
            radius: 0.19,
            delay: 1050
        },

        {
            x: 0.85,
            y: 0.39,
            radius: 0.15,
            delay: 1450
        },

        {
            x: 0.84,
            y: 0.12,
            radius: 0.11,
            delay: 1750
        },

        {
            x: 0.51,
            y: 0.89,
            radius: 0.13,
            delay: 2000
        }

    ];


    /* =====================================================
       03. LOCATE THE PAINTING WITHIN EACH LAYER
       ===================================================== */

    function getImageGeometry(element, image) {

        const bounds = element.getBoundingClientRect();
        const style = getComputedStyle(element);

        const width = bounds.width;
        const height = bounds.height;

        const imageRatio =
            image.naturalWidth / image.naturalHeight;

        let imageWidth;
        let imageHeight;

        const size = style.backgroundSize;

        if (size === "contain" || size === "cover") {

            const scale = size === "contain"

                ? Math.min(
                    width / image.naturalWidth,
                    height / image.naturalHeight
                )

                : Math.max(
                    width / image.naturalWidth,
                    height / image.naturalHeight
                );

            imageWidth = image.naturalWidth * scale;
            imageHeight = image.naturalHeight * scale;

        } else if (size.startsWith("auto")) {

            const heightValue = size.split(/\s+/)[1];

            imageHeight = heightValue &&
                          heightValue.endsWith("%")

                ? height * parseFloat(heightValue) / 100

                : height;

            imageWidth = imageHeight * imageRatio;

        } else {

            imageWidth = width;
            imageHeight = width / imageRatio;

        }


        function positionOffset(value, available) {

            if (value === "left" || value === "top") {
                return 0;
            }

            if (value === "right" || value === "bottom") {
                return available;
            }

            if (value === "center") {
                return available / 2;
            }

            if (value.endsWith("%")) {
                return available * parseFloat(value) / 100;
            }

            return parseFloat(value) || 0;

        }

        const positionX = positionOffset(
            style.backgroundPositionX,
            width - imageWidth
        );

        const positionY = positionOffset(
            style.backgroundPositionY,
            height - imageHeight
        );

        return {

            left: bounds.left + positionX,

            top: bounds.top + positionY,

            width: imageWidth,

            height: imageHeight,

            bounds: bounds

        };

    }


    /* =====================================================
       04. CREATE INDEPENDENT WATERCOLOR REVEAL LAYERS
       ===================================================== */

    function createLayers(image) {

        const elements = Array.from(
            artwork.children
        ).filter(function (element) {

            return getComputedStyle(element).display
                !== "none";

        });

        elements.forEach(function (element) {

            const geometry = getImageGeometry(
                element,
                image
            );

            const wrapper = document.createElement("div");

            wrapper.className = "contact-bloom-layer";

            Object.assign(wrapper.style, {

                position: "absolute",

                inset: "0",

                pointerEvents: "none",

                overflow: "hidden"

            });

            element.parentNode.insertBefore(
                wrapper,
                element
            );

            wrapper.appendChild(element);

            const wrapperBounds =
                wrapper.getBoundingClientRect();

            const flowers = blooms.map(function (flower) {

                return {

                    x: geometry.left +
                       geometry.width * flower.x -
                       wrapperBounds.left,

                    y: geometry.top +
                       geometry.height * flower.y -
                       wrapperBounds.top,

                    radius:
                        geometry.width * flower.radius,

                    delay: flower.delay

                };

            }).filter(function (flower) {

                return (

                    flower.x >= -flower.radius * 0.25 &&

                    flower.x <=
                        wrapperBounds.width +
                        flower.radius * 0.25 &&

                    flower.y >= -flower.radius * 0.25 &&

                    flower.y <=
                        wrapperBounds.height +
                        flower.radius * 0.25

                );

            });

            layers.push({

                element: element,

                wrapper: wrapper,

                bounds: wrapperBounds,

                flowers: flowers

            });

        });

    }


    /* =====================================================
       05. CREATE LIVING BOTANICAL BRANCHES
       ===================================================== */

    function createBranches() {

        const bounds = stage.getBoundingClientRect();
        const nameBounds = name.getBoundingClientRect();

        const width = bounds.width;
        const height = bounds.height;

        origin = {

            x: nameBounds.left +
               nameBounds.width / 2,

            y: nameBounds.top +
               nameBounds.height * 0.75

        };

        growth.setAttribute(
            "viewBox",
            `0 0 ${width} ${height}`
        );

        growth.setAttribute(
            "preserveAspectRatio",
            "none"
        );

        Object.assign(growth.style, {

            top: "0",

            left: "0",

            width: "100%",

            height: "100%",

            maxWidth: "none",

            zIndex: "4",

            opacity: "1",

            pointerEvents: "none"

        });

        growth.replaceChildren();

        const group = svgElement("g", {

            fill: "none",

            "stroke-linecap": "round",

            "stroke-linejoin": "round"

        });

        growth.appendChild(group);

        const candidates = [];

        layers.forEach(function (layer) {

            layer.flowers.forEach(function (flower) {

                const x = layer.bounds.left +
                          flower.x -
                          bounds.left;

                const y = layer.bounds.top +
                          flower.y -
                          bounds.top;

                if (
                    x > 8 &&
                    x < width - 8 &&
                    y > 8 &&
                    y < height - 8
                ) {

                    candidates.push({

                        x: x,

                        y: y,

                        delay: flower.delay

                    });

                }

            });

        });


        /* Limit the number of visible decorative stems. */

        candidates.slice(0, 6).forEach(
            function (flower, index) {

                const isLeft = flower.x < width / 2;

                const direction = isLeft ? -1 : 1;

                const startX =

                    nameBounds.left -
                    bounds.left +

                    nameBounds.width *
                    (isLeft ? 0.08 : 0.92);

                const startY =

                    nameBounds.top -
                    bounds.top +

                    nameBounds.height * 0.78;

                const dx = flower.x - startX;
                const dy = flower.y - startY;

                const curve = `

                    M ${startX} ${startY}

                    C ${startX + direction * 30}
                      ${startY + 24},

                      ${startX + dx * 0.70}
                      ${startY + dy * 0.35},

                      ${flower.x}
                      ${flower.y}

                `;

                const path = svgElement("path", {

                    d: curve,

                    stroke: index % 3 === 0
                        ? "#a08b62"
                        : "#7b876a",

                    "stroke-width": index % 2 === 0
                        ? "1.35"
                        : "0.85",

                    pathLength: "1",

                    "stroke-dasharray": "1 1",

                    "stroke-dashoffset": "1",

                    opacity: "0"

                });

                group.appendChild(path);

                branches.push({

                    path: path,

                    delay: index * 100,

                    length: 1550 + index * 100

                });

            }
        );

    }


    /* =====================================================
       06. SOFT WATERCOLOR PIGMENT MASK
       ===================================================== */

    function pigmentMask(x, y, radius) {

        const innerRadius = radius * 0.47;

        return `radial-gradient(

            circle at ${x}px ${y}px,

            #000 0px,

            #000 ${innerRadius}px,

            rgba(0, 0, 0, 0.55) ${radius * 0.75}px,

            transparent ${radius}px

        )`;

    }


    /* =====================================================
       07. ANIMATE INDIVIDUAL BLOOMS
       ===================================================== */

    function paintFrame(time) {

        layers.forEach(function (layer) {

            const masks = [];

            layer.flowers.forEach(function (flower) {

                const amount = easeOut(

                    progress(
                        time,
                        flower.delay,
                        1900
                    )

                );

                if (amount <= 0) return;

                masks.push(

                    pigmentMask(

                        flower.x,

                        flower.y,

                        Math.max(
                            1,
                            flower.radius * amount
                        )

                    )

                );

            });


            /*
               Finish by spreading a gentle wash from
               the lettering across the whole painting.

               This preserves every detail of the original.
            */

            const finalAmount = ease(

                progress(time, 2300, 2200)

            );

            if (finalAmount > 0) {

                const x = origin.x - layer.bounds.left;

                const y = origin.y - layer.bounds.top;

                const fullRadius = Math.hypot(

                    layer.bounds.width,

                    layer.bounds.height

                ) * 3;

                masks.push(

                    pigmentMask(

                        x,

                        y,

                        Math.max(
                            1,
                            fullRadius * finalAmount
                        )

                    )

                );

            }

            const mask = masks.length

                ? masks.join(", ")

                : "linear-gradient(transparent, transparent)";

            layer.wrapper.style.maskImage = mask;

            layer.wrapper.style.webkitMaskImage = mask;

        });

    }


    /* =====================================================
       08. ANIMATE STEM GROWTH
       ===================================================== */

    function stemFrame(time) {

        branches.forEach(function (branch) {

            const amount = ease(

                progress(
                    time,
                    branch.delay,
                    branch.length
                )

            );

            const appearance = ease(

                progress(
                    time,
                    branch.delay,
                    400
                )

            );

            const disappearance = 1 - ease(

                progress(time, 1800, 1900)

            );

            branch.path.setAttribute(

                "stroke-dashoffset",

                String(1 - amount)

            );

            branch.path.setAttribute(

                "opacity",

                String(

                    appearance *
                    disappearance *
                    0.48

                )

            );

        });

    }


    /* =====================================================
       09. SINGLE ANIMATION LOOP
       ===================================================== */

    function animate(timestamp) {

        if (finished) return;

        if (startTime === null) {

            startTime = timestamp;

        }

        const elapsed = timestamp - startTime;

        paintFrame(elapsed);

        stemFrame(elapsed);

        if (elapsed >= duration) {

            finishAnimation();

            return;

        }

        frameId = requestAnimationFrame(animate);

    }


    /* =====================================================
       10. RESTORE THE ORIGINAL FINISHED PAINTING
       ===================================================== */

    function finishAnimation() {

        if (finished) return;

        finished = true;

        if (frameId !== null) {

            cancelAnimationFrame(frameId);

            frameId = null;

        }

        if (loadingTimer !== null) {

            clearTimeout(loadingTimer);

            loadingTimer = null;

        }

        layers.forEach(function (layer) {

            if (layer.wrapper.parentNode) {

                layer.wrapper.parentNode.insertBefore(

                    layer.element,

                    layer.wrapper

                );

                layer.wrapper.remove();

            }

        });

        layers = [];

        growth.style.opacity = "0";

        artwork.style.removeProperty("visibility");

        page.classList.remove("contact-motion-ready");

        page.classList.add("contact-bloom-complete");

    }


    /* =====================================================
       11. START THE EXPERIENCE
       ===================================================== */

    function beginAnimation(image) {

        if (started || finished) return;

        if (reducedMotion.matches || document.hidden) {

            finishAnimation();

            return;

        }

        started = true;

        clearTimeout(loadingTimer);

        try {

            createLayers(image);

            createBranches();

            /*
               Establish the opening frame before
               showing the decorative artwork.
            */

            paintFrame(0);

            stemFrame(0);

            artwork.style.removeProperty("visibility");

            frameId = requestAnimationFrame(animate);

        } catch (error) {

            console.warn(
                "Botanical animation unavailable.",
                error
            );

            finishAnimation();

        }

    }


    /* =====================================================
       12. PRELOAD WATERCOLOR ART
       ===================================================== */

    function initialize() {

        if (reducedMotion.matches || document.hidden) {

            finishAnimation();

            return;

        }

        artwork.style.visibility = "hidden";

        const image = new Image();

        loadingTimer = setTimeout(

            finishAnimation,

            6000

        );

        image.onload = function () {

            beginAnimation(image);

        };

        image.onerror = function () {

            console.warn(
                "The Contact artwork could not load."
            );

            finishAnimation();

        };

        image.src = new URL(

            "images/contact-botanical.png",

            document.baseURI

        ).href;

        if (
            image.complete &&
            image.naturalWidth > 0
        ) {

            beginAnimation(image);

        }

    }


    /* =====================================================
       13. ACCESSIBILITY AND CLEANUP
       ===================================================== */

    function handleMotionChange(event) {

        if (event.matches) {

            finishAnimation();

        }

    }

    if (reducedMotion.addEventListener) {

        reducedMotion.addEventListener(

            "change",

            handleMotionChange

        );

    } else if (reducedMotion.addListener) {

        reducedMotion.addListener(

            handleMotionChange

        );

    }

    document.addEventListener(

        "visibilitychange",

        function () {

            if (document.hidden) {

                finishAnimation();

            }

        }

    );

    window.addEventListener(

        "pagehide",

        finishAnimation

    );

    window.addEventListener(

        "pageshow",

        function (event) {

            if (event.persisted) {

                finishAnimation();

            }

        }

    );

    /*
       If the viewport changes during the animation,
       finish gracefully rather than misalign the art.
    */

    window.addEventListener(

        "resize",

        function () {

            if (started && !finished) {

                finishAnimation();

            }

        },

        { passive: true }

    );


    /* =====================================================
       14. INITIALIZE
       ===================================================== */

    initialize();

    console.info(

        "Contact — In Full Bloom | Initialized"

    );

})();
