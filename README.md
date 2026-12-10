# Arielle

**Live:** https://arielle-i6sh.vercel.app

A running storyteller. Arielle tells you the stories and history of the places you pass as you run, starting in Central Park.

## What makes it different
- **Stories timed to your pace.** Each clip is sized to finish before the next landmark, typically 20 to 45 seconds.
- **Story routes released as a series**, e.g. "The 6-mile loop: 12 stories of Central Park".
- **A runner's voice, not a tour guide's.** Short and punchy, with your split times worked in.
- **Race-course packs** (NYC Marathon and others) for previewing a course while you train.

## MVP plan
1. Hand-write 20 to 30 stories for the Central Park loop, each with a GPS point.
2. Build an Expo (React Native) app with background location, geofences and pre-rendered audio cached offline.
3. Add a pace model that picks the story that fits before the next point.
4. Test it on real runs, then with NYC run clubs.

## Stack
Expo (iOS, Android and web from one codebase), web hosted free on Vercel. Domain later: arielle.run.

Closest competitors: Wayfind (on a waitlist), VoiceMap, Autio.

## What's in the app
- **Demo run:** a sped-up lap of Central Park with every story narrated, so anyone can try it from the couch, including on the web.
- **Story routes:** The Full Loop (12 stories), The Reservoir (5) and Heart of the Park (6), each with a map, story previews and a one-tap start.
- **Explore Anywhere:** live stories from Wikipedia about the places within 500 m of you, in any city.
- **Pace-aware narration:** each story has a short and a long version, and Arielle picks the one that ends before the next landmark.
- **Run screen:** live distance, time and pace, an animated route map, captions for every story, replay, skip, pause.
- **Run summary and Journal:** stories heard, stats, one-tap share.
- **Settings:** miles or kilometers, voice speed, story length.

See [docs/PLAN.md](docs/PLAN.md) for the plan and the challenges that shaped it.

## Run it
```bash
npm install
npx expo start          # scan the QR code with the free Expo Go app
npx expo start --web    # or open it in a browser
```

## Deploy the website for free
Import the repo into Vercel. `vercel.json` already builds the web version and serves it.

## Known limits
- Narration stops when the phone locks in Expo Go. Background narration needs a development build (`eas build --profile development`) and a background location task.
- Story coordinates are approximate and should be checked on a real run.

## Phone apps (iPhone and Android)
Builds run on Expo's servers (EAS), so no Mac build tools are needed.
- One-time: add an `EXPO_TOKEN` repository secret (expo.dev > Account settings > Access tokens).
- Android: Actions > "Phone app build" > Run workflow > `android-apk`. The finished build on expo.dev has an install link and QR code.
- iPhone (TestFlight): needs an Apple Developer account. Run `npx eas-cli@latest build -p ios --profile production --auto-submit` once on a Mac to sign in to Apple and create the certificates; after that, `ios-testflight` in the workflow works on its own.

## Arielle's voice

Stories are pre-recorded with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), a free open-source neural voice (Apache-2.0), using the `af_heart` voice. Recordings live in `assets/narration/`. The **Record narration** GitHub job re-records any story that changes on `main`, and can be run from the Actions tab to switch voices. Lines with no recording, like live Wikipedia places in Explore Anywhere, use the phone's own voice.

## Strava

Strava sign-in runs through the small functions in `api/strava/`, so the client secret never ships in the app. To switch it on:

1. At strava.com/settings/api, create an API application. Set **Authorization Callback Domain** to `arielle-i6sh.vercel.app`.
2. In Vercel, open the project's Settings, then Environment Variables, and add `STRAVA_CLIENT_ID` and `STRAVA_CLIENT_SECRET` from that page. Redeploy.
3. In Arielle, open Settings and tap **Connect with Strava**.
