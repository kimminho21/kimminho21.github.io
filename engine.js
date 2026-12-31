// 대전 규칙과 컴퓨터 상대 (화면과 분리: 나중에 사람 대 사람에 그대로 써요)
(function(g){
const DECK=30,DECKMAX=50,COPIES=4,LIFE=20,HAND=8,HANDMAX=10,SLOTS=6,LANDMAX=10;
const C=id=>g.CARDS[id];
const shuffle=(a,r=Math.random)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// 덱 자동 구성(50장): 지형 20, 캐릭터 20, 마법 5, 아이템 5. 두 속성이면 반반
function autoDeck(els,r=Math.random){
  const d=[],n=els.length;
  for(let i=0;i<20;i++)d.push(els[i%n]+['_land','_land2','_land3'][Math.floor(i/n)%3]);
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
    p:[deckA,deckB].map(d=>({life:LIFE,deck:shuffle(d.slice()),hand:[],lands:[],landIds:[],soul:0,field:[],grave:[],mull:false}))};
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
    draw(S,i,Math.max(0,HAND-p.hand.length))} // 손패는 라운드마다 8장까지 채워요
  // 21라운드부터는 봉인이 무너져요: 게임이 끝없이 이어지지 않게 둘 다 라이프가 점점 크게 줄어요
  const n=S.turn-20;
  if(n>0&&S.winner===null){const [a,b]=S.p.map(p=>p.life-n);say(S,`천하대란! 둘 다 라이프 -${n}`);face(S,0,n);
    if(S.winner===null)face(S,1,n);if(a<=0||b<=0)S.winner=a>b?0:b>a?1:S.first}
}
const start=S=>startRound(S);
const prep=S=>S.winner===null&&S.turn>0&&S.phase==='prep'; // 준비는 둘 다 동시에
// 셔플: 라운드마다 한 번. 손패에서 무작위 1장을 버리고, 남은 카드는 덱에 섞은 뒤 손패를 통째로 새로 뽑아요 (장수는 그대로)
function reshuffle(S,i,r=Math.random){const p=S.p[i],n=p.hand.length;if(!prep(S)||p.discarded||!n||!p.deck.length)return false;
  p.discarded=true;const [id]=p.hand.splice(Math.floor(r()*n),1);p.grave.push(id);p.deck.push(...p.hand);shuffle(p.deck,r);p.hand=p.deck.splice(0,n);
  say(S,`${i?'상대':'나'}: 셔플! ${i?'카드 1장':C(id).name} 버리고 손패 교체`,{lost:i,id});return true}
// 카드 버리기: 준비 시간에 손패(k)나 필드(uid)의 내 카드를 버려요. 버린 카드는 되살릴 수 없게 따로 모아요
function discard(S,i,{k,uid}){const p=S.p[i];if(!prep(S))return false;let id;
  if(uid!==undefined){const j=p.field.findIndex(u=>u.uid===uid);if(j<0)return false;id=p.field.splice(j,1)[0].id}
  else{if(!p.hand[k])return false;[id]=p.hand.splice(k,1)}
  (p.trash=p.trash||[]).push(id);say(S,`${i?'상대':'나'}: ${i?'카드':C(id).name} 버림`);return true}
// 필드에는 캐릭터와 마법(spell)이 함께 놓여요
const units=p=>p.field.filter(u=>!u.spell);
// 준비 시간에는 유닛 순서를 바꿀 수 있어요 (왼쪽부터 싸워요)
function moveUnit(S,i,uid,to){const f=S.p[i].field,j=f.findIndex(u=>u.uid===uid);if(!prep(S)||j<0)return false;
  to=Math.max(0,Math.min(f.length-1,to));f.splice(to,0,...f.splice(j,1));return true}
// 준비 끝 / 전투 끝에 다음 단계로
function endTurn(S){
  if(S.winner!==null)return;
  if(S.phase==='battle'){for(const p of S.p)for(const u of p.field)if(!u.spell)u.hp=u.max; // 전투 중 받은 피해는 라운드가 끝나면 회복
    return startRound(S)}
  S.phase='battle';
}

function canPlay(S,i,k){
  const p=S.p[i],c=C(p.hand[k]);if(!c||!prep(S))return false;
  if(c.type==='land')return p.lands.length<Math.min(LANDMAX,S.turn); // 지형은 라운드 수만큼까지
  if(c.cost>p.soul||!p.lands.includes(c.el))return false;
  if(c.type==='item')return units(p).some(u=>!u.item);
  return p.field.length<SLOTS; // 캐릭터와 마법은 빈 칸이 있어야 해요
}
// 직접 고르는 대상은 아이템뿐. 마법은 발동할 때 자동으로 정해져요
const targets=(S,i,c)=>c.type==='item'?units(S.p[i]).filter(u=>!u.item):[];
function makeUnit(S,id){const c=C(id);return {uid:S.uid++,id,atk:c.atk,def:c.def,hp:c.hp,max:c.hp,kw:c.kw.slice(),item:null,attacked:false,frozen:0}}
function hurt(S,u,n){if(n<=0)return 0;u.hp-=n;say(S,'',{hit:u.uid,n});return n}
function sweep(S){S.p.forEach((p,i)=>{p.field=p.field.filter(u=>{if(u.spell||u.hp>0)return true;p.grave.push(u.id);if(u.item)p.grave.push(u.item);say(S,`${C(u.id).name} 쓰러짐`,{dead:u.uid});return false})})}
function face(S,i,n){S.p[i].life=Math.max(0,S.p[i].life-n);say(S,'',{face:i,n});if(S.p[i].life<=0&&S.winner===null)S.winner=1-i}
function buff(u,a,d,h){u.atk+=a;u.def+=d;u.max+=h;u.hp+=h}
const freeze=(S,u)=>{u.frozen=1}; // 다음 공격 차례를 한 번 쉬어요
function bounce(S,i,u){const p=S.p[i];p.field=p.field.filter(x=>x!==u);for(const id of [u.id,u.item])if(id){(p.hand.length<HANDMAX?p.hand:p.grave).push(id)}}

function effect(S,i,[k,a,b,c],t){
  const me=S.p[i],en=S.p[1-i];
  if(k==='dmg')hurt(S,t,a);
  else if(k==='dmgAll')units(en).forEach(u=>hurt(S,u,a));
  else if(k==='ping'){const u=units(en).sort((x,y)=>(x.hp<=a?0:1)-(y.hp<=a?0:1)||y.atk-x.atk)[0];if(u)hurt(S,u,a)}
  else if(k==='face')face(S,1-i,a);
  else if(k==='heal')me.life+=a;
  else if(k==='draw')draw(S,i,a);
  else if(k==='freeze'){if(t)freeze(S,t)}
  else if(k==='freezeAll')units(en).forEach(u=>freeze(S,u));
  else if(k==='bounce')bounce(S,1-i,t);
  else if(k==='bounceAll')units(en).filter(u=>C(u.id).cost<=a).forEach(u=>bounce(S,1-i,u));
  else if(k==='destroy')t.hp=0;
  else if(k==='destroyAll')units(en).forEach(u=>u.hp=0);
  else if(k==='buff')buff(t,a,b,c);
  else if(k==='buffAll')units(me).forEach(u=>buff(u,a,b,c));
  else if(k==='buffOthers')units(me).filter(u=>u!==t).forEach(u=>buff(u,a,b,c));
  else if(k==='ramp'){const j=me.deck.findIndex(id=>C(id).type==='land');if(j>=0&&me.lands.length<Math.min(LANDMAX,S.turn)){const id=me.deck.splice(j,1)[0];me.lands.push(C(id).el);me.landIds.push(id)}}
  else if(k==='revive'){for(let n=0;n<a&&me.field.length<SLOTS;n++){
    let best=-1;me.grave.forEach((id,j)=>{if(C(id).type==='unit'&&(best<0||C(id).cost>C(me.grave[best]).cost))best=j});
    if(best<0)break;me.field.push(makeUnit(S,me.grave.splice(best,1)[0]))}}
}

function play(S,i,k,uid){
  if(!canPlay(S,i,k))return false;
  const p=S.p[i],c=C(p.hand[k]);let t=null;
  if(c.type==='item'){t=targets(S,i,c).find(u=>u.uid===uid);if(!t)return false}
  p.hand.splice(k,1);
  const who=i?'상대':'나';
  if(c.type==='land'){p.lands.push(c.el);p.landIds.push(c.id);p.soul++;say(S,`${who}: ${c.name}`,{card:c.id});return true}
  p.soul-=c.cost;say(S,`${who}: ${c.name}`,c.type==='item'?{card:c.id}:{});
  if(c.type==='unit'){const u=makeUnit(S,c.id);p.field.push(u);if(c.enter)effect(S,i,c.enter,u)}
  else if(c.type==='item'){t.item=c.id;buff(t,c.atk,c.def,c.hp);for(const w of c.kw)if(!t.kw.includes(w))t.kw.push(w)}
  else p.field.push({uid:S.uid++,id:c.id,spell:true,kw:[],item:null,attacked:false,frozen:0}); // 마법은 필드에 올려 두고 차례가 오면 발동
  sweep(S);return true;
}

// 전투: 공격턴인 쪽의 유닛이 왼쪽부터 모두 공격해요 (나온 라운드 포함). 방어하는 쪽은 반격만
const nextAttacker=S=>S.winner===null&&S.phase==='battle'?S.p[S.first].field.find(u=>!u.attacked)||null:null;
const canAttack=(S,u)=>nextAttacker(S)===u&&!u.frozen;
// 마법 발동. 공격턴: 왼쪽부터 순서가 오면. 방어턴: 맨 앞에 있을 때 공격이 오면
function cast(S,i,m,attacker){
  const me=S.p[i],c=C(m.id),j=me.field.indexOf(m);let t=null;
  if(c.target==='eunit')t=attacker||units(S.p[1-i])[0];
  else if(c.target==='aunit')t=me.field.slice(j+1).find(u=>!u.spell)||units(me)[0]; // 바로 뒤(오른쪽) 캐릭터
  if(c.target&&!t&&!attacker){m.attacked=true;say(S,`${c.name}: 대상이 없어 기다려요`);return}
  say(S,`${i?'상대':'나'}: ${c.name} 발동!`,{cast:m.uid,card:c.id});
  me.field.splice(j,1);me.grave.push(c.id);
  if(!c.target||t)for(const f of c.fx)effect(S,i,f,t);
  sweep(S);
}
// 대상도 왼쪽부터: 상대의 맨 왼쪽 캐릭터, 아무도 없으면 라이프
const attackTargets=S=>{if(!nextAttacker(S))return [];const f=S.p[1-S.first].field;return [f.length?f[0].uid:'life']};
// charge(돌진)는 공격할 때만: 방어력이 공격력에 더해져요. 관통은 상대 방어를 무시
const dmgTo=(a,d,attacking)=>Math.max(0,a.atk+(attacking&&a.kw.includes('charge')?a.def:0)-(a.kw.includes('pierce')?0:d.def)-(d.kw.includes('armor')?1:0));
function attack(S,uid,tid){
  const a=nextAttacker(S);
  if(!a||a.uid!==uid||a.spell||a.frozen||!attackTargets(S).includes(tid)||S.p[1-S.first].field[0]?.spell)return false;
  const me=S.p[S.cur];
  a.attacked=true;
  if(tid==='life'){const n=C(a.id).cost;say(S,`${C(a.id).name} → 라이프 -${n}`,{atk:uid,to:'life'});face(S,1-S.cur,n);if(a.kw.includes('drain'))me.life++;return true}
  const d=S.p[1-S.cur].field.find(u=>u.uid===tid);
  say(S,`${C(a.id).name} ⚔ ${C(d.id).name}`,{atk:uid,to:tid});
  const give=hurt(S,d,dmgTo(a,d,true));
  if(a.kw.includes('burn'))hurt(S,d,2);
  if(give&&a.kw.includes('freeze'))freeze(S,d);
  if(give&&a.kw.includes('drain'))me.life++;
  if(give&&a.kw.includes('assassin'))d.hp=0;
  if(d.hp>0&&!a.kw.includes('range')){ // 체력이 남아야 반격해요 (강노는 멀리서 쏴서 반격 없음)
    const back=d.frozen&&!a.kw.includes('freeze')?0:hurt(S,a,dmgTo(d,a)); // 얼어 있으면 반격 못 해요
    if(back&&d.kw.includes('freeze'))freeze(S,a)}
  sweep(S);return true;
}

/* ---------- 컴퓨터 상대: 한 번에 행동 하나 ---------- */
const power=u=>u.atk*1.2+u.def*1.5+u.hp*.8+u.kw.length;
// 자동 공격 한 번 (나와 컴퓨터가 똑같이 써요)
function autoStep(S){
  const a=nextAttacker(S);if(!a)return false;
  if(a.spell){cast(S,S.first,a);return true}
  const front=S.p[1-S.first].field[0];
  if(front&&front.spell){cast(S,1-S.first,front,a);return true} // 방어 마법이 먼저
  if(a.frozen){a.frozen=0;a.attacked=true;say(S,`${C(a.id).name}: 발이 묶여 쉼`,{skip:a.uid});return true}
  return attack(S,a.uid,attackTargets(S)[0]);
}
function aiStep(S,i=S.first){
  if(S.winner!==null)return false;
  if(S.phase==='battle')return autoStep(S);
  const p=S.p[i],en=S.p[1-i];
  // 1) 지형: 손에 있는데 못 쓰는 속성부터
  const lands=p.hand.map((id,k)=>[C(id),k]).filter(([c,k])=>c.type==='land'&&canPlay(S,i,k));
  if(lands.length){const need=lands.find(([c])=>!p.lands.includes(c.el))||lands[0];return play(S,i,need[1])}
  // 2) 카드: 가치가 가장 큰 것. 마법은 맨 앞에 올려 둬요 (한 번에 2장까지)
  let best=null;
  p.hand.forEach((id,k)=>{
    const c=C(id);if(c.type==='land'||!canPlay(S,i,k))return;
    let score=c.cost,uid;
    if(c.type==='unit')score+=3;
    else if(c.type==='item'){const u=targets(S,i,c).sort((a,b)=>power(b)-power(a))[0];uid=u.uid;score+=1.5}
    else{const k0=c.fx[0][0],mine=units(p).length,foes=units(en).length;
      if(p.field.length-mine>=2)return;
      if(c.target==='aunit'||k0==='buffAll'){if(!mine)return;score+=mine}
      else if(k0==='revive'){if(!p.grave.some(x=>C(x).type==='unit'))return;score+=3}
      else if(c.target==='eunit'||['dmgAll','destroyAll','bounceAll','freezeAll'].includes(k0))score+=foes?2:0;
    }
    if(!best||score>best.score)best={k,uid,score};
  });
  if(best){const spell=C(p.hand[best.k]).type==='magic';if(!play(S,i,best.k,best.uid))return false;
    if(spell)p.field.unshift(p.field.pop());return true}
  // 3) 당장 못 쓰는 카드가 있으면 셔플
  if(p.hand.length>=HAND&&!p.discarded&&p.hand.filter(id=>{const c=C(id);return c.type!=='land'&&p.lands.includes(c.el)&&c.cost<=p.lands.length+1}).length<2)return reshuffle(S,i);
  return false;
}
g.Game={discard,HAND,prep,moveUnit,DECK,DECKMAX,autoStep,COPIES,LIFE,SLOTS,LANDMAX,autoDeck,checkDeck,newGame,start,mulligan,endTurn,reshuffle,units,cast,canPlay,targets,play,canAttack,nextAttacker,attackTargets,attack,aiStep};
})(typeof window!=='undefined'?window:globalThis);
