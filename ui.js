// 화면
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal');
const V='?v=2',art=id=>`img/${id}.webp${V}`;
const TYPE={land:'지형',unit:'캐릭터',magic:'마법',item:'아이템'};
const vars=el=>`--c:${EL[el].color};--d:${EL[el].dark}`;
const store={get(){try{return JSON.parse(localStorage.getItem('seal_deck'))||[]}catch(e){return []}},set(d){try{localStorage.setItem('seal_deck',JSON.stringify(d))}catch(e){}}};

// u: 필드에 나온 캐릭터(지금 능력치)
function cardHTML(id,{cls='',u=null,cnt=0,attr=''}={}){
  const c=CARDS[id],gem=(k,v,b)=>`<i class="g ${k}${b!==undefined&&v>b?' up':''}${b!==undefined&&v<b?' low':''}">${v}</i>`;
  const st=c.type==='unit'?gem('atk',u?u.atk:c.atk,u?c.atk:undefined)+gem('def',u?u.def:c.def,u?c.def:undefined)+gem('hp',u?u.hp:c.hp,u?c.hp:undefined)
    :c.type==='item'?gem('atk','+'+c.atk)+gem('def','+'+c.def)+gem('hp','+'+c.hp):'';
  const kws=u?u.kw:c.kw||[];
  return `<div class="card t-${c.type} ${cls}" style="${vars(c.el)}" ${attr}><img class="art" src="${art(id)}" alt="" draggable="false">
    <div class="frame"></div>${c.type==='land'?'':`<div class="cost">${c.cost}</div>`}${c.type==='magic'||c.type==='item'?`<div class="kind">${TYPE[c.type]}</div>`:''}
    ${u&&(kws.length||u.item)?`<div class="badge">${u.item?'⚔ ':''}${kws.map(k=>KW[k][0]).join(' ')}</div>`:''}
    <div class="nm">${c.name}</div><div class="st">${st}</div>${cnt?`<div class="cnt">×${cnt}</div>`:''}</div>`;
}
function detail(id,u,buttons=[]){
  const c=CARDS[id];
  const extra=u?[...u.kw.filter(k=>!c.kw.includes(k)).map(k=>`${KW[k][0]}: ${KW[k][1]}`),u.item?`장착: ${CARDS[u.item].name}`:'',u.frozen?'❄ 빙결됨':''].filter(Boolean):[];
  show(`<div class="big">${cardHTML(id,{u})}</div><p>${EL[c.el].name} · ${TYPE[c.type]}${c.cost?` · 소울 ${c.cost}`:''}<br>${[c.text,...extra].filter(Boolean).join('<br>')}</p><div class="row"></div>`,
    [...buttons,['닫기',()=>{}]]);
}
function show(html,buttons){
  modal.innerHTML=`<div class="box">${html}</div>`;modal.classList.remove('hide');
  const row=modal.querySelector('.row');
  for(const [label,fn,off] of buttons){const b=document.createElement('button');b.textContent=label;b.disabled=!!off;b.onclick=()=>{modal.classList.add('hide');fn()};row.append(b)}
}

/* ---------- 배경음악 ---------- */
let muted=false;try{muted=localStorage.getItem('seal_mute')==='1'}catch(e){}
const music=new Audio();music.loop=true;music.volume=.45;let track='';
function bgm(name){if(track!==name){track=name;music.src=`bgm/${name}.mp3`}if(!muted&&!document.hidden)music.play().catch(()=>{})}
const soundBtn=()=>`<button class="snd" style="padding:3px 9px">${muted?'🔇':'🔊'}</button>`;
function bindSound(){const b=$('.snd');if(b)b.onclick=()=>{muted=!muted;try{localStorage.setItem('seal_mute',muted?'1':'0')}catch(e){}muted?music.pause():bgm(track);b.textContent=muted?'🔇':'🔊'}}
// 브라우저는 화면을 한 번 눌러야 소리를 틀 수 있어요
document.addEventListener('click',()=>{if(!muted&&music.paused)bgm(track)});
document.addEventListener('contextmenu',e=>e.preventDefault()); // 길게 눌러도 메뉴가 안 뜨게
document.addEventListener('visibilitychange',()=>document.hidden?music.pause():!muted&&bgm(track));

/* ---------- 처음 화면 ---------- */
const STARTERS=[['fire'],['water'],['light'],['nature']];
const HERO={fire:'_u6_0',water:'_u6_0',light:'_u6_0',nature:'_u6_4'};
// 전장 위로 떠오르는 불씨 (화면을 다시 그려도 끊기지 않게 따로 둬요)
const sparks=document.createElement('div');sparks.id='sparks';
for(let i=0;i<28;i++){const s=document.createElement('i'),c=['#ff8a3a','#6ac8ff','#ffd86a','#8ae070','#c890ff'][i%5],r=Math.random;
  s.style.cssText=`left:${r()*100}%;--c:${c};--x:${(r()-.5)*90}px;width:${2+r()*4}px;animation-duration:${6+r()*9}s;animation-delay:${-r()*15}s`;sparks.append(s)}
document.body.append(sparks);
function home(){
  sparks.classList.remove('on');app.classList.remove('battle');S=null;clearTimeout(timer);const mine=store.get(),bad=Game.checkDeck(mine);
  app.innerHTML=`<div class="scroll"><div style="text-align:right">${soundBtn()}</div><h1 class="title">네 개의 봉인</h1><div class="sub">어두운 판타지 카드 대전 · 베타 (모든 카드 무료)</div>
    <h2>덱을 골라 컴퓨터와 대전</h2><div class="decks">${STARTERS.map(([e])=>`<button data-e="${e}" style="${vars(e)};background-image:linear-gradient(transparent 30%,#000e 85%),url(${art(e+HERO[e])})"><b>${EL[e].name} 덱</b><small>${{fire:'피해 마법과 작열',water:'빙결과 되돌리기',light:'흡수와 회복·정화',nature:'관통과 강화'}[e]}</small></button>`).join('')}</div>
    <button class="wide" id="my" ${bad?'disabled':''}>⚔ 내가 만든 덱으로 대전${bad?' (먼저 덱을 저장해 주세요)':''}</button>
    <button class="wide" id="build">🃏 덱 만들기</button><button class="wide" id="rule">📜 규칙 보기</button>
    <div class="sub" style="margin-top:16px">그림: <a href="img/CREDITS.md" style="color:#c9b27a">The Battle for Wesnoth 작가들</a> (GPL · CC BY-SA 4.0)</div></div>`;
  bindSound();bgm('title');
  app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>battle(Game.autoDeck([b.dataset.e])));
  $('#my').onclick=()=>battle(mine.slice());$('#build').onclick=()=>builder();$('#rule').onclick=rules;
}
function rules(){
  show(`<h2>규칙</h2><p style="text-align:left">
  • 덱 30~50장, 라이프 ${Game.LIFE}. 시작 손패 5장은 <b>한 번만</b> 다시 섞을 수 있어요.<br>
  • 차례마다 손패를 <b>5장까지 채워요</b>. 차례마다 1장은 버릴 수 있어요.<br>
  • 차례마다 <b>지형은 1장</b> 깔 수 있어요.<br>
  • 깔린 지형 수만큼 소울이 생기고 차례마다 다시 차요. 카드를 쓰려면 <b>같은 속성 지형</b>이 1장 이상 있어야 해요.<br>
  • 캐릭터는 <b>나온 턴에도 바로</b> 공격해요.<br>
  • 피해 = 공격력 − 상대 방어력. 때리면 반격도 받아요. <b>받은 피해는 계속 남아요.</b> 버텨낸 유닛은 다음 공격을 그대로 받아요.<br>
  • 싸움은 <b>서로 부딪혀요</b>. 공격한 쪽도 상대의 공격력만큼(방어력 빼고) 피해를 받아요. (선제로 쓰러뜨리면 안 받아요)<br>
  • 카드는 <b>끌어다 놓아</b> 쓰고, 내 캐릭터도 끌어서 <b>순서를 바꿀 수</b> 있어요.<br>
  • 차례를 끝낼 때 내 캐릭터가 <b>왼쪽부터 자동으로</b> 공격해요. 상대의 <b>맨 왼쪽</b> 캐릭터를 때려요.<br>
  • 상대 캐릭터가 하나도 없어야 라이프를 때릴 수 있고, <b>그 캐릭터의 소울만큼</b> 라이프가 줄어요.<br>
  • 상대 라이프가 0이 되거나, 상대가 뽑을 카드가 없으면 승리!</p>
  <p style="text-align:left">${Object.values(KW).map(([n,t])=>`<b>${n}</b>: ${t}`).join('<br>')}</p><div class="row"></div>`,[['닫기',()=>{}]]);
}

/* ---------- 덱 만들기 ---------- */
function builder(){
  let deck=store.get(),el='fire';
  const order={land:0,unit:1,magic:2,item:3};
  const paint=()=>{
    const top=$('.scroll')?$('.scroll').scrollTop:0,n={};deck.forEach(id=>n[id]=(n[id]||0)+1);
    const list=Object.values(CARDS).filter(c=>c.el===el).sort((a,b)=>order[a.type]-order[b.type]||a.cost-b.cost);
    const count=t=>deck.filter(id=>CARDS[id].type===t).length;
    app.innerHTML=`<div class="head"><button id="back">←</button><h2>덱 ${deck.length}/50</h2><button id="auto">자동</button><button id="clear">비우기</button><button id="save">저장</button></div>
      <div class="sub" style="margin:6px 0 0">30~50장 · 지형 ${count('land')} · 캐릭터 ${count('unit')} · 마법 ${count('magic')} · 아이템 ${count('item')}</div>
      <div class="tabs">${Object.keys(EL).map(e=>`<button data-e="${e}" class="${e===el?'on':''}" style="${vars(e)}">${EL[e].name} ${deck.filter(id=>CARDS[id].el===e).length||''}</button>`).join('')}</div>
      <div class="scroll"><div class="grid">${list.map(c=>cardHTML(c.id,{cnt:n[c.id],attr:`data-id="${c.id}"`})).join('')}</div></div>`;
    $('.scroll').scrollTop=top;
    $('#back').onclick=home;
    $('#auto').onclick=()=>{const els=[...new Set(deck.map(id=>CARDS[id].el))].slice(0,2);deck=Game.autoDeck(els.length?els:[el]);paint()};
    $('#clear').onclick=()=>{deck=[];paint()};
    $('#save').onclick=()=>{const bad=Game.checkDeck(deck);if(bad)return show(`<p>${bad}</p><div class="row"></div>`,[['확인',()=>{}]]);store.set(deck);home()};
    app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{el=b.dataset.e;$('.scroll').scrollTop=0;paint()});
    app.querySelectorAll('[data-id]').forEach(d=>d.onclick=()=>{const id=d.dataset.id,c=CARDS[id],k=deck.filter(x=>x===id).length;
      detail(id,null,[[`빼기 (${k})`,()=>{const j=deck.indexOf(id);deck.splice(j,1);paint()},!k],
        ['넣기',()=>{deck.push(id);paint()},deck.length>=Game.DECKMAX||(c.type!=='land'&&k>=3)]])});
  };
  paint();
}

/* ---------- 대전 ---------- */
let S=null,pick=null,timer=null,logs=[],busy=false,ME=0;
function battle(deck){
  app.classList.add('battle');sparks.classList.add('on');bgm('battle');
  const E=Object.keys(EL).sort(()=>Math.random()-.5),foe=Game.autoDeck(E.slice(0,Math.random()<.5?1:2));
  S=Game.newGame(deck,foe);pick=null;logs=[];busy=fighting=false;
  // 컴퓨터도 지형이 0장이거나 4장 이상이면 한 번 다시 섞어요
  const n=S.p[1].hand.filter(id=>CARDS[id].type==='land').length;if(n===0||n>3)Game.mulligan(S,1);
  mullView();
}
function mullView(){
  paint();const p=S.p[ME];
  show(`<h2>시작 손패</h2><p>${S.cur===ME?'당신이 먼저예요':'상대가 먼저예요'}</p><div class="mull">${p.hand.map(id=>cardHTML(id)).join('')}</div><p>${p.mull?'섞기를 사용했어요':'한 번만 다시 섞을 수 있어요'}</p><div class="row"></div>`,
    [['다시 섞기',()=>{Game.mulligan(S,ME);mullView()},p.mull],['시작!',()=>{Game.start(S);after()}]]);
}
// 깔린 지형: 이번 차례에 소울을 쓴 만큼 어둡게 보여요
function landRow(p,avail){let h='';for(let i=0;i<Game.LANDMAX;i++){const e=p.lands[i];
  h+=e?`<div class="land ${i>=avail?'used':''}" style="${vars(e)};background-image:url(${art(e+'_land')})"><b>${EL[e].name}</b></div>`:'<div class="land none"></div>'}
  return `<div class="lands">${h}</div>`}
const chips=p=>Object.keys(EL).map(e=>{const n=p.lands.filter(x=>x===e).length;return n?`<span class="chip" style="${vars(e)}">${EL[e].name} ${n}</span>`:''}).join('');
function paint(){
  if(!S)return;
  const me=S.p[ME],en=S.p[1-ME],mine=S.cur===ME&&S.turn>0&&S.winner===null;
  let tg=[];
  if(pick&&pick.hand!==undefined)tg=Game.targets(S,ME,CARDS[me.hand[pick.hand]]).map(u=>u.uid);
  const field=(p,own)=>{let h='';for(let i=0;i<Game.SLOTS;i++){const u=p.field[i];
    h+=u?cardHTML(u.id,{u,attr:`data-uid="${u.uid}"`,cls:[tg.includes(u.uid)?'target':'',own&&mine&&!pick&&Game.canAttack(S,u)?'can':'',u.frozen?'frozen':''].join(' ')}):'<div class="slot"></div>'}return h};
  app.innerHTML=`<div class="bar" id="foe"><button id="quit" style="padding:3px 9px">✕</button>${soundBtn()}상대 <b>♥${en.life}</b><span>덱 ${en.deck.length}</span><span>손 ${en.hand.length}</span><span>지형 ${en.lands.length}</span><span class="souls">${chips(en)}</span></div>
    ${landRow(en,en.lands.length)}
    <div class="field">${field(en,false)}</div>
    <div class="mid"><div class="log">${logs.slice(-3).map(l=>`<div>${l}</div>`).join('')}</div>${pick?'<button id="cancel">취소</button>':''}<button id="end" ${mine&&!busy&&!fighting?'':'disabled'}>${!mine?'상대<br>차례':Game.nextAttacker(S)?'⚔ 공격하고<br>차례 끝':'차례<br>끝내기'}</button></div>
    <div class="field" id="mine">${field(me,true)}</div>
    ${landRow(me,mine?me.soul:me.lands.length)}
    <div class="bar" id="me">나 <b>♥${me.life}</b><span>덱 ${me.deck.length}</span><span>🔮 ${mine?me.soul:me.lands.length}/${me.lands.length}</span><span class="souls">${chips(me)}</span></div>
    <div class="hand">${me.hand.map((id,k)=>cardHTML(id,{attr:`data-k="${k}"`,cls:pick&&pick.hand===k?'sel':mine&&Game.canPlay(S,ME,k)?'go':mine?'dim':''})).join('')}</div>`;
  bindSound();
  $('#quit').onclick=()=>show('<p>대전을 그만둘까요?</p><div class="row"></div>',[['그만두기',home],['계속하기',()=>{}]]);
  $('#end').onclick=()=>{if(mine&&!busy&&!fighting)fight()};
  if($('#cancel'))$('#cancel').onclick=()=>{pick=null;paint()};
  app.querySelectorAll('[data-k]').forEach(d=>{const k=+d.dataset.k;d.onclick=()=>{if(!dragged)tapHand(k)};d.onpointerdown=e=>dragCard(e,k)});
  app.querySelectorAll('[data-uid]').forEach(d=>{const uid=+d.dataset.uid;d.onclick=()=>{if(!dragged)tapUnit(uid,tg)};d.onpointerdown=e=>dragUnit(e,uid)});
}
let dragged=false,fighting=false;
// 내 차례 끝: 왼쪽 캐릭터부터 차례로 자동 공격한 뒤 넘겨요
async function fight(){
  const g=S;fighting=true;pick=null;
  for(let a;S===g&&S.winner===null&&(a=Game.nextAttacker(S));){await act(()=>Game.autoStep(g),a.uid,Game.attackTargets(S)[0]);await wait(120)}
  fighting=false;
  if(S!==g||S.winner!==null)return;
  Game.endTurn(S);after();
}
// 손가락과 마우스 모두: 끄는 동안에는 화면을 다시 그리지 않아요
function drag(e,src,id,{onStart,onDrop}){
  dragged=false;
  if(e.button>0||busy||fighting||S.cur!==ME||S.winner!==null||!S.turn)return;
  const g=S,sx=e.clientX,sy=e.clientY,w=Math.max(src.offsetWidth,74),pid=e.pointerId;let ghost=null,marked=[];
  const onMove=m=>{
    if(m.pointerId!==pid)return;
    if(!ghost){if(Math.hypot(m.clientX-sx,m.clientY-sy)<8)return;
      dragged=true;const tmp=document.createElement('div');tmp.innerHTML=cardHTML(id,{cls:'ghost'});ghost=tmp.firstElementChild;ghost.style.width=w+'px';
      if(e.pointerType!=='mouse')ghost.classList.add('touch');document.body.append(ghost);src.classList.add('lifted');marked=onStart()}
    ghost.style.left=m.clientX+'px';ghost.style.top=m.clientY+'px';
  };
  const onUp=m=>{
    if(m.pointerId!==pid)return;
    document.removeEventListener('pointermove',onMove);document.removeEventListener('pointerup',onUp);document.removeEventListener('pointercancel',onUp);
    if(!ghost)return;
    ghost.remove();app.classList.remove('dropping','sorting');src.classList.remove('lifted');for(const el of marked)el.classList.remove('target');
    setTimeout(()=>dragged=false,50);
    if(S===g&&m.type==='pointerup')onDrop(document.elementFromPoint(m.clientX,m.clientY));
  };
  document.addEventListener('pointermove',onMove);document.addEventListener('pointerup',onUp);document.addEventListener('pointercancel',onUp);
}
// 손패 → 전장 / 대상
function dragCard(e,k){
  if(!Game.canPlay(S,ME,k))return;
  const id=S.p[ME].hand[k],c=CARDS[id];
  drag(e,e.currentTarget,id,{
    onStart(){
      if(!c.target){app.classList.add('dropping');return []}
      const els=Game.targets(S,ME,c).map(u=>app.querySelector(`[data-uid="${u.uid}"]`));els.forEach(el=>el.classList.add('target'));return els},
    onDrop(at){
      if(!at||!app.contains(at))return;
      if(c.target){const u=at.closest('[data-uid]'),uid=u&&+u.dataset.uid;
        if(uid&&Game.targets(S,ME,c).some(x=>x.uid===uid))act(()=>Game.play(S,ME,k,uid))}
      else if(!at.closest('.hand,button,#foe'))act(()=>Game.play(S,ME,k))}
  });
}
// 내 유닛 순서 바꾸기: 원하는 칸에 놓아요
function dragUnit(e,uid){
  const u=S.p[ME].field.find(u=>u.uid===uid);if(!u)return;
  drag(e,e.currentTarget,u.id,{
    onStart(){app.classList.add('sorting');return []},
    onDrop(at){
      const cell=at&&at.closest('#mine>*');
      if(cell&&Game.moveUnit(S,ME,uid,[...cell.parentNode.children].indexOf(cell)))paint();}
  });
}
function tapHand(k){
  const id=S.p[ME].hand[k],c=CARDS[id],ok=S.cur===ME&&!busy&&!fighting&&Game.canPlay(S,ME,k);pick=null;paint();
  detail(id,null,[[c.type==='land'?'깔기':c.target?'대상 고르기':'사용',()=>{
    if(c.target){pick={hand:k};logs.push(`${c.name}: 빛나는 대상을 눌러요`);paint()}else act(()=>Game.play(S,ME,k))},!ok],
    ['버리기',()=>{Game.discard(S,ME,k);after()},S.cur!==ME||busy||fighting||S.p[ME].discarded]]);
}
function tapUnit(uid,tg){
  if(busy||fighting)return;
  if(pick&&tg.includes(uid)){const k=pick.hand;act(()=>Game.play(S,ME,k,uid));return}
  const u=S.p[ME].field.find(u=>u.uid===uid)||S.p[1-ME].field.find(u=>u.uid===uid);
  pick=null;paint();detail(u.id,u);
}
const spot=(k)=>k==='life0'?$('#me b'):k==='life1'?$('#foe b'):app.querySelector(`[data-uid="${k}"]`);
function float(r,text,color){const d=document.createElement('div');d.className='float';d.textContent=text;d.style.left=r.x+r.width/2+'px';d.style.top=r.y+r.height/2+'px';if(color)d.style.color=color;document.body.append(d);setTimeout(()=>d.remove(),900)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const center=r=>[r.x+r.width/2,r.y+r.height/2];
const move=(el,dx,dy,scale,ms,easing)=>el.animate([{transform:el.style.transform||'none'},{transform:`translate(${dx}px,${dy}px) scale(${scale})`}],{duration:ms,easing,fill:'forwards'});
function fx(cls,x,y,extra=''){const d=document.createElement('div');d.className=cls;d.style.cssText=`left:${x}px;top:${y}px;${extra}`;document.body.append(d);return d}
// 행동 하나를 실행하고 연출 (atk, to: 공격일 때)
async function act(fn,atk,to){
  if(busy)return;busy=true;pick=null;const g=S;paint();
  const rects={};app.querySelectorAll('[data-uid]').forEach(d=>rects[d.dataset.uid]=d.getBoundingClientRect());
  for(const i of [0,1])rects['life'+i]=spot('life'+i).getBoundingClientRect();
  const a=atk&&spot(atk),toKey=to==='life'?(S.cur===ME?'life1':'life0'):to,b=atk&&spot(toKey);
  if(!a||!b){fn();busy=false;after(rects);return}
  // 1) 누가 누구와 싸우는지 화살표로 보여줘요 (캐릭터끼리는 양쪽에서)
  const r=a.getBoundingClientRect(),t=b.getBoundingClientRect(),[x0,y0]=center(r),[x1,y1]=center(t),len=Math.hypot(x1-x0,y1-y0);
  const duel=to!=='life',ux=(x1-x0)/len,uy=(y1-y0)/len,ang=Math.atan2(y1-y0,x1-x0);
  const marks=[fx('arrow',x0,y0,`width:${duel?len/2:len}px;transform:rotate(${ang}rad)`),duel?fx('arrow',x1,y1,`width:${len/2}px;transform:rotate(${ang+Math.PI}rad)`):fx('ring',x1,y1)];
  const clone=(el,rc)=>{const c=el.cloneNode(true);c.classList.remove('can','sel');c.classList.add('fly');
    c.style.cssText+=`;left:${rc.x}px;top:${rc.y}px;width:${rc.width}px;height:${rc.height}px`;document.body.append(c);el.style.visibility='hidden';return c};
  // 싸우는 카드들: 캐릭터끼리는 가운데에서 만나고, 라이프 공격은 라이프까지 날아가요
  const gap=r.height*.5,mx=(x0+x1)/2,my=(y0+y1)/2;
  const sides=[{id:String(atk),fly:clone(a,r),from:[x0,y0],at:duel?[mx-ux*gap,my-uy*gap]:[x1,y1]}];
  if(duel)sides.push({id:String(to),fly:clone(b,t),from:[x1,y1],at:[mx+ux*gap,my+uy*gap]});
  const clean=()=>[...marks,...sides.map(q=>q.fly)].forEach(e=>e.remove());
  await wait(380);
  // 2) 서로 돌진해서 쾅
  for(const q of sides)move(q.fly,q.at[0]-q.from[0],q.at[1]-q.from[1],1.15,260,'cubic-bezier(.6,0,.9,.5)');
  await wait(265);
  if(S!==g){clean();return}
  marks.forEach(e=>e.remove());
  const boom=fx('boom',duel?mx:x1,duel?my:y1);setTimeout(()=>boom.remove(),450);
  if(!duel)b.animate([0,-9,8,-6,4,0].map(x=>({transform:`translateX(${x}px)`})),{duration:320});
  fn();
  // 양쪽이 받은 피해를 부딪힌 자리에서 보여줘요 (방어력에 막히면 '막음')
  if(duel)for(const q of sides){const n=S.ev.filter(e=>String(e.hit)===q.id).reduce((m,e)=>m+e.n,0),[x,y]=q.at;
    float({x,y,width:0,height:0},n?'-'+n:'막음',n?'':'#cfd8ff');
    q.fly.animate([0,-6,5,-3,0].map(d=>({translate:`${d}px 0`,filter:n&&d?'brightness(2) saturate(2)':'none'})),{duration:300})}
  await wait(520);
  if(S!==g){clean();return}
  busy=false;after(rects,sides.length>1?sides.map(q=>q.id):[]);
  // 3) 제자리로 (쓰러진 캐릭터는 부딪힌 자리에서 사라져요)
  await Promise.all(sides.map(async q=>{
    const back=app.querySelector(`[data-uid="${q.id}"]`);
    if(back){back.style.visibility='hidden';move(q.fly,0,0,1,260,'ease-out');await wait(265);back.style.visibility=''}
    else{q.fly.animate([{opacity:1,filter:'none'},{opacity:0,filter:'grayscale(1) brightness(.4)'}],{duration:380,fill:'forwards'});await wait(385)}
    q.fly.remove();
  }));
}
function after(rects,shown=[]){
  if(!S)return;
  let cast=null;const hits=[];
  for(const e of S.ev){if(e.t)logs.push(e.t);if(e.card&&CARDS[e.card].type!=='land'&&CARDS[e.card].type!=='unit')cast=e.card;if(e.hit)hits.push([e.hit,'-'+e.n]);if(e.face!==undefined)hits.push(['life'+e.face,'-'+e.n])}
  S.ev.length=0;paint();
  if(rects)for(const [k,t] of hits){if(shown.includes(String(k)))continue;const el=spot(k);const r=el?el.getBoundingClientRect():rects[k];if(r)float(r,t)}
  if(cast){const d=document.createElement('div');d.className='cast';d.innerHTML=cardHTML(cast);document.body.append(d);setTimeout(()=>d.remove(),700)}
  clearTimeout(timer);
  if(S.winner!==null){const win=S.winner===ME,g=S;timer=setTimeout(()=>{if(S!==g)return;show(`<h1 class="title">${win?'승리':'패배'}</h1><p>${win?'봉인을 지켜냈어요!':'봉인이 깨졌어요… 다시 도전해 봐요.'}</p><div class="row"></div>`,[['처음으로',home]])},700);return}
  if(S.cur!==ME)timer=setTimeout(aiTurn,cast?1100:850);
}
function aiTurn(){
  if(!S||S.winner!==null||S.cur===ME)return;
  if(!modal.classList.contains('hide')){timer=setTimeout(aiTurn,400);return} // 카드를 읽는 동안은 기다려요
  // 컴퓨터의 다음 행동을 복사본으로 미리 알아내서 돌진 모션을 보여줘요
  const copy=structuredClone(S),dry=Game.aiStep(copy);
  if(!dry){Game.endTurn(S);after();return}
  const e=copy.ev.slice(S.ev.length).find(e=>e.atk);
  act(()=>Game.aiStep(S),e&&e.atk,e&&e.to);
}
home();
