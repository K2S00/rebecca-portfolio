
// ==========================================
// REBECCA DEARRY — ABOUT ME INTERACTIONS
// ==========================================

(() => {

    const page = document.querySelector('.about-page');

    if (!page) return;

    const stories = [
        ...page.querySelectorAll('details.about-story')
    ];

    const expand = page.querySelector('#about-expand');

    // 01. UPDATE EXPAND ALL BUTTON

    const update = () => {

        const allOpen = stories.every(story => story.open);

        expand.textContent = allOpen
            ? 'Collapse all −'
            : 'Expand all ＋';
    };

    // 02. EXPAND OR COLLAPSE ALL STORIES

    expand.hidden = false;

    expand.addEventListener('click', () => {

        const open = !stories.every(story => story.open);

        stories.forEach(story => {
            story.open = open;
        });

        update();
    });

    // 03. TRACK INDIVIDUAL STORIES

    stories.forEach(story => {

        story.addEventListener('toggle', update);

    });

    // 04. INTERACTIVE TABLE OF CONTENTS

    page.querySelectorAll('.about-index a').forEach(link => {

        link.addEventListener('click', () => {

            const story = document.getElementById(
                link.hash.slice(1)
            );

            if (story) {
                story.open = true;
            }

        });

    });

    // 05. DIRECT LINKS TO INDIVIDUAL STORIES

    const linkedStory = document.getElementById(
        location.hash.slice(1)
    );

    if (stories.includes(linkedStory)) {

        linkedStory.open = true;

    }

    // 06. SUBTLE MOUSE-RESPONSIVE BACKGROUND

    const supportsMouse = window.matchMedia(
        '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    ).matches;

    if (supportsMouse) {

        page.addEventListener('pointermove', event => {

            if (event.pointerType !== 'mouse') return;

            page.style.setProperty(
                '--about-x',
                `${event.clientX}px`
            );

            page.style.setProperty(
                '--about-y',
                `${event.clientY}px`
            );

            page.classList.add('about-glow');

        });

        page.addEventListener('pointerleave', () => {

            page.classList.remove('about-glow');

        });

    }

    update();

})();
