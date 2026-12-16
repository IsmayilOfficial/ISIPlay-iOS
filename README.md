# ISIPlay iOS

🌐 **Try the live simulator:** [Open ISIPlay iOS](https://ismayilofficial.github.io/ISIPlay-iOS/)

**A browser-based virtual iPhone simulator and mini-app platform.**

ISIPlay iOS recreates the look and selected interactions of an iPhone inside a web browser. It includes simulated iOS-style screens and apps, gesture navigation, an original mini-game, a mini-app marketplace, and an optional Supabase-powered creator community.

> **Important:** ISIPlay is a web-based interface simulator. It is not Apple's iOS Simulator, does not run Apple's private iOS frameworks, and cannot execute arbitrary native `.ipa` files.

## Features

### Virtual iPhone

- Responsive virtual device frame with iPhone SE, iPhone 16, and iPhone 16 Pro profiles.
- Interface profiles for iOS 16, iOS 17, and iOS 18.
- Lock Screen, live clock, simulated Face ID animation, and demo passcode unlock.
- Home Screen with widgets, app icons, dock, multiple pages, folders prototype, and editable layout.
- Gesture navigation, Control Center, Notification Center, and recent-app App Switcher.
- Customizable wallpapers, Lock Screen styles, icon sizing, and display settings.
- Spotlight Search with app launching and a web-search fallback.
- Saved preferences and layouts using browser local storage.

### Simulated apps

- Settings, Messages, Photos, Camera, Safari, Notes, Phone, Calendar, Weather, Clock, and Music.
- Maps view using OpenStreetMap, place search, browser geolocation permission, and route handoff.
- Enhanced Messages with contact switching, saved threads, simulated replies, attachments, and mock video calls.
- Widget Gallery and Mini App Studio for creating local HTML mini-apps.
- Simulated battery, charging, Low Power Mode, brightness, volume, and connectivity controls.

These apps are demonstrations, not native iOS apps. For example, Camera does not access the device camera, Phone does not place calls, Music does not stream commercial tracks, and Safari opens external websites in a separate browser tab. Weather data is illustrative rather than a live forecast.

### ISIPlay Games — Neon Coast

- Original 2D arcade driving game built into the simulator.
- Four modes: Free Roam, Taxi Rush, Street Race, and Police Chase.
- Keyboard and touch controls, objectives, score tracking, and saved best score.
- An original game inspired by the open-city driving genre; it is not Grand Theft Auto and does not use GTA assets, maps, characters, or music.

### Mini App Store and Studio

- Browse and search starter mini-apps by category.
- Install and remove web-based mini-apps.
- Create local HTML mini-apps in Mini App Studio.
- Share installed mini-apps with portable links and import shared links.
- Run HTML mini-apps in sandboxed iframes.
- External mini-apps may not load if their websites prohibit iframe embedding.

### Community Mini App Marketplace

The optional Creator Network uses Supabase to provide:

- Email/password authentication.
- Creator profiles.
- A shared catalogue of published mini-apps.
- Publishing, editing, unpublishing, and deleting your own listings.
- App ratings and download counters.
- A Creator Hub with listing and engagement statistics.

Community features require a configured Supabase project. The browser uses a public publishable/anon key; **never put a Supabase service-role or secret key in client-side code**.

#### Enable Supabase

1. Create a project at [Supabase](https://supabase.com/).
2. Run `supabase/schema.sql` in the project's SQL Editor.
3. Copy the Project URL and publishable (or legacy anon) key from Project Settings → API.
4. Open ISIPlay → App Store → Creator Network → Account and connect the project.
5. Create an account, sign in, and publish a mini-app from the Publish tab.

The community backend is an optional integration. Its production readiness, security policies, and end-to-end behavior should be tested before public launch. Moderation, abuse reporting, and scalable asset storage are not yet implemented.

## Technologies & Tools Used

| Technology / tool | How it is used |
| --- | --- |
| **HTML5** | Page structure, simulator screens, app views, and controls. |
| **CSS3** | Responsive layout, virtual device styling, animations, and interface themes. |
| **JavaScript (ES6+)** | Simulator state, app interactions, gestures, game logic, and browser-side features. |
| **Browser APIs** | Pointer Events, localStorage, Fetch, Geolocation permission, and sandboxed iframes. |
| **Progressive Web App (PWA)** | Web App Manifest and Service Worker for installability and offline asset caching. |
| **Node.js** | Optional local server runtime and project scripts. |
| **Express 5** | Optional static-file server in `server.js`. |
| **Supabase** | Optional authentication, PostgreSQL database, REST API, and Row Level Security for the Creator Network. |
| **OpenStreetMap** | Map display in the simulated Maps app. |
| **Git & GitHub** | Source control, collaboration, issue tracking, and repository hosting. |
| **GitHub Pages / GitHub Actions** | Hosting the public web app and automating deployment. |
| **Python HTTP server** | Simple alternative for running the static project locally during development. |

### Development tools and commands

- **No frontend framework or bundler is required** for the current browser application.
- The project uses native HTML, CSS, and JavaScript files.
- Node.js scripts provide basic JavaScript syntax checks:
  - `npm run build`
  - `npm run lint`
- The optional Express server can be started with `npm run dev` or `npm start`.
- No automated browser-test framework is currently configured.

## Run Locally

### Option 1: Python static server

1. Clone or download this repository.
2. Open a terminal in the project directory.
3. Run:

```bash
python3 -m http.server 8000
```

4. Open [http://localhost:8000](http://localhost:8000).

### Option 2: Node.js and Express

1. Install [Node.js](https://nodejs.org/).
2. Install the project dependencies:

```bash
npm install
```

3. Start the server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000).

You can also open `index.html` directly, but using a local server is recommended, especially for PWA and browser API features.

## Project Structure

```text
.
├── index.html             # Main simulator page and interface structure
├── styles.css             # Responsive styling and virtual iPhone appearance
├── app.js                 # Simulator, simulated apps, gestures, and game logic
├── community.js           # Supabase Creator Network integration
├── server.js              # Optional Express static server
├── package.json           # Node.js scripts and dependencies
├── manifest.json          # PWA manifest
├── sw.js                  # Service Worker and offline asset cache
├── icon.svg               # Application icon
└── supabase/
    └── schema.sql         # Database schema and access policies
```

## Future Development Roadmap

The following items are **proposals for future development**, not promises or features that are already complete. They are ordered roughly by priority.

### 1. Core simulator quality

- [ ] Refine touch gestures on real phones and tablets, including edge swipes, Home, Back, Control Center, Notification Center, and App Switcher.
- [ ] Add automated browser tests for app launching, navigation, settings, persistence, and gesture behavior.
- [ ] Test the interface across Safari, Chrome, Firefox, and mobile browsers.
- [ ] Improve responsive device frames and add more iPhone screen sizes.
- [ ] Improve accessibility with keyboard navigation, visible focus states, screen-reader labels, and reduced-motion support.
- [ ] Add reliable error states, loading indicators, and recovery for failed app actions.

### 2. More complete simulated iOS experience

- [ ] Add a consistent simulated navigation and back-stack system inside apps.
- [ ] Improve app lifecycle behavior: backgrounding, resuming, closing, and restoring app state.
- [ ] Add richer interactive experiences for Safari, Files, Mail, Contacts, Reminders, and other simulated apps.
- [ ] Improve notifications with app-specific settings, grouping, and persistent demo history.
- [ ] Expand widgets with configurable data and more interactive actions.
- [ ] Add more device profiles and customizable status-bar/device settings.

### 3. Mini-app platform improvements

- [ ] Define a documented Mini App API for safe access to simulator features such as navigation, notifications, and local storage.
- [ ] Add a developer preview, debugging tools, and clearer Mini App Studio validation messages.
- [ ] Improve sandbox security, permissions, input validation, and resource limits for submitted mini-apps.
- [ ] Add version history, update notifications, and compatibility checks for installed mini-apps.
- [ ] Add import/export and backup/restore for user-created mini-apps.

### 4. Community and backend

- [ ] Add community reporting, moderation tools, and clear publishing guidelines.
- [ ] Add creator avatar uploads and a secure, scalable storage solution for app assets.
- [ ] Add pagination, rate limiting, abuse protection, and stronger backend validation.
- [ ] Review and test Supabase Row Level Security policies and authentication flows.
- [ ] Add verified creator profiles, app version history, and richer creator analytics.
- [ ] Add automated integration tests for publishing, ratings, downloads, and account management.

### 5. Games and interactive content

- [ ] Expand Neon Coast with more missions, vehicles, locations, and progression.
- [ ] Improve mobile driving controls and performance on lower-powered devices.
- [ ] Add optional sound effects and original music with user-controlled volume.
- [ ] Explore additional original mini-games that work inside the browser simulator.

### 6. Release and maintenance

- [ ] Add a continuous integration workflow for syntax checks and automated tests.
- [ ] Add deployment previews and a documented release process.
- [ ] Monitor performance, accessibility, and browser compatibility.
- [ ] Keep dependencies, Supabase policies, and documentation up to date.
- [ ] Publish contribution guidelines and a process for reporting bugs and requesting features.

## Install as a Web App

The project includes a Web App Manifest and a Service Worker for offline asset caching. On supported browsers, use the browser's **Install app** or **Add to Home Screen** command while viewing the HTTPS-hosted site.

## Technical Limitations

ISIPlay is a web application that simulates selected iPhone interface patterns. It cannot reproduce Apple's complete iOS runtime, use private iOS frameworks, or execute arbitrary native `.ipa` applications in an ordinary browser. Native iOS app testing requires Apple's supported development tools and simulator environment.

Some simulator features are intentionally mocked. Face ID and passcode are demonstrations, not real device security. Camera, Phone, Weather, and Music do not provide the full native or live services their names may suggest.

## Contributing

Suggestions, bug reports, and contributions are welcome. Before proposing a large feature, please open a GitHub issue to discuss its scope and implementation.

- [Report a bug or request a feature](https://github.com/IsmayilOfficial/ISIPlay-iOS/issues/new)
- [View the source code](https://github.com/IsmayilOfficial/ISIPlay-iOS)

## Development Status

ISIPlay iOS is an actively evolving prototype. Check the live project and repository for the latest implementation status. Roadmap items may change as the project develops.
