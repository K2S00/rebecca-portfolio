# Project Stardust: handoff

Last updated: December 23, 2026

## Status

| Step | State | Branch | Code commit |
| --- | --- | --- | --- |
| 1. Foundation | Pushed, not merged | `stardust-step-1-foundation` | `fe76175` |
| 2. Living base | In independent review, not merged | `stardust-step-2-living-base` | `aa014f6e4c8c925f0ebaf53f89062c7fb806c146` |
| 3. Encounters | Not started, needs Becks's go-ahead | | |
| 4. Final analysis | Not started | | |

Step 2 is built on top of Step 1, so its branch contains both. The code ChatGPT inspected first was `6e46bb5`. Code changes since: `872e64f` closes open flights on the boards when ships are cleared by a resize, reduced motion or an abort, and `aa014f6` speeds up the story clock.

**Do not merge into `main` or deploy until Becks approves.** `main` is still at `0b08b4d`.

## Before merging

- [ ] Independent review of commits `872e64f` and `aa014f6`
- [ ] Real Spotify playback in a real browser, on desktop and iPhone:
  - music plays from the B-Side
  - it moves to the next track by itself
  - it keeps playing through Stardust activation, intro skip, side switch, Pause Motion and Abort Mission
  - the desktop boombox floats and docks correctly
- [ ] Becks's final approval

Automated tests used a stand-in player, because the test browser blocks Spotify. The stand-in was never reloaded, removed or interrupted. Real playback is still unverified.

On phones, the floating player is hidden while Stardust is active. `main` does the same.

## Files

| File | Purpose |
| --- | --- |
| `stardust-prototype.html` | The page: journal, intro, original ship art, comms engine |
| `js/stardust-operations.js` | Shared event records, schematic stages, ship layer, radar contacts |
| `js/stardust-base.js` | Conversation order, operations desk, faults, hangar camera |
| `js/stardust-script.js` | 35 of the 48 Phase A transmissions, and the conversation list |
| `css/stardust-operations.css` | All new styles |

New names start with `sd-ops-`. Add `?sd-test` to the page address to show TEST NEXT and run the story clock five times faster. Visitors never see it.

## Decisions

- **Story clock:** schematic stages at 0:00, 0:20, 0:40, 1:00 and 1:20. Scarif handover at 1:45 and finished analysis at 2:30, both built in Step 4. Becks chose these times on December 23, 2026, because she expects visits of about 3 minutes. A stage can land up to 2 seconds late so the message before it stays readable.
- **Schematic:** never complete before Scarif. It stops at 90 of 96 sections.
- **Combat:** Imperial ships appear only on a labeled remote feed, never over Yavin IV.
- **Ships:** only the original X-wing and TIE fighter fly. Their `drawShip()` code is unchanged from `f3327ff` and `e94736c`.
- **Journal paper:** 80% opaque on desktop, solid on phones. Text is always 100%.
- **Shared events:** a flight is announced only if its ships really launched.
- **Speakers:** living characters who are part of the Rebellion at that moment. The exclusion list from the original handoff applies. Kleya, Vel and Wilmon may speak in both phases.
- **Krennic's message:** credited to an unnamed Imperial relay.
- **Intro:** timing, text and audio unchanged. No new sound button.

## Do not change without evidence of a regression and Becks's approval

Spotify, the B-Side player, Living Zine, navigation, journal text, the cinematic intro, the original ship art and theme controls.

## Step 3 guardrails

- Nothing fades during combat. The radar stays crisp and fully visible.
- A side-by-side ship comparison must be approved before any new ship class is added.
- No new sounds without approval.
- The Ghost and other film ships need artwork from Becks.

## Known and accepted

- Pink sender names score 4.36 against a 4.5 contrast target. This is the existing brand pink.
- At 1280 x 720, the longest messages can need up to 24 px of scrolling in the right column.

## Open question for Becks

- The lightsaber sound plays when switching sides in Stardust, as it does on `main`. Keep it?
