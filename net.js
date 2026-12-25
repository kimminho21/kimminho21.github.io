'use strict';
// 같이 놀기: 같은 맵에 있는 사람이 실시간으로 보이고 채팅할 수 있어요 (Firebase 실시간 스트림)
const Net=(()=>{
  const peers=new Map(),lines=[],LIVE=26000,MAX=30;
  let mine='',on=false,off=0,room=null,talk=null,keysSeen=[],sent=0,lastBody='',lastInfo='',said=0,blocked=false,open=false,unread=0,busy=false;
  const box=$('chatBox'),list=$('chatList'),field=$('chatText'),feed=$('chatFeed'),who=$('chatWho'),btn=$('chatBtn');
  const now=()=>Date.now()+off,good=v=>typeof v==='number'&&Number.isFinite(v),name=v=>typeof v==='string'&&/^[가-힣a-zA-Z0-9_]{2,10}$/.test(v);
  const me_=()=>encodeURIComponent(me.id),send=(path,method,body)=>request(path,{method,body:body===undefined?undefined:JSON.stringify(body),keepalive:true});
  function cleanLook(l){const o={};for(const s in SLOTS){const k=l&&l[s];o[s]=typeof k==='string'&&Object.hasOwn(ITEMS,k)&&ITEMS[k].type===s?k:''}return o}
  function person(id,v){ // 서버에서 온 한 사람. 이상한 값은 버려요
    if(!me||id===me.id){if(v&&v.p&&good(v.p.t))off=v.p.t-Date.now();return}
    if(!v||!name(id)){peers.delete(id);return}
    let q=peers.get(id);
    if(v.p&&good(v.p.x)&&good(v.p.y)&&good(v.p.t)&&(v.p.m==='town'||v.p.m==='cave'||Object.hasOwn(REGIONS,v.p.m))){
      const x=Math.max(0,Math.min(W,v.p.x)),y=Math.max(0,Math.min(W,v.p.y));
      if(!q){q={id,x,y,lv:1,look:cleanLook(),face:faceOf(),key:'',say:null,hit:0,swing:0};peers.set(id,q)}
      if(q.map!==v.p.m||Math.hypot(q.x-x,q.y-y)>400){q.x=x;q.y=y}
      q.map=v.p.m;q.tx=x;q.ty=y;q.v=Math.hypot(x-q.x,y-q.y)/.55;q.t=v.p.t;if(good(v.p.c)&&v.p.c!==q.hit){if(q.hit)q.swing++;q.hit=v.p.c}
    }
    if(q&&v.i){q.lv=good(v.i.lv)?Math.max(1,Math.min(LV_MAX,Math.floor(v.i.lv))):1;q.look=cleanLook(v.i.look);q.face=faceOf(v.i.face);q.key=JSON.stringify([q.look,q.face])}
  }
  const raw={};
  function put(path,data,patch){ // Firebase 스트림 한 건을 내 복사본에 반영해요
    const k=path.split('/').filter(Boolean).map(decodeURIComponent);
    if(!k.length){if(!patch)for(const id in raw)if(!data||!(id in data)){delete raw[id];person(id,null)}for(const id in data||{}){raw[id]=data[id];person(id,raw[id])}return}
    const id=k[0];
    if(k.length===1){raw[id]=patch?{...raw[id],...data}:data}
    else{const o=raw[id]=raw[id]&&typeof raw[id]==='object'?raw[id]:{};if(k.length===2)o[k[1]]=patch?{...o[k[1]],...data}:data;else if(o[k[1]])o[k[1]][k[2]]=data}
    if(!raw[id])delete raw[id];person(id,raw[id]);
  }
  function message(key,v,old){
    if(!v){keysSeen=keysSeen.filter(k=>k!==key);return}
    if(keysSeen.includes(key)||!name(v.id)||typeof v.msg!=='string')return;
    keysSeen.push(key);const msg=v.msg.slice(0,80);lines.push({id:v.id,msg,t:good(v.t)?v.t:now()});if(lines.length>60)lines.shift();
    const row=document.createElement('p'),b=document.createElement('b');b.textContent=v.id;row.append(b,' '+msg);if(me&&v.id===me.id)row.className='me';list.append(row);while(list.children.length>60)list.firstChild.remove();list.scrollTop=1e6;
    if(old)return;
    if(me&&v.id===me.id)hero.say={text:msg,t:6};else{const q=peers.get(v.id);if(q)q.say={text:msg,t:6}}
    // 모두의 화면 가운데에 크게 띄워요. 어느 맵에 있어도 보여요
    const f=row.cloneNode(true);f.prepend('📢 ');feed.append(f);while(feed.children.length>3)feed.firstChild.remove();setTimeout(()=>f.remove(),8000);if(!open&&(!me||v.id!==me.id)){unread++;badge()}
  }
  function stream(path,fn){
    const s=new EventSource(DB+path);
    for(const kind of ['put','patch'])s.addEventListener(kind,e=>{const d=parse(e.data);if(d&&typeof d.path==='string'){blocked=false;fn(d.path,d.data,kind==='patch')}});
    s.addEventListener('cancel',()=>{blocked=true;s.close();status()});
    s.onerror=()=>{if(s.readyState===2){blocked=true;status()}};
    return s;
  }
  function begin(){
    if(on||!me||!cloud)return;on=true;mine=me.id;let first=true;
    room=stream('room.json',put);
    talk=stream(`chat.json?orderBy=${encodeURIComponent('"$key"')}&limitToLast=${MAX}`,(path,data)=>{
      const k=path.split('/').filter(Boolean);
      if(!k.length){for(const key of Object.keys(data||{}).sort())message(key,data[key],first||now()-data[key].t>15000)}else if(k.length===1)message(k[0],data,false);
      first=false;
    });
  }
  function finish(){if(room)room.close();if(talk)talk.close();room=talk=null;on=false;if(mine&&cloud)fetch(url('room/'+encodeURIComponent(mine)),{method:'DELETE',keepalive:true}).catch(()=>{})}
  // 튕겨서 남은 오래된 흔적은 치워요
  setTimeout(()=>{if(me&&on)for(const id in raw){const t=raw[id]&&raw[id].p&&raw[id].p.t;if(id!==me.id&&!(t>now()-36e5))send('room/'+encodeURIComponent(id),'DELETE').catch(()=>{})}},45000);
  const alive=()=>[...peers.values()].filter(q=>now()-q.t<LIVE);
  function publish(){
    if(!on||blocked||busy||document.hidden)return;
    const t=performance.now(),crowd=alive().some(q=>q.map===map&&map!=='cave');
    const info=JSON.stringify({lv:me.lv,look:lookOf(me),face:faceOf(me.face)}),body=[map,Math.round(hero.x),Math.round(hero.y),hero.combo].join();
    // 근처에 사람이 있으면 자주, 혼자면 드물게 보내서 무료 용량을 아껴요
    if(t-sent<(body===lastBody&&info===lastInfo?10000:crowd?450:4000)&&!(body.split(',')[0]!==lastBody.split(',')[0]))return;
    sent=t;const data={p:{m:map,x:Math.round(hero.x),y:Math.round(hero.y),c:hero.combo||0,t:{'.sv':'timestamp'}}};if(info!==lastInfo)data.i=JSON.parse(info);
    busy=true;send('room/'+me_(),'PATCH',data).then(()=>{lastBody=body;lastInfo=info},e=>{if(/^40[13]$/.test(e.message)){blocked=true;status()}}).finally(()=>{busy=false});
  }
  async function say(text){
    const msg=text.replace(/\s+/g,' ').trim().slice(0,80);if(!msg)return true;
    if(!on||blocked){status();return false}
    if(performance.now()-said<900){log('조금만 천천히 말해주세요 🙂');return false}
    said=performance.now();
    try{await send('chat','POST',{id:me.id,msg,t:{'.sv':'timestamp'}});if(keysSeen.length>=MAX)send('chat/'+keysSeen.shift(),'DELETE').catch(()=>{});return true}
    catch(e){if(/^40[13]$/.test(e.message))blocked=true;status();log('메시지를 보내지 못했어요');return false}
  }
  const place=m=>m==='town'?'마을':m==='cave'?'동굴':REGIONS[m]?REGIONS[m].name:'';
  function status(){
    who.textContent='';
    if(!cloud){who.textContent='온라인에 연결되지 않아서 채팅을 쓸 수 없어요';return}
    if(blocked){who.textContent='채팅 서버가 막혀 있어요 (Firebase 규칙에 room, chat 허용이 필요해요)';return}
    const l=alive();who.append(l.length?`지금 ${l.length+1}명 접속 중 · 이름을 누르면 그 맵으로 가요 `:'지금은 혼자예요. 친구를 불러보세요! ');
    for(const q of l.slice(0,20)){const b=document.createElement('button');b.textContent=`${q.id} · ${place(q.map)}`;b.onclick=()=>{if(q.map==='cave')return log('동굴은 혼자 도전하는 곳이에요');if(map==='cave')return log('동굴에서 나온 뒤에 갈 수 있어요');if(q.map!==map){if(q.map==='town')goHome();else if(enter(q.map)===false)return show(false)}hero.x=Math.max(30,Math.min(W-30,q.tx+40));hero.y=Math.max(30,Math.min(W-30,q.ty+20));target=dest=null;show(false)};who.append(b)}
  }
  function badge(){const n=me&&on&&!blocked?alive().length+1:0;btn.textContent='💬';const s=document.createElement('small');s.textContent=unread?`+${unread}`:n?`${n}명`:'채팅';s.className=unread?'new':'';btn.append(s)}
  function show(v){open=v;box.classList.toggle('hide',!v);feed.classList.toggle('low',v);if(v){unread=0;status();list.scrollTop=1e6;for(const k in keys)delete keys[k];if(!matchMedia('(pointer:coarse)').matches)field.focus()}else field.blur();badge()}
  btn.onclick=()=>show(!open);$('chatClose').onclick=()=>show(false);
  $('chatForm').onsubmit=async e=>{e.preventDefault();const v=field.value;field.value='';if(!await say(v)&&!field.value)field.value=v};
  for(const k of ['keydown','keyup'])field.addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.key==='Escape')show(false)}); // 글을 쓰는 동안 캐릭터가 움직이지 않게
  addEventListener('keydown',e=>{if(e.key==='Enter'&&me&&!open&&!document.querySelector('.modal:not(.hide)')&&document.activeElement===document.body){e.preventDefault();show(true)}});
  addEventListener('pagehide',finish);addEventListener('pageshow',e=>{if(e.persisted)begin()});
  setInterval(()=>{if(!me)return;btn.classList.remove('hide');if(!on)begin();publish()},150);
  setInterval(()=>{if(me){badge();if(open&&!who.matches(':hover'))status()}},3000);
  return {peers,say,show,get blocked(){return blocked},
    near(){return map==='cave'?[]:alive().filter(q=>q.map===map&&q.look).sort((a,b)=>dist(a,hero)-dist(b,hero)).slice(0,16)},
    tick(dt){for(const q of peers.values()){const dx=q.tx-q.x,dy=q.ty-q.y,d=Math.hypot(dx,dy);if(d>.5){const s=Math.min(d,Math.max(20,q.v)*dt);q.x+=dx/d*s;q.y+=dy/d*s}if(q.say&&(q.say.t-=dt)<=0)q.say=null}if(hero.say&&(hero.say.t-=dt)<=0)hero.say=null}};
})();
