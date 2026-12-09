# Arielle: build plan, and a challenge to it

## First plan
- Curated story routes in Central Park, with GPS-triggered narration.
- Pace-aware: each story has a short and a long version, and Arielle picks the one that fits before the next landmark.
- Run screen with live distance, time and pace, plus a map of the route.
- Journal of past runs.

## Challenge
| Risk | What happens | Change to the plan |
| --- | --- | --- |
| Nobody will go to the park just to try an app | No first "wow" moment, no word of mouth | **Demo run.** Watch a sped-up run on the route map from your couch, with the real narration. Works on the web too. |
| Only three routes = useless outside the park | People outside NYC bounce | **Explore Anywhere.** Live stories from Wikipedia about whatever is within 300 m of you, in any city, no setup. |
| Narration over the top of the runner's music, or reading while running | Unsafe and annoying | Audio-first with captions; big controls; skip and replay; adjustable speech rate. |
| GPS drift in the park | Stories fire late or not at all | Trigger on progress along the route, not raw distance; fall back to a 90 m radius. |
| Too much setup | Drop-off before the first run | One-tap start. Onboarding is three screens and asks for location only when you start a run. |
| Hard to share | No growth | End-of-run card with stories heard and stats, shared with one tap. |
| Accessibility | Excludes people | Large type, high contrast, screen-reader labels on every control, captions for every story. |

## Final scope (v1)
1. Home: routes with mini maps, Explore Anywhere, Demo run, Journal, Settings.
2. Route detail: map, story list, distance, start live or demo run.
3. Run: live stats, animated route map, now-playing card with captions, up next, pause, skip, replay, end.
4. Run summary: stats and stories heard; share; saved to Journal.
5. Settings: units, voice speed, story length (auto, short, long).
6. Onboarding: three screens on first launch.

## Later
Background narration with the screen locked (needs a development build), pre-recorded voice audio, race-course packs, community-written stories.
