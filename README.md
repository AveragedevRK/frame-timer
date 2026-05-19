# FrameTime

A lightweight, local-first iOS photo session scheduler. Create sessions with photos and a daily time; your home screen widget shows the active session and deep-links into the app.

## Quick start

```bash
cd frame-time
npm install
npx expo start
```

Press `i` for the iOS Simulator (macOS only), or scan the QR code with **Expo Go** on a physical iPhone.

> **Note:** The home screen **widget requires a development build** (not Expo Go). See [Widget setup](#widget-setup-ios) below.

## App URL scheme

- Scheme: `photosessions`
- Session deep link: `photosessions://session/{sessionId}`

Example: `photosessions://session/abc123`

## Project structure

```
app/           Expo Router screens
components/    UI building blocks
storage/       AsyncStorage sessions + widget sync
utils/         Schedule helpers
types/         TypeScript models
targets/       iOS WidgetKit extension (Swift)
```

## Widget setup (iOS)

The widget uses [`@bacons/apple-targets`](https://github.com/EvanBacon/expo-apple-targets) and shares data with the app via App Group `group.com.frametime.app`.

### Requirements

- Mac with **Xcode 16+** and **CocoaPods 1.16.2+**
- Apple Developer account (for device / TestFlight)
- **Expo SDK 52** (this project). `@bacons/apple-targets` officially targets SDK 53+; if prebuild fails, upgrade Expo to SDK 53.

### Steps

1. Install dependencies: `npm install`
2. Set your Apple Team ID in `app.json` under `ios.appleTeamId` (optional but recommended).
3. Generate native iOS project:
   ```bash
   npx expo prebuild -p ios --clean
   ```
4. Open in Xcode:
   ```bash
   xed ios
   ```
5. Select the **FrameTime** app target and the **FrameTimeWidget** extension; enable **Signing & Capabilities** for both with the same team. Confirm App Group `group.com.frametime.app` is enabled on both.
6. Build and run on a device or simulator:
   ```bash
   npx expo run:ios
   ```
7. On the home screen, long-press → **Edit Home Screen** → add the **FrameTime** widget (Large).

### How the widget updates

- When you save or delete a session, the app writes a JSON payload to shared `UserDefaults` and calls `WidgetCenter.reloadTimelines`.
- The widget timeline refreshes at the next scheduled session time.
- Photos are sent as compressed thumbnails (base64) to stay within App Group size limits.

### EAS Build (optional)

For TestFlight/App Store, use [EAS Build](https://docs.expo.dev/build/introduction/). The `app.json` `extra.eas.build.experimental.ios.appExtensions` entry helps EAS sign the widget extension.

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run ios` | Prebuild + run on iOS |
| `npm run typecheck` | TypeScript check |

## Limitations

- **Widget does not run in Expo Go** — use `npx expo run:ios` or EAS development build.
- Widget is **iOS only** (large size). Android is not supported for widgets in this project.
- Windows cannot build iOS locally; use a Mac or EAS cloud build.
- Very large photo sets may slow widget sync; keep sessions to a modest number of images.

## Privacy

All data stays on device. No accounts, cloud, or analytics.
