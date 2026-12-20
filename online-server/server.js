import { WebSocketServer } from 'ws';
import { COLORS, makeGame, rollDice, moveToken } from './ludo.js';
import { randomBytes } from 'node:crypto';
const PORT = Number(process.env.PORT || 8787);
const rooms = new Map();
const wss = new WebSocketServer({ port: PORT, perMessageDeflate: false });
const send = (ws, data) => { if (ws.readyState === 1) ws.send(JSON.stringify(data)); };
const code = () => randomBytes(4).toString('hex').slice(0,6).toUpperCase();
function publicPlayers(room){return room.players.map(p=>({id:p.id,name:p.name,online:!!p.ws}));}
function broadcast(room){const payload={type:'state',code:room.code,started:!!room.game,game:room.game,players:publicPlayers(room)};for(const p of room.players)if(p.ws)send(p.ws,payload);}
function start(room){if(room.game||room.players.length<2)return;room.game=makeGame(room.players.map((p,i)=>({id:p.id,name:p.name,color:COLORS[i].id})));broadcast(room);}
function error(ws,message){send(ws,{type:'error',message});}
wss.on('connection',ws=>{
  ws.id=randomBytes(8).toString('hex');ws.room=null;ws.player=null;
  ws.on('message',raw=>{let msg;try{msg=JSON.parse(raw.toString())}catch{return error(ws,'Invalid message.');}
    if(msg.type==='create'){
      if(ws.room)return error(ws,'You are already in a room.');let roomCode=code();while(rooms.has(roomCode))roomCode=code();const p={id:ws.id,name:String(msg.name||'Player').slice(0,16),ws};const room={code:roomCode,players:[p],game:null,created:Date.now()};rooms.set(roomCode,room);ws.room=room;ws.player=p;send(ws,{type:'joined',code:roomCode,playerId:p.id,players:publicPlayers(room)});broadcast(room);return;
    }
    if(msg.type==='join'){
      if(ws.room)return error(ws,'You are already in a room.');const room=rooms.get(String(msg.code||'').toUpperCase());if(!room)return error(ws,'Room not found. Check the code.');if(room.players.length>=4)return error(ws,'This room is full.');if(room.game)return error(ws,'This match has already started. Create a new room.');const p={id:ws.id,name:String(msg.name||'Player').slice(0,16),ws};room.players.push(p);ws.room=room;ws.player=p;send(ws,{type:'joined',code:room.code,playerId:p.id,players:publicPlayers(room)});if(room.players.length>=2)start(room);else broadcast(room);return;
    }
    const room=ws.room,p=ws.player;if(!room||!p)return error(ws,'Join a room first.');if(!room.game)return error(ws,'Waiting for another player.');if(room.game.winner)return error(ws,'This game has ended.');const current=room.game.players[room.game.turn];if(!current||current.id!==p.id)return error(ws,'It is not your turn.');
    if(msg.type==='roll'){if(room.game.dice!==null)return error(ws,'Choose a token first.');rollDice(room.game);broadcast(room);return;}
    if(msg.type==='move'){if(room.game.dice===null)return error(ws,'Roll the dice first.');const token=Number(msg.token);if(!Number.isInteger(token)||token<0||token>3)return error(ws,'Invalid token.');const before=room.game.moveCount;moveToken(room.game,token);if(room.game.moveCount===before)return error(ws,'That token cannot move.');broadcast(room);return;}
  });
  ws.on('close',()=>{const room=ws.room;if(!room)return;const p=room.players.find(x=>x.id===ws.id);if(p){p.ws=null;for(const other of room.players)if(other.ws)send(other.ws,{type:'notice',message:`${p.name} disconnected. Their seat is reserved.`});broadcast(room);}setTimeout(()=>{if(room.players.every(x=>!x.ws)){rooms.delete(room.code);}},5*60*1000);});
});
setInterval(()=>{const now=Date.now();for(const [key,room] of rooms){if(!room.players.some(p=>p.ws)&&now-room.created>30*60*1000)rooms.delete(key);}},60*1000).unref();
console.log(`Ludo Legends multiplayer server listening on ws://0.0.0.0:${PORT}`);
