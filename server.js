
const express=require('express'),http=require('http'),{Server}=require('socket.io'),crypto=require('crypto');
const app=express(),server=http.createServer(app),io=new Server(server);
app.use(express.static('public'));
const rooms=new Map();
function send(r){io.to(r.id).emit('state',{id:r.id,players:r.players.map(p=>({name:p.name,symbol:p.symbol,online:!!p.socket})),board:r.board,turn:r.turn,winner:r.winner,winning:r.winning,scores:r.scores,mode:r.mode,deadline:r.deadline,rematch:r.rematch});}
function win(b){for(const line of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]])if(b[line[0]]&&b[line[0]]===b[line[1]]&&b[line[1]]===b[line[2]])return line;return null;}
function reset(r){r.board=Array(9).fill('');r.winner=null;r.winning=null;r.turn='X';r.rematch=[];r.players.forEach(p=>p.symbol=p.symbol==='X'?'O':'X');r.deadline=r.mode==='timed'?Date.now()+10000:null;send(r);}
io.on('connection',s=>{
s.on('join',({room,name,token,mode},reply)=>{
room=String(room||'').replace(/[^a-zA-Z0-9-]/g,'').slice(0,40);name=String(name||'لاعب').slice(0,24);token=String(token||'').slice(0,100);
if(!room)return reply({error:'رمز الغرفة غير صحيح'});
let r=rooms.get(room);
if(!r){r={id:room,players:[],board:Array(9).fill(''),turn:'X',winner:null,winning:null,scores:{X:0,O:0,draw:0},mode:mode==='timed'?'timed':'free',deadline:null,rematch:[],last:Date.now()};rooms.set(room,r);}
let p=r.players.find(p=>p.token===token&&token);
if(!p){if(r.players.length>=2)return reply({error:'الغرفة ممتلئة'});token=crypto.randomUUID();p={name,symbol:r.players.length?'O':'X',token,socket:null};r.players.push(p);}
if(p.socket)io.sockets.sockets.get(p.socket)?.leave(room);
p.socket=s.id;s.data={room,token};s.join(room);r.last=Date.now();
if(r.players.length===2&&!r.deadline&&r.mode==='timed'&&!r.winner)r.deadline=Date.now()+10000;
reply({token,room});send(r);
});
s.on('move',i=>{let r=rooms.get(s.data?.room),p=r?.players.find(p=>p.token===s.data.token);if(!p||r.players.length!==2||r.winner||p.symbol!==r.turn||!Number.isInteger(i)||i<0||i>8||r.board[i])return;r.board[i]=p.symbol;r.last=Date.now();let line=win(r.board);if(line){r.winner=p.symbol;r.winning=line;r.scores[p.symbol]++;r.deadline=null;}else if(r.board.every(Boolean)){r.winner='draw';r.scores.draw++;r.deadline=null;}else{r.turn=r.turn==='X'?'O':'X';r.deadline=r.mode==='timed'?Date.now()+10000:null;}send(r);});
s.on('rematch',()=>{let r=rooms.get(s.data?.room),p=r?.players.find(p=>p.token===s.data.token);if(!p||!r.winner)return;if(!r.rematch.includes(p.token))r.rematch.push(p.token);if(r.rematch.length===2)reset(r);else send(r);});
s.on('surrender',()=>{let r=rooms.get(s.data?.room),p=r?.players.find(p=>p.token===s.data.token);if(!p||r.winner||r.players.length!==2)return;r.winner=p.symbol==='X'?'O':'X';r.scores[r.winner]++;r.deadline=null;send(r);});
s.on('reaction',emoji=>{if(!['😂','😢','❤️','😮'].includes(emoji))return;let r=rooms.get(s.data?.room),p=r?.players.find(p=>p.token===s.data.token);if(!p||Date.now()-(s.data.reacted||0)<1500)return;s.data.reacted=Date.now();s.to(r.id).emit('reaction',{emoji,name:p.name});});
s.on('disconnect',()=>{let r=rooms.get(s.data?.room),p=r?.players.find(p=>p.token===s.data.token);if(p&&p.socket===s.id){p.socket=null;send(r);}});
});
setInterval(()=>{let now=Date.now();for(const [id,r] of rooms){if(now-r.last>86400000){rooms.delete(id);continue;}if(r.mode==='timed'&&r.deadline&&now>=r.deadline&&!r.winner&&r.players.length===2){r.winner=r.turn==='X'?'O':'X';r.scores[r.winner]++;r.deadline=null;send(r);}}},500);
server.listen(process.env.PORT||3000,'0.0.0.0');
