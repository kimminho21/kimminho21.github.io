'use strict';
const DB='https://kimminho21-default-rtdb.firebaseio.com/';
const $=id=>document.getElementById(id);
const cv=$('c');
let g=cv.getContext('2d');
const W=2600,HOME={x:1300,y:1300},HOME_R=170;
const rnd=(a,b)=>a+Math.random()*(b-a);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

/* ---------- 데이터 (숫자를 바꾸면 균형이 바뀌어요) ---------- */
// 마을 맵의 관문 네 개로 지역 맵에 들어가요. 보스를 잡으면 '접수' (ang: 관문 방향)
const REGIONS={
  forest:{name:'울부짖는 숲',icon:'🌲',ang:Math.PI*1.25,lv:'6~9',boss:'wolfking',trophy:'kingfang',color:'#8fd36a'},
  jungle:{name:'거수의 늪',icon:'🌴',ang:Math.PI*.75,lv:'10~15',boss:'brachio',trophy:'longneck',color:'#4fd1b5'},
  snow:{name:'얼어붙은 설원',icon:'❄️',ang:Math.PI*1.75,lv:'14~20',boss:'mammoth',trophy:'ivory',color:'#bfe3ff'},
  volcano:{name:'불타는 화산',icon:'🌋',ang:Math.PI*.25,lv:'18~25',boss:'trex',trophy:'heart',color:'#ff8a4a'}
};
// 지역 맵마다 가운데는 귀환 관문, 위쪽 끝은 보스 자리
for(const r of Object.values(REGIONS)){r.x=HOME.x;r.y=HOME.y-1050;r.gate={x:HOME.x+Math.cos(r.ang)*520,y:HOME.y+Math.sin(r.ang)*520}}
let map='town'; // 지금 있는 맵
const regionOf=()=>map==='town'?null:map;
const BEASTS={
  rabbit:{name:'토끼',lv:1,hp:30,atk:3,xp:12,speed:60,size:15,ring:[220,750],count:22},
  boar:{name:'멧돼지',lv:3,hp:90,atk:9,xp:35,speed:55,size:22,ring:[620,1200],count:18},
  wolf:{name:'늑대',lv:6,hp:180,atk:18,xp:80,speed:95,size:22,ring:[320,1220],count:24,zone:'forest'},
  raptor:{name:'랩터',lv:10,hp:380,atk:32,xp:180,speed:105,size:28,ring:[320,1220],count:20,zone:'jungle'},
  saber:{name:'검치호',lv:14,hp:820,atk:46,xp:420,speed:100,size:32,ring:[320,1220],count:18,zone:'snow'},
  trike:{name:'트리케라톱스',lv:18,hp:1500,atk:62,xp:760,speed:50,size:44,ring:[340,1220],count:13,zone:'volcano'},
  wolfking:{name:'늑대왕 펜리',lv:9,hp:900,atk:28,xp:600,speed:90,size:44,count:1,zone:'forest',boss:true},
  brachio:{name:'브라키오사우루스',lv:15,hp:2800,atk:50,xp:1800,speed:45,size:68,count:1,zone:'jungle',boss:true},
  mammoth:{name:'대왕 매머드',lv:20,hp:5200,atk:70,xp:4200,speed:55,size:64,count:1,zone:'snow',boss:true},
  trex:{name:'폭군 티라노',lv:25,hp:8500,atk:105,xp:9000,speed:80,size:70,count:1,zone:'volcano',boss:true}
};
// 장비: slot(부위), str(힘), def(방어), hp(체력), look(모양/색)
const SLOTS={hat:['머리','🪖'],armor:['가슴','👕'],weapon:['무기','🗡️'],boots:['신발','👢'],acc:['장신구','📿']};
const E=(name,type,str,def,hp,look)=>({name,type,str,def,hp,look});
const ITEMS={
  club:E('나무 몽둥이','weapon',3,0,0,'club'),
  kingfang:E('늑대왕의 송곳니','acc',12,6,60,''),
  longneck:E('거수의 비늘갑옷','armor',4,36,220,'#3f9c7d'),
  ivory:E('매머드 상아창','weapon',82,6,60,'spear'),
  stone:E('주먹 돌','weapon',5,0,0,'club'),
  axe:E('돌도끼','weapon',8,0,0,'axe'),
  bonebat:E('뼈다귀 방망이','weapon',13,0,0,'club'),
  spear:E('뼈창','weapon',18,0,0,'spear'),
  tusk:E('멧돼지 엄니창','weapon',25,0,0,'spear'),
  blade:E('흑요석 칼','weapon',34,0,0,'blade'),
  claw:E('랩터 발톱도끼','weapon',45,0,0,'axe'),
  horn:E('트리케라 뿔창','weapon',56,0,0,'spear'),
  fang:E('티라노 이빨검','weapon',70,0,0,'fang'),
  meteor:E('별똥별 대검','weapon',100,0,0,'fang'),
  leaf:E('풀잎 옷','armor',0,2,0,'#6dbb45'),
  fur:E('토끼털 조끼','armor',0,4,0,'#f4efe6'),
  hide:E('가죽옷','armor',0,6,10,'#b5762f'),
  wolfcoat:E('늑대 털옷','armor',0,10,20,'#9aa5b3'),
  bone:E('뼈 갑옷','armor',0,14,30,'#e9dfc4'),
  raptorarmor:E('랩터 가죽갑옷','armor',0,21,50,'#f08c2e'),
  scale:E('공룡 비늘갑옷','armor',0,30,80,'#4f9d8a'),
  king:E('폭군의 갑옷','armor',8,45,150,'#8c2f24'),
  flower:E('꽃 머리띠','hat',0,1,15,'flower'),
  feather:E('깃털 장식','hat',3,1,0,'feather'),
  wolfhead:E('늑대 머리탈','hat',4,5,25,'wolf'),
  skull:E('공룡 두개골 투구','hat',6,12,60,'skull'),
  crown:E('부족장 왕관','hat',15,15,120,'crown'),
  foot:E('토끼발 부적','acc',1,0,20,''),
  shell:E('조개 목걸이','acc',0,3,30,''),
  wolftooth:E('늑대 이빨 목걸이','acc',7,0,20,''),
  amber:E('호박 보석','acc',6,6,60,''),
  egg:E('공룡알 화석','acc',5,8,140,''),
  heart:E('티라노의 심장석','acc',25,12,200,''),
  straw:E('풀짚신','boots',0,1,10,'#9fbf55'),
  furboot:E('토끼털 신발','boots',0,3,15,'#f4efe6'),
  hideboot:E('가죽 장화','boots',0,5,30,'#8b5a2b'),
  wolfboot:E('늑대발 장화','boots',3,7,30,'#8d97a5'),
  boneboot:E('뼈 장화','boots',0,11,60,'#e9dfc4'),
  raptorboot:E('랩터 질주화','boots',6,14,70,'#f08c2e'),
  scaleboot:E('공룡 비늘장화','boots',5,20,130,'#3f8c7a')
  ,
  // 상점에서만 파는 전설 장비 (특수 능력이 있어요)
  thunder:E('천둥신의 도끼','weapon',170,0,0,'thunder'),
  phoenix:E('불사조 갑옷','armor',20,85,600,'#e8461f'),
  dragoncrown:E('용왕의 관','hat',45,35,350,'dragon'),
  windboot:E('바람신의 장화','boots',15,30,200,'#7fe8ff'),
  crystal:E('태초의 수정','acc',50,30,400,'')
};
const SHOP={ // 가격과 특수 능력
  thunder:{price:4000,power:'공격할 때 25% 확률로 벼락 (피해 3배)'},
  phoenix:{price:3500,power:'쓰러지면 되살아나요 (3분에 한 번)'},
  dragoncrown:{price:2500,power:'경험치 +30%'},
  windboot:{price:2000,power:'바람처럼 빨라져요'},
  crystal:{price:3000,power:'체력이 매초 2% 회복'}
};
const SUPPLY={herb:40,bigmeat:120,power:90,shroom:90,horn2:50};
const priceOf=k=>Math.round(worth(k)*3)+3; // 사냥 아이템을 팔 때 받는 값
const SPEED={windboot:45,straw:4,furboot:6,hideboot:8,wolfboot:14,boneboot:12,raptorboot:22,scaleboot:20}; // 이동속도 +%
const ICON={club:'🏏',axe:'🪓',spear:'🔱',blade:'🔪',fang:'⚔️',flower:'🌸',feather:'🪶',wolf:'🐺',skull:'💀',crown:'👑',
  thunder:'⚡',dragon:'🐲',crystal:'💎',foot:'🐾',kingfang:'🐺',shell:'🐚',wolftooth:'🦷',amber:'🔶',egg:'🥚',heart:'❤️'};
const iconOf=k=>{const it=ITEMS[k];
  return it.type==='weapon'||it.type==='hat'?ICON[it.look]:it.type==='acc'?ICON[k]:it.type==='boots'?'👢':'👕'};
const rarity=k=>{const w=worth(k);return w>=80?'#e8590c':w>=40?'#9c36b5':w>=18?'#1c7ed6':w>=8?'#2b8a3e':'#868e96'};
// 소모품
const U=(name,icon,text,effect)=>({name,icon,text,effect});
const USES={
  berry:U('산딸기','🍓','체력 30 회복',{heal:30}),
  herb:U('약초','🌿','체력 40% 회복',{rate:.4}),
  bigmeat:U('왕고기','🍗','체력 모두 회복',{rate:1}),
  power:U('힘의 열매','🔴','60초 동안 힘 +30%',{buff:'str'}),
  shroom:U('단단 버섯','🍄','60초 동안 방어 +50%',{buff:'def'}),
  horn2:U('귀환 뿔피리','📯','바로 마을로 이동',{home:1})
};
const DROPS={ // [아이템, 확률]
  rabbit:[['straw',.08],['furboot',.03],['meat',.5],['berry',.3],['club',.1],['stone',.07],['leaf',.1],['fur',.04],['flower',.05],['foot',.03]],
  boar:[['hideboot',.05],['meat',.6],['herb',.15],['axe',.08],['bonebat',.04],['hide',.08],['tusk',.02],['shell',.04],['feather',.05]],
  saber:[['meat',.8],['bigmeat',.1],['power',.1],['horn2',.05],['claw',.05],['boneboot',.06],['raptorarmor',.05],['wolfhead',.04],['amber',.05]],
  wolfking:[['meat',1],['bigmeat',.6],['power',.5],['wolfcoat',.4],['wolfhead',.4],['wolfboot',.4],['tusk',.3]],
  brachio:[['meat',1],['bigmeat',1],['shroom',.5],['egg',.35],['bone',.4],['raptorboot',.4],['horn',.25]],
  mammoth:[['meat',1],['bigmeat',1],['power',.5],['skull',.35],['scale',.4],['scaleboot',.35],['crown',.15]],
  wolf:[['wolfboot',.04],['meat',.5],['herb',.12],['power',.06],['horn2',.04],['spear',.06],['wolfcoat',.05],['wolfhead',.03],['wolftooth',.05]],
  raptor:[['boneboot',.05],['raptorboot',.03],['meat',.6],['bigmeat',.08],['power',.08],['shroom',.08],['blade',.04],['claw',.03],['bone',.07],['raptorarmor',.04],['amber',.03]],
  trike:[['scaleboot',.08],['meat',1],['bigmeat',.25],['shroom',.15],['horn',.1],['scale',.07],['skull',.08],['egg',.07]],
  trex:[['scaleboot',.2],['meat',1],['bigmeat',.5],['fang',.25],['meteor',.05],['scale',.3],['king',.1],['crown',.12],['heart',.1]]
};

/* ---------- 캐릭터 ---------- */
let me=null,cloud=false,dirty=false,restored=false,isNew=false,queue=Promise.resolve();
const need=lv=>Math.round(30*Math.pow(lv,1.7));
const gear=k=>Object.keys(SLOTS).reduce((sum,slot)=>sum+(ITEMS[me[slot]]?ITEMS[me[slot]][k]:0),0);
const buffs={str:0,def:0};
const speed=()=>190*(1+(me&&SPEED[me.boots]||0)/100);
const bonus=()=>1+me.conq.length*.05; // 접수한 지역마다 힘과 체력 +5%
const str=()=>Math.round((8+(me.lv-1)*3+gear('str'))*(buffs.str>0?1.3:1)*bonus());
const def=()=>Math.round(gear('def')*(buffs.def>0?1.5:1));
const maxHp=()=>Math.round((100+(me.lv-1)*22+gear('hp'))*bonus());
const worth=key=>ITEMS[key]?ITEMS[key].str*2+ITEMS[key].def*2+ITEMS[key].hp/8+(SPEED[key]||0)/2:0;
const newPlayer=id=>({id,lv:1,xp:0,hp:100,meat:3,bag:{},use:{},weapon:'',armor:'',hat:'',acc:'',boots:'',conq:[],gold:0,kills:0,t:0});
function clean(d,id){ // 저장 데이터가 깨져 있어도 안전하게
  const p=newPlayer(id),num=(v,min,dflt)=>Number.isFinite(v)&&v>=min?v:dflt;
  if(!d||typeof d!=='object')return p;
  p.lv=Math.floor(num(d.lv,1,1));p.xp=num(d.xp,0,0);p.hp=num(d.hp,1,100);
  p.meat=Math.floor(num(d.meat,0,0));p.kills=Math.floor(num(d.kills,0,0));p.gold=Math.floor(num(d.gold,0,0));p.t=num(d.t,0,0);
  p.conq=Object.keys(REGIONS).filter(k=>Array.isArray(d.conq)&&d.conq.includes(k));
  for(const k in d.bag||{})if(ITEMS[k])p.bag[k]=Math.floor(num(d.bag[k],1,1));
  for(const k in d.use||{})if(USES[k])p.use[k]=Math.floor(num(d.use[k],0,0));
  for(const slot in SLOTS)if(ITEMS[d[slot]]&&ITEMS[d[slot]].type===slot)p[slot]=d[slot];
  return p;
}
// 비밀번호는 저장하지 않고, 아이디+비밀번호로 만든 긴 열쇠로 캐릭터를 찾아요
let saveKey='';
const localKey=key=>'stoneage-save-'+key,draftKey=key=>'stoneage-draft-'+key;
const url=path=>DB+path+'.json';
async function makeKey(id,pw){
  const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id+'\n'+pw));
  return [...new Uint8Array(h)].map(v=>v.toString(16).padStart(2,'0')).join('');
}
const store={
  get(k){try{return localStorage.getItem(k)}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,v)}catch(e){}},
  del(k){try{localStorage.removeItem(k)}catch(e){}}
};
const parse=v=>{try{return JSON.parse(v)}catch(e){return null}};
async function request(path,opt){
  const r=await fetch(url(path),{cache:'no-store',signal:AbortSignal.timeout(6000),...opt});
  if(!r.ok)throw new Error(r.status);
  return r.json();
}
class WrongPassword extends Error{}
async function load(id,pw){
  const key=await makeKey(id,pw),name=encodeURIComponent(id);
  const local=parse(store.get(localKey(key))),known=store.get('stoneage-id-'+id);
  let remote=null;cloud=false;
  try{
    remote=await request('saves/'+key);
    if(!remote){
      if(await request('ids/'+name))throw new WrongPassword();
      await request('ids/'+name,{method:'PUT',body:'true'});
    }
    cloud=true;
  }catch(e){
    if(e instanceof WrongPassword)throw e;
    if(known&&known!==key)throw new WrongPassword();
  }
  // 비밀번호가 생기기 전에 이 기기에 저장한 캐릭터는 이어받아요
  const old=!remote&&!local?parse(store.get('stoneage-'+id)):null;
  let newest=(remote&&(!local||remote.t>=local.t))?remote:(local||old);
  // 저장하지 않고 창을 닫았다면 임시 보관본을 이어서 해요
  const draft=parse(store.get(draftKey(key)));
  restored=!!(draft&&(!newest||draft.t>newest.t));
  if(restored)newest=draft;
  isNew=!newest;
  saveKey=key;store.set('stoneage-id-'+id,key);store.del('stoneage-'+id);
  return clean(newest,id);
}
function keep(){ // 임시 보관 (이 기기)
  if(!me)return;
  me.t=Date.now();store.set(draftKey(saveKey),JSON.stringify(me));dirty=false;
}
function save(){ // 진짜 저장. 순서대로 하나씩 보내요
  if(!me)return Promise.resolve(false);
  me.t=Date.now();
  const player=me,body=JSON.stringify(me);
  store.set(localKey(saveKey),body);store.del(draftKey(saveKey));dirty=false;
  return queue=queue.then(async()=>{
    let ok=false;
    if(cloud)try{ok=(await fetch(url('saves/'+saveKey),{method:'PUT',body,keepalive:true})).ok}catch(e){}
    $('sync').textContent=ok?'☁️ 온라인 저장됨':'⚠️ 이 기기에만 저장됨';
    if(ok)await publishRank(player);
    return ok;
  });
}
// 랭킹에는 아이디, 레벨, 경험치, 사냥 수만 올려요 (비밀번호 열쇠는 올리지 않아요)
let lastRank='';
async function publishRank(p){
  const body=JSON.stringify({id:p.id,lv:p.lv,xp:Math.floor(p.xp),kills:p.kills,conq:p.conq.length});
  if(body===lastRank)return;
  try{await request('ranks/'+encodeURIComponent(p.id),{method:'PUT',body,keepalive:true});lastRank=body}catch(e){}
}
let rankSeq=0;
async function showRank(){
  const seq=++rankSeq,list=$('rankList');
  $('rankModal').classList.remove('hide');list.textContent='불러오는 중...';
  await queue;
  let rows;
  try{rows=Object.values(await request('ranks')||{})}
  catch(e){if(seq===rankSeq)list.textContent='랭킹을 불러오지 못했어요 😢';return}
  if(seq!==rankSeq)return;
  rows=rows.filter(r=>r&&typeof r.id==='string'&&Number.isFinite(r.lv))
    .sort((a,b)=>b.lv-a.lv||(b.xp||0)-(a.xp||0));
  list.textContent=rows.length?'':'아직 기록이 없어요';
  const mine=rows.findIndex(r=>r.id===me.id);
  rows.forEach((r,i)=>{
    if(i>=20&&i!==mine)return;
    const row=document.createElement('div'),a=document.createElement('span'),b=document.createElement('span');
    a.textContent=`${['🥇','🥈','🥉'][i]||i+1+'위'} ${r.id}`;
    b.textContent=`Lv.${r.lv} · 🚩${Number(r.conq)||0} · 🦴${Number(r.kills)||0}`;
    if(i===mine)row.className='me';
    row.append(a,b);list.append(row);
  });
}

/* ---------- 세계 ---------- */
const hero={x:HOME.x,y:HOME.y,cd:0,face:1,walk:0,swing:0};
let beasts=[],target=null,dest=null,auto=false,texts=[],logs=[],time=0;
let deco=[];
const worlds={};
function spawn(type,b={}){
  const s=BEASTS[type];let at=s.boss?REGIONS[s.zone]:null;
  while(!at){
    const a=rnd(0,Math.PI*2),r=rnd(...s.ring),p={x:HOME.x+Math.cos(a)*r,y:HOME.y+Math.sin(a)*r};
    if(!s.zone||dist(p,REGIONS[s.zone])>330)at=p;
  }
  return Object.assign(b,{type,x:at.x,y:at.y,wx:at.x,wy:at.y,hp:s.hp,cd:0,angry:false,chase:false,back:false,ox:at.x,oy:at.y,dead:0,wt:0,face:1,slam:null,slamWait:4});
}
function makeWorld(key){
  const list=[];
  for(const type in BEASTS)if((BEASTS[type].zone||'town')===key)for(let i=0;i<BEASTS[type].count;i++)list.push(spawn(type));
  const trees=Array.from({length:420},()=>({x:rnd(0,W),y:rnd(0,W),k:Math.random()<.45?'grass':Math.random()<.6?'tree':'rock',s:rnd(.7,1.3)}))
    .filter(d=>dist(d,HOME)>HOME_R+40&&(key==='town'?Object.values(REGIONS).every(r=>dist(d,r.gate)>90):dist(d,REGIONS[key])>170)).sort((a,b)=>a.y-b.y);
  return {beasts:list,deco:trees,left:0};
}
function setMap(key){
  for(const b of beasts)if(b.angry||b.back)calm(b);
  if(worlds[map])worlds[map].left=time;
  const w=worlds[key]||(worlds[key]=makeWorld(key)),away=w.left?time-w.left:0;
  for(const b of w.beasts){if(b.dead)b.dead=Math.max(.1,b.dead-away);b.x=b.wx=b.ox;b.y=b.wy=b.oy;b.back=false}
  map=key;beasts=w.beasts;deco=w.deco;groundReady=false;
  target=dest=null;texts=[];parts=[];rings=[];bolts=[];
}
function enter(key){
  const r=REGIONS[key];
  setMap(key);auto=false;$('auto').classList.remove('on');press=null;
  hero.x=HOME.x;hero.y=HOME.y+110;
  announce(`${r.icon} ${r.name}`,`권장 Lv.${r.lv} · 가운데 관문으로 돌아가요`,r.color);
}

function log(msg){logs.push({msg,t:3.5});if(logs.length>3)logs.shift();showLog()}
function showLog(){$('log').textContent='';for(const l of logs){const d=document.createElement('div');d.textContent=l.msg;$('log').append(d)}}
function float(x,y,msg,color){texts.push({x,y,msg,color,t:1})}

function gain(item){
  if(item==='meat'){me.meat++;return}
  if(USES[item]){me.use[item]=(me.use[item]||0)+1;log(`${USES[item].icon} ${USES[item].name} 획득`);return}
  me.bag[item]=(me.bag[item]||0)+1;
  const it=ITEMS[item];log(`✨ ${it.name} 획득!`);
  if(worth(item)>worth(me[it.type])){me[it.type]=item;log(`🔧 ${it.name} 장착`)}
}
// 어그로를 푼 짐승은 원래 살던 곳으로 돌아가요
function calm(b){if(b.chase){b.wx=b.ox;b.wy=b.oy;b.wt=25;b.back=true}b.angry=b.chase=false;b.slam=null;b.hp=BEASTS[b.type].hp}
function goHome(){
  if(map!=='town')setMap('town');
  hero.x=HOME.x;hero.y=HOME.y;target=dest=null;auto=false;$('auto').classList.remove('on');
  for(const b of beasts)if(b.angry)calm(b);
}
function useItem(k){
  const e=USES[k].effect;
  if(!me.use[k])return;
  if((e.heal||e.rate)&&me.hp>=maxHp())return log('배가 불러요');
  me.use[k]--;dirty=true;
  if(e.heal)me.hp=Math.min(maxHp(),me.hp+e.heal);
  if(e.rate)me.hp=Math.min(maxHp(),me.hp+maxHp()*e.rate);
  if(e.buff)buffs[e.buff]=60;
  if(e.home)goHome();
  log(`${USES[k].icon} ${USES[k].name} 사용`);
}
function kill(b){
  const s=BEASTS[b.type];
  b.dead=s.boss?120:b.type==='trike'?20:7;b.slam=null;target=null;
  burst(b.x,b.y,'#f4e3c1',18,150);
  const xp=Math.round(s.xp*(me.hat==='dragoncrown'?1.3:1));
  me.kills++;me.xp+=xp;float(b.x,b.y-30,'+'+xp+' EXP','#8fe3ff');
  for(const [item,p] of DROPS[b.type])if(Math.random()<p)gain(item);
  let up=false;
  while(me.xp>=need(me.lv)){me.xp-=need(me.lv);me.lv++;up=true}
  if(up){ring(hero.x,hero.y+14,'#ffe45c');burst(hero.x,hero.y-20,'#ffe45c',30,190);me.hp=maxHp();log(`🎉 레벨 ${me.lv}! 힘과 체력이 늘었어요`);keep()}
  dirty=true;
  if(s.boss)conquer(s.zone);
}
let banner=null; // 화면 가운데 큰 알림
const announce=(title,sub,color)=>{banner={title,sub,color,t:4}};
function conquer(key){
  const r=REGIONS[key];
  if(!me.bag[r.trophy])gain(r.trophy);
  if(me.conq.includes(key))return log(`${BEASTS[r.boss].name}을(를) 다시 쓰러뜨렸어요`);
  me.conq.push(key);me.hp=maxHp();
  const all=me.conq.length===Object.keys(REGIONS).length;
  announce(all?'👑 원시시대의 지배자!':`🚩 ${r.name} 접수!`,all?'네 지역을 모두 정복했어요':`힘·체력 +5% (${me.conq.length}/4)`,all?'#ffd23f':r.color);
  for(let i=0;i<3;i++)burst(hero.x+rnd(-60,60),hero.y-rnd(20,80),['#ffd23f','#ff6b5a','#7fd8ff'][i],25,240);
  save();
}
let reviveAt=0,bolts=[];
function faint(){
  if(me.armor==='phoenix'&&time>=reviveAt){
    reviveAt=time+180;me.hp=maxHp();dirty=true;ring(hero.x,hero.y+14,'#ff7a2a');burst(hero.x,hero.y-20,'#ffb02a',40,240);
    return log('🔥 불사조의 힘으로 되살아났어요!');
  }
  me.xp=Math.floor(me.xp*.9);me.hp=maxHp();goHome();
  log('💫 기절해서 마을로 돌아왔어요 (경험치 -10%)');keep();
}
function eat(){
  if(me.meat<1)return log('고기가 없어요. 사냥해서 얻어보세요');
  if(me.hp>=maxHp())return log('배가 불러요');
  me.meat--;me.hp=Math.min(maxHp(),me.hp+Math.max(40,maxHp()*.35));dirty=true;
}
function moveTo(o,x,y,speed,dt){
  const dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy);
  if(d<1)return false;
  const step=Math.min(d,speed*dt);
  o.x=Math.max(20,Math.min(W-20,o.x+dx/d*step));o.y=Math.max(20,Math.min(W-20,o.y+dy/d*step));
  if(Math.abs(dx)>2)o.face=dx>0?1:-1;
  return true;
}
const keys={};
function attack(b){
  const bolt=me.weapon==='thunder'&&Math.random()<.25;
  const dmg=Math.round(str()*rnd(.85,1.2)*(bolt?3:1));
  if(bolt){bolts.push({x:b.x,y:b.y,t:.25});ring(b.x,b.y+10,'#fff36a');burst(b.x,b.y-10,'#fff36a',18,220)}
  if(!b.chase&&BEASTS[b.type].lv>me.lv){b.chase=true;log(`😡 ${BEASTS[b.type].name}의 어그로! 마을까지 따라와요`)}
  b.hp-=dmg;b.angry=true;hero.cd=.7;hero.swing=.18;hero.face=b.x>=hero.x?1:-1;
  float(b.x,b.y-BEASTS[b.type].size,dmg,'#fff');
  b.hit=.14;burst(b.x,b.y-6,'#fff3a0',7);
  if(b.hp<=0)kill(b);
}
let lastRegion=null;
function update(dt){
  if(banner&&(banner.t-=dt)<=0)banner=null;
  time+=dt;hero.cd-=dt;hero.swing-=dt;buffs.str-=dt;buffs.def-=dt;
  const held=new Set(Object.keys(keys).map(c=>MOVE[c]));
  let kx=(held.has('right')?1:0)-(held.has('left')?1:0),ky=(held.has('down')?1:0)-(held.has('up')?1:0);
  if(press&&press.drag){kx=press.dx/40;ky=press.dy/40}
  let moving=false;
  if(kx||ky){
    const len=Math.max(1,Math.hypot(kx,ky));
    target=dest=null;moving=moveTo(hero,hero.x+kx/len*50,hero.y+ky/len*50,speed(),dt);
    // 직접 움직일 때도 가까이 있는 덤비는 동물은 때려요
    const near=beasts.find(b=>!b.dead&&b.angry&&dist(b,hero)<BEASTS[b.type].size+30);
    if(near&&hero.cd<=0)attack(near);
  }else{
    if(auto&&!target&&!dest){
      if(me.hp<maxHp()*.4&&me.meat)eat();
      // 내 레벨에서 상대할 만한 가장 가까운 사냥감
      target=beasts.filter(b=>!b.dead&&!BEASTS[b.type].boss&&BEASTS[b.type].lv<=me.lv).sort((a,b)=>dist(a,hero)-dist(b,hero))[0]||null;
    }
    if(auto&&me.hp<maxHp()*.35){if(me.meat)eat();else{target=null;dest={...HOME}}}
    if(target){
      const reach=BEASTS[target.type].size+26;
      if(dist(hero,target)>reach)moving=moveTo(hero,target.x,target.y,speed(),dt);
      else{
        hero.face=target.x>=hero.x?1:-1;
        if(hero.cd<=0){
          attack(target);
        }
      }
    }else if(dest){
      moving=moveTo(hero,dest.x,dest.y,speed(),dt);
      if(dist(hero,dest)<4)dest=null;
    }
  }
  hero.walk=moving?hero.walk+dt*12:0;
  // 관문을 밟으면 이동해요 (자동사냥 중이거나 사냥감을 쫓는 중에는 지나쳐요)
  if(!target){
    if(map==='town'){const k=!auto&&Object.keys(REGIONS).find(k=>dist(hero,REGIONS[k].gate)<45);if(k)return enter(k)}
    else if(dist(hero,HOME)<50){press=null;goHome();return log('🏕️ 마을로 돌아왔어요')}
  }
  const here=regionOf(hero);
  if(here!==lastRegion){lastRegion=here;if(here){const r=REGIONS[here];log(`${r.icon} ${r.name} (권장 Lv.${r.lv})${me.conq.includes(here)?' · 접수한 땅':''}`)}}
  const safe=map==='town'&&dist(hero,HOME)<HOME_R;
  bolts=bolts.filter(q=>(q.t-=dt)>0);
  if(me.acc==='crystal'&&me.hp<maxHp())me.hp=Math.min(maxHp(),me.hp+maxHp()*.02*dt);
  if(safe&&me.hp<maxHp())me.hp=Math.min(maxHp(),me.hp+maxHp()*.25*dt);
  for(const b of beasts){
    const s=BEASTS[b.type];
    if(b.dead){b.dead=Math.max(0,b.dead-dt);if(!b.dead)spawn(b.type,b);continue}
    b.cd-=dt;b.hit=Math.max(0,(b.hit||0)-dt);
    if(b.angry&&(safe||(!b.chase&&dist(b,hero)>(s.boss?460:380))))calm(b);
    if(!b.angry)b.slam=null;
    if(b.slam){ // 힘을 모으는 동안은 움직이지 않아요
      if((b.slam.t-=dt)<=0){
        const {x,y,r}=b.slam;b.slam=null;ring(x,y,'#ff5a2a');burst(x,y,'#caa27a',30,260);
        if(Math.hypot(hero.x-x,hero.y-y)<r){const dmg=Math.max(1,Math.round(s.atk*1.8-def()));me.hp-=dmg;float(hero.x,hero.y-40,'-'+dmg,'#ff5a4a');dirty=true;if(me.hp<=0){faint();break}}
      }
      continue;
    }
    if(b.angry&&s.boss&&dist(b,hero)<400&&(b.slamWait-=dt)<=0){b.slamWait=6;b.slam={x:hero.x,y:hero.y,r:105,t:1.3};continue}
    if(b.angry){
      if(dist(b,hero)>s.size+24)moveTo(b,hero.x,hero.y,b.chase?Math.max(150,s.speed):s.speed,dt); // 쫓을 땐 더 빨라요
      else if(b.cd<=0){
        const dmg=Math.max(1,Math.round(s.atk*rnd(.8,1.2)-def()));
        me.hp-=dmg;b.cd=1.2;burst(hero.x,hero.y-10,'#ff6b5a',6);float(hero.x,hero.y-40,'-'+dmg,'#ff5a4a');dirty=true;
        if(me.hp<=0){faint();break}
      }
    }else{
      if(b.back){b.wt-=dt;if(!moveTo(b,b.ox,b.oy,s.speed,dt)||b.wt<=0){b.back=false;b.wt=0}}
      else if(s.boss)moveTo(b,REGIONS[s.zone].x,REGIONS[s.zone].y,s.speed*.6,dt);
      else if((b.wt-=dt)<=0){b.wt=rnd(1.5,4);b.wx=Math.random()<.5?b.x:b.x+rnd(-90,90);b.wy=b.y+rnd(-90,90)}
      if(!s.boss&&dist({x:b.wx,y:b.wy},HOME)>HOME_R+60)moveTo(b,b.wx,b.wy,s.speed*.4,dt);
    }
  }
  fx(dt);
  texts=texts.filter(t=>(t.t-=dt)>0);
  const n=logs.length;logs=logs.filter(l=>(l.t-=dt)>0);if(n!==logs.length)showLog();
}

/* ---------- 그림 (모두 직접 그린 것) ---------- */
const LINE='#4a2c12';
// 색을 밝게(+)/어둡게(-) 해서 위는 밝고 아래는 어두운 입체감을 줘요
const tones={};
function tone(c,k){
  const key=c+k;if(tones[key])return tones[key];
  let h=c.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');
  const v=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).map(x=>Math.round(k>0?x+(255-x)*k:x*(1+k)));
  return tones[key]=`rgb(${v})`;
}
function paint(fill,y0,y1){
  if(fill[0]!=='#'||fill.length===5||fill.length===9)return fill;
  const gr=g.createLinearGradient(0,y0,0,y1);
  gr.addColorStop(0,tone(fill,.28));gr.addColorStop(.5,fill);gr.addColorStop(1,tone(fill,-.24));
  return gr;
}
function edge(){g.lineWidth=2;g.strokeStyle=LINE;g.stroke()}
function oval(x,y,rx,ry,fill,rot=0){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fillStyle=paint(fill,y-ry,y+ry);g.fill();edge()}
function poly(pts,fill){
  const ys=pts.map(p=>p[1]);
  g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=paint(fill,Math.min(...ys),Math.max(...ys));g.fill();edge();
}
function dot(x,y,r=2.6){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#22140a';g.fill();g.beginPath();g.arc(x+r*.32,y-r*.35,r*.42,0,7);g.fillStyle='#fff';g.fill()}
function blob(x,y,rx,ry,color){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=color;g.fill()}
function shadow(x,y,r){blob(x,y,r,r*.38,'#0002');blob(x,y,r*.7,r*.25,'#0003')}
function label(text,x,y,color='#fff',size=12){g.font=`bold ${size}px system-ui`;g.textAlign='center';g.lineWidth=3.5;g.strokeStyle='#2a1707cc';g.strokeText(text,x,y);g.fillStyle=color;g.fillText(text,x,y)}

// 바닥은 처음에 한 번만 그려 두고 다시 써요. 멀어질수록 숲 → 황야 → 화산지대
const GS=.6,ground=document.createElement('canvas');
let groundReady=false;
function makeGround(){
  ground.width=ground.height=W*GS;
  const c=ground.getContext('2d');c.scale(GS,GS);
  const town=map==='town';
  const BASE={town:['#56703c','#3c5232'],forest:['#24422a','#0f2414'],jungle:['#1d4a3e','#0a2a28'],snow:['#8da0b8','#5f728c'],volcano:['#4a241b','#250e0a']};
  const rad=c.createRadialGradient(HOME.x,HOME.y,100,HOME.x,HOME.y,1500);
  rad.addColorStop(0,BASE[map][0]);rad.addColorStop(1,BASE[map][1]);
  c.fillStyle=rad;c.fillRect(0,0,W,W);
  const spot=(x,y,rx,ry,color,rot=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fillStyle=color;c.fill()};
  for(let i=0;i<1400;i++)spot(rnd(0,W),rnd(0,W),rnd(20,70),rnd(12,40),Math.random()<.35?'#ffffff08':'#0000001f',rnd(0,3));
  for(let i=0;i<700;i++){ // 눈더미, 늪 웅덩이, 낙엽
    const x=rnd(0,W),y=rnd(0,W),k=regionOf({x,y});
    if(k==='snow')spot(x,y,rnd(12,42),rnd(7,20),'#e6f0fa33');
    else if(k==='jungle'&&i%3===0){const rx=rnd(20,55);spot(x,y,rx,rx*.5,'#06221fbb');spot(x-rx*.2,y-rx*.1,rx*.4,rx*.12,'#7fe0c022')}
    else if(k==='forest')spot(x,y,rnd(4,9),rnd(2,4),['#6a4a1c88','#3f5a2088','#7a2f1a66'][i%3],rnd(0,3));
  }
  // 관문으로 이어지는 흙길
  c.lineCap='round';
  for(const to of town?Object.values(REGIONS).map(r=>r.gate):[REGIONS[map]]){
    let x=HOME.x,y=HOME.y;
    for(let i=1;i<=14;i++){const nx=HOME.x+(to.x-HOME.x)*i/14+(i<14?rnd(-22,22):0),ny=HOME.y+(to.y-HOME.y)*i/14+(i<14?rnd(-22,22):0);
      c.strokeStyle='#8a6a4466';c.lineWidth=46;c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();x=nx;y=ny}
  }
  for(let i=0;i<9000;i++){
    const x=rnd(0,W),y=rnd(0,W),d=dist({x,y},HOME);
    if(map!=='snow'&&map!=='volcano'){ // 풀잎
      c.strokeStyle=Math.random()<.5?'#14271466':'#8fa56055';c.lineWidth=2;
      c.beginPath();c.moveTo(x-4,y-6);c.lineTo(x,y);c.lineTo(x+4,y-7);c.stroke();
      if(town&&d<700&&Math.random()<.03){const col=['#b9b3a0','#8c5a6e','#8a7a3a','#6a5f96'][i%4];for(let k=0;k<5;k++)spot(x+Math.cos(k*1.26)*4,y+Math.sin(k*1.26)*4,3,3,col);spot(x,y,2.5,2.5,'#7a3d10')}
    }else{spot(x,y,rnd(2,5),rnd(1.5,3),Math.random()<.5?'#0003':'#fff2')}
  }
  for(let i=0;i<(map==='volcano'?150:0);i++){ // 용암 틈
    const a=rnd(0,7),r=rnd(260,1600);let x=HOME.x+Math.cos(a)*r,y=HOME.y+Math.sin(a)*r;
    const pts=[[x,y]];for(let k=0;k<4;k++)pts.push([x+=rnd(-30,30),y+=rnd(8,26)]);
    for(const [w,col] of [[9,'#3a1d14aa'],[4,'#ff6b1a'],[1.5,'#ffd23f']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();pts.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.stroke()}
  }
  for(let i=0;i<(town?40:110);i++){ // 사냥당한 흔적: 뼈와 해골
    const a=rnd(0,7),r=rnd(480,1450),x=HOME.x+Math.cos(a)*r,y=HOME.y+Math.sin(a)*r,t=rnd(0,3);
    c.strokeStyle='#b8ae9388';c.lineWidth=4;c.beginPath();c.moveTo(x-Math.cos(t)*11,y-Math.sin(t)*11);c.lineTo(x+Math.cos(t)*11,y+Math.sin(t)*11);c.stroke();
    if(i%3===0){spot(x+14,y-4,8,7,'#c4bb9f');spot(x+11,y-5,2,2.4,'#1a100c');spot(x+17,y-5,2,2.4,'#1a100c')}
    else for(let k=-1;k<2;k++){c.beginPath();c.arc(x+k*7,y,8,3.5,5.9);c.stroke()}
  }
  if(town){
  spot(HOME.x,HOME.y,HOME_R+26,HOME_R+26,'#7a5c384d');spot(HOME.x,HOME.y,HOME_R,HOME_R,'#8f7450');
  for(let i=0;i<260;i++){const a=rnd(0,7),r=Math.sqrt(Math.random())*HOME_R;spot(HOME.x+Math.cos(a)*r,HOME.y+Math.sin(a)*r,rnd(2,6),rnd(1.5,4),Math.random()<.5?'#0000001a':'#ffffff33')}
  for(let a=0;a<6.28;a+=.17){const x=HOME.x+Math.cos(a)*(HOME_R+4),y=HOME.y+Math.sin(a)*(HOME_R+4);spot(x+2,y+3,9,6,'#0003');spot(x,y,8,6,'#7b766d');spot(x-2,y-2,4,2.5,'#ffffff33')}
  }
}

/* 반짝임·먼지 같은 효과 */
let parts=[],rings=[];
function burst(x,y,color,n=10,power=110){
  for(let i=0;i<n&&parts.length<250;i++){const a=rnd(0,7),v=rnd(.3,1)*power;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-50,color,r:rnd(2,4.5),t:rnd(.35,.65)})}
}
function ring(x,y,color){rings.push({x,y,color,t:.8})}
function fx(dt){
  parts=parts.filter(p=>(p.t-=dt)>0);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt}
  rings=rings.filter(r=>(r.t-=dt)>0);
}
// 장비별 그림 (좌표는 캐릭터 중심 기준, 오른쪽을 보고 있어요)
function stick(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);g.lineWidth=2;g.strokeStyle=LINE;g.strokeRect(x,y,w,h)}
const tri=(x,y,dx,dy,w,c)=>poly([[x-w,y],[x+dx,y+dy],[x+w,y]],c);
const WEAPON_ART={
  '':()=>oval(0,0,4,4,'#f7c49a'),
  club:()=>{stick(-3,-18,6,21,'#8b5a2b');oval(0,-24,7,10,'#a06a35')},
  stone:()=>{oval(0,-4,9,8,'#9aa3a8');dot(-2,-6,1.2)},
  axe:()=>{stick(-3,-28,6,31,'#8b5a2b');poly([[1,-30],[15,-34],[15,-16],[1,-21]],'#9aa3a8')},
  bonebat:()=>{stick(-3,-26,6,29,'#f3ead2');for(const x of [-5,5]){oval(x,-29,5,5,'#f3ead2');oval(x*.8,3,3.5,3.5,'#f3ead2')}},
  spear:()=>{stick(-2,-32,4,40,'#8b5a2b');tri(0,-32,0,-18,6,'#f3ead2')},
  tusk:()=>{stick(-2,-32,4,40,'#6b3a1f');poly([[-3,-32],[-8,-48],[1,-40],[10,-50],[4,-32]],'#fff7e0')},
  blade:()=>{stick(-3,-10,6,13,'#8b5a2b');poly([[-6,-10],[-3,-40],[7,-28],[5,-10]],'#4b3f66')},
  claw:()=>{stick(-3,-30,6,33,'#6b3a1f');poly([[1,-32],[16,-38],[22,-22],[14,-28],[13,-16],[1,-22]],'#ffb347');oval(0,-24,4,3,'#c4361f')},
  horn:()=>{stick(-2,-30,4,38,'#3f7f76');poly([[-7,-30],[3,-56],[7,-30]],'#fff4d6');for(const y of [-28,-23])stick(-6,y,12,3,'#e8735a')},
  fang:()=>{stick(-3,-10,6,13,'#6b3a1f');stick(-9,-13,18,4,'#c4361f');poly([[-7,-13],[1,-46],[15,-50],[8,-38],[7,-13]],'#fff8e0')},
  meteor:()=>{stick(-3,-10,6,13,'#3b2a5c');stick(-11,-14,22,5,'#ffd23f');poly([[-7,-14],[-7,-46],[0,-58],[7,-46],[7,-14]],'#7fd8ff');
    for(const y of [-24,-36,-46]){g.beginPath();g.arc(0,y,2,0,7);g.fillStyle='#fff';g.fill()}}
};
WEAPON_ART.ivory=WEAPON_ART.tusk;
WEAPON_ART.thunder=()=>{stick(-3,-30,6,34,'#3b2a5c');poly([[1,-33],[22,-42],[24,-14],[1,-20]],'#ffd23f');poly([[-1,-33],[-18,-40],[-20,-16],[-1,-20]],'#ffd23f');
  poly([[6,-36],[1,-25],[7,-26],[3,-14],[14,-30],[8,-29],[13,-37]],'#fff');if(Math.sin(time*14)>.4)blob(rnd(-18,20),rnd(-44,-12),2.5,2.5,'#fff9a0')};
function armorArt(k){
  const body=[[-12,-2],[12,-2],[15,14],[6,10],[0,15],[-7,10],[-15,14]];
  poly(body,ITEMS[k]?ITEMS[k].look:'#c98b4b');
  if(k==='leaf')for(const [x,y,a] of [[-7,3,.7],[6,4,-.7],[-1,9,0]])oval(x,y,3,6,'#4f9a32',a);
  else if(k==='fur')for(const x of [-9,-3,3,9])oval(x,0,4,4,'#fff');
  else if(k==='hide'){stick(-13,6,26,4,'#5d3519');oval(0,8,3,3,'#ffd23f')}
  else if(k==='wolfcoat'){for(const x of [-12,12])oval(x,0,7,6,'#e8ecf0');stick(-2,0,4,13,'#77808c')}
  else if(k==='bone'){stick(-1.5,0,3,12,'#fff');for(const y of [1,6])stick(-10,y,20,3,'#fff')}
  else if(k==='raptorarmor'){for(const x of [-8,0,8])tri(x,1,0,8,4,'#c4361f');for(const x of [-13,13])tri(x,0,x<0?-7:7,-8,4,'#c4361f')}
  else if(k==='scale'){for(const y of [2,7,12])for(const x of [-8,0,8]){g.beginPath();g.arc(x+(y===7?4:0),y,4,0,Math.PI);g.lineWidth=1.5;g.stroke()}
    for(const x of [-13,13])oval(x,0,7,5,'#2f6f61')}
  else if(k==='phoenix'){for(const x of [-1,1]){poly([[x*11,0],[x*29,-14],[x*22,0],[x*30,3],[x*17,9]],'#ff8a1f');poly([[x*12,1],[x*22,-6],[x*16,6]],'#ffe45c')}oval(0,4,4,5,'#ffe45c')}
  else if(k==='king'){stick(-12,7,24,4,'#ffd23f');oval(0,3,4,4,'#7fd8ff');
    for(const x of [-14,14]){oval(x,0,8,7,'#ffd23f');tri(x,-5,x<0?-4:4,-10,3,'#fff4d6')}}
}
const CAPE={raptorarmor:'#c4361f',scale:'#2f6f61',king:'#b02a37'};
function hatArt(k){
  if(k==='flower')for(const x of [-11,0,11]){oval(x,-30,5,5,'#ff8fb3');oval(x,-30,1.5,1.5,'#ffe04a')}
  else if(k==='feather'){stick(-17,-28,34,5,'#c4361f');oval(-7,-41,4,12,'#ff6b5a',-.3);oval(1,-44,4,13,'#59c3ff',.1);oval(9,-40,4,11,'#8fd35a',.4)}
  else if(k==='wolfhead'){poly([[-19,-16],[-19,-30],[-15,-47],[-5,-34],[5,-34],[15,-47],[20,-28],[10,-24],[-9,-24]],'#9aa5b3');dot(-6,-30,2);dot(7,-30,2)}
  else if(k==='skull'){poly([[-18,-20],[-18,-36],[-2,-43],[16,-37],[28,-26],[14,-24],[10,-28],[-10,-26]],'#f3ead2');oval(-1,-33,4,4,'#4a2c12');
    for(const x of [13,18,23])tri(x,-25,0,5,2,'#fff')}
  else if(k==='dragon'){for(const x of [-1,1])poly([[x*9,-30],[x*24,-50],[x*17,-52],[x*5,-36]],'#eafaff');
    poly([[-15,-27],[-13,-43],[-6,-35],[0,-53],[6,-35],[13,-43],[15,-27]],'#2fb7a0');oval(0,-34,4,4,'#ff3b6b')}
  else if(k==='crown'){poly([[-13,-28],[-15,-46],[-6,-37],[0,-50],[6,-37],[15,-46],[13,-28]],'#ffd23f');oval(0,-33,3,3,'#e8453c');for(const x of [-8,8])oval(x,-32,2,2,'#59c3ff')}
}
function accArt(k){
  if(!ITEMS[k])return;
  g.beginPath();g.arc(1,-5,8,.3,2.84);g.lineWidth=1.5;g.strokeStyle=LINE;g.stroke();
  if(k==='crystal'){const a=.35+Math.sin(time*4)*.15;blob(1,5,11,11,`rgba(120,230,255,${a})`);poly([[1,-1],[7,5],[1,14],[-5,5]],'#a5f3ff')}
  else if(k==='foot'){oval(1,5,3.5,5,'#fff')}
  else if(k==='kingfang'){poly([[-3,1],[6,1],[2,14]],'#fff7e0');oval(1.5,1,5,2.5,'#c4361f')}
  else if(k==='shell'){poly([[1,1],[-5,9],[1,7],[7,9]],'#ffc9de')}
  else if(k==='wolftooth'){for(const x of [-4,1,6])tri(x,2,0,8,2,'#fff')}
  else if(k==='amber'){poly([[1,0],[6,5],[1,11],[-4,5]],'#ff9f1a')}
  else if(k==='egg'){oval(1,5,5,6.5,'#d9f0c0');dot(-1,4,1);dot(3,7,1)}
  else if(k==='heart'){oval(-2,3,3.5,3.5,'#ff3b3b');oval(4,3,3.5,3.5,'#ff3b3b');tri(1,4,0,8,6,'#ff3b3b')}
}
function footArt(x,k){
  if(!ITEMS[k]){oval(x,15,5,6,'#f2b98a');return}
  const c=ITEMS[k].look;
  if(k==='straw'){oval(x,15,5,6,'#f2b98a');oval(x+1,19,7,3,c);return}
  stick(x-4.5,9,9,9,c);oval(x+2,18,7,4.5,c);
  if(k==='furboot'||k==='wolfboot')oval(x,9,6.5,3,'#fff');
  if(k==='windboot')for(const y of [9,13])poly([[x-4,y],[x-17,y-6],[x-4,y+4]],'#ffffff');
  if(k==='boneboot')stick(x-4.5,12,9,2.5,'#fff');
  if(k==='raptorboot')tri(x-5,13,-9,-7,3,'#ffd23f');
  if(k==='scaleboot'){tri(x+8,19,7,-4,2.5,'#fff4d6');stick(x-4.5,12,9,2.5,'#bff0e0')}
}
function drawHero(preview){
  const bob=Math.abs(Math.sin(hero.walk))*3;
  shadow(hero.x,hero.y+19,18);
  g.save();g.translate(hero.x,hero.y-bob);g.scale(hero.face*1.08,1.08);
  oval(-13,3+Math.sin(hero.walk)*3,4,4,'#f7c49a');
  // 전설급 무기를 들면 은은한 빛이 나요
  if(me.weapon==='meteor'||me.weapon==='fang'){
    const glow=g.createRadialGradient(0,-6,4,0,-6,40),c=me.weapon==='meteor'?'127,216,255':'255,120,60';
    glow.addColorStop(0,`rgba(${c},${.45+Math.sin(time*4)*.12})`);glow.addColorStop(1,`rgba(${c},0)`);
    g.fillStyle=glow;g.beginPath();g.arc(0,-6,40,0,7);g.fill();
  }
  if(CAPE[me.armor])poly([[-9,-3],[-25,18],[-14,15],[-9,20],[-2,6]],CAPE[me.armor]);
  footArt(-6,me.boots);footArt(7,me.boots);
  armorArt(me.armor);
  oval(0,-16,17,16,'#f7c49a');
  poly([[-19,-16],[-18,-32],[-9,-28],[-4,-39],[3,-30],[13,-36],[13,-27],[19,-22],[8,-24],[-2,-22],[-10,-24],[-14,-10]],'#6b3a1f');
  blob(0,-9,3.6,2.4,'#ff7b7b66');blob(15,-9,2.6,2.2,'#ff7b7b66');
  if(!preview&&time%3.4<.12){g.beginPath();g.moveTo(0,-15);g.lineTo(6,-15);g.moveTo(9,-15);g.lineTo(15,-15);edge()}else{dot(3,-15,3.1);dot(12,-15,3.1)}
  g.beginPath();g.arc(8,-9,3.5,.2,2.9);g.lineWidth=2;g.strokeStyle=LINE;g.stroke();
  hatArt(me.hat);
  accArt(me.acc);
  g.translate(19,4);g.rotate(hero.swing>0?1.4:.28);
  (WEAPON_ART[me.weapon]||WEAPON_ART[''])();
  if(me.weapon&&me.weapon!=='stone')oval(0,0,4,4,'#f7c49a');
  g.restore();
  if(!preview)label(`Lv.${me.lv} ${me.id}`,hero.x,hero.y-62,'#fff6a0');
}
let eyes=[]; // 어둠 속에서 빛나는 눈 (어둠을 덮은 뒤에 그려요)
function drawBeast(b){
  const s=BEASTS[b.type],z=s.size,run=time*8+b.wx,hop=b.type==='rabbit'?Math.abs(Math.sin(time*5+b.wx))*5:Math.sin(time*4+b.wx)*1.5;
  // 어두운 땅에서도 윤곽이 보이게 뒤에 옅은 달빛
  const rim=g.createRadialGradient(b.x,b.y,z*.3,b.x,b.y,z*1.7);rim.addColorStop(0,'rgba(180,190,230,.2)');rim.addColorStop(1,'rgba(180,190,230,0)');blob(b.x,b.y,z*1.7,z*1.4,rim);
  shadow(b.x,b.y+z*.7,z*1.1);
  g.save();g.translate(b.x,b.y-hop);const puff=1+(b.hit||0)*1.2,breath=1+Math.sin(time*3+b.wy)*.03,k=z/24*puff;g.scale(b.face*k,k*breath);
  if(b.hit>0)g.filter='brightness(1.7)';
  const jaw=(Math.sin(time*3.5+b.wx)+1)/2; // 입을 벌렸다 닫아요
  const eye=(x,y,r=2.4)=>{blob(x,y,r*1.5,r*1.2,'#1a0503');blob(x,y,r,r*.75,'#ff2a12');blob(x,y,r*.22,r*.7,'#1a0503');eyes.push([b.x+b.face*x*k,b.y-hop+y*k*breath,r*k])};
  const fang=(x,y,len,w=1.8)=>poly([[x-w,y],[x+w*.3,y+len],[x+w,y]],'#efe6c8');
  const spikes=(pts,c='#20130f')=>{for(const [x,y,dx,dy] of pts)poly([[x-3.5,y],[x+dx,y+dy],[x+3.5,y]],c)};
  const leg=(x,y,c,p,w=4.5)=>{const sw=Math.sin(run+p)*3;poly([[x-w,y],[x+w,y],[x+sw+w*.7,17],[x+sw-w*.7,17]],c);for(const q of [-3,1,5])poly([[x+sw+q-2,15],[x+sw+q+4,20],[x+sw+q+1,15]],'#d9cfae')};
  const scar=(x,y)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+7,y+8);g.moveTo(x+5,y-1);g.lineTo(x+12,y+7);g.strokeStyle='#8c1c14';g.lineWidth=1.6;g.stroke()};
  if(b.type==='rabbit'){ // 송곳니 토끼
    poly([[4,-12],[-4,-34],[11,-15]],'#6d625f');poly([[11,-15],[14,-36],[18,-11]],'#7d716d');
    leg(-9,6,'#57504e',0);leg(8,6,'#57504e',3);
    spikes([[-14,-4,-7,-7],[-6,-10,-5,-9],[2,-10,-3,-8]],'#57504e');
    oval(-3,3,16,13,'#7d716d');oval(11,-5,12,11,'#8b7f7a');
    poly([[11,0],[25,-1],[21,3+jaw*5],[12,6]],'#4a0f0c');fang(18,0,6);fang(22,-.5,5);
    eye(14,-8);
  }else if(b.type==='boar'){ // 강철 갈기 멧돼지
    leg(-14,4,'#2c1a12',0);leg(-3,6,'#2c1a12',3);leg(10,4,'#2c1a12',1.5);
    spikes([[-20,-9,-9,-10],[-12,-15,-6,-14],[-4,-17,-3,-16],[5,-16,-1,-13],[12,-11,1,-11]]);
    oval(-3,0,23,17,'#4a2c1d');oval(17,1,14,13,'#57331f');
    poly([[9,-10],[10,-23],[18,-11]],'#3a2116');oval(28,6,7,6,'#7a3f36');blob(30,5,1.2,1.8,'#1a0503');blob(26,5,1.2,1.8,'#1a0503');
    poly([[19,11],[33,12],[36,-5],[30,6],[20,6]],'#efe6c8');poly([[15,12],[22,17],[29,8],[20,12]],'#d9cfae');
    eye(19,-4);scar(-10,-6);
    const p=(time*1.6+b.wx)%1;blob(34+p*12,7-p*6,2+p*4,2+p*3,`rgba(220,220,230,${.45-p*.45})`);
  }else if(b.type==='wolf'||b.type==='wolfking'){ // 검은 늑대 / 늑대왕
    const king=b.type==='wolfking';
    leg(-14,2,'#23262d',0);leg(-4,4,'#2d313a',3);leg(10,2,'#23262d',1.5);
    poly([[-15,-4],[-32,-19+Math.sin(time*5)*3],[-42,-12],[-30,-9],[-36,-2],[-18,7]],'#2d313a');
    spikes([[-14,-9,-10,-6],[-6,-12,-8,-10],[2,-13,-6,-11]],'#171a20');
    oval(-3,1,20,13,'#3a3f49');
    if(king){spikes([[-4,-12,-12,-14],[4,-13,-9,-19],[11,-15,-8,-17]],'#c9ced8');scar(-2,0);scar(-14,-2)}
    poly([[3,-10],[5,-29],[14,-17]],'#23262d');poly([[13,-18],[23,-30],[23,-12]],'#2d313a');
    oval(14,-7,13,11,'#444a56');
    poly([[19,-11],[39,-6],[36,-2],[20,-2]],'#3a3f49');poly([[20,-2],[35,-1],[33,3+jaw*7],[19,4]],'#5a1210');
    poly([[19,3],[33,2+jaw*7],[29,7+jaw*7],[17,7]],'#2d313a');
    for(const x of [24,29,34])fang(x,-2,x===34?6:4);fang(30,2+jaw*7,-4);
    dot(39,-6,2);eye(18,-10);scar(-8,-5);
  }else if(b.type==='raptor'){ // 랩터: 낫 발톱과 갈퀴
    leg(-10,4,'#3a2a16',0,5.5);leg(6,4,'#4a361c',3,5.5);
    poly([[10,13],[20,10],[17,19]],'#efe6c8');
    poly([[-10,-9],[-30,-10],[-48,-20+Math.sin(time*4)*4],[-30,0],[-10,9]],'#5a4a1e');
    spikes([[-26,-8,-9,-8],[-17,-9,-8,-11],[-8,-12,-7,-12],[1,-14,-5,-12],[9,-20,-7,-10]],'#8c1c14');
    oval(-2,-1,18,13,'#6b5a24');for(const x of [-12,-4,4])poly([[x,-12],[x+4,-12],[x-1,4]],'#2a200c');
    poly([[5,-7],[9,-27],[23,-27],[15,-3]],'#6b5a24');
    poly([[10,-31],[24,-35],[44,-24],[42,-19],[16,-19]],'#7a6829');
    poly([[18,-19],[42,-19],[38,-13+jaw*8],[18,-12]],'#5a1210');
    poly([[16,-14],[38,-13+jaw*8],[34,-9+jaw*8],[14,-10]],'#5a4a1e');
    for(const x of [24,29,34,39])fang(x,-19,5,1.6);for(const x of [27,33])fang(x,-13+jaw*7,-4,1.5);
    poly([[7,-1],[19,3],[23,9],[17,8],[18,12],[12,6],[5,5]],'#6b5a24');for(const [x,y] of [[23,9],[18,12]])fang(x,y,5,1.4);
    eye(24,-28,2.8);
  }else if(b.type==='trike'){ // 피 묻은 뿔의 트리케라톱스
    leg(-18,4,'#24332f',0,6.5);leg(-5,6,'#1d2a27',3,6.5);leg(12,4,'#24332f',1.5,6.5);
    poly([[-18,-8],[-44,9],[-16,11]],'#31463f');
    spikes([[-22,-10,-8,-9],[-13,-16,-5,-12],[-3,-18,-2,-12]]);
    oval(-4,-1,25,18,'#3b544c');for(const [x,y] of [[-16,-2],[-8,6],[-4,-8],[4,2]])blob(x,y,3.5,2.8,'#1d2a2799');
    for(let i=0;i<7;i++){const a=-2.35+i*.42;poly([[13+Math.cos(a-.13)*13,-7+Math.sin(a-.13)*21],[13+Math.cos(a)*23,-7+Math.sin(a)*33],[13+Math.cos(a+.13)*13,-7+Math.sin(a+.13)*21]],'#cbbd97')}
    oval(13,-7,13,23,'#6e1f1a',.2);oval(15,-7,8,16,'#4a1210',.2);
    oval(23,2,14,13,'#425e55');poly([[32,4],[45,11],[31,15]],'#cbbd97');
    for(const [a,c,d] of [[[18,-8],[37,-36],[29,-6]],[[27,-4],[52,-24],[34,2]],[[35,3],[44,-4],[37,9]]]){
      poly([a,c,d],'#efe6c8');poly([[c[0]*.6+a[0]*.4,c[1]*.6+a[1]*.4],c,[c[0]*.6+d[0]*.4,c[1]*.6+d[1]*.4]],'#8c1c14')}
    eye(24,-1,2.8);scar(-12,-4);
  }else if(b.type==='saber'){ // 검치호
    leg(-14,2,'#8a9099',0);leg(-4,5,'#a7adb6',3);leg(10,2,'#8a9099',1.5);
    poly([[-16,-4],[-34,-18+Math.sin(time*4)*3],[-38,-12],[-18,4]],'#a7adb6');
    oval(-3,0,21,13,'#c3c9d2');for(const x of [-14,-6,2])poly([[x,-12],[x+4,-12],[x+1,2]],'#39414d');
    spikes([[-8,-12,-7,-7],[0,-13,-6,-9]],'#39414d');
    poly([[7,-14],[9,-27],[17,-18]],'#8a9099');poly([[18,-19],[27,-27],[27,-13]],'#8a9099');
    oval(18,-7,13,12,'#d3d8e0');poly([[20,-3],[33,-3],[31,3+jaw*5],[21,4]],'#5a1210');
    fang(24,-3,17,2.6);fang(31,-3,15,2.4);dot(32,-7,2);eye(22,-11);scar(-4,-4);
  }else if(b.type==='mammoth'){ // 대왕 매머드
    leg(-17,6,'#33221a',0,7);leg(-4,8,'#3d291f',3,7);leg(13,6,'#33221a',1.5,7);
    spikes([[-24,-6,-9,-3],[-22,6,-8,6],[-10,12,-3,10],[2,13,0,10]],'#4a3024');
    oval(-6,-4,27,21,'#5a3b2b');oval(2,-20,17,12,'#5a3b2b');
    for(const x of [-22,-13,-4,5])poly([[x,-6],[x+4,-4],[x-1,12]],'#3d291f');
    oval(17,-12,15,17,'#66432f');oval(8,-12,7,11,'#3d291f',-.3);
    const t=Math.sin(time*2)*3;poly([[24,-6],[33,0],[32+t,17],[39+t,22],[30+t,24],[25+t,16],[22,3]],'#66432f');
    poly([[21,0],[30,13],[43,12],[52,-6],[44,5],[33,6],[27,-3]],'#efe6c8');poly([[15,3],[22,17],[36,18],[25,12],[21,2]],'#c9bd9a');
    eye(23,-17,2.8);scar(-14,-14);
  }else if(b.type==='brachio'){ // 브라키오사우루스: 긴 목
    const sw=Math.sin(time*1.6)*3;
    leg(-17,4,'#1f3a33',0,6.5);leg(-6,6,'#1a302b',3,6.5);leg(11,4,'#1f3a33',1.5,6.5);
    poly([[-18,-8],[-44,2],[-56,13+sw],[-38,10],[-14,9]],'#2f5a4c');
    poly([[4,-12],[17+sw*.5,-38],[24+sw,-52],[34+sw,-48],[27+sw*.5,-30],[20,2]],'#3a6b58');
    oval(-4,-1,24,16,'#3a6b58');oval(0,7,16,7,'#8aa98a');
    spikes([[-22,-10,-6,-8],[-12,-15,-4,-9],[-1,-16,-3,-8],[11,-22,-7,-5],[18+sw*.5,-36,-8,-3]],'#152823');
    oval(34+sw,-51,12,8,'#44796a',.25);poly([[34+sw,-48],[46+sw,-49],[43+sw,-42+jaw*5],[34+sw,-44]],'#5a1210');
    for(const x of [37,41])fang(x+sw,-48,3.5,1.3);eye(35+sw,-54,2.4);scar(-10,-6);
  }else{ // 티라노: 거대한 턱
    leg(-11,3,'#2a1c16',0,8);leg(7,3,'#382419',3,8);
    poly([[-10,-13],[-32,-10],[-52,-2+Math.sin(time*2.5)*5],[-30,6],[-8,13]],'#4a2c20');
    spikes([[-36,-7,-7,-7],[-26,-11,-7,-9],[-16,-13,-7,-11],[-7,-18,-7,-11],[0,-25,-8,-10],[5,-33,-6,-10]],'#1d0f0b');
    oval(-4,-1,20,18,'#573325');oval(1,7,12,9,'#8a6a4c');for(const x of [-14,-6,2])poly([[x,-16],[x+5,-17],[x,3]],'#2a150f');
    poly([[-2,-12],[0,-34],[20,-34],[16,-4]],'#573325');
    poly([[2,-36],[14,-46],[30,-42],[47,-30],[46,-22],[8,-20]],'#63392a');
    poly([[12,-22],[45,-23],[40,-12+jaw*11],[12,-10]],'#5a0e0c');blob(25,-14+jaw*5,9,2+jaw*2,'#a03038');
    poly([[8,-16],[14,-14],[41,-11+jaw*11],[37,-5+jaw*11],[10,-7]],'#4a2c20');
    for(let i=0;i<6;i++)fang(18+i*5,-22.5,i%2?5:8,2);for(let i=0;i<4;i++)fang(23+i*5,-12+i*.3+jaw*9,-6,1.8);
    g.beginPath();g.moveTo(16,-41);g.lineTo(33,-34);g.lineWidth=4;g.strokeStyle='#1d0f0b';g.stroke();
    eye(25,-33,3.2);scar(33,-33);
    poly([[10,0],[20,5],[21,11],[17,8],[14,11],[13,6],[8,6]],'#573325');for(const x of [21,14])fang(x,11,4,1.3);
    const p=(time*2+b.wx)%1;blob(20,-11+jaw*11+p*10,1.2,2.4,`rgba(220,235,240,${.7-p*.7})`);
  }
  g.restore();
  const mine=me?me.lv:1,hard=s.lv>mine+3?'#ff7a6a':s.lv>mine?'#ffd24a':'#fff',top=b.y-z*(b.type==='brachio'?2.6:b.type==='trex'?2.1:b.type==='rabbit'?1.7:1.6);
  label(`${s.boss?'👑 ':''}Lv.${s.lv} ${s.name}`,b.x,top-8,hard,s.boss?15:12);
  if(b.hp<s.hp){g.fillStyle='#000a';g.fillRect(b.x-22,top-4,44,6);g.fillStyle='#ff3b2f';g.fillRect(b.x-21,top-3,42*Math.max(0,b.hp)/s.hp,4)}
  if(b.chase&&b.angry)label('💢',b.x+z*.9,top-4+Math.sin(time*10)*3,'#fff',18);
  if(b===target){g.beginPath();g.ellipse(b.x,b.y+z*.7,z*1.3,z*.5,0,0,7);g.lineWidth=3;g.strokeStyle='#ff3b30';g.stroke()}
}
function drawDeco(d){
  const s=d.s,sway=Math.sin(time*1.4+d.x)*2,area=regionOf(d),far=area==='volcano'?1200:area==='jungle'?700:dist(d,HOME)>480?600:300;
  if(d.k==='tree'&&(area==='forest'||area==='snow')){ // 침엽수
    const snow=area==='snow',c=snow?'#27444a':'#16301f';
    shadow(d.x,d.y+4,26*s);stick(d.x-4*s,d.y-14*s,8*s,15*s,'#3b2618');
    for(const [y,w] of [[-12,30],[-30,24],[-47,17]]){
      poly([[d.x-w*s,d.y+y*s],[d.x+sway*.4,d.y+(y-30)*s],[d.x+w*s,d.y+y*s]],c);
      if(snow)poly([[d.x-w*s*.4,d.y+(y-18)*s],[d.x+sway*.4,d.y+(y-30)*s],[d.x+w*s*.4,d.y+(y-18)*s],[d.x,d.y+(y-13)*s]],'#d5e4f0');
    }
    return;
  }
  if(area==='snow'&&d.k==='grass')return oval(d.x,d.y,9*s,4*s,'#b9cbdc');
  if(d.k==='grass'){
    if(far>950)return oval(d.x,d.y,7*s,4.5*s,'#4a3c34');
    for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(d.x+i*3,d.y);g.quadraticCurveTo(d.x+i*5,d.y-9*s,d.x+i*9+sway,d.y-(15-Math.abs(i)*3)*s);g.lineWidth=3;g.strokeStyle=i%2?'#1c3a20':'#2f4f28';g.stroke()}
  }else if(d.k==='rock'){
    const c=far>950?'#4c3a35':'#6c6a68';shadow(d.x+4,d.y+9*s,22*s);
    poly([[d.x-19*s,d.y+8*s],[d.x-13*s,d.y-8*s],[d.x-1*s,d.y-15*s],[d.x+14*s,d.y-7*s],[d.x+20*s,d.y+8*s],[d.x+4*s,d.y+12*s]],c);
    poly([[d.x-10*s,d.y-6*s],[d.x-1*s,d.y-12*s],[d.x+6*s,d.y-6*s],[d.x-3*s,d.y-3*s]],tone(c,.35));
  }else if(far>1050){ // 말라버린 나무
    shadow(d.x,d.y+4,16*s);
    poly([[d.x-6*s,d.y],[d.x-3*s,d.y-30*s],[d.x-18*s,d.y-46*s],[d.x-2*s,d.y-36*s],[d.x,d.y-58*s],[d.x+4*s,d.y-34*s],[d.x+19*s,d.y-44*s],[d.x+5*s,d.y-26*s],[d.x+7*s,d.y]],'#2c1c18');
  }else if(far>500&&d.s>1){ // 둥근 숲나무
    shadow(d.x,d.y+4,34*s);
    poly([[d.x-8*s,d.y],[d.x-5*s,d.y-30*s],[d.x+5*s,d.y-30*s],[d.x+8*s,d.y]],'#8b5a2b');
    for(const [ox,oy,r] of [[-18,-36,19],[18,-36,19],[0,-56,24],[0,-36,21]])oval(d.x+ox*s+sway*.6,d.y+oy*s,r*s,r*.85*s,'#1d3a2a');
    for(const [ox,oy] of [[-9,-60],[13,-44],[-22,-40]])blob(d.x+ox*s+sway*.6,d.y+oy*s,6*s,3.5*s,'#ffffff12');
  }else{ // 야자수
    shadow(d.x,d.y+4,26*s);
    poly([[d.x-6*s,d.y],[d.x-2*s,d.y-22*s],[d.x+1*s,d.y-44*s],[d.x+8*s,d.y-43*s],[d.x+5*s,d.y-20*s],[d.x+6*s,d.y]],'#a06a35');
    for(let i=1;i<5;i++){g.beginPath();g.moveTo(d.x-4*s,d.y-i*8*s);g.lineTo(d.x+5*s,d.y-i*8*s-2);g.lineWidth=1.5;g.strokeStyle='#6b3a1f';g.stroke()}
    const x=d.x+4*s,y=d.y-45*s;
    for(const [ex,ey,c] of [[-34,8,'#1b4a2a'],[34,6,'#1b4a2a'],[-24,-17,'#2a5f31'],[26,-18,'#2a5f31'],[2,-27,'#376e38']]){
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+ex*s*.4,y+(ey-16)*s,x+ex*s+sway,y+ey*s);g.quadraticCurveTo(x+ex*s*.5,y+(ey+2)*s,x,y+5*s);g.closePath();g.fillStyle=paint(c,y-24*s,y+10*s);g.fill();edge();
    }
    oval(x-5*s,y+5*s,4.5*s,4.5*s,'#8b5a2b');oval(x+5*s,y+5*s,4.5*s,4.5*s,'#8b5a2b');
  }
}
function portal(p,color,text){
  const a=.55+Math.sin(time*3)*.15;shadow(p.x,p.y+26,48);
  g.save();g.translate(p.x,p.y-12);
  g.beginPath();g.ellipse(0,0,26,38,0,0,7);g.fillStyle=color;g.globalAlpha=a*.6;g.fill();g.globalAlpha=1;
  for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,0,22-i*6,33-i*9,0,time*2+i,time*2+i+4);g.lineWidth=3;g.strokeStyle='#ffffffaa';g.stroke()}
  g.restore();
  for(const k of [-1,1])stick(p.x+k*34-7,p.y-48,14,74,'#7b766d');
  stick(p.x-45,p.y-62,90,16,'#8d877c');
  label(text,p.x,p.y-70,'#fff',13);
}
function drawLairs(){
  if(map==='town'){for(const [k,r] of Object.entries(REGIONS))portal(r.gate,r.color,`${me&&me.conq.includes(k)?'🚩':r.icon} ${r.name} (Lv.${r.lv})`)}
  else portal(HOME,'#ffc53d','🏕️ 마을로 가는 관문');
  for(const [k,r] of Object.entries(REGIONS)){
    if(k!==map)continue;
    g.save();g.translate(r.x,r.y+25);g.scale(1,.5);
    g.beginPath();g.arc(0,0,120,0,7);g.fillStyle='#00000040';g.fill();g.setLineDash([16,12]);g.lineWidth=5;g.strokeStyle=r.color+'88';g.stroke();g.restore();
    if(me&&me.conq.includes(k)){const x=r.x-95,y=r.y+20,w=Math.sin(time*5)*5;stick(x-3,y-90,6,92,'#8b5a2b');poly([[x+3,y-90],[x+48,y-80+w],[x+3,y-62]],r.color);label(me.id,x+4,y-98,'#fff',11)}
  }
  for(const b of beasts)if(b.slam){const p=1-b.slam.t/1.3;
    g.save();g.translate(b.slam.x,b.slam.y+15);g.scale(1,.6);
    g.beginPath();g.arc(0,0,b.slam.r,0,7);g.fillStyle='rgba(255,40,20,.22)';g.fill();g.lineWidth=4;g.strokeStyle='#ff3b30';g.stroke();
    g.beginPath();g.arc(0,0,b.slam.r*p,0,7);g.fillStyle='rgba(255,70,30,.35)';g.fill();g.restore();
  }
}
function drawMap(){ // 오른쪽 위 작은 지도 (지금 있는 맵)
  const R=40,x=vw-R-10,y=108+R*.2,k=R/1400;
  const at=p=>[x+(p.x-HOME.x)*k,y+(p.y-HOME.y)*k];
  g.beginPath();g.arc(x,y,R,0,7);g.fillStyle={town:'#4a6238',forest:'#1c3822',jungle:'#14403a',snow:'#66788f',volcano:'#4a1d14'}[map];g.fill();g.lineWidth=3;g.strokeStyle='#c9a26a';g.stroke();
  g.font='13px system-ui';g.textAlign='center';g.textBaseline='middle';
  if(map==='town'){
    blob(x,y,HOME_R*k,HOME_R*k,'#c9a26a');
    for(const [key,r] of Object.entries(REGIONS))g.fillText(me.conq.includes(key)?'🚩':r.icon,x+Math.cos(r.ang)*R*.62,y+Math.sin(r.ang)*R*.62);
  }else{
    blob(x,y,3.5,3.5,'#ffc53d');
    g.fillText(me.conq.includes(map)?'🚩':'👑',...at(REGIONS[map]));
  }
  g.textBaseline='alphabetic';
  blob(...at(hero),3.5,3.5,'#fff');
}
function drawHome(){
  for(const [dx,dy,c] of [[-100,-50,'#d99a55'],[95,-65,'#c98b4b'],[105,70,'#cf8f62']]){
    const x=HOME.x+dx,y=HOME.y+dy;shadow(x+8,y+29,58);
    poly([[x-50,y+28],[x-4,y-44],[x+4,y-44],[x+50,y+28]],c);
    poly([[x+4,y-44],[x+50,y+28],[x+24,y+28]],tone(c,-.18));
    for(const [sx,sy] of [[-27,8],[22,0],[-8,-20]]){oval(x+sx,y+sy,5,7,tone(c,.2));}
    poly([[x-14,y+28],[x,y-4],[x+14,y+28]],'#3d2310');poly([[x-14,y+28],[x,y-4],[x-5,y+28]],tone(c,.12));
    for(const k of [-1,1])poly([[x+k*3,y-38],[x+k*15,y-60],[x+k*11,y-62],[x-k*1,y-42]],'#8b5a2b');
  }
  const fx0=HOME.x-60,fy=HOME.y+78;
  const glow=g.createRadialGradient(fx0,fy-10,5,fx0,fy-10,85);
  glow.addColorStop(0,`rgba(255,180,60,${.45+Math.sin(time*9)*.06})`);glow.addColorStop(1,'rgba(255,180,60,0)');
  blob(fx0,fy-10,85,85,glow);
  for(let a=0;a<6.28;a+=.8)oval(fx0+Math.cos(a)*19,fy+Math.sin(a)*8,6,4.5,'#9aa3a8');
  poly([[fx0-17,fy+2],[fx0+14,fy-8],[fx0+17,fy-3],[fx0-14,fy+6]],'#8b5a2b');poly([[fx0+17,fy+2],[fx0-14,fy-8],[fx0-17,fy-3],[fx0+14,fy+6]],'#8b5a2b');
  const f=Math.sin(time*12)*4;
  for(const [w,h,c] of [[14,34,'#ff6b1a'],[9,25,'#ffa62b'],[5,15,'#ffe45c']]){g.beginPath();g.moveTo(fx0-w,fy-4);g.quadraticCurveTo(fx0-w,fy-h*.6,fx0+f*w/14,fy-h-f);g.quadraticCurveTo(fx0+w,fy-h*.6,fx0+w,fy-4);g.quadraticCurveTo(fx0,fy+3,fx0-w,fy-4);g.fillStyle=c;g.fill()}
  for(let i=0;i<4;i++){const p=(time*.6+i*.25)%1;blob(fx0+Math.sin((time+i)*3)*8,fy-30-p*45,2,2,`rgba(255,200,80,${1-p})`)}
  const {x:sx,y:sy}=STALL;shadow(sx,sy+28,44);
  stick(sx-32,sy-20,5,46,'#6b3a1f');stick(sx+27,sy-20,5,46,'#6b3a1f');
  stick(sx-36,sy+4,72,22,'#8b5a2b');oval(sx-16,sy+1,7,6,'#ffd23f');oval(sx,sy+1,6,7,'#7fd8ff');oval(sx+16,sy+1,7,6,'#e8453c');
  for(let i=0;i<6;i++)poly([[sx-42+i*14,sy-38],[sx-28+i*14,sy-38],[sx-28+i*14,sy-18],[sx-35+i*14,sy-12],[sx-42+i*14,sy-18]],i%2?'#f3ead2':'#c4361f');
  label('🏪 상점',sx,sy-44,'#ffe45c',13);
  label('🏕️ 마을 (체력 회복)',HOME.x,HOME.y-HOME_R+22,'#fff',13);
}
let cam={x:0,y:0},vw=0,vh=0,zoom=1,shade=null;
function size(){
  const d=Math.min(2,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;cv.width=vw*d;cv.height=vh*d;zoom=Math.max(.85,Math.min(1.2,vw/600));
  shade=g.createRadialGradient(vw/2,vh/2,Math.min(vw,vh)*.25,vw/2,vh/2,Math.hypot(vw,vh)*.62);
  shade.addColorStop(0,'rgba(8,6,20,0)');shade.addColorStop(1,'rgba(8,6,20,.55)');
}
// 지역마다 다른 하늘: 색과 날씨가 서서히 바뀌어요
const mood={forest:0,jungle:0,snow:0,volcano:0};
let lastDraw=0,song='village',nextSong='village',songWait=0;
function atmosphere(dt){
  const here=me?regionOf(hero):null;
  for(const k in mood)mood[k]+=((here===k?1:0)-mood[k])*Math.min(1,dt*1.5);
  const fight=me&&beasts.some(b=>!b.dead&&b.angry&&BEASTS[b.type].boss),want=fight?'boss':here||'village';
  if(want!==nextSong){nextSong=want;songWait=fight?0:1.2}
  else if(nextSong!==song&&(songWait-=dt)<=0){song=nextSong;Music.theme(song)}
}
function weather(){
  const tint=(c,a)=>{if(a>.01){g.fillStyle=`rgba(${c},${a})`;g.fillRect(0,0,vw,vh)}};
  const {forest:f,jungle:j,snow:sn,volcano:v}=mood,wrap=(n,m)=>((n%m)+m)%m;
  tint('2,16,6',.3*f);tint('0,45,45',.2*j);tint('170,200,255',.1*sn);tint('150,25,0',(.16+Math.sin(time*2)*.05)*v);
  if(f>.05)for(let i=0;i<26;i++){const x=wrap(i*157+Math.sin(time*.7+i)*60,vw),y=wrap(i*113+Math.cos(time*.9+i*2)*50,vh),a=f*Math.max(0,Math.sin(time*2+i*1.7));
    blob(x,y,6,6,`rgba(190,255,90,${a*.2})`);blob(x,y,2,2,`rgba(220,255,140,${a})`)}
  if(j>.05){g.strokeStyle=`rgba(170,220,230,${.45*j})`;g.lineWidth=1.3;g.beginPath();
    for(let i=0;i<90;i++){const y=wrap(i*97+time*(620+i%5*40),vh+40)-20,x=wrap(i*67-time*120,vw+40)-20;g.moveTo(x,y);g.lineTo(x-4,y+17)}g.stroke()}
  if(sn>.05)for(let i=0;i<110;i++){const x=wrap(i*83+time*(25+i%7*9)+Math.sin(time+i)*20,vw),y=wrap(i*131+time*(45+i%5*18),vh),r=1+i%3*.9;blob(x,y,r,r,`rgba(255,255,255,${.85*sn})`)}
  if(v>.05)for(let i=0;i<55;i++){const x=wrap(i*101+Math.sin(time*1.5+i)*35,vw),y=vh-wrap(i*71+time*(40+i%6*16),vh+20),r=1+i%3;blob(x,y,r,r,`rgba(255,${90+i%5*30},30,${v*(.55+Math.sin(time*6+i)*.3)})`)}
}
function draw(){
  atmosphere(Math.min(.05,Math.max(0,time-lastDraw)));lastDraw=time;
  if(!groundReady){makeGround();groundReady=true}
  const d=cv.width/vw,sw=vw/zoom,sh=vh/zoom;
  cam.x=Math.max(0,Math.min(W-sw,hero.x-sw/2));cam.y=Math.max(0,Math.min(W-sh,hero.y-sh/2));
  g.setTransform(d*zoom,0,0,d*zoom,-cam.x*d*zoom,-cam.y*d*zoom);
  g.lineJoin=g.lineCap='round';
  g.drawImage(ground,0,0,W,W);
  if(map==='town')drawHome();
  drawLairs();
  eyes=[];
  const seen=o=>o.x>cam.x-100&&o.x<cam.x+sw+100&&o.y>cam.y-100&&o.y<cam.y+sh+100;
  const list=[...deco.filter(seen).map(o=>[o.y,()=>drawDeco(o)]),...beasts.filter(b=>!b.dead&&seen(b)).map(b=>[b.y,()=>drawBeast(b)])];
  if(me)list.push([hero.y,drawHero]);
  list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  // 푸르스름한 땅거미를 덮고, 불빛과 눈만 다시 밝혀요
  g.fillStyle='rgba(14,16,48,.2)';g.fillRect(cam.x,cam.y,sw+1,sh+1);
  g.globalCompositeOperation='lighter';
  const lamp=(x,y,r,a)=>{if(!seen({x,y}))return;const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,`rgba(255,130,40,${a})`);l.addColorStop(1,'rgba(255,130,40,0)');blob(x,y,r,r,l)};
  if(map==='town')lamp(HOME.x-60,HOME.y+60,190,.2+Math.sin(time*9)*.025);
  if(me)lamp(hero.x,hero.y,110,.13);
  for(const [x,y,r] of eyes){const l=g.createRadialGradient(x,y,0,x,y,r*4);l.addColorStop(0,'rgba(255,40,10,.75)');l.addColorStop(1,'rgba(255,40,10,0)');blob(x,y,r*4,r*3,l)}
  g.globalCompositeOperation='source-over';
  for(const r of rings){const p=1-r.t/.8;g.beginPath();g.ellipse(r.x,r.y,15+p*75,(15+p*75)*.45,0,0,7);g.lineWidth=6*(1-p)+1;g.strokeStyle=r.color;g.globalAlpha=1-p;g.stroke();g.globalAlpha=1}
  for(const p of parts){g.globalAlpha=Math.min(1,p.t*3);blob(p.x,p.y,p.r,p.r,p.color)}g.globalAlpha=1;
  for(const t of texts)label(String(t.msg),t.x,t.y-(1-t.t)*34,t.color,15);
  // 흘러가는 안개, 날리는 불씨, 화면 가장자리의 어둠
  for(const q of bolts){g.beginPath();let x=q.x+25,y=q.y-230;g.moveTo(x,y);for(let i=1;i<=6;i++){x=q.x+(i<6?rnd(-18,18):0);y=q.y-230+i*38;g.lineTo(x,y)}
    g.lineWidth=7;g.strokeStyle='#ffe45c99';g.stroke();g.lineWidth=2.5;g.strokeStyle='#fff';g.stroke()}
  g.setTransform(d,0,0,d,0,0);
  weather();
  for(let i=0;i<5;i++){const x=((i*311+time*(9+i*2))%(vw+400))-200,y=(i*197+40)%(vh+60);
    g.save();g.translate(x,y);g.scale(1,.3);const f=g.createRadialGradient(0,0,0,0,0,170);f.addColorStop(0,'rgba(170,180,210,.11)');f.addColorStop(1,'rgba(170,180,210,0)');blob(0,0,170,170,f);g.restore()}
  for(let i=0;i<12;i++){const x=(i*131+Math.sin(time+i)*30+time*6)%vw,y=vh-((i*89+time*(16+i*2))%(vh+20));
    blob(x,y,1.6,1.6,`rgba(255,${110+i*8},40,${.35+Math.sin(time*5+i)*.25})`)}
  g.fillStyle=shade;g.fillRect(0,0,vw,vh);
  if(me){
    drawMap();
    const boss=beasts.find(b=>!b.dead&&b.angry&&BEASTS[b.type].boss);
    if(boss){const s=BEASTS[boss.type],w=Math.min(360,vw-40),x=(vw-w)/2,y=vh-150;
      g.fillStyle='#000b';g.fillRect(x-2,y-2,w+4,14);g.fillStyle='#d6231b';g.fillRect(x,y,w*Math.max(0,boss.hp)/s.hp,10);label(`👑 ${s.name}`,vw/2,y-8,'#ffd9a0',14)}
    if(banner){g.globalAlpha=Math.min(1,banner.t);const y=vh*.34;g.fillStyle='rgba(10,4,0,.7)';g.fillRect(0,y-42,vw,84);
      label(banner.title,vw/2,y,banner.color,Math.min(30,vw/13));label(banner.sub,vw/2,y+28,'#fff',14);g.globalAlpha=1}
  }
  if(press&&press.drag)for(const [x,y,r,c] of [[press.x,press.y,44,'#fff4'],[press.x+press.dx,press.y+press.dy,20,'#fffb']]){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
}
function hud(){
  $('who').textContent=`Lv.${me.lv} ${me.id} · 💰 ${me.gold.toLocaleString()}`;
  $('hpBar').style.width=Math.max(0,me.hp/maxHp()*100)+'%';$('hpText').textContent=`체력 ${Math.ceil(me.hp)} / ${maxHp()}`;
  $('xpBar').style.width=me.xp/need(me.lv)*100+'%';$('xpText').textContent=`경험치 ${Math.floor(me.xp)} / ${need(me.lv)}`;
  $('stat').textContent=`💪 ${str()}  🛡️ ${def()}  🦴 ${me.kills}  🚩 ${me.conq.length}/4`;
  $('shopBtn').classList.toggle('hide',map!=='town'||dist(hero,HOME)>=HOME_R);
  $('meat').textContent=me.meat;
  if(buffs.str>0)$('stat').textContent+=`  🔴${Math.ceil(buffs.str)}초`;
  if(buffs.def>0)$('stat').textContent+=`  🍄${Math.ceil(buffs.def)}초`;
}
let picked=null; // {kind:'item'|'use', key}
const statText=k=>[['힘',ITEMS[k].str],['방어',ITEMS[k].def],['체력',ITEMS[k].hp]].filter(x=>x[1]).map(x=>`${x[0]} +${x[1]}`)
  .concat(SPEED[k]?[`속도 +${SPEED[k]}%`]:[]).join(' · ');
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function cell(icon,name,count,color,onclick){
  const b=el('button','cell');
  b.append(el('span','ic',icon),el('span','nm',name));
  if(count>1)b.append(el('span','cnt',String(count)));
  b.style.borderColor=color;b.onclick=onclick;return b;
}
function drawDoll(){ // 장착한 모습 미리보기
  const c=$('doll'),main=g,pos={x:hero.x,y:hero.y,face:hero.face,walk:hero.walk,swing:hero.swing};
  g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
  g.setTransform(2.8,0,0,2.8,c.width/2-12,c.height-68);g.lineJoin=g.lineCap='round';
  Object.assign(hero,{x:0,y:0,face:1,walk:0,swing:0});
  drawHero(true);
  Object.assign(hero,pos);g=main;
}
function bag(){
  for(const slot in SLOTS){
    const k=me[slot],[name,icon]=SLOTS[slot],box=$('slot-'+slot);box.textContent='';
    const c=k?cell(iconOf(k),ITEMS[k].name,1,rarity(k),()=>{picked={kind:'item',key:k};bag()}):cell(icon,name,1,'#b99a66',null);
    if(!k)c.classList.add('empty');
    box.append(c);
  }
  drawDoll();
  $('total').textContent=`💪 힘 ${str()}  🛡️ 방어 ${def()}  ❤️ 체력 ${maxHp()}  👟 속도 +${SPEED[me.boots]||0}%`;
  const list=$('bagList');list.textContent='';
  if(me.meat)list.append(cell('🍖','고기',me.meat,'#868e96',()=>{picked={kind:'use',key:'meat'};bag()}));
  for(const k in USES)if(me.use[k])list.append(cell(USES[k].icon,USES[k].name,me.use[k],'#868e96',()=>{picked={kind:'use',key:k};bag()}));
  const owned=Object.keys(ITEMS).filter(k=>me.bag[k]).sort((a,b)=>Object.keys(SLOTS).indexOf(ITEMS[a].type)-Object.keys(SLOTS).indexOf(ITEMS[b].type)||worth(b)-worth(a));
  for(const k of owned){
    const c=cell(iconOf(k),ITEMS[k].name,me.bag[k],rarity(k),()=>{picked={kind:'item',key:k};bag()});
    if(me[ITEMS[k].type]===k)c.classList.add('worn');
    list.append(c);
  }
  $('dex').textContent=`장비 수집 ${owned.length} / ${Object.keys(ITEMS).length}`;
  detail();
  $('bagModal').classList.remove('hide');
}
// 버리기: 1개 또는 전부. 되돌릴 수 없으니 한 번 더 물어봐요
const countOf=(k,use)=>use?(k==='meat'?me.meat:me.use[k]||0):me.bag[k]||0;
function drop(k,use,n){
  const name=use?(k==='meat'?'고기':USES[k].name):ITEMS[k].name,left=countOf(k,use)-n;
  const worn=!use&&left<1&&me[ITEMS[k].type]===k;
  if(!confirm(`${name} ${n}개를 버릴까요?${worn?'\n착용 중인 장비예요. 버리면 해제돼요.':''}`))return;
  if(k==='meat')me.meat=left;
  else{const bag=use?me.use:me.bag;if(left>0)bag[k]=left;else delete bag[k]}
  if(worn)me[ITEMS[k].type]='';
  if(left<1)picked=null;
  dirty=true;
}
function dropButtons(k,use,act){
  const n=countOf(k,use);
  act('🗑️ 버리기',()=>drop(k,use,1),'trash');
  if(n>1)act(`모두 버리기 (${n})`,()=>drop(k,use,n),'trash');
}
function detail(){
  const box=$('detail');box.textContent='';
  if(picked&&picked.kind==='use'&&!(picked.key==='meat'?me.meat:me.use[picked.key]))picked=null;
  if(!picked){box.textContent='아이템을 누르면 정보가 나와요';return}
  const k=picked.key,text=el('div'),buttons=el('div','btns');box.append(text,buttons);
  const act=(label,fn,cls='')=>{const b=el('button',cls,label);b.onclick=()=>{fn();me.hp=Math.min(me.hp,maxHp());hud();bag()};buttons.append(b)};
  if(picked.kind==='use'){
    const meat=k==='meat';
    text.append(el('b','',meat?'🍖 고기':`${USES[k].icon} ${USES[k].name}`),el('br'),el('small','',meat?'체력 35% 회복':USES[k].text));
    act('사용',()=>meat?eat():useItem(k));
    dropButtons(k,true,act);
  }else{
    const it=ITEMS[k],on=me[it.type]===k,title=el('b','',`${iconOf(k)} ${it.name}`);title.style.color=rarity(k);
    text.append(title,el('br'),el('small','',`${SLOTS[it.type][0]} · ${statText(k)}`));
    if(!on&&me[it.type])text.append(el('br'),el('small','',`착용 중: ${ITEMS[me[it.type]].name} (${statText(me[it.type])})`));
    act(on?'해제':'장착',()=>{me[it.type]=on?'':k;dirty=true});
    dropButtons(k,false,act);
  }
}

/* ---------- 상점 ---------- */
const STALL={x:HOME.x-112,y:HOME.y+40};
let shopTab='buy';
const spare=k=>(me.bag[k]||0)-(me[ITEMS[k].type]===k?1:0); // 착용 중인 1개는 팔지 않아요
function shopRow(icon,name,info,color,buttons){
  const row=el('div','row'),text=el('div','txt'),title=el('b','',`${icon} ${name}`);title.style.color=color;
  text.append(title,el('small','',info));row.append(text);
  for(const [label,fn,off] of buttons){const b=el('button','',label);b.disabled=!!off;b.onclick=()=>{fn();me.hp=Math.min(me.hp,maxHp());hud();shop()};row.append(b)}
  $('shopList').append(row);
}
function sold(gain){me.gold+=gain;keep()}
function buy(k){
  if(me.gold<SHOP[k].price||me.bag[k])return;
  if(!confirm(`${ITEMS[k].name}을(를) ${SHOP[k].price}원에 살까요?`))return;
  me.gold-=SHOP[k].price;me.bag[k]=1;me[ITEMS[k].type]=k;keep();
}
const bulk=()=>Object.keys(ITEMS).filter(k=>!SHOP[k]&&!Object.values(REGIONS).some(r=>r.trophy===k)&&spare(k)>0);
function shop(){
  const list=$('shopList'),top=list.scrollTop;list.textContent='';
  $('gold').textContent=`💰 ${me.gold.toLocaleString()}원`;
  $('tabBuy').classList.toggle('on',shopTab==='buy');$('tabSell').classList.toggle('on',shopTab==='sell');
  if(shopTab==='buy'){
    for(const k in SHOP){const own=!!me.bag[k],p=SHOP[k].price;
      shopRow(iconOf(k),ITEMS[k].name,`${statText(k)} · ✨${SHOP[k].power}`,'#e8590c',[[own?'보유 중':`${p.toLocaleString()}원`,()=>buy(k),own||me.gold<p]])}
    for(const k in SUPPLY)shopRow(USES[k].icon,USES[k].name,`${USES[k].text} · 보유 ${me.use[k]||0}`,'#4a2c12',
      [[`${SUPPLY[k]}원`,()=>{if(me.gold>=SUPPLY[k]){me.gold-=SUPPLY[k];me.use[k]=(me.use[k]||0)+1;keep()}},me.gold<SUPPLY[k]]]);
  }else{
    const spares=bulk(),total=spares.reduce((sum,k)=>sum+spare(k)*priceOf(k),0);
    if(spares.length){const b=el('button','wide',`안 쓰는 장비 모두 팔기 (+${total.toLocaleString()}원)`);
      b.onclick=()=>{if(!confirm('착용하지 않은 장비를 모두 팔까요?\n(보스 전리품과 상점 장비는 남겨요)'))return;for(const k of spares){const n=spare(k);me.bag[k]-=n;if(me.bag[k]<1)delete me.bag[k]}sold(total);hud();shop()};list.append(b)}
    if(me.meat)shopRow('🍖','고기',`${me.meat}개 · 개당 4원`,'#4a2c12',[['1개',()=>{me.meat--;sold(4)}],['전부',()=>{const n=me.meat;me.meat=0;sold(n*4)}]]);
    for(const k in USES)if(me.use[k]){const p=Math.round((SUPPLY[k]||20)/4);
      shopRow(USES[k].icon,USES[k].name,`${me.use[k]}개 · 개당 ${p}원`,'#4a2c12',[['1개',()=>{me.use[k]--;sold(p)}]])}
    for(const k in ITEMS)if(!SHOP[k]&&spare(k)>0)shopRow(iconOf(k),ITEMS[k].name,`${spare(k)}개 · 개당 ${priceOf(k)}원`,rarity(k),
      [['1개 팔기',()=>{me.bag[k]--;if(me.bag[k]<1)delete me.bag[k];sold(priceOf(k))}]]);
    if(!list.children.length)list.textContent='팔 수 있는 물건이 없어요. 사냥을 다녀오세요!';
  }
  list.scrollTop=top;
  $('shopModal').classList.remove('hide');
}
function openShop(){if(!me)return;shopTab='buy';target=dest=null;auto=false;$('auto').classList.remove('on');$('shopList').scrollTop=0;shop()}
$('shopBtn').onclick=openShop;
$('tabBuy').onclick=()=>{shopTab='buy';$('shopList').scrollTop=0;shop()};
$('tabSell').onclick=()=>{shopTab='sell';$('shopList').scrollTop=0;shop()};
$('shopClose').onclick=()=>$('shopModal').classList.add('hide');

/* ---------- 입력과 시작 ---------- */
// 터치: 살짝 누르면 그곳으로 이동/공격, 누른 채 끌면 그 방향으로 계속 이동
let press=null;
function stopAuto(){auto=false;$('auto').classList.remove('on')}
cv.addEventListener('pointerdown',e=>{
  if(!me||press)return;
  cv.setPointerCapture(e.pointerId);
  press={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,drag:false};
});
cv.addEventListener('pointermove',e=>{
  if(!press||e.pointerId!==press.id)return;
  const dx=e.clientX-press.x,dy=e.clientY-press.y,d=Math.hypot(dx,dy);
  if(d>14&&!press.drag){press.drag=true;stopAuto();target=dest=null}
  const k=d>40?40/d:1;press.dx=dx*k;press.dy=dy*k;
});
function release(e){
  if(!press||e.pointerId!==press.id)return;
  if(!press.drag&&e.type==='pointerup'){
    const p={x:cam.x+e.clientX/zoom,y:cam.y+e.clientY/zoom};
    if(map==='town'&&dist(hero,HOME)<HOME_R&&Math.hypot(p.x-STALL.x,p.y-STALL.y)<48){press=null;return openShop()}
    const hit=beasts.filter(b=>!b.dead&&Math.hypot(b.x-p.x,b.y-p.y)<BEASTS[b.type].size+22).sort((a,b)=>dist(a,p)-dist(b,p))[0];
    stopAuto();target=hit||null;dest=hit?null:p;
  }
  press=null;
}
cv.addEventListener('pointerup',release);
cv.addEventListener('pointercancel',release);
const MOVE={KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right'};
addEventListener('keydown',e=>{if(!me||!MOVE[e.code])return;keys[e.code]=true;stopAuto();e.preventDefault()});
addEventListener('keyup',e=>{delete keys[e.code]});
addEventListener('blur',()=>{for(const k in keys)delete keys[k];press=null});
$('auto').onclick=()=>{auto=!auto;target=dest=null;$('auto').classList.toggle('on',auto)};
$('eat').onclick=()=>{eat();hud()};
$('bag').onclick=()=>{picked=null;bag()};
$('rank').onclick=showRank;
const soundIcon=()=>{$('sound').textContent=Music.on?'🔊':'🔇'};
$('sound').onclick=()=>{Music.toggle();soundIcon();$('sound').blur()};
soundIcon();
addEventListener('visibilitychange',()=>{document.hidden?Music.stop():me&&Music.start()});
// 휴대폰에서 소리가 멈췄다면 다음 터치 때 다시 켜요
addEventListener('pointerup',()=>{if(me)Music.wake()});
$('rankClose').onclick=()=>$('rankModal').classList.add('hide');
$('close').onclick=()=>$('bagModal').classList.add('hide');
const closeMenu=()=>$('menuModal').classList.add('hide');
function quit(){me=null;location.reload()}
$('menu').onclick=()=>{$('menuMsg').textContent='';$('menuMusic').textContent=Music.on?'🔊 음악 끄기':'🔇 음악 켜기';$('menuModal').classList.remove('hide')};
$('resume').onclick=closeMenu;
$('menuMusic').onclick=()=>{Music.toggle();soundIcon();$('menuMusic').textContent=Music.on?'🔊 음악 끄기':'🔇 음악 켜기'};
$('saveNow').onclick=async()=>{$('menuMsg').textContent='저장 중...';$('menuMsg').textContent=await save()?'✅ 저장했어요':'⚠️ 이 기기에만 저장했어요'};
$('saveQuit').onclick=async()=>{
  $('menuMsg').textContent='저장 중...';
  const ok=await save();
  if(!ok&&cloud){$('menuMsg').textContent='⚠️ 온라인 저장에 실패했어요. 다시 눌러주세요';return}
  quit();
};
$('justQuit').onclick=()=>{
  if(!confirm('마지막 저장 이후의 진행은 사라져요. 그만할까요?'))return;
  store.del(draftKey(saveKey));quit();
};
addEventListener('pagehide',()=>{if(dirty)keep()});
$('home').onclick=()=>{auto=false;$('auto').classList.remove('on');target=null;dest={...HOME};log(map==='town'?'마을로 걸어가요':'귀환 관문으로 걸어가요')};
async function start(){
  Music.start(); // 버튼을 누른 순간에 시작해야 휴대폰에서 소리가 나요
  const id=$('id').value.trim();
  if(!/^[가-힣a-zA-Z0-9_]{2,10}$/.test(id)){$('loginMsg').textContent='한글, 영문, 숫자, _ 로 2~10자를 입력해주세요';return}
  const pw=$('pw').value;
  if(pw.length<4){$('loginMsg').textContent='비밀번호는 4자 이상 입력해주세요';return}
  $('start').disabled=true;$('loginMsg').textContent='불러오는 중...';
  try{me=await load(id,pw)}
  catch(e){
    $('start').disabled=false;
    $('loginMsg').textContent=e instanceof WrongPassword?'비밀번호가 달라요 (이미 있는 아이디예요)':'접속하지 못했어요. 다시 시도해주세요';
    return;
  }
  me.hp=Math.min(me.hp,maxHp());$('pw').value='';$('pw').blur();
  try{localStorage.setItem('stoneage-last',id)}catch(e){}
  $('id').blur();
  for(const el of ['login'])$(el).classList.add('hide');
  $('hud').classList.remove('hide');$('sound').classList.remove('hide');$('actions').classList.remove('hide');
  log(isNew?`환영해요, ${id}님! 마을 밖의 토끼부터 사냥해보세요`:`다시 오셨네요, ${id}님!`);
  if(restored)log('저장 안 된 진행을 불러왔어요. 메뉴에서 저장해주세요');
  if(isNew)save();else{$('sync').textContent=cloud?'☁️ 온라인 연결됨':'⚠️ 이 기기에만 저장돼요';if(cloud&&!restored)publishRank(me)}
}
$('start').onclick=start;
for(const el of ['id','pw'])$(el).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&!me&&!$('start').disabled)start()});
try{$('id').value=localStorage.getItem('stoneage-last')||''}catch(e){}
setInterval(()=>{if(dirty)keep()},5000);
addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)keep()});
addEventListener('resize',size);size();
let last=0;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000||0);last=now;
  if(me){if(!document.querySelector('.modal:not(.hide)'))update(dt);hud()}else time+=dt;
  draw();requestAnimationFrame(frame);
}
setMap('town');
requestAnimationFrame(frame);
