# ISIPlay iOS

🌐 **Try the live simulator:** [Open ISIPlay iOS](https://ismayilofficial.github.io/ISIPlay-iOS/)

— Browser iPhone Simulator

A browser-based, interactive **virtual iPhone interface**. The current prototype recreates the look and basic interactions of an iPhone home screen; it is not Apple's iOS Simulator and does not run native IPA apps or Apple's private iOS frameworks.

## ISIPlay Games\n\n- Built-in original arcade driving game, Neon Coast, accessible from the virtual iPhone Home Screen.\n- Four playable modes: Free Roam, Taxi Rush, Street Race and Police Chase.\n- Keyboard and touch controls, mission objectives, score tracking and saved best score.\n- Inspired by the broad open-city driving genre; it is an original lightweight 2D browser game, not Grand Theft Auto and does not include GTA assets, maps, characters or music.\n\n## Community Mini App Marketplace

- Discover and install curated starter mini-apps by category.
- Search the starter catalogue and add apps directly to the virtual iPhone Home Screen.
- Generate portable share links for installed mini-apps; recipients can import them automatically or paste the link into the Marketplace.
- Submit share links for community catalogue review through the public GitHub repository.
- Shared HTML apps run in an isolated sandbox; external web apps remain subject to the destination site's embedding restrictions.
- Supabase Creator Network adds hosted accounts, editable creator profiles, a shared catalogue, publishing, ratings and a private Creator Hub for managing listings and viewing download/rating stats.

## Supabase Creator Network

The hosted community features require a Supabase project. To enable them:

1. Create a project at https://supabase.com.
2. Run `supabase/schema.sql` in the project's SQL Editor.
3. Copy the Project URL and publishable (or legacy anon) key from Project Settings → API. Never use a service-role/secret key in browser code.
4. Open ISIPlay → App Store → Creator Network → Account and connect the project.
5. Create an account, confirm your email if required, sign in, then publish a mini-app from the Publish tab.

This integration includes email/password authentication, editable creator profiles, a shared public catalogue, publishing, download counts, one rating per user per app, and a Creator Hub to edit/unpublish/delete your own listings and view aggregate stats. Supabase must be configured before these shared features become live. Moderation, abuse reporting, and production-scale asset storage remain future work.

## Current prototype

- First-run setup assistant for device profile, interface version, region and wallpaper.\n- ISIPlay Games app with the original Neon Coast arcade driving collection and four game modes.
- Smooth app open/close transitions with reduced-motion preference support.
- Simulated battery system with charging, Low Power Mode and adjustable battery level.
- Maps app with OpenStreetMap display, place search, browser geolocation permission and route handoff.
- Enhanced Messages with contact switching, saved threads, simulated replies, attachment selection and mock video calls.
- Widget Gallery for adding/removing Weather, Calendar, Battery and Clock widgets and choosing widget size.
- Mini App Studio for creating local HTML mini-apps, installed and launched in an isolated sandboxed iframe.
- Expanded Control Center with Low Power, Rotation Lock and Screen Recording demo controls plus brightness, volume and charging.

- Responsive virtual iPhone frame and browser workspace.
- Lock screen with live clock, swipe-to-unlock, and a simulated Face ID recognition animation and passcode fallback (no camera access; passcode is demo-only).
- Home screen with widgets, app icons, and dock.
- Simulated apps: Settings, Messages, Photos, Camera, Safari, Notes, Phone, Calendar, Weather, Clock, and Music.
- Simulated Control Center toggles.
- Notification Center with locally saved activity alerts, opened by swiping down from the top edge on the Lock Screen.
- Tappable Home Screen weather and calendar widgets.
- Control Center brightness and media-volume sliders with saved demo values.
- Mini App Store for installing and removing HTTP/HTTPS web mini-apps, with restricted iframe sandboxing.
- Four customizable wallpapers for the Lock Screen and Home Screen.
- Drag-and-drop Home Screen icon rearrangement with saved order.
- Home Screen edit mode with multiple pages, movable widgets, and saved layout.
- App Switcher with recent-app cards, resume/close actions, close-all control, and swipe-up-and-hold gesture.
- Lock Screen Studio with saved clock styles, colors, date visibility, and quick-action visibility.
- Grouped Notification Center with actionable simulator-app shortcuts.
- Siri-style local assistant for basic simulator commands; it does not call a remote AI service.
- Home Screen icon sizing, label visibility, and folder creation prototype.
- Expanded General settings with demo battery level, estimated local storage use, and haptics preference.
- App Store discovery with searchable categories and mini-app starter ideas.
- Spotlight Search with app launching, keyboard shortcut (Ctrl/Cmd+K), and web search fallback.
- Saved connectivity demo toggles and browser-local preferences.
- Basic Progressive Web App manifest and offline asset cache.
- Device profile selector (iPhone 16 Pro, iPhone 16, and iPhone SE).
- Interface profile selector (iOS 16, iOS 17, and iOS 18).
- Touch and mouse gestures for basic navigation.

The app screens are visual simulations. For example, Camera does not access the real camera, Safari opens external websites in a new browser tab, and Phone does not place calls.

## Run locally

No build step or package installation is required.

1. Clone or download this repository.
2. Open a terminal in the project directory.
3. Run a local static server:

```bash
python3 -m http.server 8000
```

4. Open [http://localhost:8000](http://localhost:8000).

You can also open `index.html` directly, although a local server is recommended.

## Project files

- `index.html` — simulator layout and screen structure.
- `styles.css` — responsive styling and virtual device appearance.
- `app.js` — simulator state, navigation, mock apps, and interactions.

## Roadmap

- [ ] Improve device frame and responsive sizing for more iPhone models.
- [x] Add interactive Settings subpages for display, connectivity, general, privacy, and about.
- [ ] Add functional mock app flows and persistent demo data.
- [x] Add app installation for web-based mini-apps built specifically for this simulator.
- [x] Add configurable widget visibility/order and Home Screen edit mode.
- [x] Add Spotlight Search and keyboard shortcut.
- [ ] Expand accessibility and keyboard navigation.
- [x] Add recent-app App Switcher and gesture navigation.
- [ ] Add automated browser tests.
- [ ] Evaluate optional hosting and deployment.

## Install as a web app

The project includes a web app manifest and a small service worker for offline caching. On supported browsers, use the browser's **Install app** or **Add to Home Screen** command while viewing the HTTPS-hosted site.

## Important technical boundary

A web application can simulate an iPhone interface and provide its own web-based mini-apps. It cannot reproduce Apple's complete iOS runtime or execute arbitrary native `.ipa` applications in an ordinary browser. Native iOS app testing requires Apple's supported development and simulator environment.

## Development status

This is an early interactive prototype. Features described as simulated or planned should not be understood as native iOS functionality.
