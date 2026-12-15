# ИСИPlay for iOS

**ИСИPlay-iOS** is the planned iPhone and iPad client for ИСИPlay, a cloud gaming platform built around remote Android environments. The iOS app is intended to let users connect to their cloud gaming sessions and play compatible Android games through a streamed video/audio connection.

> **Project status:** Initial setup / planning. This repository is currently being documented. The features and architecture below describe the intended product; they are not claims that an iOS app or cloud streaming service is already implemented.

## Product goal

Provide an intuitive iOS experience for accessing Android games that run remotely in the ИСИPlay cloud. The iPhone or iPad acts as the display and controller while the game executes on a remote Android instance.

## Planned iOS features

- **Account access:** Sign in and access the user's ИСИPlay library.
- **Game library:** Browse games and APKs associated with the account.
- **Cloud session connection:** Start or reconnect to an available remote Android session.
- **Live streaming:** Receive low-latency video and audio using WebRTC.
- **Touch controls:** Send taps, swipes, and configurable virtual controls to the remote device.
- **Controller support:** Explore compatible external game controllers where supported by iOS and the streaming stack.
- **Display options:** Fullscreen playback and supported orientation preferences.
- **Session management:** Show connection state and provide reconnect and end-session actions.
- **Shared preferences:** Synchronize game profiles and settings with the ИСИPlay backend.

## Important platform limitation

iOS does **not** natively install or run Android APK files. ИСИPlay-iOS is therefore designed as a remote client: APK installation and game execution happen on a cloud Android environment, while the iOS app receives the stream and sends user input.

Actual game availability may vary due to Android compatibility, DRM, anti-cheat technology, Google Play services requirements, server capabilities, and network conditions.

## Intended architecture

1. **iOS application** — native iPhone/iPad interface and session controls.
2. **Authentication and API** — secure access to the shared ИСИPlay account and session services.
3. **WebRTC client** — remote video/audio playback and low-latency communication.
4. **Input bridge** — conversion of touch and supported controller events into remote Android input.
5. **Shared cloud backend** — the same session infrastructure used by the Android/web client.

## Development roadmap

- [ ] Select the iOS technology stack and define the supported iOS versions.
- [ ] Create the app structure, navigation, and design system.
- [ ] Implement authentication against the shared backend.
- [ ] Build the game library and session screens.
- [ ] Integrate WebRTC playback and connection lifecycle handling.
- [ ] Implement touch controls and input forwarding.
- [ ] Evaluate external controller support.
- [ ] Synchronize profiles and preferences with the backend.
- [ ] Add accessibility, error handling, privacy protections, and tests.
- [ ] Document signing, build, and App Store preparation.

## Relationship to the Android project

This repository contains the iOS client only. The Android game runtime, APK processing, cloud session provisioning, and shared APIs are intended to live in the ИСИPlay backend/platform project. Both clients should use common API contracts and the same cloud session model.

## Development

Implementation and build instructions will be added when the initial iOS project structure is committed.

## License

No license has been specified yet. All rights reserved unless a license is added to this repository.
