# Gameplay feedback update

- Dice display now shows the current roll, or the last result while the next turn is waiting, instead of `?` when no token can move.
- Local and computer token movement is animated square-by-square with a 175 ms pause per square and a sound cue during movement.
- One legal move remains automatic; multiple legal moves still require player selection.
- Added a regression test for visible dice result after a no-move roll.

Verification: `npm test` (16/16 passed); `npm run check` passed. Browser and live online multiplayer testing remain outstanding.
