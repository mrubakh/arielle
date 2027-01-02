# Setup

## Website
Import the repo into Vercel. `vercel.json` already builds the web version and serves it.

## Phone apps (iPhone and Android)
Builds run on Expo's servers (EAS), so no Mac build tools are needed.
- One-time: add an `EXPO_TOKEN` repository secret (expo.dev > Account settings > Access tokens).
- Android: Actions > "Phone app build" > Run workflow > `android-apk`. The finished build on expo.dev has an install link and QR code.
- iPhone (TestFlight): needs an Apple Developer account. Run `npx eas-cli@latest build -p ios --profile production --auto-submit` once on a Mac to sign in to Apple and create the certificates; after that, `ios-testflight` in the workflow works on its own.

## Arielle's voice
Stories are recorded ahead of time with [ElevenLabs](https://elevenlabs.io). The voice is set in `scripts/narration/voices.json`, and recordings live in `assets/narration/`. The script also supports [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), a free open-source voice.

The **Record narration** GitHub job records any line that changes, and can also be run from the Actions tab. It needs an `ELEVENLABS_API_KEY` repository secret. Lines with no recording, like live Wikipedia places in Explore Anywhere, use the device's own voice.

## Strava
Strava sign-in runs through the small functions in `api/strava/`, so the client secret never ships in the app. To switch it on:

1. At strava.com/settings/api, create an API application. Set **Authorization Callback Domain** to `arielle-i6sh.vercel.app`.
2. In Vercel, open the project's Settings, then Environment Variables, and add `STRAVA_CLIENT_ID` and `STRAVA_CLIENT_SECRET` from that page. Redeploy.
3. In Arielle, open Settings and tap **Connect with Strava**.
