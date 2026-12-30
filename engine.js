// 대전 규칙과 컴퓨터 상대 (화면과 분리: 나중에 사람 대 사람에 그대로 써요)
(function(g){
const DECK=30,DECKMAX=50,COPIES=3,LIFE=20,HAND=5,HANDMAX=9,SLOTS=5,LANDMAX=10;
const C=id=>g.CARDS[id];
const shuffle=(a,r=Math.random)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// 덱 자동 구성(50장): 지형 20, 캐릭터 20, 마법 5, 아이템 5. 두 속성이면 반반
function autoDeck(els,r=Math.random){
  const d=[],n=els.length;
  for(let i=0;i<20;i++)d.push(els[i%n]+'_land');
  const count={},put=id=>{if((count[id]||0)>=2)return false;count[id]=(count[id]||0)+1;d.push(id);return true};
  [1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,5,5,5,6,6].forEach((c,i)=>{while(!put(`${els[i%n]}_u${c}_${Math.floor(r()*5)}`));});
  [1,2,3,4,5].forEach((c,i)=>put(`${els[i%n]}_m${c}`));
  [1,2,3,4,5].forEach((c,i)=>put(`${els[(i+1)%n]}_i${c}`));
  return d;
}
function checkDeck(d){
  if(d.length<DECK||d.length>DECKMAX)return `덱은 ${DECK}~${DECKMAX}장이어야 해요 (지금 ${d.length}장)`;
  if(!d.some(id=>C(id).type==='land'))return '지형이 최소 1장 필요해요';
  const n={};for(const id of d){n[id]=(n[id]||0)+1;if(C(id).type!=='land'&&n[id]>COPIES)return `${C(id).name}: 같은 카드는 ${COPIES}장까지예요`}
  return '';
}

function newGame(deckA,deckB,first){
  const S={turn:0,cur:0,phase:'prep',init:first??(Math.random()<.5?0:1),winner:null,uid:1,ev:[],
    p:[deckA,deckB].map(d=>({life:LIFE,deck:shuffle(d.slice()),hand:[],lands:[],soul:0,field:[],grave:[],mull:false}))};
  for(const p of S.p)p.hand=p.deck.splice(0,HAND);
  return S;
}
const say=(S,t,o)=>S.ev.push(Object.assign({t},o));
// 손패 다시 섞기: 게임 시작 전에 딱 한 번
function mulligan(S,i){const p=S.p[i];if(S.turn||p.mull)return false;p.deck.push(...p.hand);shuffle(p.deck);p.hand=p.deck.splice(0,HAND);p.mull=true;return true}
function draw(S,i,n=1){const p=S.p[i];for(let k=0;k<n&&S.winner===null;k++){
  if(!p.deck.length){say(S,`${i?'상대':'내'} 덱이 바닥났어요`);S.winner=1-i;return}
  const c=p.deck.shift();if(p.hand.length<HANDMAX)p.hand.push(c);else p.grave.push(c)}}
// 한 라운드: 둘이 동시에 준비 → 전투. 공격턴(S.first)과 방어턴은 라운드마다 번갈아요
function startRound(S){
  S.turn++;S.phase='prep';S.first=S.turn%2?S.init:1-S.init;S.cur=S.first;
  for(const i of [S.first,1-S.first]){const p=S.p[i];p.discarded=false;
    for(const u of p.field)u.attacked=false;
    p.soul=p.lands.length;
    draw(S,i,Math.max(0,HAND-p.hand.length))} // 손패는 라운드마다 5장까지 채워요
}
const start=S=>startRound(S);
const prep=S=>S.winner===null&&S.turn>0&&S.phase==='prep'; // 준비는 둘 다 동시에
// 손이 막히지 않게: 차례마다 한 장은 버릴 수 있어요 (다음 차례에 새로 채워져요)
function discard(S,i,k){const p=S.p[i];if(!prep(S)||p.discarded||!p.hand[k])return false;
  p.discarded=true;p.grave.push(...p.hand.splice(k,1));say(S,`${i?'상대':'나'}: 카드 1장 버림`);return true}
// 준비 시간에는 유닛 순서를 바꿀 수 있어요 (왼쪽부터 싸워요)
function moveUnit(S,i,uid,to){const f=S.p[i].field,j=f.findIndex(u=>u.uid===uid);if(!prep(S)||j<0)return false;
  to=Math.max(0,Math.min(f.length-1,to));f.splice(to,0,...f.splice(j,1));return true}
// 준비 끝 / 전투 끝에 다음 단계로
function endTurn(S){
  if(S.winner!==null)return;
  if(S.phase==='battle')return startRound(S);
  S.phase='battle';
}

function canPlay(S,i,k){
  const p=S.p[i],c=C(p.hand[k]);if(!c||!prep(S))return false;
  if(c.type==='land')return p.lands.length<Math.min(LANDMAX,S.turn); // 지형은 라운드 수만큼까지
  if(c.cost>p.soul||!p.lands.includes(c.el))return false;
  if(c.type==='unit')return p.field.length<SLOTS;
  if(c.target==='eunit')return S.p[1-i].field.length>0;
  if(c.target==='aunit')return c.type==='item'?p.field.some(u=>!u.item):p.field.length>0;
  if(c.fx&&c.fx[0][0]==='revive')return p.field.length<SLOTS&&p.grave.some(id=>C(id).type==='unit');
  return true;
}
const targets=(S,i,c)=>c.target==='eunit'?S.p[1-i].field:c.target==='aunit'?S.p[i].field.filter(u=>c.type!=='item'||!u.item):[];
function makeUnit(S,id){const c=C(id);return {uid:S.uid++,id,atk:c.atk,def:c.def,hp:c.hp,max:c.hp,kw:c.kw.slice(),item:null,attacked:false,frozen:0}}
function hurt(S,u,n){if(n<=0)return 0;u.hp-=n;say(S,'',{hit:u.uid,n});return n}
function sweep(S){S.p.forEach((p,i)=>{p.field=p.field.filter(u=>{if(u.hp>0)return true;p.grave.push(u.id);if(u.item)p.grave.push(u.item);say(S,`${C(u.id).name} 쓰러짐`,{dead:u.uid});return false})})}
function face(S,i,n){S.p[i].life=Math.max(0,S.p[i].life-n);say(S,'',{face:i,n});if(S.p[i].life<=0&&S.winner===null)S.winner=1-i}
function buff(u,a,d,h){u.atk+=a;u.def+=d;u.max+=h;u.hp+=h}
const freeze=(S,u)=>{u.frozen=1}; // 다음 공격 차례를 한 번 쉬어요
function bounce(S,i,u){const p=S.p[i];p.field=p.field.filter(x=>x!==u);for(const id of [u.id,u.item])if(id){(p.hand.length<HANDMAX?p.hand:p.grave).push(id)}}

function effect(S,i,[k,a,b,c],t){
  const me=S.p[i],en=S.p[1-i];
  if(k==='dmg')hurt(S,t,a);
  else if(k==='dmgAll')en.field.forEach(u=>hurt(S,u,a));
  else if(k==='ping'){const u=en.field.slice().sort((x,y)=>(x.hp<=a?0:1)-(y.hp<=a?0:1)||y.atk-x.atk)[0];if(u)hurt(S,u,a)}
  else if(k==='face')face(S,1-i,a);
  else if(k==='heal')me.life+=a;
  else if(k==='draw')draw(S,i,a);
  else if(k==='freeze'){if(t)freeze(S,t)}
  else if(k==='freezeAll')en.field.forEach(u=>freeze(S,u));
  else if(k==='bounce')bounce(S,1-i,t);
  else if(k==='bounceAll')en.field.filter(u=>C(u.id).cost<=a).forEach(u=>bounce(S,1-i,u));
  else if(k==='destroy')t.hp=0;
  else if(k==='destroyAll')en.field.forEach(u=>u.hp=0);
  else if(k==='buff')buff(t,a,b,c);
  else if(k==='buffAll')me.field.forEach(u=>buff(u,a,b,c));
  else if(k==='buffOthers')me.field.filter(u=>u!==t).forEach(u=>buff(u,a,b,c));
  else if(k==='ramp'){const j=me.deck.findIndex(id=>C(id).type==='land');if(j>=0&&me.lands.length<Math.min(LANDMAX,S.turn)){me.lands.push(C(me.deck.splice(j,1)[0]).el)}}
  else if(k==='revive'){for(let n=0;n<a&&me.field.length<SLOTS;n++){
    let best=-1;me.grave.forEach((id,j)=>{if(C(id).type==='unit'&&(best<0||C(id).cost>C(me.grave[best]).cost))best=j});
    if(best<0)break;me.field.push(makeUnit(S,me.grave.splice(best,1)[0]))}}
}

function play(S,i,k,uid){
  if(!canPlay(S,i,k))return false;
  const p=S.p[i],c=C(p.hand[k]);let t=null;
  if(c.target){t=targets(S,i,c).find(u=>u.uid===uid);if(!t)return false}
  p.hand.splice(k,1);
  const who=i?'상대':'나';
  if(c.type==='land'){p.lands.push(c.el);p.soul++;say(S,`${who}: ${c.name}`,{card:c.id});return true}
  p.soul-=c.cost;say(S,`${who}: ${c.name}`,{card:c.id});
  if(c.type==='unit'){const u=makeUnit(S,c.id);p.field.push(u);if(c.enter)effect(S,i,c.enter,u)}
  else if(c.type==='item'){t.item=c.id;buff(t,c.atk,c.def,c.hp);for(const w of c.kw)if(!t.kw.includes(w))t.kw.push(w)}
  else{for(const f of c.fx)effect(S,i,f,t);p.grave.push(c.id)}
  sweep(S);return true;
}

// 전투: 공격턴인 쪽의 유닛이 왼쪽부터 모두 공격해요 (나온 라운드 포함). 방어하는 쪽은 반격만
const nextAttacker=S=>S.winner===null&&S.phase==='battle'?S.p[S.first].field.find(u=>!u.attacked)||null:null;
const canAttack=(S,u)=>nextAttacker(S)===u&&!u.frozen;
// 대상도 왼쪽부터: 상대의 맨 왼쪽 캐릭터, 아무도 없으면 라이프
const attackTargets=S=>{if(!nextAttacker(S))return [];const f=S.p[1-S.first].field;return [f.length?f[0].uid:'life']};
const dmgTo=(a,d)=>Math.max(0,a.atk-(a.kw.includes('pierce')?0:d.def));
function attack(S,uid,tid){
  const a=nextAttacker(S);
  if(!a||a.uid!==uid||a.frozen||!attackTargets(S).includes(tid))return false;
  const me=S.p[S.cur];
  a.attacked=true;
  if(tid==='life'){const n=C(a.id).cost;say(S,`${C(a.id).name} → 라이프 -${n}`,{atk:uid,to:'life'});face(S,1-S.cur,n);if(a.kw.includes('drain'))me.life++;return true}
  const d=S.p[1-S.cur].field.find(u=>u.uid===tid);
  say(S,`${C(a.id).name} ⚔ ${C(d.id).name}`,{atk:uid,to:tid});
  const give=hurt(S,d,dmgTo(a,d));
  if(a.kw.includes('burn'))hurt(S,d,2);
  if(give&&a.kw.includes('freeze'))freeze(S,d);
  if(give&&a.kw.includes('drain'))me.life++;
  if(!(a.kw.includes('first')&&d.hp<=0)){
    const back=d.frozen&&!a.kw.includes('freeze')?0:hurt(S,a,dmgTo(d,a)); // 얼어 있으면 반격 못 해요
    if(back&&d.kw.includes('freeze'))freeze(S,a)}
  sweep(S);return true;
}

/* ---------- 컴퓨터 상대: 한 번에 행동 하나 ---------- */
const power=u=>u.atk*1.2+u.def*1.5+u.hp*.8+u.kw.length;
// 자동 공격 한 번 (나와 컴퓨터가 똑같이 써요)
function autoStep(S){
  const a=nextAttacker(S);if(!a)return false;
  if(a.frozen){a.frozen=0;a.attacked=true;say(S,`${C(a.id).name}: 빙결로 쉼`,{skip:a.uid});return true}
  return attack(S,a.uid,attackTargets(S)[0]);
}
function aiStep(S,i=S.first){
  if(S.winner!==null)return false;
  if(S.phase==='battle')return autoStep(S);
  const p=S.p[i],en=S.p[1-i];
  // 1) 지형: 손에 있는데 못 쓰는 속성부터
  const lands=p.hand.map((id,k)=>[C(id),k]).filter(([c,k])=>c.type==='land'&&canPlay(S,i,k));
  if(lands.length){const need=lands.find(([c])=>!p.lands.includes(c.el))||lands[0];return play(S,i,need[1])}
  // 2) 카드: 가치가 가장 큰 것
  let best=null;
  p.hand.forEach((id,k)=>{
    const c=C(id);if(c.type==='land'||!canPlay(S,i,k))return;
    let score=c.cost,uid;
    if(c.type==='unit')score+=3;
    else if(c.type==='item'){const u=targets(S,i,c).sort((a,b)=>power(b)-power(a))[0];uid=u.uid;score+=1.5}
    else{const f=c.fx[0],[k0,n]=f;
      if(c.target==='eunit'){let l=en.field.slice().sort((a,b)=>power(b)-power(a));
        if(k0==='dmg'){const kill=l.find(u=>u.hp<=n);if(!kill&&n<5)return;uid=(kill||l[0]).uid;score+=kill?5:1}
        else {uid=l[0].uid;score+=k0==='destroy'?power(l[0])/2:2}}
      else if(c.target==='aunit'){uid=p.field.slice().sort((a,b)=>power(b)-power(a))[0].uid;score+=1}
      else if(['dmgAll','destroyAll','bounceAll','freezeAll'].includes(k0)){const hit=en.field.filter(u=>k0!=='bounceAll'||C(u.id).cost<=n);if(hit.length<2&&!c.fx.some(x=>x[0]==='face'))return;score+=hit.length*3}
      else if(k0==='buffAll'){if(p.field.length<2)return;score+=p.field.length*2}
      else score+=1;
    }
    if(!best||score>best.score)best={k,uid,score};
  });
  if(best)return play(S,i,best.k,best.uid);
  // 3) 손이 꽉 찼으면 당장 못 쓰는 카드를 한 장 버려요
  if(p.hand.length>=HAND&&!p.discarded){
    const worth=id=>{const c=C(id);return c.type==='land'?(p.lands.length>=6?20:0):p.lands.includes(c.el)?c.cost-p.lands.length:10};
    let k=0;p.hand.forEach((id,j)=>{if(worth(id)>worth(p.hand[k]))k=j});return discard(S,i,k)}
  return false;
}
g.Game={prep,moveUnit,DECK,DECKMAX,autoStep,COPIES,LIFE,SLOTS,LANDMAX,autoDeck,checkDeck,newGame,start,mulligan,endTurn,discard,canPlay,targets,play,canAttack,nextAttacker,attackTargets,attack,aiStep};
})(typeof window!=='undefined'?window:globalThis);
