// 멀티 플레이 대기실: 접속자 목록과 채팅 (Firebase Realtime Database)
(function(g){
const DB='https://kimminho21-default-rtdb.firebaseio.com/lobby/';
const sid=Math.random().toString(36).slice(2,10);
let room=null; // 지금 열려 있는 대기실
async function req(path,opt,query){
  const r=await fetch(DB+path+'.json'+(query||''),{cache:'no-store',signal:AbortSignal.timeout(6000),...opt});
  if(!r.ok)throw new Error(r.status);return r.json();
}
const stamp={'.sv':'timestamp'};
function leave(){
  if(!room)return;clearTimeout(room.timer);room=null;
  req('online/'+sid,{method:'DELETE',keepalive:true}).catch(()=>{});
}
function open(app,name,back){
  leave();
  app.innerHTML=`<div class="lobby"><div class="head"><button id="back">←</button><h2>멀티 플레이 대기실</h2></div>
    <div id="state" class="lstate">연결하는 중…</div><div id="users" class="lusers"></div><div id="log" class="llog"></div>
    <form id="form" class="lform" autocomplete="off"><input id="msg" maxlength="100" placeholder="메시지를 입력하세요" enterkeyhint="send"><button id="send">보내기</button></form></div>`;
  const q=s=>app.querySelector(s),me=room={name,now:0,beat:0,shown:'',sent:0};
  const fail=e=>{q('#state').textContent=/40[13]/.test(e.message)?'서버가 막고 있어요. Firebase 규칙에서 lobby를 허용해 주세요.':'연결이 끊겼어요. 다시 시도하는 중…'};
  async function tick(){
    clearTimeout(me.timer);
    try{
      if(!me.now||Date.now()-me.beat>6000){ // 나 여기 있어요
        const res=await req('online/'+sid,{method:'PUT',body:JSON.stringify({id:name,t:stamp})});
        me.beat=Date.now();me.now=res.t;
      }
      const [online,chat]=await Promise.all([req('online'),req('chat',{},'?orderBy=%22%24key%22&limitToLast=50')]);
      if(room!==me){req('online/'+sid,{method:'DELETE'}).catch(()=>{});return}
      const now=me.now+(Date.now()-me.beat);
      const users=Object.entries(online||{}).filter(([k,u])=>u&&now-u.t<20000).sort(([a,x],[b,y])=>(b===sid)-(a===sid)||String(x.id).localeCompare(String(y.id))||a.localeCompare(b)); // 나를 맨 위에
      q('#state').textContent=`접속 중 ${users.length}명`+(users.length<2?' · 상대를 기다리는 중…':'');
      q('#users').replaceChildren(...users.map(([k,u])=>Object.assign(document.createElement('span'),{textContent:String(u.id)+(k===sid?' (나)':''),className:k===sid?'mine':''})));
      const list=Object.entries(chat||{}).filter(([k,m])=>m&&typeof m.m==='string'&&now-m.t<86400000).sort((a,b)=>a[1].t-b[1].t);
      const sign=list.map(([k])=>k).join();
      if(sign!==me.shown){
        const log=q('#log'),bottom=!me.shown||log.scrollHeight-log.scrollTop-log.clientHeight<60;me.shown=sign;
        log.replaceChildren(...list.map(([k,m])=>{
          const row=document.createElement('p');row.className=m.sid===sid?'mine':'';
          row.append(Object.assign(document.createElement('b'),{textContent:String(m.id)}),Object.assign(document.createElement('span'),{textContent:m.m.slice(0,100)}));return row}));
        if(bottom)log.scrollTop=log.scrollHeight;
      }
    }catch(e){if(room===me)fail(e)}
    if(room===me){clearTimeout(me.timer);me.timer=setTimeout(tick,1500)}
  }
  q('#back').onclick=()=>{leave();back()};
  q('#form').onsubmit=async e=>{
    e.preventDefault();const input=q('#msg'),text=input.value.trim();
    if(!text||Date.now()-me.sent<700)return;me.sent=Date.now();input.value='';input.focus();
    try{await req('chat',{method:'POST',body:JSON.stringify({id:name,sid,m:text,t:stamp})});if(room===me){me.shown='';tick()}}
    catch(err){if(room===me){input.value=text;fail(err)}}
  };
  tick();
}
addEventListener('pagehide',()=>{if(room)req('online/'+sid,{method:'DELETE',keepalive:true}).catch(()=>{})});
g.Lobby={open,leave};
})(window);
