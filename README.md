# Matchday Dashboard

Matchday Dashboard is the browser-based administrative frontend for a Matchday football streaming server. It provides
views and controls for events, competitions, teams, data-source and file-server plugins, and server administration. The
dashboard is a separate frontend: it must be able to reach a running Matchday server.

* [Features](#features)
* [Requirements](#requirements)
* [Running](#run-locally)
* [Project Commands](#project-commands)
* [Build & Deployment](#build-and-deployment)
* [Configuration](#configuration-and-compatibility)
* [Troubleshooting](#troubleshooting)
* [Layout](#project-layout)

## Features

- Browse and manage events, including event video sources and files.
- Browse and edit teams and competitions, and view their related events.
- Manage data-source plugins, data sources, and pattern kits.
- Manage file-server plugins and their users.
- Use administrative tools for application settings, VPN controls, sanity reports, backups and restore points, and
  application information.
- Receive live updates through the server's STOMP/WebSocket endpoint.

The exact controls available depend on the connected Matchday server and its installed plugins.

## Requirements

- Node.js and npm for local development and building. For the full current toolchain, including Vitest, use Node.js
  `^22.12.0`, `^24.0.0`, or `>=26.0.0`; Vite alone supports `^20.19.0`, but that is not sufficient for the current test
  runner.
- A running Matchday server reachable from the browser running the dashboard.
- A Matchday server version of at least `0.4.0`. The connection screen checks the server's reported version against this
  minimum. The frontend declares API version `v1` as its expectation but does not separately negotiate or verify
  API-version compatibility.

The browser must be able to reach the server over the configured HTTP(S) and WebSocket endpoints. API requests include
credentials, so cross-origin deployments require the server to allow the dashboard's specific origin with credentials
(not a wildcard origin), and to allow the CSRF request header returned by the server. Browser cookie policy, including
`SameSite`/`Secure` settings and third-party-cookie restrictions, can also affect cross-origin login. Use compatible
HTTP/HTTPS schemes to avoid browser mixed-content blocking.

## Run locally

From the project directory, install the locked dependencies and start Vite:

```sh
npm ci
npm run dev
```

Open the address printed by Vite (the development server is configured for port `3000`; Vite may choose another if that
port is occupied). On the dashboard's connection screen, enter the Matchday server's root URL without a trailing slash,
for example `https://matchday.example.org`, then connect. Do not append `/info` or an API path: the dashboard checks the
server's `/info` endpoint and builds HTTP API and WebSocket URLs from the supplied server root. The selected server
address is saved in a browser cookie, after which the dashboard presents a username/password login form. **Remember me**
is enabled by default and sends the selected preference to the server.

Use the user menu's **Sign out** action to end the dashboard login and return to the login form; it does not clear the
selected server. To switch servers, use **Connect to another server?** on the login screen, which clears the saved
server address and returns to server selection.

## Project commands

| Command             | Purpose                                                |
|---------------------|--------------------------------------------------------|
| `npm run dev`       | Start the Vite development server.                     |
| `npm run build`     | Create the production build in `build/`.               |
| `npm run preview`   | Preview the production build locally after building.   |
| `npm run lint`      | Run ESLint across the project.                         |
| `npm test`          | Start Vitest in its default interactive/watch mode.    |
| `npm test -- --run` | Run Vitest once, suitable for a non-interactive check. |

The checked-in `src/App.test.js` still contains a starter assertion for a “learn react” link, rather than an
application-specific test. Treat the current test coverage as incomplete and replace or extend that test as dashboard
behavior is covered.

## Build and deployment

Build the static site with:

```sh
npm ci
npm run build
```

The build is written to `build/`. The Vite configuration uses `/` as the public base path, so serve the build at the web
server's root unless you intentionally update the Vite base and verify all application paths. Because the app uses
browser-side routes, configure the web server to return `index.html` for unknown application paths so that a page reload
or direct link to a nested dashboard route works. `public/.htaccess` contains Apache rewrite rules for this fallback.

### Optional Bash installer

`install.sh` can copy a completed build into an existing installation directory:

```sh
./install.sh /path/to/installation-directory
```

Run it from the repository root in a Bash environment (for example Linux, macOS, or WSL), after `npm run build`. The
destination directory must already exist. **This script permanently removes the destination's existing non-hidden
contents before copying the new build.** Verify the destination carefully and back it up before answering its
confirmation prompt.

The installer uses shell globs (`build/*`), which do not include dotfiles. Therefore, it does not copy the build's
`.htaccess` file into a fresh destination. If deploying with this script, copy/configure the Apache fallback separately,
or configure an equivalent SPA fallback in the web server. The installer is not required; the contents of `build/` can
be deployed by your normal static-site process.

## Configuration and compatibility

- `vite.config.js` sets the development server host to `0.0.0.0`, port to `3000`, and build output directory to
  `build/`. It restricts accepted hostnames with `server.allowedHosts`; add a hostname there if you access the
  development server using a different host name.
- `src/app/properties.js` declares a minimum server version of `0.4.0` and expected API version `v1`. HTTP API calls use
  root-relative paths such as `/events` and `/matches/...`; the STOMP/WebSocket URL is `/ws/stomp` relative to the
  selected server root.
- The Matchday server URL is entered in the dashboard at runtime and stored in a browser cookie; it is not a build-time
  server URL setting.
- `src/app/properties.js` reads `VITE_APP_VERSION` for the displayed app version. Vite can load this from its
  environment or `.env` files; the current Vite configuration does not derive it from npm metadata, and the app name is
  not configured this way. Do not put secrets in Vite environment variables: values exposed to the frontend are
  delivered to the browser.

## Troubleshooting

- **Cannot connect:** Check that the server is running, the entered URL is its root URL (including the correct `http://`
  or `https://` scheme), and that the browser can reach it. The connection screen checks the server's `/info` endpoint.
- **Browser reports CORS, authentication, or mixed-content errors:** Allow the dashboard's specific origin and
  credentialed requests on the Matchday server, including the CSRF request header. Check that browser cookie rules
  permit the server's authentication cookies and use compatible HTTP/HTTPS schemes for both services.
- **Dashboard loads but data or live updates fail:** Confirm the server supports the API expected by this dashboard,
  that its root-relative HTTP endpoints are reachable, and that WebSocket connections to `/ws/stomp` are allowed by the
  server, proxy, and firewall.
- **A nested URL returns 404 after refresh:** Configure the hosting server's SPA fallback to serve `index.html` for
  dashboard routes. If you used `install.sh`, remember that it does not copy the hidden `.htaccess` file.
- **Installer reports that no build files were found:** Run `npm run build` from the repository root and verify that
  `build/` contains the generated site before retrying.

## Project layout

```text
public/                 Static images, icons, manifest, and Apache rewrite rules
src/app/features/       Dashboard pages and feature-specific UI
src/app/layout/         Application shell, navigation, and home page
src/app/slices/api/     Matchday API endpoint definitions
src/app/slices/         Redux state and settings
src/index.jsx           React entry point and client-side routes
vite.config.js          Development server and production build configuration
install.sh              Optional Bash deployment helper
```

For release history and prior changes, see [CHANGELOG.md](CHANGELOG.md).