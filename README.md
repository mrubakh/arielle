# Arielle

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

## Run it
```bash
npm install
npx expo start      # scan the QR code with Expo Go on your phone (free)
npx expo start --web
```
