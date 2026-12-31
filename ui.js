// 화면
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal');
const V='?v=9',art=id=>`img/han/${id}.webp${V}`;
const TYPE={land:'지형',unit:'장병',magic:'계책',item:'병장기'};
const vars=el=>`--c:${EL[el].color};--d:${EL[el].dark}`;
// 내가 만든 덱들: [{name, ids}] (로그인하면 Firebase 계정에, 손님은 이 브라우저에만)
const MAXDECKS=2;
const store={
  local(){try{const l=JSON.parse(localStorage.getItem('seal_decks'));if(Array.isArray(l))return l;
    const old=JSON.parse(localStorage.getItem('seal_deck'));return Array.isArray(old)&&old.length?[{name:'내 덱',ids:old}]:[]}catch(e){return []}},
  get(){
    const me=Account.me;if(!me||me.guest)return this.local();
    const cloud=Account.decks();if(cloud)return cloud;
    const l=this.local().slice(0,MAXDECKS);if(l.length)Account.setDecks(l); // 예전에 이 기기에 저장한 덱을 계정으로 옮겨요
    return l},
  // 서버까지 저장되면 true
  set(l){
    if(Account.me&&!Account.me.guest)return Account.setDecks(l);
    try{localStorage.setItem('seal_decks',JSON.stringify(l))}catch(e){}return Promise.resolve(true)}};
const esc=t=>String(t).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));

// u: 필드에 나온 장병(지금 능력치)
function cardHTML(id,{cls='',u=null,cnt=0,attr=''}={}){
  const c=CARDS[id],gem=(k,v,b)=>`<i class="g ${k}${b!==undefined&&v>b?' up':''}${b!==undefined&&v<b?' low':''}">${v}</i>`;
  const st=c.type==='unit'?gem('atk',u?u.atk:c.atk,u?c.atk:undefined)+gem('def',u?u.def:c.def,u?c.def:undefined)+gem('hp',u?u.hp:c.hp,u?c.hp:undefined)
    :c.type==='item'?gem('atk','+'+c.atk)+gem('def','+'+c.def)+gem('hp','+'+c.hp):'';
  const kws=u?u.kw:c.kw||[];
  return `<div class="card t-${c.type} ${cls}" style="${vars(c.el)}" data-c="${id}" ${attr}><img class="art" src="${art(id)}" alt="" draggable="false">
    <div class="frame"></div>${c.type==='land'?'':`<div class="cost">${c.cost}</div>`}${c.type==='magic'||c.type==='item'?`<div class="kind">${TYPE[c.type]}</div>`:''}
    ${u&&(kws.length||u.item)?`<div class="badge">${u.item?'⚔ ':''}${kws.map(k=>KW[k][0]).join(' ')}</div>`:''}
    <div class="nm">${c.name}</div><div class="st">${st}</div>${cnt?`<div class="cnt">×${cnt}</div>`:''}</div>`;
}
function detail(id,u,buttons=[]){
  const c=CARDS[id];
  const extra=u?[...u.kw.filter(k=>!c.kw.includes(k)).map(k=>`${KW[k][0]}: ${KW[k][1]}`),u.item?`장착: ${CARDS[u.item].name}`:'',u.frozen?'🌊 발이 묶임':''].filter(Boolean):[];
  show(`<div class="big">${cardHTML(id,{u})}</div><p>${EL[c.el].name} · ${TYPE[c.type]}${c.cost?` · 소울 ${c.cost}`:''}<br>${[c.text,...extra].filter(Boolean).join('<br>')}</p><div class="row"></div>`,
    [...buttons,['닫기',()=>{}]]);
}
// 로그인·메뉴 화면에만 판타지 배경
new MutationObserver(()=>{document.body.dataset.bg=app.querySelector('#login')?'login':app.querySelector('.menu')?'home':app.querySelector('#basic')?'rank':''}).observe(app,{childList:true});
function show(html,buttons){
  modal.innerHTML=`<div class="box">${html}</div>`;modal.classList.remove('hide');
  const row=modal.querySelector('.row');
  for(const [label,fn,off] of buttons){const b=document.createElement('button');b.textContent=label;b.disabled=!!off;b.onclick=()=>{modal.classList.add('hide');fn()};row.append(b)}
}

/* ---------- 배경음악 ---------- */
let muted=false;try{muted=localStorage.getItem('seal_mute')==='1'}catch(e){}
// 음량(0~100): 배경음악과 효과음을 따로 조절해요
const vol={bgm:60,sfx:80};try{Object.assign(vol,JSON.parse(localStorage.getItem('seal_vol')))}catch(e){}
const music=new Audio();music.loop=true;let track='';
const setVol=()=>{music.volume=Math.max(0,Math.min(1,vol.bgm/100*.75));window.SFXVOL=vol.sfx/100};setVol();
function bgm(name){if(track!==name){track=name;music.src=`bgm/${name}.mp3`}if(!muted&&vol.bgm>0&&!document.hidden)music.play().catch(()=>{})}
const soundBtn=()=>`<button class="snd" style="padding:3px 9px">${muted?'🔇':'🔊'}</button>`;
function bindSound(){const b=$('.snd');if(b)b.onclick=e=>{e.stopPropagation();volPanel(b)}}
// 음량 창: 대전 중에도 시간이 흐르는 걸 막지 않게 작은 창으로 띄워요
function volPanel(btn){
  const old=$('.volbox');if(old)return old.remove();
  const box=document.createElement('div');box.className='volbox';
  const row=(k,label)=>`<label>${label}<input type="range" min="0" max="100" step="5" value="${vol[k]}" data-v="${k}"><em>${vol[k]}</em></label>`;
  box.innerHTML=row('bgm','배경음악')+row('sfx','효과음')+`<button id="mute">${muted?'🔊 소리 켜기':'🔇 전체 음소거'}</button>`;
  document.body.append(box);
  const r=btn.getBoundingClientRect();
  box.style.top=r.bottom+6+'px';box.style.left=Math.max(8,Math.min(innerWidth-box.offsetWidth-8,r.left+r.width/2-box.offsetWidth/2))+'px';
  const apply=()=>{setVol();muted||!vol.bgm?music.pause():bgm(track);const s=$('.snd');if(s)s.textContent=muted?'🔇':'🔊'};
  box.onclick=e=>e.stopPropagation();
  box.querySelectorAll('input').forEach(i=>{
    i.oninput=()=>{vol[i.dataset.v]=+i.value;i.nextElementSibling.textContent=i.value;try{localStorage.setItem('seal_vol',JSON.stringify(vol))}catch(e){}apply()};
    if(i.dataset.v==='sfx')i.onchange=()=>sfx('sword')}); // 효과음 크기를 바로 들어 봐요
  box.querySelector('#mute').onclick=e=>{muted=!muted;try{localStorage.setItem('seal_mute',muted?'1':'0')}catch(x){}e.target.textContent=muted?'🔊 소리 켜기':'🔇 전체 음소거';apply()};
}
document.addEventListener('pointerdown',e=>{const box=$('.volbox');if(box&&!box.contains(e.target)&&!e.target.closest('.snd'))box.remove()},true);
// 브라우저는 화면을 한 번 눌러야 소리를 틀 수 있어요
document.addEventListener('click',()=>{if(!muted&&music.paused&&track)bgm(track)});
document.addEventListener('contextmenu',e=>e.preventDefault()); // 길게 눌러도 메뉴가 안 뜨게
document.addEventListener('visibilitychange',()=>document.hidden?music.pause():!muted&&bgm(track));

/* ---------- 처음 화면 ---------- */
const STARTERS=[['fire'],['water'],['light'],['nature'],['yan'],['wei'],['han']];
const HERO={fire:'_u6_4',water:'_u6_4',light:'_u6_4',nature:'_u6_4',yan:'_u6_4',wei:'_u6_4',han:'_u6_4'}; // 나라의 임금
// 전장 위로 떠오르는 불씨 (화면을 다시 그려도 끊기지 않게 따로 둬요)
const sparks=document.createElement('div');sparks.id='sparks';
for(let i=0;i<28;i++){const s=document.createElement('i'),c=['#ff8a3a','#6ac8ff','#ffd86a','#8ae070','#c890ff'][i%5],r=Math.random;
  s.style.cssText=`left:${r()*100}%;--c:${c};--x:${(r()-.5)*90}px;width:${2+r()*4}px;animation-duration:${6+r()*9}s;animation-delay:${-r()*15}s`;sparks.append(s)}
document.body.append(sparks);
/* ---------- 로그인 · 랭킹 ---------- */
function login(){
  show0();
  app.innerHTML=`<div class="scroll"><div style="text-align:right">${soundBtn()}</div><h1 class="title">춘추전국</h1><div class="sub">패왕의 길 · 베타</div>
    <form id="login"><input id="uid" maxlength="10" placeholder="아이디 (2~10자)" autocomplete="username" autocapitalize="off">
    <input id="upw" type="password" maxlength="20" placeholder="비밀번호 (4자 이상)" autocomplete="current-password">
    <button class="wide" id="go">들어가기</button><p id="msg" class="sub">처음이면 적은 아이디와 비밀번호로 바로 만들어져요</p></form></div>`;
  bindSound();bgm('title');$('#uid').value=Account.last();
  $('#login').onsubmit=async e=>{
    e.preventDefault();
    const id=$('#uid').value.trim(),pw=$('#upw').value,msg=t=>{const m=$('#msg');if(m)m.textContent=t};
    if(!/^[가-힣a-zA-Z0-9_]{2,10}$/.test(id))return msg('아이디는 한글, 영문, 숫자, _ 로 2~10자예요');
    if(pw.length<4)return msg('비밀번호는 4자 이상이에요');
    $('#go').disabled=true;msg('확인 중…');
    try{await Account.login(id,pw);home()}
    catch(err){
      if(!$('#go'))return;$('#go').disabled=false;
      if(err instanceof Account.WrongPassword)return msg('비밀번호가 달라요 (이미 있는 아이디예요)');
      msg(`서버에 연결하지 못했어요 (${err.message})`);
      if(!$('#guest')){const b=document.createElement('button');b.type='button';b.id='guest';b.className='wide';b.textContent='기록 없이 연습하기';b.onclick=()=>{Account.guest();home()};$('#login').append(b)}
    }
  };
}
async function rankView(){
  show('<h2>랭킹</h2><div id="ranks">불러오는 중…</div><p class="sub">승리 +내 남은 라이프 · 패배 −상대 남은 라이프</p><div class="row"></div>',[['닫기',()=>{}]]);
  const box=$('#ranks');let rows;
  try{rows=await Account.ranking()}catch(e){box.textContent='랭킹을 불러오지 못했어요';return}
  box.textContent=rows.length?'':'아직 기록이 없어요. 첫 승리를 남겨 보세요!';
  const mine=rows.findIndex(r=>r.id===Account.me.id);
  rows.forEach((r,i)=>{
    if(i>=20&&i!==mine)return;
    const d=document.createElement('div'),a=document.createElement('span'),b=document.createElement('span');
    a.textContent=`${['🥇','🥈','🥉'][i]||i+1+'위'} ${r.id}`;b.textContent=`${r.score}점 · ${r.win||0}승 ${r.lose||0}패`;
    if(i===mine)d.className='me';d.append(a,b);box.append(d);
  });
}
// 화면을 떠날 때 대전 정리
function show0(){sparks.classList.remove('on');app.classList.remove('battle');S=null;dropChamp();stopClock();clearTimeout(timer)}
let guestNo=0;
function home(){
  if(!Account.me)return login();
  sparks.classList.remove('on');app.classList.remove('battle');S=null;dropChamp();clearTimeout(timer);
  app.innerHTML=`<div class="scroll"><div style="text-align:right">${soundBtn()}</div><h1 class="title">춘추전국</h1><div class="sub">패왕의 길 · 모든 카드 무료</div>
    <div class="who"><span id="who"></span><button id="rank">랭킹</button><button id="logout">로그아웃</button></div>
    <nav class="menu">${[['ranked','랭킹배틀','컴퓨터와 겨루고 점수를 쌓아요'],['multi','멀티 플레이','채팅 대기실 · 대전은 준비 중'],
      ['build','덱 만들기','나만의 덱을 2개까지 저장해요'],['rule','규칙 보기','튜토리얼은 없다. 맞으면서 배우자']]
      .map(([id,title,sub])=>`<button id="${id}"><span><b>${title}</b><small>${sub}</small></span><em>›</em></button>`).join('')}</nav>
    <div class="sub" style="margin-top:16px"><a href="img/CREDITS.md" style="color:#c9b27a">그림 · 음악 출처</a></div></div>`;
  bindSound();bgm('title');
  const u=Account.me;$('#who').textContent=u.guest?'손님 (기록 안 남아요)':`${u.id} · ${u.score}점 · ${u.win}승 ${u.lose}패`;
  $('#rank').onclick=rankView;$('#logout').onclick=()=>{Account.logout();login()};
  $('#ranked').onclick=deckPick;
  $('#multi').onclick=()=>{const me=Account.me;guestNo=guestNo||1000+Math.random()*9000|0;Lobby.open(app,me.guest?'손님'+guestNo:me.id,home)};
  $('#build').onclick=()=>builder();$('#rule').onclick=rules;
}
// 랭킹배틀: 덱은 여기에 들어와서 골라요
function deckPick(){
  const mine=store.get();
  app.innerHTML=`<div class="scroll"><div class="head"><button id="back">←</button><h2>랭킹배틀</h2></div>
    <h2>기본 덱</h2><p class="deckinfo">나라마다 미리 짜 둔 50장 덱이에요. 덱을 안 만들었어도 골라서 바로 대전할 수 있어요.</p>
    <button class="mydeck" id="basic" style="background-image:linear-gradient(90deg,#08060be8,#08060b66 55%,#08060b11),url(img/bg_login.webp?v=3)"><b>기본 덱 고르기</b><small>전국칠웅 · 진 초 제 조 연 위 한</small></button>
    <h2>내가 만든 덱</h2>${mine.map((d,i)=>`<button class="mydeck" data-my="${i}" style="background-image:linear-gradient(90deg,#08060be8,#08060b66 55%,#08060b11),url(img/deck${i%2+1}.webp?v=3)" ${Game.checkDeck(d.ids)?'disabled':''}><b>${esc(d.name)}</b><small>${d.ids.length}장 · ${[...new Set(d.ids.map(id=>EL[CARDS[id].el].name))].join(' · ')}</small></button>`).join('')||'<p class="deckinfo">아직 없어요. 덱 만들기에서 저장하면 여기에 나와요.</p>'}</div>`;
  $('#back').onclick=home;
  $('#basic').onclick=basicPick;
  app.querySelectorAll('[data-my]').forEach(b=>b.onclick=()=>battle(mine[b.dataset.my].ids.slice()));
}
// 기본 덱 4개는 팝업에서 골라요
function basicPick(){
  show(`<h2>기본 덱 고르기</h2><div class="decks">${STARTERS.map(([e])=>`<button data-e="${e}" style="${vars(e)};background-image:linear-gradient(transparent 30%,#000e 85%),url(${art(e+HERO[e])})"><b>${EL[e].name} 덱</b><small>${{fire:'화공과 피해 계책',water:'수공과 되돌리기',light:'인덕과 회복·이간',nature:'관통과 기병 강화',yan:'자객의 암살',wei:'철갑 무졸',han:'강노와 저격'}[e]}</small></button>`).join('')}</div><div class="row"></div>`,[['닫기',()=>{}]]);
  modal.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{modal.classList.add('hide');battle(Game.autoDeck([b.dataset.e]))});
}
function rules(){
  const sec=(icon,title,items)=>`<section><h3><i>${icon}</i>${title}</h3><ul>${items.map(t=>`<li>${t}</li>`).join('')}</ul></section>`;
  const flow=['카드 내기<small>둘이 동시에 30초</small>','전투<small>공격 ⚔ vs 방어 🛡</small>','회복<small>다음 라운드</small>'];
  show(`<div class="rules"><h2>대전 방법</h2>
    <div class="nottu"><b>튜토리얼 따위는 없다!</b><span>맞으면서 배우는 거야 👊</span></div>
    <p class="goal">상대의 <b>라이프 ${Game.LIFE}</b>을 먼저 0으로 만들면 승리!</p>
    <div class="flow">${flow.map((t,i)=>`<div><em>${i+1}</em>${t}</div>`).join('')}</div>
    ${sec('🃏','덱과 손패',[`덱은 <b>30~50장</b>, 같은 카드는 <b>${Game.COPIES}장</b>까지 (지형 제외)`,`라운드마다 손패를 <b>${Game.HAND}장</b>까지 채워요`,'시작 손패는 <b>한 번</b> 다시 섞을 수 있어요','<b>🔀 셔플</b> (라운드당 1번): 무작위 1장을 버리고 손패 전체를 새로 바꿔요'])}
    ${sec('⛰','지형과 소울',['지형은 <b>라운드 수만큼</b>까지 (최대 10장)','지형 1장 = <b>소울 1</b>. 깔자마자 쓸 수 있고 라운드마다 다시 차요','카드를 내려면 <b>같은 나라 지형</b>이 1장 이상 필요해요'])}
    ${sec('✋','카드 쓰기',['카드는 <b>끌어다 놓아요</b>','상대가 낸 카드는 뒷면이고, <b>둘 다 준비되면 공개</b>돼요',`장병과 계책은 필드 <b>${Game.SLOTS}칸</b>에 올려요`,'안 쓸 카드는 <b>버리기</b> 자리에 끌어다 놓거나 눌러서 버려요','내 장병은 끌어서 <b>순서를 바꿀 수</b> 있어요','<b>계책</b>: 공격턴엔 자기 순서에, 방어턴엔 맨 앞에서 공격받을 때 발동'])}
    ${sec('⚔','전투',['라운드마다 <b>공격턴과 방어턴</b>이 바뀌어요','공격 쪽 장병이 <b>왼쪽부터 모두</b> 공격해요','상대의 <b>맨 왼쪽</b> 장병이 공격을 받아요','<b>체력이 남아야 반격</b>해요. 한 방에 쓰러지면 반격 없음','피해 = <b>공격력 − 방어력</b>','받은 피해는 쌓이고, 라운드가 끝나면 <b>전부 회복</b>'])}
    ${sec('🏆','승리와 패배',['막아 줄 장병이 없으면 라이프를 때려요. <b>공격한 장병의 소울</b>만큼 줄어요','21라운드부터 <b>천하대란</b>: 둘 다 라이프가 1, 2, 3…씩 줄어요','상대가 뽑을 카드가 없어도 승리'])}
    <section><h3><i>✨</i>특수 능력</h3><dl>${Object.values(KW).map(([n,t])=>`<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl></section>
    </div><div class="row"></div>`,[['닫기',()=>{}]]);
}

// PC: 카드에 마우스를 올리면 크게 보여줘요
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  const tip=document.createElement('div');tip.className='tip hide';document.body.append(tip);
  let x=-1,y=-1,down=false,shown='';
  const update=()=>{
    const el=!down&&x>=0&&document.elementFromPoint(x,y)?.closest('.card[data-c]');
    if(!el||el.closest('.big,.ghost,.fly,.cast')){shown='';return tip.classList.add('hide')}
    const id=el.dataset.c,c=CARDS[id],uid=+el.dataset.uid,u=uid&&S?S.p.flatMap(p=>p.field).find(v=>v.uid===uid):null;
    const kws=[...new Set([...(c.kw||[]),...(u?u.kw||[]:[])])].filter(k=>!(c.text||'').includes(KW[k][0]+':')).map(k=>`<b>${KW[k][0]}</b> ${KW[k][1]}`); // 카드 설명에 이미 있으면 생략
    const lines=[c.text||'',...kws,u&&u.item?`장착: ${CARDS[u.item].name}`:'',u&&u.frozen?'🌊 발이 묶임':''].filter(Boolean);
    const stat=c.type==='unit'?`공격 ${u?u.atk:c.atk} · 방어 ${u?u.def:c.def} · 체력 ${u?u.hp:c.hp}`:c.type==='item'?`공격 +${c.atk} · 방어 +${c.def} · 체력 +${c.hp}`:'';
    const html=`${cardHTML(id,{u:u&&!u.spell?u:null})}<div class="info" style="${vars(c.el)}"><h4>${c.name}</h4><div class="kind">${EL[c.el].name} · ${TYPE[c.type]}${c.cost?` · 소울 ${c.cost}`:''}</div>${stat?`<div class="nums">${stat}</div>`:''}${lines.map(t=>`<p>${t}</p>`).join('')}</div>`;
    if(html!==shown){tip.innerHTML=shown=html}
    tip.classList.remove('hide');
    const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
    let left=r.right+12;if(left+w>innerWidth-8)left=r.left-w-12;
    tip.style.left=Math.max(8,left)+'px';tip.style.top=Math.max(8,Math.min(innerHeight-h-8,r.top+r.height/2-h/2))+'px';
  };
  addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;down=e.buttons>0;update()});
  addEventListener('pointerdown',()=>{down=true;update()},true);
  addEventListener('pointerup',()=>{down=false},true);
  document.documentElement.addEventListener('mouseleave',()=>{x=-1;update()});
  setInterval(update,250); // 화면이 다시 그려져도 따라가요
}

/* ---------- 덱 만들기 ---------- */
function builder(){
  const first=store.get()[0];
  // editing: 지금 고치는 저장된 덱의 이름 (새 덱이면 '')
  let editing,name,deck,el='fire';
  const freeName=()=>{const used=store.get().map(d=>d.name);let i=1;while(used.includes('내 덱 '+i))i++;return '내 덱 '+i};
  const load=d=>{editing=d?d.name:'';name=d?d.name:freeName();deck=d?d.ids.slice():[]};
  load(first);
  const notice=text=>show(`<p>${text}</p><div class="row"></div>`,[['확인',()=>{}]]);
  const openCard=id=>{
    const c=CARDS[id],k=deck.filter(x=>x===id).length,land=c.type==='land';
    detail(id,null,[[`빼기`,()=>{deck.splice(deck.indexOf(id),1);paint();openCard(id)},!k],
      [land?`넣기 (${k}장)`:`넣기 (${k}/${Game.COPIES})`,()=>{deck.push(id);paint();openCard(id)},deck.length>=Game.DECKMAX||(!land&&k>=Game.COPIES)]]);
  };
  const write=replace=>{
    const list=store.get(),entry={name,ids:deck.slice()},at=list.findIndex(d=>d.name===replace);
    if(at>=0)list[at]=entry;else{if(list.length>=MAXDECKS)return notice(`덱은 ${MAXDECKS}개까지 저장할 수 있어요. 하나를 지워 주세요.`);list.push(entry)}
    const done=store.set(list);home();
    done.then(ok=>{if(!ok)notice('서버에 저장하지 못했어요. 지금은 이 기기에만 남아 있고, 다음에 로그인하면 다시 올려요.')});
  };
  const save=()=>{
    const bad=Game.checkDeck(deck);if(bad)return notice(bad);
    name=name.trim();if(!name)return notice('덱 이름을 적어 주세요');
    const taken=store.get().some(d=>d.name===name);
    if(name===editing)return write(editing);
    if(taken)return show(`<p>'${esc(name)}' 덱이 이미 있어요. 덮어쓸까요?</p><div class="row"></div>`,[['덮어쓰기',()=>write(name)],['취소',()=>{}]]);
    if(editing)return show(`<p>이름이 바뀌었어요.</p><div class="row"></div>`,[['이름 바꾸기',()=>write(editing)],['새 덱으로 저장',()=>write(null)]]);
    write(null);
  };
  const pickDeck=()=>show(`<h2>내 덱</h2><p>불러올 덱을 골라 주세요</p><div class="row col"></div>`,
    [...store.get().map(d=>[`${d.name} (${d.ids.length}장)`,()=>{load(d);paint()}]),['+ 새 덱',()=>{load(null);paint()}],['닫기',()=>{}]]);
  const remove=()=>show(`<p>'${esc(editing)}' 덱을 지울까요?</p><div class="row"></div>`,
    [['지우기',()=>{store.set(store.get().filter(d=>d.name!==editing));load(store.get()[0]);paint()}],['취소',()=>{}]]);
  const order={land:0,unit:1,magic:2,item:3};
  const paint=()=>{
    const top=$('.scroll')?$('.scroll').scrollTop:0,n={};deck.forEach(id=>n[id]=(n[id]||0)+1);
    const list=Object.values(CARDS).filter(c=>c.el===el).sort((a,b)=>order[a.type]-order[b.type]||a.cost-b.cost);
    const count=t=>deck.filter(id=>CARDS[id].type===t).length;
    app.innerHTML=`<div class="head"><button id="back">←</button><h2>덱 ${deck.length}/${Game.DECKMAX}</h2><button id="auto">자동</button><button id="clear">비우기</button><button id="save">저장</button></div>
      <div class="dname"><input id="dname" maxlength="12" placeholder="덱 이름" value="${esc(name)}"><button id="list">내 덱</button><button id="del" ${editing?'':'disabled'}>삭제</button></div>
      <div class="sub" style="margin:6px 0 0">30~50장 · 지형 ${count('land')} · 장병 ${count('unit')} · 계책 ${count('magic')} · 병장기 ${count('item')}</div>
      <div class="tabs">${Object.keys(EL).map(e=>`<button data-e="${e}" class="${e===el?'on':''}" style="${vars(e)}">${EL[e].name} ${deck.filter(id=>CARDS[id].el===e).length||''}</button>`).join('')}</div>
      <div class="scroll"><div class="grid">${list.map(c=>cardHTML(c.id,{cnt:n[c.id],attr:`data-id="${c.id}"`})).join('')}</div></div>`;
    $('.scroll').scrollTop=top;
    $('#back').onclick=home;
    $('#auto').onclick=()=>{const els=[...new Set(deck.map(id=>CARDS[id].el))].slice(0,2);deck=Game.autoDeck(els.length?els:[el]);paint()};
    $('#clear').onclick=()=>{deck=[];paint()};
    $('#save').onclick=save;$('#list').onclick=pickDeck;$('#del').onclick=remove;
    $('#dname').oninput=e=>{name=e.target.value};
    app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{el=b.dataset.e;$('.scroll').scrollTop=0;paint()});
    app.querySelectorAll('[data-id]').forEach(d=>d.onclick=()=>openCard(d.dataset.id));
  };
  paint();
}

/* ---------- 대전 ---------- */
let S=null,pick=null,timer=null,logs=[],busy=false,ME=0;
function battle(deck){
  app.classList.add('battle');app.dataset.board=1+Math.floor(Math.random()*3);sparks.classList.add('on'); // 전장 배경 3종bgm('battle');
  const E=Object.keys(EL).sort(()=>Math.random()-.5),foe=Game.autoDeck(E.slice(0,Math.random()<.5?1:2));
  stopClock();dropChamp();S=Game.newGame(deck,foe);S.els=[mainEl(deck),mainEl(foe)];pick=null;logs=[];busy=false;
  // 컴퓨터도 지형이 0장이거나 4장 이상이면 한 번 다시 섞어요
  const n=S.p[1].hand.filter(id=>CARDS[id].type==='land').length;if(n<2||n>5)Game.mulligan(S,1);
  mullView();
}
function mullView(){
  paint();const p=S.p[ME];
  show(`<h2>시작 손패</h2><p>1라운드는 <b>${S.init===ME?'내 공격턴 ⚔':'내 방어턴 🛡'}</b></p><div class="mull">${p.hand.map(id=>cardHTML(id)).join('')}</div><p>${p.mull?'섞기를 사용했어요':'한 번만 다시 섞을 수 있어요'}</p><div class="row"></div>`,
    [['다시 섞기',()=>{Game.mulligan(S,ME);mullView()},p.mull],['시작!',()=>{Game.start(S);banner(roundText());after()}]]);
}
// 깔린 지형: 이번 차례에 소울을 쓴 만큼 어둡게 보여요
function landRow(p,avail,unknown=0){let h='';for(let i=0;i<Game.LANDMAX;i++){const e=p.lands[i];
  h+=!e&&i<p.lands.length+unknown?'<div class="land hidden"><b>?</b></div>':e?`<div class="land ${i>=avail?'used':''}" style="${vars(e)};background-image:url(${art(p.landIds[i])})"><b>${EL[e].name}</b></div>`:'<div class="land none"></div>'}
  return `<div class="lands">${h}</div>`}
const chips=p=>Object.keys(EL).map(e=>{const n=p.lands.filter(x=>x===e).length;return n?`<span class="chip" style="${vars(e)}">${EL[e].name} ${n}</span>`:''}).join('');
// 내 소울: 구슬은 지형 수만큼, 쓴 만큼 투명해져요
function orbs(p,n){
  const max=Math.max(n,p.lands.length);let h='';for(let i=0;i<max;i++)h+=`<i class="orb${i<n?'':' spent'}" style="${vars(p.lands[i]||p.lands[0])}"></i>`;
  return `<div class="orbs" aria-label="남은 소울 ${n}"><div>${h}</div><small>소울 <b>${n}</b>/${p.lands.length}</small></div>`}
function paint(){
  if(!S)return;
  const me=S.p[ME],en=S.p[1-ME],mine=myPrep();
  let tg=[];
  if(pick&&pick.hand!==undefined)tg=Game.targets(S,ME,CARDS[me.hand[pick.hand]]).map(u=>u.uid);
  const field=(p,own)=>{let h='';for(let i=0;i<Game.SLOTS;i++){const u=p.field[i];
    // 준비 중에는 상대 카드를 전부 뒷면으로: 누르거나 마우스를 올려도 안 보여요
    h+=!own&&mine?(i<(hid?hid.field:p.field.length)?`<div class="back${i<seen?' still':''}"></div>`:'<div class="slot"></div>'):u?cardHTML(u.id,{u,attr:`data-uid="${u.uid}"`,cls:[tg.includes(u.uid)?'target':'',Game.canAttack(S,u)?'can':'',u.frozen?'frozen':''].join(' ')}):'<div class="slot"></div>'}return h};
  const hid=mine&&peek&&peek.turn===S.turn?peek:null;
  const seen=app.querySelectorAll('.field:not(#mine) .back').length;
  app.innerHTML=`<div class="bar" id="foe"><button id="quit">패배 인정</button>${soundBtn()}상대 <span>덱 ${en.deck.length}</span><span>손 ${en.hand.length-(hid?hid.n:0)}</span><span>지형 ${en.lands.length}</span>${hid&&hid.ready?'<span class="ready">준비 완료</span>':''}<span class="souls">${chips(en)}</span></div>
    <div class="side">${landRow(en,en.lands.length,hid?hid.lands-en.lands.length:0)}<div class="field">${field(en,false)}</div></div>
    <div class="mid">${orbs(me,mine?me.soul:me.lands.length)}${hero(1-ME)}${hero(ME)}${pick?'<button id="cancel">취소</button>':''}<button id="end" ${mine&&!busy&&!done?'':'disabled'}>${mine&&done?`상대 준비 중<br><b id="count">${secs()}</b>초<br><small>잠시만요</small>`:mine?`${S.first===ME?'⚔ 공격턴':'🛡 방어턴'}<br><b id="count">${secs()}</b>초<br><small>준비 완료</small>`:!S.turn?'준비':S.first===ME?'⚔<br>내 공격':'🛡<br>내 방어'}</button></div>
    <div class="side">${landRow(me,mine?me.soul:me.lands.length)}<div class="field" id="mine">${field(me,true)}</div></div>
    <div class="bar" id="me">나 <span>덱 ${me.deck.length}</span><span>🔮 ${mine?me.soul:me.lands.length}/${me.lands.length}</span><span class="souls">${chips(me)}</span><button id="shuffle" ${mine&&!busy&&!done&&!me.discarded&&me.hand.length&&me.deck.length?'':'disabled'}>🔀 셔플</button></div>
    <div class="hand">${me.hand.map((id,k)=>cardHTML(id,{attr:`data-k="${k}"`,cls:pick&&pick.hand===k?'sel':mine&&Game.canPlay(S,ME,k)?'go':mine?'dim':''})).join('')}</div>`;
  for(const q of champ?[champ,...line]:line){const el=app.querySelector(`[data-uid="${q.id}"]`);if(el)el.style.visibility='hidden'}
  bindSound();
  $('#quit').onclick=()=>{asking=true;const lose=S.p[1-ME].life;
    show(`<p>패배를 인정하고 나갈까요?<br>랭킹 점수가 <b>-${lose}점</b> 돼요 (상대 남은 라이프)</p><div class="row"></div>`,[['패배 인정',surrender],['계속 싸우기',()=>{asking=false}]])};
  $('#shuffle').onclick=()=>{if(myPrep()&&!busy&&Game.reshuffle(S,ME)){pick=null;after()}};
  $('#end').onclick=()=>{if(!myPrep()||busy||done)return;if(peek&&peek.ready)return finishPrep();done=true;pick=null;paint()};
  if($('#cancel'))$('#cancel').onclick=()=>{pick=null;paint()};
  app.querySelectorAll('[data-k]').forEach(d=>{const k=+d.dataset.k;d.onclick=()=>{if(!dragged)tapHand(k)};d.onpointerdown=e=>dragCard(e,k)});
  app.querySelectorAll('[data-uid]').forEach(d=>{const uid=+d.dataset.uid;d.onclick=()=>{if(!dragged)tapUnit(uid,tg)};d.onpointerdown=e=>dragUnit(e,uid)});
}
// 양쪽의 라이프는 '봉인석'에 보여요. 색은 덱에서 가장 많은 속성을 따라가요
const mainEl=d=>Object.keys(EL).sort((a,b)=>d.filter(id=>CARDS[id].el===b).length-d.filter(id=>CARDS[id].el===a).length)[0];
function hero(i){const life=S.p[i].life;
  return `<div class="core ${i===ME?'mine':'foe'}${life<=5?' low':''}" id="hero${i}" style="${vars(S.els[i])}"><b>${life}</b><span>${i===ME?'내':'상대'} 라이프</span></div>`}
// 봉인석이 맞을 때: 충격파, 빛기둥, 3D로 튀는 파편
function coreImpact(el,n){
  const [x,y]=center(el.getBoundingClientRect()),big=Math.min(1.8,.9+n*.12),color=el.style.getPropertyValue('--c')||'#ffb060';
  const box=fx('impact',x,y,`--c:${color}`);
  const piece=(cls,frames,ms,delay=0)=>{const d=document.createElement('i');d.className=cls;box.append(d);d.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'});return d};
  piece('x-flash',[{transform:'scale(.2)',opacity:1},{transform:`scale(${3.2*big})`,opacity:0}],380);
  piece('x-pillar',[{transform:'scale(.2,0)',opacity:1},{transform:`scale(${big},1)`,opacity:.9,offset:.3},{transform:'scale(.05,1.25)',opacity:0}],620);
  for(let k=0;k<3;k++)piece('x-wave',[{transform:'rotateX(68deg) scale(.2)',opacity:1},{transform:`rotateX(68deg) scale(${(3.4+k*1.3)*big})`,opacity:0}],640,k*90);
  piece('x-dome',[{transform:'scale(.4)',opacity:.95},{transform:`scale(${2.4*big})`,opacity:0}],480,40);
  for(let k=0;k<34;k++){const a=Math.random()*Math.PI*2,v=(50+Math.random()*130)*big,z=Math.random()*360-120,rot=Math.random()*900-450;
    const d=piece('x-shard',[{transform:'translate3d(0,0,0) rotate3d(1,1,0,0deg) scale(1.3)',opacity:1},
      {transform:`translate3d(${Math.cos(a)*v*.75}px,${Math.sin(a)*v*.6-30}px,${z*.7}px) rotate3d(${Math.random()},${Math.random()},${Math.random()},${rot*.6}deg) scale(1)`,opacity:1,offset:.55},
      {transform:`translate3d(${Math.cos(a)*v}px,${Math.sin(a)*v+50}px,${z}px) rotate3d(1,.6,.3,${rot}deg) scale(.2)`,opacity:0}],700+Math.random()*300);
    const w=5+Math.random()*11;d.style.width=w+'px';d.style.height=w*1.5+'px';d.style.margin=`${-w*.75}px 0 0 ${-w/2}px`}
  el.animate([{transform:'translateX(-50%) perspective(300px) rotateX(0) scale(1)',filter:'brightness(3)'},
    {transform:'translateX(-50%) perspective(300px) rotateX(35deg) rotateY(-28deg) scale(1.45)',filter:'brightness(2) saturate(2)',offset:.2},
    {transform:'translateX(-50%) perspective(300px) rotateX(-18deg) rotateY(16deg) scale(.9)',offset:.5},
    {transform:'translateX(-50%) perspective(300px) rotateX(0) scale(1)',filter:'none'}],{duration:560});
  app.animate([0,-10,9,-7,5,-3,0].map((v,k)=>({transform:`translate(${v*big}px,${(k%2?-1:1)*v*.4*big}px)`})),{duration:420});
  sfx('smash');
  setTimeout(()=>box.remove(),1200);
}
let dragged=false,dragging=false,asking=false,clock=null,clockRound=0,left=0;
// 상대가 낸 카드는 '뭔가 냈다'만 보여요. 컴퓨터가 무엇을 낼지 복사본으로 먼저 계산해서 뒷면만 한 장씩 놓고,
// 준비가 끝나면 같은 무작위 값(seed)으로 진짜 판에 내요
let peek=null,peekTimer=null,done=false; // done: 내가 '준비 완료'를 누름
function seeded(a,fn){const old=Math.random;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  try{return fn()}finally{Math.random=old}}
function planFoe(){
  const g=S,seed=Math.random()*1e9|0,copy=structuredClone(S),p=copy.p[1-ME],steps=[];
  const now=()=>({field:p.field.length,lands:p.lands.length});
  peek={turn:S.turn,seed,n:0,...now()};
  seeded(seed,()=>{let hand=p.hand.length;while(Game.aiStep(copy,1-ME)){if(p.hand.length<hand)steps.push(now());hand=p.hand.length}});
  const next=()=>{clearTimeout(peekTimer);peekTimer=setTimeout(()=>{
    if(S!==g||!myPrep()||peek.turn!==g.turn)return;
    if(document.hidden||asking||dragging||busy)return next();
    if(steps.length){Object.assign(peek,steps.shift());peek.n++;sfx('cast_water');paint();return next()}
    peek.ready=true; // 상대도 준비 끝
    if(done)finishPrep();else paint();
  },1200+Math.random()*1800)};
  next();
}
const PREP=30000; // 카드를 내는 시간 30초
const myPrep=()=>!!S&&Game.prep(S,ME);
const secs=()=>Math.ceil(left/1000);
const roundText=()=>`${S.turn}라운드 · ${S.first===ME?'내 공격턴 ⚔':'내 방어턴 🛡'}`;
function stopClock(){clearTimeout(peekTimer);peek=null;done=false;dragging=false;clearInterval(clock);clock=null;clockRound=0;asking=false}
function startClock(){
  if(clockRound===S.turn)return;
  clearInterval(clock);clockRound=S.turn;left=PREP;const g=S;let last=Date.now();
  const c=$('#count');if(c){c.textContent=secs();c.parentNode.classList.remove('hurry')}
  done=false;planFoe();
  clock=setInterval(()=>{
    const now=Date.now(),dt=now-last;last=now;
    if(S!==g||!myPrep()){clearInterval(clock);return}
    if(document.hidden||asking)return; // 다른 화면에 가 있거나 그만둘지 묻는 동안은 멈춰요
    left=Math.max(0,left-dt);const c=$('#count');if(c){c.textContent=secs();c.parentNode.classList.toggle('hurry',left<=5000)}
    if(left<=0&&!busy)finishPrep();
  },100);
}
// 영역 위치를 기억해 두면 피해 숫자를 제자리에 띄울 수 있어요
function rectsNow(){const r={};app.querySelectorAll('[data-uid]').forEach(d=>r[d.dataset.uid]=d.getBoundingClientRect());for(const i of [0,1])r['life'+i]=spot('life'+i).getBoundingClientRect();return r}
function finishPrep(){
  done=false;clearInterval(clock);clearTimeout(peekTimer);modal.classList.add('hide');pick=null;
  const r=rectsNow();
  // 상대 카드는 준비가 끝나는 순간에 한꺼번에 내고 공개해요 (그 전에는 안 보여요)
  seeded(peek?peek.seed:1,()=>{while(myPrep()&&Game.aiStep(S,1-ME));});
  if(S.winner===null){Game.endTurn(S);banner(S.first===ME?'⚔ 내 공격!':'🛡 상대의 공격!')}
  after(r);
  // 뒷면이던 상대 카드가 뒤집히듯 나타나고, 볼 시간을 준 뒤 전투를 시작해요
  if(S&&S.winner===null){for(const u of S.p[1-ME].field){const el=app.querySelector(`[data-uid="${u.uid}"]`);
    if(el)el.animate([{transform:'perspective(400px) rotateY(90deg) scale(1.15)',filter:'brightness(2.5)'},{transform:'none',filter:'none'}],{duration:480,easing:'ease-out'})}
    clearTimeout(timer);timer=setTimeout(battleStep,1500)}
}
function banner(text){const d=document.createElement('div');d.className='banner';d.textContent=text;document.body.append(d);setTimeout(()=>d.remove(),1100)}
// 패배 인정: 상대의 남은 라이프만큼 점수를 잃고 나가요
function surrender(){
  if(!S||S.winner!==null)return;
  const delta=Account.record(false,0,S.p[1-ME].life);
  S=null;stopClock();clearTimeout(timer);dropChamp();
  show(`<h1 class="title">패배</h1><p>패배를 인정했어요.<br><b>${delta}점</b> (합계 ${Account.me.score}점)</p><div class="row"></div>`,[['처음으로',home]]);
}
// 손가락과 마우스 모두: 끄는 동안에는 화면을 다시 그리지 않아요
function drag(e,src,id,{what,onStart,onDrop}){
  dragged=false;
  if(e.button>0||busy||done||!myPrep())return;
  const g=S,sx=e.clientX,sy=e.clientY,w=Math.max(src.offsetWidth,74),pid=e.pointerId;let ghost=null,marked=[],bin=null;
  const onMove=m=>{
    if(m.pointerId!==pid)return;
    if(!ghost){if(Math.hypot(m.clientX-sx,m.clientY-sy)<8)return;
      dragged=dragging=true;const tmp=document.createElement('div');tmp.innerHTML=cardHTML(id,{cls:'ghost'});ghost=tmp.firstElementChild;ghost.style.width=w+'px';
      if(e.pointerType!=='mouse')ghost.classList.add('touch');document.body.append(ghost);src.classList.add('lifted');marked=onStart();
      // 끄는 동안에만 '버리기' 자리가 준비 완료 버튼 위에 나타나요
      const r=$('#end').getBoundingClientRect(),h=Math.max(r.height,92);
      bin=document.createElement('div');bin.id='trash';bin.innerHTML='<b>버리기</b><small>여기에 놓기</small>';
      bin.style.cssText=`left:${r.x+r.width/2}px;top:${r.y+r.height/2}px;width:${Math.max(r.width,92)}px;height:${h}px`;document.body.append(bin)}
    ghost.style.left=m.clientX+'px';ghost.style.top=m.clientY+'px';
    bin.classList.toggle('over',!!document.elementFromPoint(m.clientX,m.clientY)?.closest('#trash'));
  };
  const onUp=m=>{
    if(m.pointerId!==pid)return;
    document.removeEventListener('pointermove',onMove);document.removeEventListener('pointerup',onUp);document.removeEventListener('pointercancel',onUp);
    if(!ghost)return;
    dragging=false;const thrown=!!document.elementFromPoint(m.clientX,m.clientY)?.closest('#trash');ghost.remove();bin.remove();app.classList.remove('dropping','sorting');src.classList.remove('lifted');for(const el of marked)el.classList.remove('target');
    setTimeout(()=>dragged=false,50);
    if(S===g&&myPrep()&&!busy&&!done&&m.type==='pointerup'){if(thrown)act(()=>Game.discard(S,ME,what));else onDrop(document.elementFromPoint(m.clientX,m.clientY))}
  };
  document.addEventListener('pointermove',onMove);document.addEventListener('pointerup',onUp);document.addEventListener('pointercancel',onUp);
}
// 손패 → 전장 / 대상
function dragCard(e,k){
  const id=S.p[ME].hand[k],c=CARDS[id],ok=Game.canPlay(S,ME,k);
  drag(e,e.currentTarget,id,{what:{k},
    onStart(){
      if(!ok)return [];
      if(c.type!=='item'){app.classList.add('dropping');return []}
      const els=Game.targets(S,ME,c).map(u=>app.querySelector(`[data-uid="${u.uid}"]`));els.forEach(el=>el.classList.add('target'));return els},
    onDrop(at){
      if(!ok||!at||!app.contains(at))return;
      if(c.type==='item'){const u=at.closest('[data-uid]'),uid=u&&+u.dataset.uid;
        if(uid&&Game.targets(S,ME,c).some(x=>x.uid===uid))act(()=>Game.play(S,ME,k,uid))}
      else if(!at.closest('.hand,button,#foe,#hero1')){
        const cell=at.closest('#mine>*'),pos=cell?[...cell.parentNode.children].indexOf(cell):-1; // 놓은 칸에 넣어요
        act(()=>{if(Game.play(S,ME,k)&&pos>=0&&c.type!=='land'){const f=S.p[ME].field;Game.moveUnit(S,ME,f[f.length-1].uid,pos)}})}}
  });
}
// 내 유닛 순서 바꾸기: 원하는 칸에 놓아요
function dragUnit(e,uid){
  const u=S.p[ME].field.find(u=>u.uid===uid);if(!u)return;
  drag(e,e.currentTarget,u.id,{what:{uid},
    onStart(){app.classList.add('sorting');return []},
    onDrop(at){
      const cell=at&&at.closest('#mine>*');
      if(cell&&Game.moveUnit(S,ME,uid,[...cell.parentNode.children].indexOf(cell)))paint();}
  });
}
function tapHand(k){
  const id=S.p[ME].hand[k],c=CARDS[id],ok=!busy&&!done&&Game.canPlay(S,ME,k);pick=null;paint();
  const drop=['버리기',()=>act(()=>Game.discard(S,ME,{k})),busy||done||!myPrep()];
  detail(id,null,[[c.type==='land'?'깔기':c.type==='item'?'대상 고르기':c.type==='magic'?'필드에 올리기':'사용',()=>{
    if(c.type==='item'){pick={hand:k};logs.push(`${c.name}: 빛나는 대상을 눌러요`);paint()}else act(()=>Game.play(S,ME,k))},!ok],drop]);
}
function tapUnit(uid,tg){
  if(busy)return;
  if(pick&&!done&&tg.includes(uid)){const k=pick.hand;act(()=>Game.play(S,ME,k,uid));return}
  const u=S.p[ME].field.find(u=>u.uid===uid)||S.p[1-ME].field.find(u=>u.uid===uid);
  pick=null;paint();
  const own=S.p[ME].field.includes(u);
  detail(u.id,u,own&&myPrep()&&!done?[['버리기',()=>act(()=>Game.discard(S,ME,{uid}))]]:[]);
}
const spot=(k)=>k==='life0'?$('#hero0'):k==='life1'?$('#hero1'):app.querySelector(`[data-uid="${k}"]`);
function float(r,text,color){const d=document.createElement('div');d.className='float';d.textContent=text;d.style.left=r.x+r.width/2+'px';d.style.top=r.y+r.height/2+'px';if(color)d.style.color=color;document.body.append(d);setTimeout(()=>d.remove(),900)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const center=r=>[r.x+r.width/2,r.y+r.height/2];
const move=(el,dx,dy,scale,ms,easing)=>el.animate([{transform:`translate(${dx}px,${dy}px) scale(${scale})`}],{duration:ms,easing,fill:'forwards'});
function fx(cls,x,y,extra=''){const d=document.createElement('div');d.className=cls;d.style.cssText=`left:${x}px;top:${y}px;${extra}`;document.body.append(d);return d}
// 방어 유닛은 가운데로 나와서, 쓰러지거나 전투가 끝날 때까지 공격을 다 받아요
let champ=null;
const meet=()=>{const r=$('.mid').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
const cloneCard=(el,rc)=>{const c=el.cloneNode(true);c.classList.remove('can','sel');c.classList.add('fly');
  c.style.cssText+=`;visibility:visible;left:${rc.x}px;top:${rc.y}px;width:${rc.width}px;height:${rc.height}px`;document.body.append(c);el.style.visibility='hidden';return c};
// 공격 유닛은 가운데로 나와 주고받은 뒤 제자리로. line: 지금 나가 있는 공격 카드
let line=[];
function dropChamp(){if(champ){champ.fly.remove();champ=null}line.forEach(q=>q.fly.remove());line=[]}
const fade=el=>el.animate([{opacity:1,filter:'none'},{opacity:0,filter:'grayscale(1) brightness(.4)'}],{duration:380,fill:'forwards'}).finished.then(()=>el.remove());
// 나가 있는 카드의 체력을 새로 그리고, 쓰러진 카드는 그 자리에서 사라져요
function syncLine(){
  line=line.filter(q=>{const el=app.querySelector(`[data-uid="${q.id}"]`);if(!el){fade(q.fly);return false}q.fly.innerHTML=el.innerHTML;el.style.visibility='hidden';return true});
  const c=champ&&app.querySelector(`[data-uid="${champ.id}"]`);if(c)champ.fly.innerHTML=c.innerHTML;
}
async function releaseLine(){
  const all=line;line=[];
  await Promise.all([releaseChamp(),...all.map(async q=>{
    const back=app.querySelector(`[data-uid="${q.id}"]`);
    if(!back)return fade(q.fly);
    back.style.visibility='hidden';move(q.fly,0,0,1,320,'ease-in-out');await wait(325);back.style.visibility='';q.fly.remove()})]);
}
async function releaseChamp(){
  const c=champ;if(!c)return;champ=null;
  const back=app.querySelector(`[data-uid="${c.id}"]`);
  if(back){back.style.visibility='hidden';move(c.fly,0,0,1,260,'ease-in');await wait(265);back.style.visibility=''}
  else{c.fly.animate([{opacity:1,filter:'none'},{opacity:0,filter:'grayscale(1) brightness(.4)'}],{duration:380,fill:'forwards'});await wait(385)}
  c.fly.remove();
}
// 행동 하나를 실행하고 연출 (atk, to: 공격일 때)
async function act(fn,atk,to){
  if(busy||(done&&S.phase==='prep'))return;busy=true;pick=null;const g=S;paint();
  const a=atk&&spot(atk),duel=!!a&&to!=='life';
  if(champ&&(!duel||champ.id!==String(to)))await releaseChamp();
  if(S!==g)return;
  const rects=rectsNow(),toKey=to==='life'?(S.p[ME].field.some(u=>u.uid===atk)?'life1':'life0'):to,b=a&&spot(toKey);
  if(!a||!b){fn();busy=false;after(rects);return}
  const r=a.getBoundingClientRect(),[x0,y0]=center(r),[mx,my]=meet(),gap=r.height*.68;
  const dir=S.p[ME].field.some(u=>u.uid===atk)?1:-1; // 방어 유닛은 가운데선에서 자기 편 쪽
  // 1) 방어 유닛이 먼저 가운데로 나와요
  if(duel&&!champ){
    const t=b.getBoundingClientRect(),[tx,ty]=center(t);
    champ={id:String(to),fly:cloneCard(b,t),x:mx,y:my-dir*gap,dx:mx-tx,dy:my-dir*gap-ty};champ.fly.classList.add('guard');
    move(champ.fly,champ.dx,champ.dy,1.15,280,'cubic-bezier(.2,.8,.3,1)');await wait(330);
    if(S!==g)return dropChamp();
  }
  // 2) 공격 유닛도 가운데로 나와 방어 유닛과 마주 서요
  const [x1,y1]=duel?[champ.x,champ.y]:center(b.getBoundingClientRect());
  const stand=[mx,my+dir*gap],fly=cloneCard(a,r);line.push({id:String(atk),fly});
  const card=id=>{const f=[...S.p[0].field,...S.p[1].field].find(u=>String(u.uid)===id);return f&&CARDS[f.id].name};
  const me=card(String(atk)),foe=duel?card(champ.id):null;
  move(fly,stand[0]-x0,stand[1]-y0,1.15,320,'cubic-bezier(.2,.8,.3,1)');await wait(360);
  if(S!==g)return dropChamp();
  await motionAttack(me,fly,stand,[x1,y1],r.height);
  if(S!==g)return dropChamp();
  fn();
  // 양쪽이 받은 피해 (방어력에 막히면 '막음')
  const dmg=id=>S.ev.filter(e=>String(e.hit)===id).reduce((m,e)=>m+e.n,0);
  const show1=(el,id,[x,y])=>{const n=dmg(id);float({x,y,width:0,height:0},n?'-'+n:'막음',n?'':'#cfd8ff');
    if(n)el.animate([{filter:'brightness(2.2) saturate(2)'},{filter:'none'}],{duration:320})};
  const both=duel?[String(atk),champ.id]:[];
  if(duel){
    show1(champ.fly,champ.id,[x1,y1]);
    // 3) 방어 유닛의 반격 (맞은 게 있을 때만)
    if(dmg(String(atk))){await wait(320);await motionAttack(foe,champ.fly,[x1,y1],stand,r.height);
      if(S!==g)return dropChamp();
      show1(fly,String(atk),stand)}
    else float({x:stand[0],y:stand[1],width:0,height:0},'막음','#cfd8ff');
  }
  await wait(450);
  if(S!==g)return dropChamp();
  busy=false;after(rects,both);busy=true;
  // 4) 공방이 끝나면 공격 유닛은 한 번에 제자리로 (쓰러졌으면 그 자리에서 사라져요)
  syncLine();
  await Promise.all(line.splice(0).map(async q=>{
    const back=app.querySelector(`[data-uid="${q.id}"]`);
    if(!back)return fade(q.fly);
    back.style.visibility='hidden';move(q.fly,0,0,1,300,'ease-in-out');await wait(305);back.style.visibility='';q.fly.remove()}));
  if(duel&&champ&&!app.querySelector(`[data-uid="${champ.id}"]`))await releaseChamp();
  await wait(120);busy=false;
}
// 마법 카드가 가운데로 나와 빛나며 발동해요
async function castShow(uid){
  if(busy)return;busy=true;const g=S,el=spot(uid);if(!el){Game.autoStep(S);busy=false;return after()}
  const rects=rectsNow(),r=el.getBoundingClientRect(),[x,y]=center(r),[mx,my]=meet();
  const fly=cloneCard(el,r);fly.classList.add('casting');
  move(fly,mx-x,my-y,1.7,320,'cubic-bezier(.2,.8,.3,1)');await wait(700);
  if(S!==g)return fly.remove();
  sfx('cast_'+CARDS[[...S.p[0].field,...S.p[1].field].find(u=>u.uid===uid).id].el);const boom=fx('boom',mx,my);setTimeout(()=>boom.remove(),450);
  Game.autoStep(S);busy=false;after(rects);busy=true;
  syncLine();const now=champ&&app.querySelector(`[data-uid="${champ.id}"]`);
  await fly.animate([{opacity:1},{opacity:0,filter:'brightness(3)'}],{duration:320,fill:'forwards'}).finished;fly.remove();
  if(champ&&!now)await releaseChamp();
  busy=false;
}
function after(rects,shown=[]){
  if(!S)return;
  let cast=null;const hits=[];
  for(const e of S.ev){if(e.skip)hits.push([e.skip,'발 묶임!']);if(e.t)logs.push(e.t);if(e.card&&CARDS[e.card].type==='item')cast=e.card;if(e.hit)hits.push([e.hit,'-'+e.n]);if(e.face!==undefined)hits.push(['life'+e.face,'-'+e.n])}
  S.ev.length=0;paint();
  if(rects)for(const [k,t] of hits){if(shown.includes(String(k)))continue;const el=spot(k);const r=el?el.getBoundingClientRect():rects[k];if(r)float(r,t);
    if(el&&String(k).startsWith('life'))coreImpact(el,-parseInt(t)||1)}
  if(cast){const d=document.createElement('div');d.className='cast';d.innerHTML=cardHTML(cast);document.body.append(d);setTimeout(()=>d.remove(),700)}
  clearTimeout(timer);
  if(S.winner!==null){releaseLine();const win=S.winner===ME,g=S;
    if(!g.scored){g.scored=true;g.delta=Account.record(win,S.p[ME].life,S.p[1-ME].life)}
    timer=setTimeout(()=>{if(S!==g)return;show(`<h1 class="title">${win?'승리':'패배'}</h1><p>${win?'천하가 그대의 것이오!':'성이 함락됐어요… 다시 출진해 봐요.'}<br><b>${g.delta>0?'+':''}${g.delta}점</b> (합계 ${Account.me.score}점)</p><div class="row"></div>`,[['처음으로',home]])},700);return}
  if(S.phase==='battle')timer=setTimeout(battleStep,800);
  else if(S.turn)startClock();
}
// 전투는 한 번에 한 마리씩. 끝나면 다음 라운드
function battleStep(){
  if(!S||S.winner!==null||S.phase!=='battle')return;
  if(busy||!modal.classList.contains('hide')){timer=setTimeout(battleStep,400);return}
  if(!Game.nextAttacker(S)){if(champ||line.length){busy=true;const g=S;releaseLine().then(()=>{busy=false;if(S===g)battleStep()});return}Game.endTurn(S);if(S.winner===null)banner(roundText());after();return}
  // 복사본으로 미리 알아내서 돌진 모션을 보여줘요
  const copy=structuredClone(S);Game.autoStep(copy);
  const ev=copy.ev.slice(S.ev.length),m=ev.find(e=>e.cast);
  if(m){castShow(m.cast);return}
  const e=ev.find(e=>e.atk);
  act(()=>Game.autoStep(S),e&&e.atk,e&&e.to);
}

login();
