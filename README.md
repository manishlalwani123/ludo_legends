# Ludo Legends — HTML5 + online multiplayer

A lightweight, original browser Ludo game built with HTML, CSS and JavaScript. The CrazyGames upload is static and dependency-free; online play uses a separately deployed Node.js WebSocket server.

## Included modes
- **Pass & Play:** 2–4 local players on one device.
- **Vs Computer:** one human and three basic computer opponents.
- **Online Multiplayer:** private room codes for 2–4 players. The included server starts a match when the second player joins.

## Run the CrazyGames client locally
On Windows, double-click `RUN_LOCAL.bat` (Python must be installed). Or open a terminal in `crazygames-upload` and run any static server, for example:

```bash
npx serve .
```

Open the URL printed by the server. You can also use VS Code Live Server.

## Run the online server
```bash
cd online-server
npm install
npm start
```

The server listens on port `8787` by default. Keep it running and open the client with:

`http://localhost:3000/?server=ws://localhost:8787`

Replace `3000` with the port used by your static file server. Open a second browser or device, use the same client URL, choose Online Multiplayer → Join Room, and enter the room code.

## Deploy online multiplayer
1. Deploy the `online-server` folder to a Node.js host that supports persistent WebSocket connections (for example, Render, Railway, Fly.io, or your own VPS).
2. Configure its start command as `npm start`; the host should provide `PORT`.
3. Use its secure WebSocket URL (`wss://...`) in the game client. For a CrazyGames build, edit `makeSocketUrl()` in `game.js` or add a `<meta name="ludo-server" content="wss://YOUR-SERVER">` element to `index.html`.
4. Re-zip the contents of `crazygames-upload` (not the containing folder) and upload that ZIP as the HTML5 game build.

**Important:** CrazyGames hosts game files but does not provide your multiplayer game server. Online mode will not work on CrazyGames until you deploy the included server and configure its `wss://` address.

## CrazyGames notes
- `index.html` includes the official CrazyGames HTML5 SDK v3 loader. The game initializes it safely and remains playable when the SDK is unavailable.
- Gameplay start/stop hooks are called when entering/leaving a match.
- Basic gameplay lifecycle events, audio mute settings, and room availability updates are wired to SDK v3. The friend-join listener and CrazyGames account username lookup are wired. Validate the full invite/join flow in CrazyGames Preview and complete any platform-specific QA feedback before targeting Full Launch.
- Submit the game through the CrazyGames Developer Portal and complete its preview/QA process. A ZIP is upload-ready in structure, not pre-approved or guaranteed to pass QA.

## Rules implemented
- Four tokens per player; roll a six to enter from base.
- Exact roll required to finish at home (57 steps).
- Safe squares protect tokens; landing on an unprotected opponent sends it back to base.
- Rolling a six or capturing grants another turn.
- First player to finish all four tokens wins.

## Controls
- Click/tap the dice to roll.
- Click/tap one of your glowing tokens to move it.
- Mobile touch and desktop mouse supported.

## Project structure
- `crazygames-upload/` — upload the contents of this folder to CrazyGames.
- `online-server/` — WebSocket multiplayer backend; deploy separately.
- `tests/` — Node test suite for game rules.

## Test rules
From the project root:
```bash
node --test tests/*.test.js
```
