export const COLORS = [
  { id: 'red', name: 'Ruby', hex: '#F04452', dark: '#A91F36', start: 0, angle: -135 },
  { id: 'green', name: 'Emerald', hex: '#21B981', dark: '#087A58', start: 13, angle: -45 },
  { id: 'yellow', name: 'Sunshine', hex: '#F7C948', dark: '#B27A12', start: 26, angle: 45 },
  { id: 'blue', name: 'Sapphire', hex: '#4C8DFF', dark: '#2452B0', start: 39, angle: 135 },
];
export const SAFE = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
export const makeGame = (players) => ({
  players: players.map((p, i) => ({ id: p.id ?? `p${i}`, name: p.name || `Player ${i + 1}`, color: p.color || COLORS[i].id, isBot: !!p.isBot, tokens: [-1, -1, -1, -1] })),
  turn: 0, dice: null, legalMoves: [], lastRoll: null, winner: null, started: true, message: 'Roll a 6 to bring a token out!', moveCount: 0,
});

export function createLocalPlayers(name, count = 2, againstComputer = false) {
  const total = Math.max(2, Math.min(4, Number(count) || 2));
  return Array.from({ length: total }, (_, i) => ({
    id: i === 0 ? 'local-human' : `local-${i}`,
    name: i === 0 ? (String(name || 'Player').slice(0, 16)) : againstComputer ? `Bot ${i}` : `Player ${i + 1}`,
    color: COLORS[i].id,
    isBot: !!againstComputer && i > 0,
  }));
}

export function legalMoves(game, playerIndex, dice) {
  const p = game.players[playerIndex]; if (!p || game.winner) return [];
  return p.tokens.map((step, token) => ({ token, to: step < 0 ? (dice === 6 ? 0 : -1) : step + dice <= 57 ? step + dice : -1 }))
    .filter(m => m.to >= 0);
}
export function rollDice(game, value = Math.floor(Math.random() * 6) + 1) {
  if (game.winner || game.dice !== null) return game;
  game.dice = value; game.lastRoll = value;
  game.legalMoves = legalMoves(game, game.turn, value);
  game.message = game.legalMoves.length ? `${game.players[game.turn].name}: choose a token` : `${game.players[game.turn].name} has no move`;
  if (!game.legalMoves.length) { if (value !== 6) advanceTurn(game); else { game.dice = null; game.message = 'No move. Roll again!'; } }
  return game;
}
export function moveToken(game, tokenIndex) {
  if (game.dice === null || game.winner) return game;
  const p = game.players[game.turn]; const move = game.legalMoves.find(m => m.token === tokenIndex);
  if (!move) return game;
  const from = p.tokens[tokenIndex]; p.tokens[tokenIndex] = move.to; game.moveCount++;
  let captured = 0;
  if (move.to >= 0 && move.to < 52) {
    const landing = (COLORS.find(c => c.id === p.color).start + move.to) % 52;
    if (!SAFE.has(landing)) {
      for (const opponent of game.players) if (opponent !== p) {
        opponent.tokens = opponent.tokens.map(step => {
          if (step >= 0 && step < 52 && (COLORS.find(c => c.id === opponent.color).start + step) % 52 === landing) { captured++; return -1; }
          return step;
        });
      }
    }
  }
  if (p.tokens.every(s => s === 57)) { game.winner = p.id; game.message = `${p.name} wins!`; game.dice = null; game.legalMoves = []; return game; }
  const extra = game.dice === 6 || captured > 0 || move.to === 57;
  const rolled = game.dice; game.dice = null; game.legalMoves = [];
  if (!extra) advanceTurn(game);
  else game.message = captured ? `${p.name} captured a token! Roll again.` : rolled === 6 ? `${p.name} rolled a 6. Roll again!` : `${p.name} reached home! Roll again.`;
  if (!extra) game.message = `${game.players[game.turn].name}'s turn`;
  return game;
}
export function advanceTurn(game) { game.turn = (game.turn + 1) % game.players.length; game.dice = null; game.legalMoves = []; }
export function getTrackIndex(player, step) { return (COLORS.find(c => c.id === player.color).start + step) % 52; }
