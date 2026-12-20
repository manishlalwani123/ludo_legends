LUDO LEGENDS — CRAZYGAMES HTML5 UPLOAD

Upload the CONTENTS of this folder as your HTML5 game ZIP.
The ZIP should contain index.html at its root, not a parent folder.

This package includes the CrazyGames HTML5 SDK v3 loader and basic game lifecycle + room metadata integration.

ONLINE MULTIPLAYER SETUP (REQUIRED BEFORE ONLINE MODE WORKS ON CRAZYGAMES)
1. Deploy the separate online-server folder from the full project ZIP to a Node.js host with WebSocket support.
2. Set the host's start command to: npm start
3. Copy the deployed secure WebSocket address (wss://...).
4. Open game.js and edit makeSocketUrl() to return your wss:// address, or add this to index.html inside <head>:
   <meta name="ludo-server" content="wss://YOUR-DEPLOYED-SERVER">
5. Recreate the upload ZIP.

Local Pass & Play and VS Computer modes work without an online server.
The game build is not pre-approved by CrazyGames; use the Developer Portal Preview and QA submission process.
