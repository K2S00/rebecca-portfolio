(() => {
    "use strict";

    const body = document.body;
    const path = location.pathname;

    const isJournal =
        /journal-\d+\.html$/i.test(path) ||
        /stardust-prototype\.html$/i.test(path) ||
        body.classList.contains("journal-body") ||
        body.classList.contains("lz-six");

    if (!isJournal ||
        body.classList.contains("lz-enabled")) return;

    const isStardust = /stardust-prototype/i.test(path);

    const article =
        document.querySelector(".journal-full-article") ||
        document.querySelector(".lz-six-panel") ||
        (isStardust
            ? document.querySelector(".journal-shell")
            : document.querySelector(".journal-page"));

    if (!article) return;

    const images = ["photo-1.jpg","photo-2.jpg","photo-3.jpg","photo-4.jpg","photo-5.jpg","photo-6.jpg"].map(
        name => "images/living-zine/" + name
    );

    body.classList.add("lz-enabled");

    function element(tag, cls) {
        const el = document.createElement(tag);
        el.className = cls;
        return el;
    }

    const backdrop = element("div","lz-backdrop");
    const props = element("div","lz-props");
    const mobile = element("div","lz-mobile");
    const controls = element("div","lz-controls");
    const status = element("div","lz-status");

    [backdrop,props,mobile].forEach(
        el => el.setAttribute("aria-hidden","true")
    );

    body.prepend(backdrop,props);
    article.prepend(controls,mobile);

    const coffee = element("div","lz-coffee");

    if (true) props.append(coffee);

    const reduced = matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let speed = 1;
    let stacks = [];
    let clock = 0;
    let previous = 0;

    function shuffle(values) {
        const a = [...values];

        for (let i = a.length-1; i>0; i--) {
            const j = Math.floor(Math.random()*(i+1));
            [a[i],a[j]] = [a[j],a[i]];
        }

        return a;
    }

    function buildStacks() {
        stacks.forEach(st => st.el.remove());
        stacks = [];
        clock = 0;
        previous = 0;

        const order = shuffle([0,1,2,3,4,5]);

        [props,mobile].forEach((host,h) => {
            const arrangement = h
                ? shuffle(order)
                : order;

            for (let i=0; i<(h?2:4); i++) {
                const el = element(
                    "div",
                    "lz-stack " +
                    (i%2?"right":"left") +
                    (i>1?" lower":"")
                );

                host.append(el);

                const cards = [];

                const indexes = i<2
                    ? arrangement.slice(i*3,i*3+3)
                    : [
                        arrangement[(i-2)*3+1],
                        arrangement[(i-2)*3+2],
                        arrangement[(i-2)*3]
                    ];

                indexes.forEach((index,j) => {
                    const card = element(
                        "div","lz-card image"
                    );

                    card.style.setProperty(
                        "--r",
                        ([-9,5,-4][j]+(i%2?4:0))+"deg"
                    );

                    card.style.zIndex = 3-j;

                    const img = document.createElement("img");
                    img.src = images[index];
                    img.alt = "";
                    card.append(img);

                    ["first","second"].forEach(side => {
                        card.append(
                            element("span","lz-tape "+side)
                        );
                    });

                    el.append(card);
                    cards.push(card);
                });

                stacks.push({
                    el,
                    cards,
                    index:0,
                    next:[12,38,69,103][i]+h*3,
                    stage:0
                });
            }
        });
    }

    function tick(t) {
        const dt = previous
            ? Math.min(100,t-previous)
            : 0;

        previous = t;

        const blocked =
            body.classList.contains("sd-active") ||
            body.classList.contains("lz-paused") ||
            (reduced.matches &&
                !body.classList.contains("lz-explicit-motion"));

        if (!blocked) {
            clock += dt*speed/1000;

            for (const st of stacks) {
                if (st.index>=st.cards.length-1 ||
                    clock<st.next) continue;

                const c = st.cards[st.index];

                if (st.stage===0) {
                    c.style.setProperty(
                        "--peel",8/speed+"s"
                    );

                    c.classList.add("peeling");
                    st.next = clock+8;
                    st.stage = 1;

                } else if (st.stage===1) {
                    c.style.setProperty(
                        "--fall",13/speed+"s"
                    );

                    c.classList.add("falling");
                    st.next = clock+13;
                    st.stage = 2;

                } else {
                    c.classList.add("gone");
                    st.index++;
                    st.stage = 0;
                    st.next =
                        clock+45+st.index*11+
                        (st.index%2)*19;
                }
            }
        }

        requestAnimationFrame(tick);
    }

    function button(label,action) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.addEventListener("click",action);
        controls.append(b);
        return b;
    }

    function replay() {
        body.classList.add("lz-explicit-motion");
        body.classList.remove("lz-paused");
        pause.textContent = "Pause";

        coffee.style.animation = "none";
        void coffee.offsetWidth;
        coffee.style.animation = "";

        buildStacks();
    }

    function setSpeed(n) {
        speed = n;

        body.style.setProperty(
            "--lz-dry-time",150/n+"s"
        );

        normal.setAttribute(
            "aria-pressed",String(n===1)
        );

        fast.setAttribute(
            "aria-pressed",String(n===4)
        );

        status.textContent = n===4
            ? "Quick preview - 4x aging"
            : "Normal speed - layers slowly reveal themselves";

        replay();
    }

    const normal = button(
        "Normal speed",()=>setSpeed(1)
    );

    const fast = button(
        "4x",()=>setSpeed(4)
    );

    const pause = button("Pause",()=>{
        const paused = body.classList.toggle("lz-paused");

        if (!paused) {
            body.classList.add("lz-explicit-motion");
        }

        pause.textContent = paused?"Resume":"Pause";
    });

    button("Replay",replay);

    // Journal 006 uses its own paper toggle.
    // Existing journals retain their original theme controls.
    if (body.classList.contains("lz-six")) {
        const theme = button("Dark paper",()=>{
            const dark = body.classList.toggle("dark");

            theme.textContent = dark
                ?"Light paper"
                :"Dark paper";

            theme.setAttribute(
                "aria-pressed",String(dark)
            );
        });

        theme.setAttribute("aria-pressed","false");
    }

    const phone = button("Phone layout",()=>{
        const active = body.classList.toggle("lz-phone");

        phone.textContent = active
            ?"Desktop layout"
            :"Phone layout";

        phone.setAttribute(
            "aria-pressed",String(active)
        );
    });

    normal.setAttribute("aria-pressed","true");
    fast.setAttribute("aria-pressed","false");
    phone.setAttribute("aria-pressed","false");

    status.textContent =
        "Normal speed - layers slowly reveal themselves";

    controls.append(status);

    if (reduced.matches) {
        body.classList.add("lz-paused");
        pause.textContent = "Resume";
    }

    // No changes to the Stardust protocol functions.
    // Its existing sd-active class controls suspension.
    buildStacks();
    requestAnimationFrame(tick);
})();