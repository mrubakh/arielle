<img src="assets/icon.png" alt="Arielle app icon" width="88">

# Arielle

**A storyteller for your run.** Arielle tracks where you are, and as you reach a landmark, tells you its story, timed to end before you get to the next one.

**[Try the live demo](https://arielle-i6sh.vercel.app)** (pick "Hear a demo run", no location or sign-up needed) · iPhone beta on TestFlight · iOS, Android, and web from one codebase

`TypeScript` `React Native` `Expo` `React 19` `Vercel Functions` `Strava OAuth` `ElevenLabs` `GitHub Actions`

| Pick a route | Tap a story, or auto-play | Hear it as you run |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" alt="Home screen with a list of story routes" width="240"> | <img src="docs/screenshots/route.png" alt="The Full Loop route in Central Park with a map and 12 stories" width="240"> | <img src="docs/screenshots/run.png" alt="A demo run in progress, with live stats, a route map, and captions" width="240"> |

## Why it exists

Audio tours are made for walkers who stop at each sign. Runners don't stop, already have music on, and pass the next landmark in a minute or two. Arielle is built around those limits: stories fit your pace, start by themselves, and need no screen.

## What it does

- **Fits stories to your pace.** Every story has a short and a long telling. Arielle estimates how long you'll take to reach the next landmark and picks the one that fits.
- **Covers six routes with 50 stories.** Three in Central Park, plus the Prospect Park loop, the Hudson River Greenway, and the New York City Marathon course.
- **Explores anywhere.** Away from those routes, it finds Wikipedia articles about places within 500 meters and reads them aloud.
- **Plays over your own music.** It asks the phone to lower other audio while a story plays.
- **Connects to Strava.** It learns your usual pace and distance, suggests a route that fits, and can add the stories you heard to your activity.
- **Has a couch mode.** The demo run plays a sped-up lap with real narration, so you can try it without going outside.

The iPhone beta goes further, in [pull request #2](https://github.com/mrubakh/arielle/pull/2): a one-tap Go button that lets you start anywhere and hear stories in any order, and location updates that continue with the screen locked.

## How it works

```mermaid
flowchart LR
  GPS[GPS or demo runner] --> Engine[Run engine]
  Strava[Strava pace] --> Engine
  Routes[Routes and stories] --> Engine
  Wiki[Wikipedia nearby] --> Engine
  Engine --> Narrator
  Clips[Pre-recorded clips] --> Narrator
  Narrator --> Audio[Audio over your music]
```

A few problems that were interesting to solve:

| Problem | Approach | Code |
| --- | --- | --- |
| GPS drifts, so "am I near this point?" fires late or never | Project each GPS fix onto the route and trigger on progress along it, with a 90 m radius as a fallback | [`geo.ts`](src/lib/geo.ts), [`useRunEngine.ts`](src/lib/useRunEngine.ts) |
| A story can run past the next landmark | Compare spoken length with time to the next story, using smoothed GPS speed, then your Strava pace, then an easy jog | [`useRunEngine.ts`](src/lib/useRunEngine.ts) |
| Story edits leave recordings out of date | Name each clip by a hash of its text. CI records only lines that changed, and the app finds clips by the same hash | [`clipKey.ts`](src/lib/clipKey.ts), [`narration.yml`](.github/workflows/narration.yml) |
| A line may have no recording | Fall back from the full clip, to sentence clips, to the device's own voice | [`narrator.ts`](src/lib/narrator.ts) |
| Strava needs a client secret, which can't ship in an app | Small serverless functions do the token exchange and refresh | [`api/strava`](api/strava) |

## Tech stack

| Area | Tools |
| --- | --- |
| App | TypeScript, React Native, Expo SDK 58, Expo Router, react-native-svg |
| Location and audio | expo-location, expo-audio, Web Audio for the browser |
| Backend | Vercel serverless functions, for Strava sign-in only |
| Voice | ElevenLabs, recorded ahead of time by a Python script in CI |
| Delivery | GitHub Actions and Expo Application Services for phone builds, Vercel for web |

## Run it

```bash
npm install
npx expo start          # scan the QR code with the Expo Go app
npx expo start --web    # or open it in a browser
npm run typecheck
```

## Code map

- `src/app`: screens (home, route, run, journal, settings, onboarding)
- `src/lib`: run engine, geometry, narration, audio, Strava, and storage
- `src/data`: routes, stories, and the generated clip index
- `api/strava`: serverless sign-in functions
- `scripts/narration`: the recording pipeline

## Status and limits

Arielle is a personal project in beta. Story coordinates are approximate and still being checked on real runs. In Expo Go, narration stops when the phone locks.

More: [build plan and the risks that shaped it](docs/PLAN.md) · [deployment, phone builds, voice, and Strava setup](docs/SETUP.md)

---

Made by [Mark Rubakh](https://markrubakh.com). Also see [Orbit](https://github.com/mrubakh/close-orbit), an app for keeping in touch with the people you care about.
