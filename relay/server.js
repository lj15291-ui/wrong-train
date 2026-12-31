// Passes messages on between the players of one room when their networks do not let them connect directly. Keeps nothing, needs nothing but `ws`.
// host: /?room=12345&host=<key>   friend: /?room=12345
const http=require('http'),{WebSocketServer}=require('ws');const rooms=new Map(),MAX=6;let N=0;
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/plain','access-control-allow-origin':'*'});r.end('ok '+rooms.size)});const wss=new WebSocketServer({server:srv,maxPayload:256*1024});
const say=(w,d)=>w?.readyState===1&&w.send(JSON.stringify(d));
wss.on('connection',(w,q)=>{const u=new URL(q.url,'http://x'),code=u.searchParams.get('room')||'',key=u.searchParams.get('host');w.live=true;w.on('pong',()=>w.live=true);w.on('error',()=>{});if(!/^\d{5}$/.test(code))return w.close();
  if(key){const o=rooms.get(code);if(o&&o.key!==key&&o.host.readyState===1){say(w,{k:'taken'});return w.close()}if(o){for(const g of o.g.values())g.close();o.host.close()}const R={key,host:w,g:new Map()};rooms.set(code,R);say(w,{k:'ok'});
    w.on('message',m=>{let d;try{d=JSON.parse(m)}catch(e){return}const g=R.g.get(d.f);if(!g)return;if(d.k==='bye')g.close();else say(g,{d:d.d})});w.on('close',()=>{for(const g of R.g.values())g.close();if(rooms.get(code)===R)rooms.delete(code)})}
  else{const R=rooms.get(code);if(!R||R.g.size>=MAX){say(w,{k:'none'});return w.close()}const f='g'+(++N);R.g.set(f,w);say(w,{k:'ok'});w.on('message',m=>{let d;try{d=JSON.parse(m)}catch(e){return}say(R.host,{f,d:d.d})});w.on('close',()=>{R.g.delete(f);say(R.host,{f,k:'bye'})})}});
setInterval(()=>{for(const w of wss.clients){if(!w.live){w.terminate();continue}w.live=false;w.ping()}},20000);
srv.listen(process.env.PORT||8790,()=>console.log('relay',srv.address().port));
