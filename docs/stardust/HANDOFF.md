# Project Stardust: handoff

Last updated: December 24, 2026

## Status

| Step | State | Branch | Code commit |
| --- | --- | --- | --- |
| 1. Foundation | Pushed, not merged | `stardust-step-1-foundation` | `fe76175` |
| 2. Living base | In independent review, not merged | `stardust-step-2-living-base` | `aa014f6e4c8c925f0ebaf53f89062c7fb806c146` |
| 3. Encounters | Not started, needs Becks's go-ahead | | |
| 4. Final analysis | Not started | | |

Step 2 is built on top of Step 1, so its branch contains both. The code ChatGPT inspected first was `6e46bb5`. Code changes since: `872e64f` closes open flights on the boards when ships are cleared by a resize, reduced motion or an abort, and `aa014f6` speeds up the story clock.

**Do not merge into `main` or deploy until Becks approves.** `main` is at `413960d`, which is the live site plus the player fix. Pushing to `main` publishes automatically.

## Before merging

- [ ] ChatGPT and Google AI sign-off on the test results below
- [ ] Becks listens to real Spotify playback, signed in, on desktop and iPhone:
  - music plays from the B-Side
  - it moves to the next track by itself
  - it keeps playing through Stardust activation, intro skip, side switch, Pause Motion and Abort Mission
  - the desktop boombox floats and docks correctly
- [ ] Becks's final approval

## Test results, December 24, 2026 (code commit `aa014f6`)

- **Flight fix:** each flight closes exactly once on resize, reduced motion, abort and normal exit. The resize checks fail on the code before the fix.
- **Repeated use:** 30 start and abort cycles left no Stardust animation loop, timer, flight, ship or open intro audio behind. Listeners, page elements and memory stayed steady.
- **Living Zine loop:** one animation loop always runs on this page, including while the tab is hidden. It belongs to `js/living-zine.js` and is the same on `main`. It is not a Stardust leak.
- **Real Spotify player** (Chromium, signed out, 30-second clips): the position advanced, pause and resume worked while floating, the next track started by itself, and entering and leaving Stardust did not restart the song.
- **Lightsaber:** plays once per tap and reuses one sound. Tested with a stand-in player, which kept running.
- **Phone sizes** (390 x 844, 320 x 568, 844 x 390, touch, Chromium with a stand-in player): the player was never reloaded.
- **Boombox overlap at 1440 x 900:** same size, position and covered text as `main` at `0b08b4d`. Existing behavior, left alone.

## iPhone results from Becks, December 24, 2026 (Safari, real Spotify player)

- Music keeps playing when Stardust starts: pass.
- Lightsaber plays without interrupting Spotify: pass.
- Floating player outside Stardust: failed, then fixed. On phones `#reader` was shortened while the player floated, which left the player outside it, where Safari appears to clip it. `#reader` now keeps its full height and reserves the space as padding.
- The fix is commit `413960d`. It was merged to `main` and published on December 24, 2026 with Becks's approval, and she confirmed it on the live site. It has since been merged into this branch, and the regression tests pass again.

Still to check on the new Step 2 preview: abort and re-enter, the floating player after abort, a full-length track change, leaving Safari and returning, lightsaber volume comfort, and the desktop listening test.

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
- **Lightsaber:** keep the original sound when switching sides, including while Spotify plays. Volume, timing and behavior unchanged. Closed December 24, 2026.
- **Review order:** Claude, then ChatGPT, then Google AI, then back to Claude, until all four team members agree. Becks makes the final decision.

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
