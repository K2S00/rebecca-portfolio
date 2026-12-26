# Project Stardust: handoff

Last updated: December 26, 2026

## Status

| Step | State | Branch | Code commit |
| --- | --- | --- | --- |
| 1. Foundation | Live | `stardust-step-1-foundation` | `fe76175` |
| 2. Living base | Live since December 24, 2026 | `stardust-step-2-living-base` | `b359ee8` on `main` |
| 3. Encounters | Live since December 24, 2026 | `stardust-step-3-encounters` | `0589da3` on `main` |
| 4. Final analysis | Live since December 24, 2026 | `stardust-step-4-final-analysis` | The merge "Release Project Stardust Step 4" on `main` |
| 5. Attack briefing | Live since December 26, 2026 | `stardust-step-5-briefing` | The merge "Release Project Stardust Step 5" on `main` |

**Nothing merges into `main` without Becks's explicit yes.** Pushing to `main` publishes automatically. To undo Step 5 alone, revert its merge on `main`. Undo Step 4 only after Step 5. Undo Step 3 (`0589da3`) only after Step 4, because Step 4 builds on it.

Reviews now go between ChatGPT and Claude through Becks. Google AI makes the images.

## Step 5 in short

- **What:** a watch-only wireframe simulation of the attack, plus a droid channel with K-2SO, Chopper, C-3PO, R2-D2 and Princess Leia.
- **When:** the story before 2:00 is unchanged. Then a recording from Cassian, K-2SO wakes up as a backup, and the simulation starts at about 2:52. It runs 67 seconds, ending with the names of the Scarif team.
- **Where:** in the existing schematic. Phones also show it with captions in the sky strip.
- **Replay:** Chopper flies the first replay and crashes. Odds start at 2.4% and rise with each proper run.
- **Jyn and Cassian:** one short scene can play before Scarif. Afterwards only recordings, at most two in a visit.
- **Repeats:** conversations heard on earlier visits wait until the others have played (`localStorage`).
- **Rules kept:** no new sound, nothing playable, Luke is never named.
- **Files:** `js/stardust-briefing.js` is new. Review address: `?sd-briefing` starts at the finished plans.
- **Not yet tested:** Safari on a real iPhone, and the real Spotify player with this step.

## Step 4 in short

- **Timing:** Becks chose a 2-minute story on December 24, 2026, replacing 2:30. She approved it for release the same day, after seeing the preview. Change `storyClock` in `js/stardust-operations.js`, and `windows` in `js/stardust-fleet.js` for the ships.
- **Order:** the sketch grows at 0:14, 0:28, 0:42 and 0:56. Star Destroyer at 0:15. Dogfight at 0:57. Stolen plans arrive at 1:28 and fill the model from the bottom up. Complete at 2:00, with the weakness marked.
- **After 2:00:** the Ghost (about one visit in three) or the Hammerhead crosses after its message, at about 2:20.
- **Phones:** the model also shows in the sky strip from 1:28 until about 2:20, because the schematic can be scrolled out of sight.
- **Script:** 18 new lines, all original. Lines marked "after" may not use anyone who went to Scarif. The page checks this. Blue Squadron shows AWAY from 1:28.
- **K-2SO:** always gets a conversation in the last stretch before the plans arrive.
- **Trade-off:** the shorter first part leaves room for about 7 messages before the plans, mostly story ones, so many Phase A conversations are heard less often.
- **Not yet tested:** Safari on a real iPhone.

## Step 3 in short

Timing below was replaced by Step 4.

- **Artwork:** eight images in `images/ships`, made by Google AI and approved by Becks. Lucasfilm owns the ship designs, so this is fan art.
- **Original ships:** `drawShip()` is unedited. It flies only when the new X-wing or TIE image fails to load. Any other missing ship is skipped.
- **Loading:** ship images load when Stardust starts, never with the journal. About 330 KB in total.
- **Large moments, one at a time, all finished before 1:45:** the Ghost or the Hammerhead first, then the Star Destroyer at about 0:40, then the dogfight at 1:18.
- **Ghost:** about one visit in three, after Hera or Chopper speaks. It takes the Hammerhead's place. Change `ghostChance` in `js/stardust-fleet.js`. It is never on the feed with combat, so it can't be damaged.
- **Remote feed only:** TIEs, the Star Destroyer and all combat.
- **Phones:** the remote feed opens as a small labeled window in the sky below the journal. Before Step 3, phones never showed it.
- **Handover:** at 1:45 anything large or remote is closed, even if Pause Motion held it up.
- **Review address:** add `?sd-fleet` to see every ship one after another. Visitors never see it.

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

Also passed: abort and re-enter, leaving Safari and returning, the automatic next track, and the desktop test. Her iPhone plays 30-second Spotify clips, which she accepts. No complaint was reported about lightsaber volume.

On phones, the floating player is hidden while Stardust is active. `main` does the same.

## Files

| File | Purpose |
| --- | --- |
| `stardust-prototype.html` | The page: journal, intro, original ship art, comms engine |
| `js/stardust-fleet.js` | Ship artwork, engine glow, large moments and the dogfight |
| `js/stardust-operations.js` | Shared event records, schematic stages, ship layer, radar contacts |
| `js/stardust-base.js` | Conversation order, operations desk, faults, hangar camera |
| `js/stardust-script.js` | 35 of the 48 Phase A transmissions, and the conversation list |
| `css/stardust-operations.css` | All new styles |

New names start with `sd-ops-`. Add `?sd-test` to the page address to show TEST NEXT and run the story clock five times faster. Visitors never see it.

## Decisions

- **Story clock:** see Step 4 in short. The earlier version, chosen December 23, 2026, had the handover at 1:45 and the finish at 2:30. A stage can land up to 2 seconds late so the message before it stays readable.
- **Schematic:** never complete before Scarif. It stops at 90 of 96 sections until the stolen plans arrive.
- **Combat:** Imperial ships appear only on a labeled remote feed, never over Yavin IV.
- **Ships:** Becks replaced the X-wing and TIE artwork on December 24, 2026, so the whole fleet matches. The original `drawShip()` code is unchanged and stays as the backup.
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
