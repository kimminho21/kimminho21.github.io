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
let hiddenWait=0; // 히든 캐릭터가 다음에 나올 때까지
const CAVE_GATE={x:HOME.x,y:HOME.y+266}; // 마을 남쪽의 동굴 입구
let caveAsked=false;
const regionOf=()=>REGIONS[map]?map:null;
const statOf=b=>b.stat||BEASTS[b.type];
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
// 지역 상점의 고유 장비. 다른 유저가 그 땅을 차지하면 ★강화판이 들어와요
const ART={}; // 새 장비가 빌려 쓰는 그림
const special=k=>!!(RELICS[k]||SHOP[k]); // 한꺼번에 팔 때는 남겨 두는 귀한 장비
const priceOf=k=>ITEMS[k].set!==undefined?abyssPrice(k):k.startsWith('sp_')?200000:k.startsWith('myth_')?100000:k.startsWith('relic_')?20000:SHOP[k]?Math.round(SHOP[k].price/2):Math.round(worth(k)*3)+3; // 사냥 아이템을 팔 때 받는 값
const SPEED={windboot:45,straw:4,furboot:6,hideboot:8,wolfboot:14,boneboot:12,raptorboot:22,scaleboot:20}; // 이동속도 +%
const ICON={club:'🏏',axe:'🪓',spear:'🔱',blade:'🔪',fang:'⚔️',flower:'🌸',feather:'🪶',wolf:'🐺',skull:'💀',crown:'👑',
  thunder:'⚡',dragon:'🐲',crystal:'💎',foot:'🐾',kingfang:'🐺',shell:'🐚',wolftooth:'🦷',amber:'🔶',egg:'🥚',heart:'❤️'};
const iconOf=k=>{const it=ITEMS[k];
  if(it.fx){const s=el('span','fxi',ICON[k]);if(it.set!==undefined)s.style.filter=`drop-shadow(0 0 3px ${it.fx.glow}) drop-shadow(0 0 1px ${it.fx.c})`;return s}
  return it.type==='weapon'||it.type==='hat'?ICON[it.look]:it.type==='acc'?ICON[k]:it.type==='boots'?'👢':'👕'};
const rarity=k=>{const w=worth(k);return ITEMS[k].set!==undefined?(ITEMS[k].set===4?'#c8a850':ITEMS[k].fx.c):k.startsWith('sp_')?'#0a9ab0':k.startsWith('myth_')?'#8a2ad8':k.startsWith('relic_')?'#c98a00':w>=80?'#e8590c':w>=40?'#9c36b5':w>=18?'#1c7ed6':w>=8?'#2b8a3e':'#868e96'};
// 소모품
const U=(name,icon,text,effect)=>({name,icon,text,effect});
const priceOfUse=k=>k==='breaker'?5000:Math.round((SUPPLY[k]||20)/4);
const USES={
  berry:U('산딸기','🍓','체력 30 회복',{heal:30}),
  herb:U('약초','🌿','체력 40% 회복',{rate:.4}),
  bigmeat:U('왕고기','🍗','체력 모두 회복',{rate:1}),
  power:U('힘의 열매','🔴','60초 동안 힘 +30%',{buff:'str'}),
  shroom:U('단단 버섯','🍄','60초 동안 방어 +50%',{buff:'def'}),
  horn2:U('귀환 뿔피리','📯','바로 마을로 이동',{home:1}),
  breaker:U('층 돌파 부적','🧿','동굴에서 쓰면 지금 층을 바로 돌파 (전리품은 없어요)',{skip:1})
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

for(const [zone,key,name,type,a,d,hp,look,price,art,spd] of [
  ['forest','moonclaw','월광 발톱도끼','weapon',60,0,0,'axe',900,'claw'],
  ['forest','ranger','숲지기 망토','armor',5,22,90,'#2f6b34',700,''],
  ['jungle','beastspear','거수의 창','weapon',95,0,0,'spear',1800,'tusk'],
  ['jungle','marsh','늪지 장화','boots',5,16,110,'#2f8c7a',1200,'',24],
  ['snow','frost','서리 이빨검','weapon',125,0,0,'fang',2800,'fang'],
  ['snow','snowhat','설원 털모자','hat',18,26,220,'wolf',1800,'wolfhead'],
  ['volcano','lava','용암 대검','weapon',150,0,0,'fang',3800,'meteor'],
  ['volcano','magma','화산석 목걸이','acc',35,20,260,'',2600,'amber']
])for(const star of [false,true]){
  const k=star?key+'_x':key,x=v=>Math.round(v*(star?1.35:1));
  ITEMS[k]=E((star?'★ ':'')+name,type,x(a),x(d),x(hp),look);
  SHOP[k]={price:Math.round(price*(star?1.3:1)),zone,star,power:''};
  if(art)ART[k]=art;
  if(spd)SPEED[k]=x(spd);
  if(type==='acc')ICON[k]=star?'🌟':'📿';
}

/* ---------- 캐릭터 ---------- */
let me=null,cloud=false,dirty=false,restored=false,isNew=false,queue=Promise.resolve();
const need=lv=>lv>200?Math.round(need(200)*(lv/200)**2.2):Math.max(8,Math.round((Math.round(30*Math.pow(lv,1.7)))*(lv<50?.33:lv<100?1:3+(lv-100)*.09))); // 50레벨까지는 세 배 빨리, 100레벨부터는 점점 더 천천히 올라요
const gear=k=>Object.keys(SLOTS).reduce((sum,slot)=>sum+(ITEMS[me[slot]]?ITEMS[me[slot]][k]:0),0);
const buffs={str:0,def:0};
const PERK={}; // 장비의 특수 능력: crit, steal, guard, regen, xp, gold, might
const perk=name=>me?Object.keys(SLOTS).reduce((sum,slot)=>sum+(PERK[me[slot]]&&PERK[me[slot]][name]||0),0)+setPerk(name):0;
let setPerk=()=>0; // 세트 효과 (abyss.js)
const guard=()=>1-Math.min(.65,perk('guard')); // 받는 피해 배율
const LV_MAX=5000;
let lastLevelFx=-9;
const heroFx=(ev,x,y,o={})=>{if(procFx.length<24)procFx.push({ev,el:elemOf(me.weapon),x,y,size:1,...o})}; // 결정적인 순간의 큰 이펙트
function levelUp(){ // 쌓인 경험치만큼 올려요. 최고 레벨에서는 더 쌓이지 않아요
  let up=0;
  while(me.lv<LV_MAX&&me.xp>=need(me.lv)){me.xp-=need(me.lv);me.lv++;up++}
  if(me.lv>=LV_MAX)me.xp=0;
  if(up){const big=time-lastLevelFx>12;if(big){lastLevelFx=time;skillName={text:`LEVEL UP! Lv.${me.lv}`,color:'#ffd23f',t:1.5}}heroFx('level',hero.x,hero.y,{big})}
  return up;
}
const speed=()=>190*(1+(me&&SPEED[me.boots]||0)/100);
const lvBonus=lv=>1+Math.max(0,Math.min(200,lv)-100)*.002+Math.max(0,lv-200)*.0005; // 100부터 레벨마다 +0.2%, 200부터 +0.05%
const bonus=()=>(1+me.conq.length*.05)*lvBonus(me.lv); // 접수한 지역마다 힘과 체력 +5%, 100레벨부터는 레벨마다 +0.2%
const str=()=>Math.round((8+(me.lv-1)*3+gear('str'))*(buffs.str>0?1.3:1)*(typeof power==='object'&&power.rage>0?1.4:1)*(1+perk('might'))*bonus());
const def=()=>Math.round(gear('def')*(buffs.def>0?1.5:1));
// 방어력이 아무리 높아도 피해가 0이 되지는 않아요
const harm=(atk,mul=1)=>Math.max(1,Math.round(atk*atk/(atk+def()+1)*mul*guard()));
const healRate=()=>(map==='cave'?1/(1+floor/20):1)*(beasts.some(b=>b.hidden&&b.angry&&!b.dead)?.2:1); // 동굴은 깊을수록, 히든 캐릭터와 싸울 때는 더욱 회복이 안 돼요
const maxHp=()=>Math.round((100+(me.lv-1)*22+gear('hp'))*bonus());
const worth=key=>ITEMS[key]?ITEMS[key].str*2+ITEMS[key].def*2+ITEMS[key].hp/8+(SPEED[key]||0)/2:0;
const newPlayer=id=>({id,lv:1,xp:0,hp:100,meat:3,bag:{},use:{},weapon:'',armor:'',hat:'',acc:'',boots:'',conq:[],took:{},cave:0,king:0,gold:0,kills:0,beat:{},face:null,t:0}); // beat: 히든 캐릭터를 쓰러뜨린 횟수
// 동굴 기록은 왕을 쓰러뜨린 층(100층 단위)만 인정해요. 왕이 생기기 전의 기록에는 king 값이 없어요
const kingRec=d=>d&&Number.isFinite(d.king)&&d.king>0?Math.min(TOP_FLOOR,Math.floor(d.king/100)*100):0;
function clean(d,id){ // 저장 데이터가 깨져 있어도 안전하게
  const p=newPlayer(id),num=(v,min,dflt)=>Number.isFinite(v)&&v>=min?v:dflt;
  if(!d||typeof d!=='object')return p;
  p.lv=Math.min(LV_MAX,Math.floor(num(d.lv,1,1)));p.xp=num(d.xp,0,0);p.hp=num(d.hp,1,100);
  p.meat=Math.floor(num(d.meat,0,0));p.kills=Math.floor(num(d.kills,0,0));p.gold=Math.floor(num(d.gold,0,0));p.king=kingRec(d);p.cave=p.king;p.t=num(d.t,0,0);
  const past=Math.floor(num(d.pastCave,1,num(d.king,0,-1)<0?num(d.cave,0,0):0));if(past)p.pastCave=past; // 왕을 이기지 않고 세운 옛 기록은 따로 적어만 둬요
  p.conq=Object.keys(REGIONS).filter(k=>Array.isArray(d.conq)&&d.conq.includes(k));
  for(const k of p.conq){const t=d.took&&d.took[k];p.took[k]=num(t,1,1)}
  for(const k in d.bag||{})if(ITEMS[k])p.bag[k]=Math.floor(num(d.bag[k],1,1));
  for(const k in d.use||{})if(USES[k])p.use[k]=Math.floor(num(d.use[k],0,0));
  for(const slot in SLOTS)if(ITEMS[d[slot]]&&ITEMS[d[slot]].type===slot)p[slot]=d[slot];
  for(const k in HIDDEN)if(d.beat&&num(d.beat[k],1,0))p.beat[k]=Math.floor(d.beat[k]);
  p.face=faceOf(d.face);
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
const lookOf=p=>Object.fromEntries(Object.keys(SLOTS).map(k=>[k,p[k]||''])); // 왕좌에 앉은 모습에 써요
async function publishRank(p){
  const body=JSON.stringify({id:p.id,lv:p.lv,xp:Math.floor(p.xp),kills:p.kills,conq:p.conq.length,took:p.took,cave:p.cave,king:p.king,look:lookOf(p),face:faceOf(p.face)});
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
  rows=rows.map(r=>({...r,cave:kingRec(r)})).filter(r=>r.cave>0).sort((a,b)=>b.cave-a.cave||b.lv-a.lv);
  list.textContent=rows.length?'':'아직 동굴의 왕을 쓰러뜨린 사람이 없어요. 100층 왕을 이기고 첫 기록을 남겨보세요!';
  const mine=rows.findIndex(r=>r.id===me.id);
  rows.forEach((r,i)=>{
    if(i>=20&&i!==mine)return;
    const row=document.createElement('div'),a=document.createElement('span'),b=document.createElement('span');
    a.textContent=`${['🥇','🥈','🥉'][i]||i+1+'위'} ${r.id}`;
    b.textContent=`🕳️ ${Number(r.cave)}층 · Lv.${r.lv}`;
    if(i===mine)row.className='me';
    row.append(a,b);list.append(row);
  });
}

/* ---------- 세계 ---------- */
const hero={x:HOME.x,y:HOME.y,cd:0,face:1,walk:0,swing:0,combo:0,hurt:0,from:1};
let beasts=[],target=null,dest=null,auto=false,texts=[],logs=[],time=0;
let deco=[];
const worlds={};
function spawn(type,b={}){
  const s=BEASTS[type];let at=s.boss?REGIONS[s.zone]:null;
  while(!at){
    const a=rnd(0,Math.PI*2),r=rnd(...s.ring),p={x:HOME.x+Math.cos(a)*r,y:HOME.y+Math.sin(a)*r};
    if(s.zone?dist(p,REGIONS[s.zone])>330:dist(p,CAVE_GATE)>130)at=p;
  }
  // 가끔 정예 몬스터가 나와요: 더 크고 세고, 스킬을 쓰고, 보상도 네 배
  const elite=!s.boss&&!s.hidden&&Math.random()<(s.zone&&REGIONS[s.zone].space?.14:.06);b.stat=elite?{...s,name:'정예 '+s.name,hp:s.hp*4,atk:Math.round(s.atk*1.45),size:Math.round(s.size*1.3),elite:true}:undefined;
  const put=v=>elite?Object.assign(v,{hp:b.stat.hp,max:b.stat.hp,hard:false}):v;
  return put(Object.assign(b,{type,x:at.x,y:at.y,wx:at.x,wy:at.y,hp:s.hp,cd:0,angry:false,chase:false,back:false,ox:at.x,oy:at.y,dead:0,wt:0,face:1,slam:null,slamWait:4,hard:undefined,max:0}));
}
function makeWorld(key){
  if(key==='cave')return {beasts:[],left:0,deco:Array.from({length:150},(_,i)=>{const a=i*.42+rnd(0,.4),r=CAVE_R+rnd(45,330);return {x:HOME.x+Math.cos(a)*r,y:HOME.y+Math.sin(a)*r,k:'rock',s:rnd(1,2.6)}}).sort((a,b)=>a.y-b.y)};
  const list=[];
  for(const type in BEASTS)if((BEASTS[type].zone||'town')===key)for(let i=0;i<BEASTS[type].count;i++)list.push(spawn(type));
  const trees=Array.from({length:420},()=>({x:rnd(0,W),y:rnd(0,W),k:Math.random()<.45?'grass':Math.random()<.6?'tree':'rock',s:rnd(.7,1.3)}))
    .filter(d=>dist(d,HOME)>HOME_R+40&&(key==='town'?dist(d,CAVE_GATE)>115:dist(d,REGIONS[key])>170)).sort((a,b)=>a.y-b.y);
  return {beasts:list,deco:trees,left:0};
}
function setMap(key){
  for(const b of beasts)if(b.angry||b.back)calm(b);
  if(worlds[map])worlds[map].left=time;
  const w=worlds[key]||(worlds[key]=makeWorld(key)),away=w.left?time-w.left:0;
  for(const b of w.beasts){if(b.dead)b.dead=Math.max(.1,b.dead-away);b.x=b.wx=b.ox;b.y=b.wy=b.oy;b.back=false}
  for(const b of w.beasts)if(!b.dead){harden(b);b.hp=b.max}
  decoCache.clear();sprites.clear();
  for(let i=w.beasts.length-1;i>=0;i--)if(w.beasts[i].hidden||w.beasts[i].dread)w.beasts.splice(i,1);
  hiddenWait=3;
  map=key;beasts=w.beasts;deco=w.deco;groundReady=false;
  target=dest=null;texts=[];parts=[];rings=[];bolts=[];slashes=[];falls=[];shake=0;
}
// 지역마다 정해진 레벨이 되어야 들어갈 수 있어요 (지도에 적힌 첫 숫자)
const gateLv=key=>REGIONS[key]?parseInt(REGIONS[key].lv,10)||1:1,locked=key=>!!me&&me.lv<gateLv(key);
function enter(key){
  if(locked(key)){announce(`🔒 ${REGIONS[key].name}`,`레벨 ${gateLv(key)}부터 갈 수 있어요 (지금 Lv.${me.lv})`,'#ffb46a');banner.t=2.5;log(`🔒 레벨 ${gateLv(key)}부터 갈 수 있어요`);return false}
  const r=REGIONS[key];
  setMap(key);auto=false;$('auto').classList.remove('on');press=null;
  hero.x=HOME.x;hero.y=HOME.y+110;
  const o=ownerOf(key);
  announce(`${r.icon} ${r.name}`,contested(key)?`👑 ${o.id}님의 땅 · 몬스터가 더 강해요`:o?'👑 내가 차지한 땅':`권장 Lv.${r.lv} · 아직 주인이 없어요`,r.color);
  refreshLands();
}

function log(msg){logs.push({msg,t:3.5});if(logs.length>3)logs.shift();showLog()}
function showLog(){$('log').textContent='';for(const l of logs){const d=document.createElement('div');d.textContent=l.msg;$('log').append(d)}}
function float(x,y,msg,color){texts.push({x,y,msg,color,t:1})}

/* ---------- 동굴 도전: 끝없이 강해지는 공룡 ---------- */
const CAVE_R=420,CAVE_LINE=['raptor','saber','trike','wolfking','mammoth','raptor','trike','brachio','saber','trex'];
let floor=0,caveWait=0;
const TOP_FLOOR=3000,DOOM_FLOOR=300; // DOOM_FLOOR층부터는 맞으면 체력이 1 남는 초살 공격을 써요
// 층별 세기: 레벨 100에 좋은 상점 장비면 70층은 할 만하고 100층은 아슬아슬, 500층은 초월 장비가 있어야 해요
// 500층부터 3000층까지는 심연 세트를 단계마다 갖춰야 버틸 수 있어요
const floorHp=f=>{const g=Math.min(f,500);return Math.round((300+200*(g-1)+6*(g-1)**2)*(f>500?(f/500)**1.7:1)*(1+.3*Math.min(1,Math.max(0,f-100)/900))*(f%5?1:1.5))};
const floorAtk=f=>Math.round(24+7.4*(f-1)+1.6*Math.min(100,Math.max(0,f-40)));
// 심연 장비 한 벌의 힘·방어·체력 (단계 0~11)
const STR0=1500,DEF0=1900,HP0=26000;
const ABYSS_STR=t=>STR0*1.4**t,ABYSS_DEF=t=>DEF0*1.24**t,ABYSS_HP=t=>HP0*1.27**t;
function spawnFloor(){
  const king=kingAt(floor),type=king?king[1]:floorBeast(floor),base=BEASTS[type],a=rnd(Math.PI*1.2,Math.PI*1.8);
  const x=HOME.x+Math.cos(a)*300,y=HOME.y+Math.sin(a)*300;
  const stat=kingStat(floor,{name:floorTitle(floor)+base.name,lv:floor,hp:floorHp(floor),atk:floorAtk(floor),xp:Math.round(60*Math.pow(floor,1.5)*(1+Math.max(0,floor-100)/100)),
    speed:Math.min(170,90+floor*3),size:base.size,boss:floor%5===0}),hp=stat.hp;
  beasts=[{type,stat,x,y,wx:x,wy:y,ox:x,oy:y,hp,max:hp,hard:false,cd:1,angry:true,chase:true,back:false,dead:0,wt:0,face:1,slam:null,slamWait:3}];
  if(auto)target=beasts[0];
  announce(`🕳️ ${floor}층 / ${TOP_FLOOR}`,`${stat.boss?'👑 ':''}${stat.name} · 공격력 ${stat.atk.toLocaleString()}`,stat.boss?'#ff6b5a':'#ffd9a0');banner.t=1.8;
  if(king){announce(`👑 ${floor}층의 왕 · ${king[0]}`,`“${king[10]}” · 쓰러뜨려야 기록이 남아요`,king[8]);banner.t=3.5;beasts[0].say={text:king[10],t:4}}else caveHidden();
  if(floor===DOOM_FLOOR||floor===startFloor&&floor>DOOM_FLOOR)log('💀 보라색 원이 보이면 바로 피하세요. 맞으면 체력이 딱 1 남아요!');
}
let startFloor=1; // 도전을 시작한 층
function enterCave(from=1){
  startFloor=from;
  delete worlds.cave;setMap('cave');auto=false;$('auto').classList.remove('on');press=null;
  hero.x=HOME.x;hero.y=HOME.y+120;me.hp=maxHp();floor=from;caveWait=0;spawnFloor();
}
function nextFloor(wait){ // 다음 층으로. 마지막 층이면 정복
  beasts=[];target=null;
  if(floor>=TOP_FLOOR){me.hp=maxHp();goHome();announce('👑 동굴 완전 정복!!',`최후의 왕을 쓰러뜨리고 ${TOP_FLOOR}층을 정복했어요`,'#ffd23f');banner.t=8;return save()}
  floor++;caveWait=wait;save();
}
function breakFloor(){ // 층 돌파 부적: 싸우지 않고 지금 층을 넘어가요
  const b=beasts.find(x=>!x.dead);
  burst(b.x,b.y,'#7ff4ff',50,320);ring(b.x,b.y+10,'#7ff4ff');shake=10;
  announce(`🧿 ${floor}층 돌파!`,'부적의 힘으로 층을 뛰어넘었어요','#7ff4ff');
  nextFloor(1.5);
}
function clearFloor(b){
  const reward=floor*30*jackpot(b),xp=b.stat.xp;
  if(b.hidden)log(`🏆 ${b.stat.name} 격파! “${HIDDEN[b.type].lose}”`);
  me.kills++;me.gold+=reward*(b.hidden?5:1);me.xp+=xp;float(b.x,b.y-30,`+${reward*(b.hidden?5:1)}원`,'#ffe45c');
  if(levelUp())log(`🎉 레벨 ${me.lv}!`);
  if(floor%5===0)gain('bigmeat');
  if(b.stat.king)crownKing(floor);me.hp=Math.min(maxHp(),me.hp+maxHp()*.3);
  // 유물: 동굴 히든 캐릭터는 잘 주고, 일반 층은 5층 단위만 조금
  rollRelic(b.hidden?(HIDDEN[b.type].boss?.35:.12):floor%5===0?.02:.003);
  rollAbyss(floor,floor%5===0,b.hidden);rollMyth(floor,floor%5===0,b.hidden);if(b.hidden)rollSupreme(b.type);
  if(b.hidden)rollBreaker(b.type);
  b.dead=99;nextFloor(b.hidden?2.5:1.5);
}

function gain(item){
  if(item==='meat'){me.meat++;return}
  if(USES[item]){me.use[item]=(me.use[item]||0)+1;log(`${USES[item].icon} ${USES[item].name} 획득`);return}
  const had=me.bag[item];me.bag[item]=(had||0)+1;
  const it=ITEMS[item];log(`✨ ${it.name} 획득!`);
  if(!had&&me[it.type]!==item)offer(item); // 갈아입을지는 직접 골라요
}
// 어그로를 푼 짐승은 원래 살던 곳으로 돌아가요
let others=[]; // 다른 유저들의 기록
async function refreshLands(){
  try{others=Object.values(await request('ranks')||{}).filter(r=>r&&/^[가-힣a-zA-Z0-9_]{2,10}$/.test(r.id))}catch(e){return}
  if(me)for(const b of beasts)if(!b.angry&&!b.dead)harden(b);
}
function ownerOf(key){ // 가장 최근에 보스를 쓰러뜨린 사람이 주인
  let best=null;
  for(const r of others){const t=r.took&&r.took[key];if(r.id!==me.id&&Number.isFinite(t)&&t<Date.now()+600000&&(!best||t>best.t))best={id:r.id,t}}
  const mine=me.took[key];
  return mine&&(!best||mine>=best.t)?{id:me.id,t:mine}:best;
}
const contested=key=>{const o=me&&ownerOf(key);return !!o&&o.id!==me.id};
function harden(b){
  if(b.stat)return; // 남의 땅에서는 짐승이 조금 더 세요
  const s=BEASTS[b.type],hard=!!(s.zone&&contested(s.zone));
  if(b.hard===hard&&b.max)return;
  b.hard=hard;b.max=b.hp=Math.round(s.hp*(hard?1.25:1));
}
function calm(b){if(b.chase){b.wx=b.ox;b.wy=b.oy;b.wt=25;b.back=true}b.angry=b.chase=false;b.slam=null;b.hp=b.max}
function goHome(){
  if(map!=='town')setMap('town');
  hero.x=HOME.x;hero.y=HOME.y;target=dest=null;auto=false;$('auto').classList.remove('on');
  for(const b of beasts)if(b.angry)calm(b);
}
function useItem(k){
  const e=USES[k].effect;
  if(e.skip){
    if(map==='cave'&&kingAt(floor))return log('👑 왕에게는 부적이 통하지 않아요. 직접 쓰러뜨려야 해요!');
    if(map!=='cave')return log('🧿 동굴 안에서만 쓸 수 있어요');
    if(!beasts.some(b=>!b.dead))return log('🧿 몬스터가 나타나면 쓸 수 있어요');
    if(startFloor>1&&floor===startFloor)return log('🧿 시작한 층은 직접 이겨야 해요');
  }
  if(!me.use[k])return;
  if((e.heal||e.rate)&&me.hp>=maxHp())return log('배가 불러요');
  me.use[k]--;dirty=true;
  if(e.heal)me.hp=Math.min(maxHp(),me.hp+e.heal);
  if(e.rate)me.hp=Math.min(maxHp(),me.hp+maxHp()*e.rate);
  if(e.buff)buffs[e.buff]=60;
  if(e.skip)breakFloor();
  if(e.home)goHome();
  log(`${USES[k].icon} ${USES[k].name} 사용`);
}
function kill(b){
  affixFire('acc',beasts.filter(x=>x!==b&&!x.dead&&x.hp>0&&dist(x,b)<230).sort((p,q)=>dist(p,b)-dist(q,b))[0]);
  const kh=trait('killheal');if(kh)healBy(kh*(map==='cave'?1/(1+floor/300):1));
  if(map==='cave'){burst(b.x,b.y,'#f4e3c1',24,180);return clearFloor(b)}
  if(b.hidden)return beatHidden(b);
  if(b.dread)return beatDread(b);
  const s=BEASTS[b.type];
  b.dead=s.boss?120:b.type==='trike'?20:7;b.slam=null;target=null;
  burst(b.x,b.y,'#f4e3c1',18,150);
  const el=b.stat&&b.stat.elite?4:1;if(el>1){me.gold+=R(s.lv*60);log(`💠 정예 몬스터 격파! +${(s.lv*60).toLocaleString()}원`)}
  const xp=Math.round(el*spaceXp(s,s.xp)*((me.hat==='dragoncrown'?1.3:1)+perk('xp'))*(b.hard?1.25:1));
  if(REGIONS[s.zone]&&REGIONS[s.zone].country){const rich=REGIONS[s.zone].space?16:1,gold=Math.round((s.boss?s.lv*100:s.lv*1.5)*rich*(1+perk('gold')));me.gold+=gold;float(b.x,b.y-46,`+${gold}원`,'#ffe45c')}
  me.kills++;me.xp+=xp;float(b.x,b.y-30,'+'+(xp>99999?short(xp):xp)+' EXP','#8fe3ff');
  for(const [item,p] of DROPS[b.type])if(Math.random()<p*(el>1?2.5:1))gain(item);
  if(levelUp()){ring(hero.x,hero.y+14,'#ffe45c');burst(hero.x,hero.y-20,'#ffe45c',30,190);me.hp=maxHp();log(`🎉 레벨 ${me.lv}! 힘과 체력이 늘었어요`);keep()}
  dirty=true;
  if(REGIONS[s.zone]&&REGIONS[s.zone].space)rollSpace(s.zone,s.boss,el>1);
  if(s.boss){bossLift(s.zone);conquer(s.zone)}
}
// 맵 보스를 쓰러뜨리면 그 맵 상한 레벨까지 한번에 올라가요. 이미 더 높으면 그대로예요
function bossLift(key){
  const r=REGIONS[key],cap=r&&r.lv?Math.min(LV_MAX,parseInt(String(r.lv).split('~')[1],10)||0):0;
  if(!cap||me.lv>=cap)return;
  const from=me.lv;me.lv=cap;me.hp=maxHp();
  log(`👑 ${r.name} 보스 격파! 레벨 ${from} → ${cap}`);
  ring(hero.x,hero.y+14,'#ffe45c');burst(hero.x,hero.y-20,'#ffe45c',40,220);keep();dirty=true;
}
let banner=null; // 화면 가운데 큰 알림
const announce=(title,sub,color)=>{banner={title,sub,color,t:4}};
function conquer(key){
  const r=REGIONS[key],prev=ownerOf(key),taken=prev&&prev.id!==me.id,first=!me.conq.includes(key);
  if(!me.bag[r.trophy])gain(r.trophy);
  me.took[key]=Date.now();
  if(first){me.conq.push(key);me.hp=maxHp()}
  for(const b of beasts)if(!b.angry&&!b.dead)harden(b);
  save();
  if(!first&&!taken)return log(`${BEASTS[r.boss].name}을(를) 다시 쓰러뜨렸어요`);
  const all=first&&me.conq.length===Object.keys(REGIONS).length;
  announce(all?'👑 슬애기 세계의 지배자!':taken?`⚔️ ${r.name} 탈환!`:`🚩 ${r.name} 접수!`,
    taken?`${prev.id}님에게서 빼앗았어요`:all?'모든 지역을 정복했어요':`힘·체력 +5% (${me.conq.length}/${Object.keys(REGIONS).length})`,all?'#ffd23f':r.color);
  for(let i=0;i<3;i++)burst(hero.x+rnd(-60,60),hero.y-rnd(20,80),['#ffd23f','#ff6b5a','#7fd8ff'][i],25,240);
}
let reviveAt=0,bolts=[];
/* ---------- 타격 연출 ---------- */
const SWING=.46,STRIKE=.4; // 휘두르는 시간, 짐승이 덮치는 시간
let slashes=[],falls=[],shake=0;
const slashColor=()=>me.weapon.startsWith('relic')?'255,200,60':me.weapon==='thunder'?'255,240,110':me.weapon==='meteor'?'130,220,255':me.weapon==='fang'||me.weapon.startsWith('lava')?'255,130,60':'255,250,235';
function hurtHero(b,dmg){
  hero.hurt=.45;hero.from=b.x>=hero.x?1:-1;shake=Math.max(shake,b.hidden||statOf(b).boss?7:4);
  slashes.push({x:hero.x,y:hero.y-16,t:.3,life:.3,claw:true,dir:-hero.from,size:Math.min(1.6,.8+statOf(b).size/80)});
  burst(hero.x+hero.from*6,hero.y-14,'#d8332a',9,150);affixFire('armor',b);
}
function strikeFx(b,big){
  const z=statOf(b).size,dir=b.x>=hero.x?1:-1;
  slashes.push({x:b.x-dir*z*.3,y:b.y-z*.25+rnd(-8,8),t:.32,life:.24,dir,style:hero.combo%3,color:slashColor(),size:(big?1.7:1)*Math.min(1.5,.75+z/90)});
  for(let i=0;i<(big?14:7);i++)parts.push({x:b.x-dir*z*.3,y:b.y-z*.2,vx:dir*rnd(40,230),vy:rnd(-170,40),t:rnd(.2,.5),r:rnd(1,2.6),color:i%3?'#fff1a8':'#ffb13d'});
  if(big)shake=Math.max(shake,6);
}
function fall(b){heroFx('kill',b.x,b.y,{size:statOf(b).size,boss:!!(statOf(b).boss||b.hidden)});falls.push({type:b.type,x:b.x,y:b.y,face:b.face,size:statOf(b).size,dir:b.x>=hero.x?1:-1,t:1.1,f:0})}
function faint(){
  if(me.armor==='phoenix'&&time>=reviveAt){
    reviveAt=time+180;me.hp=maxHp();dirty=true;ring(hero.x,hero.y+14,'#ff7a2a');burst(hero.x,hero.y-20,'#ffb02a',40,240);
    return log('🔥 불사조의 힘으로 되살아났어요!');
  }
  if(map==='cave'){
    me.hp=maxHp();goHome();announce('🕳️ 도전 종료',`${floor>startFloor?`${floor-1}층까지 돌파`:`${floor}층에서 쓰러졌어요`} · 내 기록 ${me.cave}층 · 다음 기록은 ${nextKing(Math.max(floor,me.cave+1))}층의 왕`,'#ffd9a0');return save();
  }
  me.xp=Math.floor(me.xp*.9);me.hp=maxHp();goHome();
  log('💫 기절해서 마을로 돌아왔어요 (경험치 -10%)');keep();
}
function eat(){
  if(me.meat<1)return log('고기가 없어요. 사냥해서 얻어보세요');
  if(me.hp>=maxHp())return log('배가 불러요');
  me.meat--;me.hp=Math.min(maxHp(),me.hp+Math.max(40,maxHp()*.35));dirty=true;
}
const PACE=.33; // 모두의 이동 속도 배율. 느리게 하려면 줄이고 빠르게 하려면 늘려요
function moveTo(o,x,y,speed,dt){
  const dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy);
  if(d<1)return false;
  const step=Math.min(d,speed*PACE*dt);
  o.x=Math.max(20,Math.min(W-20,o.x+dx/d*step));o.y=Math.max(20,Math.min(W-20,o.y+dy/d*step));
  if(Math.abs(dx)>2)o.face=dx>0?1:-1;
  return true;
}
const keys={};
// 나보다 레벨이 너무 높은지. 우주에서는 레벨 폭이 넓어서 그 행성 폭의 40%까지는 싸울 만해요
const tooHigh=b=>BEASTS[b.type].lv>me.lv+(REGIONS[map]&&REGIONS[map].space?spaceGap(map)*.4+20:0);
function attack(b){
  const bolt=me.weapon==='thunder'&&Math.random()<.25;
  const crit=Math.random()<Math.min(.8,.05+perk('crit')); // 치명타는 200% 피해. 누구나 기본 5%
  const dmg=Math.round(str()*rnd(.85,1.2)*(bolt?3:crit?2+trait('critdmg'):1)*outMul(b)),dealt=quirkIn(b,dmg);
  // 연속 공격: 2.4초 안에 이어 때리면 쌓여요
  hero.chain=time-(hero.chainT??-9)<2.4?(hero.chain||0)+1:1;hero.chainT=time;
  if([10,25,50,100].includes(hero.chain)||hero.chain>100&&hero.chain%100===0)heroFx('combo',hero.x,hero.y,{n:hero.chain});
  if(crit||bolt)heroFx('crit',b.x,b.y);
  if(crit){ring(b.x,b.y+10,'#ffd23f');burst(b.x,b.y-10,'#ffd23f',22,240)}
  if(bolt){bolts.push({x:b.x,y:b.y,t:.25});ring(b.x,b.y+10,'#fff36a');burst(b.x,b.y-10,'#fff36a',18,220)}
  if(!b.chase&&(b.hidden||statOf(b).boss||tooHigh(b))&&statOf(b).lv>me.lv){b.chase=true;log(`😡 ${BEASTS[b.type].name}의 어그로! 마을까지 따라와요`)}
  const steal=perk('steal');if(steal&&me.hp<maxHp()){const h=maxHp()*steal*(map==='cave'?1/(1+floor/80):1)*(b.hidden?.4:1);me.hp=Math.min(maxHp(),me.hp+h);float(hero.x+rnd(-14,14),hero.y-24,'+'+Math.max(1,Math.round(h)).toLocaleString(),'#7dff9a')} // 때릴 때마다 체력 회복
  b.hp-=dealt;b.angry=true;hero.cd=.7;hero.swing=SWING;hero.combo++;hero.big=bolt||crit||b.hp<=0;hero.face=b.x>=hero.x?1:-1;
  strikeFx(b,bolt||crit||b.hp<=0);
  float(b.x,b.y-statOf(b).size,dealt||'회피!',!dealt?'#9fe8ff':crit?'#ffd23f':'#fff');if(crit)float(b.x,b.y-statOf(b).size-34,'💥 치명타!','#ffb020');
  b.hit=.3;onStrike(b,crit);
  if(b.hp>0&&(weaponSkill(b)||weaponProc(b)||crit&&affixFire('hat',b)||affixFire('weapon',b)))hero.big=true;
  if(b.hp<=0&&!reborn(b)){fall(b);kill(b)}
}
let lastRegion=null;
function update(dt){
  if(banner&&(banner.t-=dt)<=0)banner=null;
  time+=dt;hero.cd-=dt;hero.swing-=dt;hero.hurt-=dt;buffs.str-=dt;buffs.def-=dt;
  const held=new Set(Object.keys(keys).map(c=>MOVE[c]));
  let kx=(held.has('right')?1:0)-(held.has('left')?1:0),ky=(held.has('down')?1:0)-(held.has('up')?1:0);
  if(press&&press.drag){kx=press.dx/40;ky=press.dy/40}
  let moving=false;
  if(kx||ky){
    hero.manual=time;
    const len=Math.max(1,Math.hypot(kx,ky));
    target=dest=null;moving=moveTo(hero,hero.x+kx/len*50,hero.y+ky/len*50,speed(),dt);
    // 직접 움직일 때도 가까이 있는 덤비는 동물은 때려요
    const near=beasts.find(b=>!b.dead&&b.angry&&dist(b,hero)<statOf(b).size+30);
    if(near&&hero.cd<=0)attack(near);
  }else{
    if(auto&&!target&&!dest){
      if(me.hp<maxHp()*.4&&me.meat)eat();
      // 내 레벨에서 상대할 만한 가장 가까운 사냥감
      target=beasts.filter(b=>!b.dead&&(map==='cave'||!b.hidden&&!b.dread&&!BEASTS[b.type].boss&&!tooHigh(b))).sort((a,b)=>dist(a,hero)-dist(b,hero))[0]||null;
    }
    if(auto&&me.hp<maxHp()*.35){if(me.meat)eat();else if(map!=='cave'){target=null;dest={...HOME}}}
    if(target){
      const reach=statOf(target).size+26;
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
  // 동굴 입구에 들어서면 도전할지 물어봐요. 한 번 물으면 벗어날 때까지 다시 묻지 않아요
  if(map==='town'){
    const d=dist(hero,CAVE_GATE);
    if(d>80)caveAsked=false;
    else if(d<46&&!caveAsked&&!auto&&!target){
      caveAsked=true;dest=null;press=null;for(const c in keys)delete keys[c];
      $('menuCave').onclick();if(map==='cave')return;
    }
  }
  // 관문을 밟으면 이동해요 (사냥감을 쫓는 중에는 지나쳐요)
  if(!target){
    if(map!=='town'&&map!=='cave'&&dist(hero,HOME)<50){press=null;goHome();return log('🏕️ 마을로 돌아왔어요')}
  }
  const here=regionOf(hero);
  if(here!==lastRegion){lastRegion=here;if(here){const r=REGIONS[here];log(`${r.icon} ${r.name} (권장 Lv.${r.lv})${me.conq.includes(here)?' · 접수한 땅':''}`)}}
  const safe=map==='town'&&dist(hero,HOME)<HOME_R;
  bolts=bolts.filter(q=>(q.t-=dt)>0);
  if(me.acc==='crystal'&&me.hp<maxHp())me.hp=Math.min(maxHp(),me.hp+maxHp()*.02*dt);
  const regen=perk('regen');if(regen&&me.hp<maxHp())me.hp=Math.min(maxHp(),me.hp+maxHp()*regen*healRate()*dt);
  if(safe&&me.hp<maxHp())me.hp=Math.min(maxHp(),me.hp+maxHp()*.25*dt);
  if(map==='cave'){ // 동굴 벽 밖으로는 못 나가요
    const d=dist(hero,HOME);if(d>CAVE_R){hero.x=HOME.x+(hero.x-HOME.x)*CAVE_R/d;hero.y=HOME.y+(hero.y-HOME.y)*CAVE_R/d}
    if(caveWait>0&&(caveWait-=dt)<=0)spawnFloor();
  }
  for(const b of beasts){
    const s=statOf(b);
    if(b.dead){b.dead=Math.max(0,b.dead-dt);if(!b.dead){spawn(b.type,b);harden(b)}continue}
    b.cd-=dt;b.hit=Math.max(0,(b.hit||0)-dt);b.strike=Math.max(0,(b.strike||0)-dt);
    if(!b.dread&&b.angry&&(safe||(!b.chase&&dist(b,hero)>(s.boss?460:380))))calm(b);
    if(!b.angry)b.slam=null;
    if(b.stun>0){b.stun-=dt;continue} // 얼거나 기절해서 움직이지 못해요
    if(b.slam){ // 힘을 모으는 동안은 움직이지 않아요
      if(b.dread&&auto&&b.slam.t>.3&&time-(hero.manual??-9)>1.2){b.slam.x=hero.x;b.slam.y=hero.y} // 손을 놓고 있으면 원이 따라와요
      if((b.slam.t-=dt)<=0){
        const {x,y,r,doom}=b.slam;b.slam=null;
        if(b.dread){if(dreadSlam(b,x,y,r)){dreadWin(b);break}continue}
        if(doom){
          ring(x,y,'#c040ff');burst(x,y,'#c040ff',46,340);shake=Math.max(shake,16);b.strike=STRIKE;
          if(Math.hypot(hero.x-x,hero.y-y)<r&&Math.random()<perk('ward'))float(hero.x,hero.y-46,'🛡️ 세트의 힘으로 막았어요!','#ffe27a');
          else if(Math.hypot(hero.x-x,hero.y-y)<r){const lost=Math.max(0,Math.ceil(me.hp-1));me.hp=Math.min(me.hp,1);float(hero.x,hero.y-46,'💀 초살 -'+lost.toLocaleString(),'#e08aff');dirty=true;hurtHero(b,lost);log('💀 초살 공격! 체력이 딱 1 남았어요. 고기를 먹어요!')}
          else{float(hero.x,hero.y-46,'회피!','#8affc0')}
          continue;
        }
        ring(x,y,'#ff5a2a');burst(x,y,'#caa27a',30,260);
        if(Math.hypot(hero.x-x,hero.y-y)<r){const dmg=takeHit(b,harm(s.atk*(b.hard?2.15:1.8)));me.hp-=dmg;float(hero.x,hero.y-40,'-'+dmg,'#ff5a4a');dirty=true;hurtHero(b,dmg);if(me.hp<=0){faint();break}}
        shake=Math.max(shake,9);b.strike=STRIKE;
      }
      continue;
    }
    if(map==='cave'&&floor>=DOOM_FLOOR&&(b.doomWait=(b.doomWait??4)-dt)<=0){b.doomWait=floor>=1500?6.5:floor>=1000?7.5:9;b.slam={x:hero.x,y:hero.y,r:75,t:2,d:2,doom:true};float(b.x,b.y-90,'💀 초살 공격!','#e08aff');continue}
    if(b.dread&&dist(b,hero)<420&&(b.dw-=dt)<=0){b.dw=3.6;b.slam={x:hero.x,y:hero.y,r:75,t:1.9,d:1.9};float(b.x,b.y-90,'🔨','#ff4050');continue}
    if(!b.dread&&b.angry&&(s.boss||s.elite)&&dist(b,hero)<400&&(b.slamWait-=dt)<=0){b.slamWait=6;b.slam={x:hero.x,y:hero.y,r:60,t:1.6,d:1.6};continue}
    if(b.angry){
      if(dist(b,hero)>s.size+24)moveTo(b,hero.x,hero.y,b.chase?Math.max(150,s.speed):s.speed,dt); // 쫓을 땐 더 빨라요
      else if(b.cd<=0){
        // 보통 몬스터도 네 번에 한 번쯤은 자기 기술을 써요
        const cast=!b.dread&&Math.random()<(s.boss||s.elite?.34:s.zone&&REGIONS[s.zone].space?.36:.24);if(cast)b.cast=(b.cast||0)+1;
        const dmg=takeHit(b,harm(s.atk*(b.hard?1.2:1)*(cast?1.25:1),rnd(.85,1.15)));
        me.hp-=dmg;b.cd=1.2*(b.hidden?quirkCd(b):1);b.strike=STRIKE;b.face=hero.x>=b.x?1:-1;hurtHero(b,dmg);float(hero.x,hero.y-40,'-'+dmg,'#ff5a4a');dirty=true;
        if(me.hp<=0){if(b.dread)dreadWin(b);else faint();break}
      }
    }else{
      if(b.back){b.wt-=dt;if(!moveTo(b,b.ox,b.oy,s.speed,dt)||b.wt<=0){b.back=false;b.wt=0}}
      else if(s.boss&&!b.hidden)moveTo(b,REGIONS[s.zone].x,REGIONS[s.zone].y,s.speed*.6,dt);
      else if((b.wt-=dt)<=0){b.wt=rnd(1.5,4);const go=Math.random()<.6,a=(b.wa=(b.wa??rnd(0,6.28))+rnd(-1.1,1.1)),d=rnd(50,120);b.wx=go?b.x+Math.cos(a)*d:b.x;b.wy=go?b.y+Math.sin(a)*d:b.y}
      if((!s.boss||b.hidden)&&dist({x:b.wx,y:b.wy},HOME)>HOME_R+60&&(map!=='town'||dist({x:b.wx,y:b.wy},CAVE_GATE)>100))moveTo(b,b.wx,b.wy,s.speed*.4,dt);
    }
  }
  // 몰려드는 몬스터끼리 겹치지 않게 서로 살짝 비켜서요
  const crowd=beasts.filter(b=>!b.dead&&b.angry&&!b.slam);
  for(let i=0;i<crowd.length;i++)for(let j=i+1;j<crowd.length;j++){const a=crowd[i],c=crowd[j],dx=c.x-a.x||.1,dy=c.y-a.y||.1,l=Math.hypot(dx,dy),need=(statOf(a).size+statOf(c).size)*.62;if(l<need){const k=Math.min(1,dt*4)*(need-l)*.5/l;a.x-=dx*k;a.y-=dy*k;c.x+=dx*k;c.y+=dy*k}}
  fx(dt);
  hiddenTick(dt);dreadTick(dt);procTick(dt);traitTick(dt);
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
let ink=2; // 외곽선 굵기
function edge(){g.lineWidth=ink;g.strokeStyle=LINE;g.stroke()}
function oval(x,y,rx,ry,fill,rot=0){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fillStyle=paint(fill,y-ry,y+ry);g.fill();edge()}
function poly(pts,fill){
  const ys=pts.map(p=>p[1]);
  g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=paint(fill,Math.min(...ys),Math.max(...ys));g.fill();edge();
}
function dot(x,y,r=2.6){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#22140a';g.fill();g.beginPath();g.arc(x+r*.32,y-r*.35,r*.42,0,7);g.fillStyle='#fff';g.fill()}
function blob(x,y,rx,ry,color){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=color;g.fill()}
function shadow(x,y,r){g.drawImage(soften,x-r*1.2,y-r*.48,r*2.4,r*.96)}
function label(text,x,y,color='#fff',size=12){g.font=`bold ${size}px system-ui`;g.textAlign='center';g.lineWidth=3.5;g.strokeStyle='#2a1707cc';g.strokeText(text,x,y);g.fillStyle=color;g.fillText(text,x,y)}

// 바닥은 처음에 한 번만 그려 두고 다시 써요. 멀어질수록 숲 → 황야 → 화산지대
// 그림을 미리 그려 두고 빛, 질감, 테두리 빛, 그림자를 입혀요
function sheet(w,h){const q=document.createElement('canvas');q.width=Math.ceil(w);q.height=Math.ceil(h);return q}
function tile(n,paintTile){const q=sheet(n,n);paintTile(q.getContext('2d'),n);return q}
const TEX={
  grain:tile(256,(c,n)=>{for(let i=0;i<9000;i++){c.fillStyle=Math.random()<.5?'#00000024':'#ffffff14';c.fillRect(rnd(0,n),rnd(0,n),rnd(1,2.5),rnd(1,2.5))}}),
  scale:tile(64,c=>{for(let y=0;y<=64;y+=8)for(let x=0;x<=64;x+=10){const ox=x+(y%16?5:0);c.lineWidth=1.4;c.strokeStyle='#00000055';c.beginPath();c.arc(ox,y,5,.2,2.9);c.stroke();c.strokeStyle='#ffffff30';c.beginPath();c.arc(ox,y+1.6,5,.5,2.6);c.stroke()}}),
  fur:tile(96,(c,n)=>{c.lineCap='round';for(let i=0;i<620;i++){const x=rnd(0,n),y=rnd(0,n);c.lineWidth=rnd(.6,1.4);c.strokeStyle=i%2?'#00000050':'#ffffff38';c.beginPath();c.moveTo(x,y);c.lineTo(x-rnd(3,8),y+rnd(1,5));c.stroke()}})
};
let work=[];
const buffer=(i,w,h)=>{const q=work[i]||(work[i]=sheet(w,h));if(q.width<w||q.height<h){q.width=Math.ceil(w);q.height=Math.ceil(h)}const c=q.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,q.width,q.height);return c};
function finish(q,px,texture,rimColor){
  const c=q.getContext('2d'),w=q.width,h=q.height;c.setTransform(1,0,0,1,0,0);
  // 1) 위에서 비추는 빛
  c.globalCompositeOperation='source-atop';
  const light=c.createLinearGradient(w*.65,0,w*.35,h);
  light.addColorStop(.1,'rgba(255,236,200,.22)');light.addColorStop(.5,'rgba(255,230,200,0)');light.addColorStop(.92,'rgba(5,5,25,.5)');
  c.fillStyle=light;c.fillRect(0,0,w,h);
  // 2) 비늘, 털 같은 질감
  if(texture){const p=c.createPattern(texture,'repeat');c.save();c.scale(px/2.4,px/2.4);c.fillStyle=p;c.fillRect(0,0,w*2.4/px,h*2.4/px);c.restore()}
  // 3) 가장자리를 따라 흐르는 빛
  const r=buffer(0,w,h);r.drawImage(q,0,0);r.globalCompositeOperation='source-in';r.fillStyle=rimColor;r.fillRect(0,0,w,h);
  r.globalCompositeOperation='destination-out';r.drawImage(q,-px*1.6,px*1.8);
  c.globalAlpha=.6;c.drawImage(r.canvas,0,0,w,h,0,0,w,h);c.globalAlpha=1;c.globalCompositeOperation='source-over';
}
const soften=tile(128,c=>{const gr=c.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#000a');gr.addColorStop(.6,'#0005');gr.addColorStop(1,'#0000');c.fillStyle=gr;c.fillRect(0,0,128,128)});
const GS=1,ground=document.createElement('canvas');
let groundReady=false;
function makeGround(){
  ground.width=ground.height=W*GS;
  const c=ground.getContext('2d');c.scale(GS,GS);
  const town=map==='town';
  const BASE={town:['#56703c','#3c5232'],forest:['#24422a','#0f2414'],jungle:['#1d4a3e','#0a2a28'],snow:['#8da0b8','#5f728c'],volcano:['#4a241b','#250e0a'],cave:['#3a3038','#0c090e']};
  const land=typeof AT==='object'?AT[map]:null;if(land)BASE[map]=land.ground;
  const rad=c.createRadialGradient(HOME.x,HOME.y,100,HOME.x,HOME.y,1500);
  rad.addColorStop(0,BASE[map][0]);rad.addColorStop(1,BASE[map][1]);
  c.fillStyle=rad;c.fillRect(0,0,W,W);
  const spot=(x,y,rx,ry,color,rot=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fillStyle=color;c.fill()};
  // 부드러운 얼룩 (흙, 이끼, 눈더미)
  const PATCH={town:['120,150,70','40,62,30','130,100,62'],forest:['50,100,46','4,18,8','90,70,34'],jungle:['40,130,104','2,26,28','80,92,44'],
    snow:['236,246,255','84,108,140','190,210,232'],volcano:['130,56,30','14,6,5','90,70,62'],cave:['110,90,104','6,4,10','80,70,74']}[map]||land.patch;
  const soft=PATCH.map(rgb=>{const q=sheet(128,128),x=q.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);
    gr.addColorStop(0,`rgba(${rgb},.55)`);gr.addColorStop(.6,`rgba(${rgb},.25)`);gr.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=gr;x.fillRect(0,0,128,128);return q});
  for(let i=0;i<1300;i++){const r=rnd(40,150);c.drawImage(soft[i%3],rnd(-r,W),rnd(-r,W),r*2,r*rnd(.9,1.6))}
  c.fillStyle=c.createPattern(TEX.grain,'repeat');c.fillRect(0,0,W,W);
  if(map==='jungle')for(let i=0;i<170;i++){const x=rnd(0,W),y=rnd(0,W),rx=rnd(24,70); // 늪 웅덩이
    spot(x,y,rx+5,rx*.5+4,'#3a4a2a99');spot(x,y,rx,rx*.5,'#06262acc');spot(x-rx*.25,y-rx*.14,rx*.4,rx*.07,'#9ff0dc33')}
  // 관문으로 이어지는 흙길
  c.lineCap=c.lineJoin='round';
  for(const to of town||map==='cave'?[]:[REGIONS[map]]){
    const pts=[[HOME.x,HOME.y]];
    for(let i=1;i<=8;i++)pts.push([HOME.x+(to.x-HOME.x)*i/8+(i<8?rnd(-28,28):0),HOME.y+(to.y-HOME.y)*i/8+(i<8?rnd(-28,28):0)]);
    for(const [w,col] of [[74,'#2a1a0c22'],[58,'#6b4a2c44'],[42,'#8f704a66'],[20,'#b0926433']]){
      c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...pts[0]);
      for(let i=1;i<pts.length-1;i++)c.quadraticCurveTo(...pts[i],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);
      c.lineTo(...pts[pts.length-1]);c.stroke();
    }
    for(let i=0;i<150;i++){const t=rnd(0,7.99),k=t|0,f=t-k,x=pts[k][0]+(pts[k+1][0]-pts[k][0])*f+rnd(-24,24),y=pts[k][1]+(pts[k+1][1]-pts[k][1])*f+rnd(-24,24);
      spot(x+1,y+1.5,3.2,2.2,'#0004');spot(x,y,3,2,'#a3917299')}
  }
  const BLADE={town:['#22401c','#4f7a32','#93b65a'],forest:['#08170a','#1d4420','#3f7436'],jungle:['#052320','#14574a','#37997c']}[map]||(land&&land.blade);
  for(let i=0;i<7000;i++){
    const x=rnd(0,W),y=rnd(0,W),d=dist({x,y},HOME);
    if(BLADE){ // 풀 포기: 그림자 위에 잎을 세 겹으로
      const h=rnd(6,15);spot(x,y+1,h*.6,h*.22,'#0003');
      for(let k=0;k<6;k++){const dx=rnd(-7,7);c.strokeStyle=BLADE[k%3];c.lineWidth=k%3===2?1.2:2;c.beginPath();c.moveTo(x+dx*.35,y);c.quadraticCurveTo(x+dx*.6,y-h*.7,x+dx*1.3,y-h*rnd(.6,1.1));c.stroke()}
      if(town&&d<700&&Math.random()<.035){const col=['#e6dfc8','#c07a9c','#d8b84a','#9a8ad8'][i%4];for(let k=0;k<5;k++)spot(x+Math.cos(k*1.26)*3.5,y-h+Math.sin(k*1.26)*3.5,2.6,2.6,col);spot(x,y-h,2,2,'#7a3d10')}
    }else{const r=rnd(1.5,5);spot(x+1,y+r*.6,r*1.1,r*.6,'#0004');spot(x,y,r,r*.7,map==='snow'?'#c6d6ea':'#4a302a');spot(x-r*.3,y-r*.25,r*.45,r*.25,map==='snow'?'#ffffffcc':'#8a6a5a88')}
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
  if(map==='cave'){ // 둥근 동굴 바닥과 바깥의 어둠
    const wall=c.createRadialGradient(HOME.x,HOME.y,CAVE_R-60,HOME.x,HOME.y,CAVE_R+160);
    wall.addColorStop(0,'#0000');wall.addColorStop(.35,'#000000aa');wall.addColorStop(1,'#000000ee');c.fillStyle=wall;c.fillRect(0,0,W,W);
    c.strokeStyle='#8a7a8c66';c.lineWidth=10;c.beginPath();c.arc(HOME.x,HOME.y,CAVE_R+22,0,7);c.stroke();
  }
  if(town){
  spot(HOME.x,HOME.y,HOME_R+26,HOME_R+26,'#7a5c384d');spot(HOME.x,HOME.y,HOME_R,HOME_R,'#8f7450');
  for(let i=0;i<260;i++){const a=rnd(0,7),r=Math.sqrt(Math.random())*HOME_R;spot(HOME.x+Math.cos(a)*r,HOME.y+Math.sin(a)*r,rnd(2,6),rnd(1.5,4),Math.random()<.5?'#0000001a':'#ffffff33')}
  if(typeof realVillage==='function'&&ready(ROCKS))realVillage(c);
  else for(let a=0;a<6.28;a+=.17){const x=HOME.x+Math.cos(a)*(HOME_R+4),y=HOME.y+Math.sin(a)*(HOME_R+4);spot(x+2,y+3,9,6,'#0003');spot(x,y,8,6,'#7b766d');spot(x-2,y-2,4,2.5,'#ffffff33')}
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
  slashes=slashes.filter(q=>(q.t-=dt)>0);falls=falls.filter(q=>(q.t-=dt)>0);
  shake=Math.max(0,shake-dt*28);
}
// 장비별 그림 (좌표는 캐릭터 중심 기준, 오른쪽을 보고 있어요)
function stick(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);g.lineWidth=2;g.strokeStyle=LINE;g.strokeRect(x,y,w,h)}
const tri=(x,y,dx,dy,w,c)=>poly([[x-w,y],[x+dx,y+dy],[x+w,y]],c);
// 무기마다 다른 모양. 손잡이가 (0,0)이고 위쪽(-y)으로 뻗어요
function haft(top,color='#7a4f2a',w=4.6){
  stick(-w/2,top,w,10-top,color);
  g.strokeStyle='#00000055';g.lineWidth=.7;g.beginPath();g.moveTo(-w*.15,top+2);g.quadraticCurveTo(w*.3,top*.5,-w*.1,8);g.stroke();
  for(let y=-4;y<8;y+=2.6){g.strokeStyle='#3a2212';g.lineWidth=1.7;g.beginPath();g.moveTo(-w/2,y);g.lineTo(w/2,y+1.8);g.stroke()} // 가죽끈
}
const lash=y=>{g.strokeStyle='#d8c49a';g.lineWidth=1.3;for(const d of [0,2.6,5.2]){g.beginPath();g.moveTo(-4,y+d);g.lineTo(4,y+d-2.2);g.stroke()}};
const facet=(pts,c='#ffffff44')=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=c;g.fill()};
const vein=(pts,c,w=1.2)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const glint=(x,y,r,rgb)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${rgb},.85)`);gr.addColorStop(1,`rgba(${rgb},0)`);blob(x,y,r,r,gr)};
const WEAPON_ART={
  '':()=>{},
  club(){ // 울퉁불퉁한 통나무 몽둥이
    poly([[-2.4,10],[-3,-10],[-7,-24],[-8,-36],[-3,-42],[5,-41],[9,-33],[6,-22],[3,-10],[2.4,10]],'#8a5a2e');
    for(const [x,y] of [[-4,-30],[4,-36],[2,-21]]){oval(x,y,2.6,2,'#5c3717');blob(x,y,1,.8,'#2e1a08')}
    vein([[-1,-8],[-3,-22],[-2,-38]],'#00000044');lash(-8)},
  stone(){ // 손에 쥔 뗀석기
    poly([[-8,2],[-9,-10],[-3,-19],[6,-16],[10,-5],[6,4],[-2,6]],'#7f878c');
    facet([[-9,-10],[-3,-19],[0,-8]]);facet([[6,-16],[10,-5],[0,-8]],'#00000033');vein([[-3,-19],[0,-8],[6,4]],'#3d4346')},
  axe(){ // 돌도끼
    haft(-36);poly([[-7,-33],[2,-36],[14,-42],[20,-30],[14,-19],[2,-24],[-7,-26]],'#848c91');
    facet([[2,-36],[14,-42],[11,-30]]);vein([[14,-42],[18,-31],[14,-19]],'#e8edf0',1.6);vein([[2,-36],[9,-29],[2,-24]],'#41474b');lash(-33);lash(-26)},
  bonebat(){ // 거대한 넓적다리뼈
    poly([[-2.6,8],[-3.4,-28],[-9,-36],[-7,-44],[-1,-41],[4,-46],[10,-40],[7,-33],[3.4,-28],[2.6,8]],'#e8dfc4');
    for(const x of [-4.5,4.5])oval(x,9,4,3.6,'#e8dfc4');vein([[0,-30],[1,-12],[-1,2]],'#8a7a5a88');vein([[-6,-39],[-3,-36],[-4,-33]],'#8a7a5a');lash(-6)},
  spear(){ // 뼈촉 창
    haft(-44,'#8b5a2b',3.6);poly([[-4,-43],[-6,-50],[0,-68],[6,-50],[4,-43]],'#eee5cb');vein([[0,-65],[0,-44]],'#a89a78');
    lash(-45);for(const x of [-6,-3])vein([[0,-41],[x*1.6,-33],[x*2,-27]],'#a8452a',1.8)},
  tusk(){ // 쌍 엄니창
    haft(-42,'#5c3419',4);
    for(const k of [-1,1])poly([[k*1,-40],[k*9,-46],[k*13,-58],[k*9,-70],[k*9,-58],[k*5,-50],[k*0,-47]],'#f1e6c4');
    oval(0,-42,5,4,'#6e4226');lash(-44)},
  blade(){ // 흑요석 칼
    haft(-10);poly([[-5,-10],[-7,-20],[-3,-26],[-6,-34],[0,-48],[5,-38],[3,-31],[7,-22],[4,-10]],'#2c2440');
    facet([[0,-48],[-6,-34],[-3,-26],[0,-30]],'#9d8ad866');for(const [x,y] of [[-3,-18],[2,-28],[-1,-38]])vein([[x,y],[x+3,y-5]],'#cfc2ff',.9);lash(-12)},
  claw(){ // 랩터 발톱 낫도끼
    haft(-38,'#5c3419');poly([[0,-40],[10,-46],[21,-40],[25,-28],[22,-17],[20,-28],[14,-35],[2,-31]],'#d9cfae');
    vein([[3,-38],[14,-40],[21,-32],[22,-20]],'#7a6a48');poly([[-1,-36],[-11,-42],[-8,-34],[-2,-31]],'#d9cfae');lash(-37);
    for(const [x,c] of [[-5,'#b5361f'],[-8,'#d98a2a']])poly([[-1,-30],[x-4,-18],[x,-22]],c)},
  horn(){ // 트리케라톱스 뿔창
    haft(-38,'#35524a',5);poly([[-6,-38],[-4,-54],[1,-68],[9,-76],[6,-62],[6,-48],[6,-38]],'#c9b98c');
    for(const y of [-44,-51,-58])vein([[-4,y],[5,y-3]],'#7a6a42',1);stick(-8,-40,16,4,'#8a2f22');lash(-35)},
  fang(){ // 티라노 이빨 톱날검
    haft(-10,'#4a2414',5);stick(-10,-13,20,4.5,'#7a2018');
    poly([[-6,-13],[-7,-22],[-3,-24],[-7,-31],[-2,-33],[-5,-40],[0,-42],[3,-58],[10,-48],[9,-30],[6,-13]],'#efe4c2');
    vein([[1,-14],[3,-34],[4,-52]],'#a8956a',1.6);oval(0,-10.5,2.6,2.6,'#ffb02a')},
  meteor(){ // 별똥별 대검
    haft(-10,'#2b1f45',5);poly([[-14,-16],[-6,-12],[6,-12],[14,-16],[8,-8],[-8,-8]],'#d8a62a');
    poly([[-7,-14],[-9,-46],[0,-66],[9,-46],[7,-14]],'#4a5a72');facet([[0,-66],[-9,-46],[-7,-14],[0,-14]],'#ffffff38');
    vein([[0,-16],[-2,-30],[2,-40],[0,-58]],'#8fe8ff',2.2);for(const [x,y] of [[-4,-24],[4,-35],[-2,-48]])glint(x,y,5,'140,230,255')},
  ivory(){ // 매머드 상아 대창
    haft(-30,'#6b4a2c',5.5);poly([[-4,-30],[-6,-44],[-3,-58],[6,-70],[18,-74],[9,-64],[5,-54],[6,-42],[5,-30]],'#f6edd2');
    vein([[0,-32],[-1,-48],[5,-64],[13,-72]],'#bfae84');for(const y of [-34,-40])stick(-7,y,14,3,'#8a6a2a');lash(-28)},
  thunder(){ // 천둥 양날도끼
    haft(-40,'#2a2148',5.5);
    for(const k of [-1,1]){poly([[k*2,-42],[k*12,-52],[k*23,-48],[k*19,-36],[k*24,-24],[k*12,-22],[k*2,-31]],'#8d9bb0');vein([[k*22,-47],[k*18,-36],[k*23,-25]],'#ffffff',1.6)}
    oval(0,-36,6,7,'#d8a62a');vein([[2,-42],[-2,-36],[2,-36],[-2,-30]],'#fff36a',2);
    if(Math.sin(time*13)>.3)vein([[rnd(-22,22),-52],[rnd(-22,22),-40],[rnd(-22,22),-28]],'#fff9a0',1);glint(0,-36,12,'255,240,90')},
  moonclaw(){ // 초승달 도끼
    haft(-40,'#1f3a2a');poly([[1,-44],[13,-52],[23,-42],[24,-28],[14,-18],[16,-29],[13,-37],[1,-33]],'#cfe0ea');
    vein([[13,-50],[21,-41],[22,-29],[15,-20]],'#ffffff',1.5);oval(-3,-38,4,4,'#3fbf8f');glint(16,-34,12,'170,230,255');lash(-31)},
  beastspear(){ // 거수의 삼지창
    haft(-44,'#1f5a50',4.2);stick(-11,-48,22,4.5,'#c9b98c');
    for(const [x,h] of [[-9,-62],[0,-72],[9,-62]])poly([[x-3.4,-47],[x-2,h+8],[x,h],[x+3.5,h+10],[x+2.6,-47]],'#e6dcc0');
    for(const x of [-10,10])vein([[x,-45],[x*1.2,-36],[x*1.1,-30]],'#2fbfa0',2);lash(-46)},
  frost(){ // 서리 수정검
    haft(-10,'#21405c');stick(-9,-13,18,4,'#dff4ff');
    poly([[-5,-13],[-8,-26],[-4,-28],[-7,-42],[0,-64],[7,-44],[4,-36],[9,-30],[5,-13]],'#9fdcf5');
    facet([[0,-64],[-7,-42],[-4,-28],[0,-30]],'#ffffff99');vein([[0,-15],[1,-34],[0,-56]],'#ffffff',1);glint(0,-38,14,'170,225,255')},
  lava(){ // 용암 대검
    haft(-10,'#1d1210',5.5);poly([[-13,-19],[-6,-11],[6,-11],[13,-19],[9,-7],[-9,-7]],'#3a2420');
    poly([[-8,-13],[-11,-28],[-6,-34],[-10,-48],[1,-68],[6,-52],[12,-46],[8,-34],[11,-22],[7,-13]],'#2b1a18');
    vein([[0,-15],[-3,-27],[3,-35],[-2,-46],[1,-62]],'#ff7a1a',2.6);vein([[0,-15],[-3,-27],[3,-35],[-2,-46],[1,-62]],'#ffe45c',1);
    for(const y of [-24,-42])glint(0,y,11,'255,110,30')}
};
// 새 장비는 이름과 같은 그림을 쓰고, ★강화판은 금빛이 더해져요
for(const k of ['moonclaw','beastspear','frost','lava'])WEAPON_ART[k+'_x']=()=>{WEAPON_ART[k]();for(const y of [-22,-40,-56])glint(Math.sin(time*5+y)*9,y,6,'255,215,80')};
// 가방에 보여줄 무기 그림
const iconArt={};
function weaponIcon(k){
  if(!iconArt[k]){
    const q=sheet(96,96),main=g;g=q.getContext('2d');g.lineJoin=g.lineCap='round';
    const long=['sp_dumbbell','myth_blade','hwando','katana','guandao','trishula','khopesh','olympus','viking','macuahuitl','morningstar','tomahawk','relic_hammer','spear','tusk','horn','ivory','beastspear','beastspear_x'].includes(k),sc=k==='stone'?2.4:long?1.12:1.3;
    g.translate(48,48);g.rotate(.7);g.scale(sc,sc);g.translate(0,k==='stone'?6:long?30:24);ink=1.2;WEAPON_ART[k]();g=main;ink=2;
    iconArt[k]=q.toDataURL();
  }
  const img=el('img','wi');img.src=iconArt[k];img.alt='';return img;
}
const pic=k=>ITEMS[k].type==='weapon'?weaponIcon(k):iconOf(k);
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
// 동작의 주요 장면: [진행도, 손x, 손y, 무기 각도, 몸 기울기, 앞으로 나가는 거리]
const IDLE=[15,-1,.32,0,0];
const MOVES=[
  [[.2,0,-30,-1.5,-.16,-3],[.42,22,-2,2.25,.24,11],[.62,21,1,2.45,.18,9]], // 내려찍기
  [[.2,8,4,2.7,.14,-2],[.42,20,-22,-.35,-.18,9],[.62,14,-27,-.9,-.12,6]],  // 올려치기
  [[.22,-4,-11,1.45,-.14,-6],[.42,27,-11,1.55,.2,15],[.64,25,-11,1.55,.14,12]] // 찌르기
];
function heroPose(){
  if(!(hero.swing>0))return {hand:[IDLE[0],IDLE[1]-Math.sin(hero.walk)*1.5],angle:IDLE[2],lean:0,dx:0,p:-1,style:0};
  const p=1-hero.swing/SWING,style=hero.combo%3,keys=[[0,...IDLE],...MOVES[style],[1,...IDLE]];
  let i=1;while(keys[i][0]<p&&i<keys.length-1)i++;
  const a=keys[i-1],b=keys[i];let t=(p-a[0])/(b[0]-a[0]||1);t=t*t*(3-2*t);
  const v=a.map((x,n)=>x+(b[n]-x)*t);
  return {hand:[v[1],v[2]],angle:v[3],lean:v[4],dx:v[5],p,style};
}
function drawTrail(pose){
  const {p,style}=pose;if(p<.2||p>.68)return;
  const k=Math.min(1,(p-.2)/.22),fade=p<.42?1:1-(p-.42)/.26,c=slashColor();
  g.save();g.globalCompositeOperation='lighter';
  if(style===2){for(let i=0;i<5;i++){const y=-11+(i-2)*6,x=20+k*46-Math.abs(i-2)*7;line(x-34*k,y,[x-15,y],x+14,-11+(i-2)*2,`rgba(${c},${.75*fade})`,i===2?4:1.8)}}
  else{
    const from=style?2.1:-2.3,to=style?-1.5:.95,a=from+(to-from)*k,tail=from+(to-from)*Math.max(0,k-.75);
    for(const [r,w,o] of [[50,13,.3],[55,6,.65],[58,2,.95]]){g.beginPath();g.arc(6,-14,r,tail,a,to<from);g.lineWidth=w;g.strokeStyle=`rgba(${c},${o*fade})`;g.stroke()}
  }
  g.restore();
}
function drawHero(preview){
  const pose=heroPose(),hurt=preview?0:Math.max(0,hero.hurt)/.45;
  const bob=Math.abs(Math.sin(hero.walk))*1.2,breath=hero.walk?1:1+Math.sin(time*2.6)*.012,px=preview?3:2.2,w=210*px,h=170*px,q=buffer(1,w,h).canvas,main=g;
  if(!preview){const x=hero.x+hero.face*pose.dx;
    shadow(x,hero.y+24,21);blob(x,hero.y+23.5,15,4.6,'#00000055');
    for(const k of [-1,1])blob(x+k*7+Math.sin(hero.walk)*k*3,hero.y+24,6.5,2.6,'#00000077')}
  g=q.getContext('2d');g.setTransform(px,0,0,px,105*px,118*px);g.lineJoin=g.lineCap='round';ink=1.4;
  paintHero(preview,pose);
  g=main;ink=2;
  finish(q,px,null,'#ffe2b0');
  // 맞으면 뒤로 밀리며 젖혀져요. 기울기의 중심은 발
  const knock=hurt*hurt*11,tilt=(pose.lean*hero.face-hero.from*hurt*.3),jit=hurt?Math.sin(hero.hurt*75)*2.5*hurt:0;
  g.save();g.translate(hero.x+hero.face*pose.dx-hero.from*knock+jit,hero.y+19-bob);g.rotate(tilt);g.scale(hero.face*1.22,1.22*breath*(1-hurt*.07));g.translate(0,-19/1.22);
  // 전설급 무기를 들면 은은한 빛이 나요
  if(me.weapon==='meteor'||me.weapon==='fang'||me.weapon.startsWith('relic')||me.weapon.startsWith('myth')||me.weapon.startsWith('sp_')){
    const glow=g.createRadialGradient(0,-6,4,0,-6,40),c=me.weapon==='meteor'?'127,216,255':me.weapon==='fang'?'255,120,60':'255,210,80';
    glow.addColorStop(0,`rgba(${c},${.45+Math.sin(time*4)*.12})`);glow.addColorStop(1,`rgba(${c},0)`);
    g.fillStyle=glow;g.beginPath();g.arc(0,-6,40,0,7);g.fill();
  }
  if(!preview)drawTrail(pose);
  if(hurt>.6)g.filter='brightness(1.7) sepia(1) saturate(6) hue-rotate(-40deg)';
  g.drawImage(q,0,0,w,h,-105,-118,210,170);
  g.restore();
  if(!preview)label(`Lv.${me.lv} ${me.id}`,hero.x,hero.y-(ITEMS[me.hat]?68:60),'#fff6a0');
}
// 현실적인 비율의 원시인. 장비 그림은 몸에 맞게 줄여서 입혀요
function limb(pts,w,color=SKIN){
  g.lineCap=g.lineJoin='round';
  for(const [width,c] of [[w+2,LINE],[w,color],[w*.35,'#ffffff22']]){g.strokeStyle=c;g.lineWidth=width;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
}
function line(x1,y1,c,x2,y2,color,w=1){g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(c[0],c[1],x2,y2);g.strokeStyle=color;g.lineWidth=w;g.stroke()}
function scaled(x,y,sx,sy,ox,oy,fn){g.save();g.translate(x,y);g.scale(sx,sy);g.translate(-ox,-oy);fn();g.restore()}
function paintHero(preview,pose=heroPose(),sit=false){
  const step=Math.sin(hero.walk)*5+(pose.p>=0?pose.dx*.3:0),swing=pose.p>=0;
  useFace(me.face);paintBackHair(); // 머리와 망토
  if(CAPE[me.armor])scaled(0,-14,1,1.3,0,-3,()=>poly([[-7,-3],[-20,19],[-12,16],[-7,20],[-2,6]],CAPE[me.armor]));
  limb([[-7,-16],[-12,-7],[-12+step*.5,2]],4.6,SKIN_D); // 뒤쪽 팔
  // 다리: 허벅지, 무릎, 발
  for(const [hip,dir,color] of sit?[]:[[-4,-1,SKIN_D],[4,1,SKIN]]){
    const fx=hip*1.5+step*dir,knee=[hip*1.35+step*dir*.55+1,10];
    limb([[hip,1],knee],6.6,color);limb([knee,[fx,18]],4.8,color);
    if(ITEMS[me.boots])scaled(fx,19,.8,.8,0,19,()=>footArt(0,me.boots));
    else{oval(fx+2,19,5,2.4,color)}
  }
  // 몸통: 넓은 어깨에서 허리로 좁아져요
  poly([[-10,-17],[-4,-21],[6,-21],[12,-16],[9,-8],[7,2],[-6,2],[-8,-8]],SKIN);
  line(-7,-13,[-2,-8],2,-13,'#6e3a2299',1.2);line(2,-13,[6,-8],10,-14,'#6e3a2299',1.2);line(2,-11,[2,-6],1,0,'#6e3a2277',1);
  for(const y of [-6,-2.5])line(-2,y,[1,y+1.3],5,y,'#6e3a2266',1);
  if(ITEMS[me.armor])scaled(1,-16,.74,1.22,0,-2,()=>armorArt(me.armor));
  // 털가죽 하의와 허리끈
  poly([[-8,-1],[8,-1],[10,9],[6,7],[3,12],[0,7],[-4,11],[-6,6],[-10,9]],'#6f4a28');
  for(const [x,y] of [[-5,3],[1,5],[5,2],[-1,2]])blob(x,y,1.6,1.1,'#2e1c0c99');
  stick(-8,-2,16,3,'#4a2d16');oval(3,-.5,1.8,1.8,'#e6dcc0');
  if(sit)for(const [dy,color] of [[-2,SKIN_D],[1,SKIN]]){ // 앉은 다리
    const knee=[14,3+dy],fx=15+dy;
    limb([[-1,2+dy*.5],knee],7,color);limb([knee,[fx,19]],4.8,color);
    if(ITEMS[me.boots])scaled(fx,19,.8,.8,0,19,()=>footArt(0,me.boots));else oval(fx+2,20,5,2.4,color);
  }
  // 목과 머리
  limb([[1,-20],[3,-24]],6.5);
  oval(3,-29,7.2,8,SKIN);
  poly([[9,-30],[13.2,-26],[9.6,-25]],SKIN); // 코
  paintTopHair();paintBeard();
  if(swing&&pose.p<.65||hero.hurt>.1)blob(8,-22.4,2.4,1.7,'#3a0d08'); // 벌린 입
  else line(5,-22.6,[7.5,-23.6],10.5,-22.6,'#c98a76',1.3); // 입
  paintEyes(preview);
  line(0,-28,[1.5,-31],2.5,-26,SKIN_D,1.2); // 귀
  line(8,-27,[9.5,-26],10,-24.5,'#8f5637aa',.8);
  if(ITEMS[me.hat])scaled(3,-29,.47,.47,0,-16,()=>hatArt(ART[me.hat]||me.hat));
  if(ITEMS[me.acc])scaled(2,-18,.66,.66,1,-5,()=>accArt(ART[me.acc]||me.acc));
  // 앞쪽 팔과 무기
  const hand=pose.hand,elbow=swing?[(9+hand[0])/2+1,(-16+hand[1])/2+5]:[14,-9];
  limb([[9,-16],elbow,hand],5.4);
  g.save();g.translate(...hand);g.rotate(pose.angle);g.scale(1.12,1.12);
  if(me.weapon)(WEAPON_ART[me.weapon]||WEAPON_ART[''])();
  g.restore();
  oval(hand[0],hand[1],3.4,3.2,SKIN);
}
let eyes=[]; // 어둠 속에서 빛나는 눈 (어둠을 덮은 뒤에 그려요)
const FRAMES=10,sprites=new Map();
function beastSprite(type,f){
  const key=type+f;let sp=sprites.get(key);if(sp)return sp;
  const k0=BEASTS[type].size/24,px=k0*Math.min(2,Math.max(1.6,devicePixelRatio||1)),q=sheet(144*px,108*px),main=g,glow=[];
  g=q.getContext('2d');g.setTransform(px,0,0,px,72*px,80*px);g.lineJoin=g.lineCap='round';ink=1.2;
  seed=type.length*7919+type.charCodeAt(0); // 무늬가 장면마다 흔들리지 않게
  MONSTERS[type](f/FRAMES*6.2832,glow);
  g=main;ink=2;
  finish(q,px,TEX.grain,'#c8d6ff');
  const out=sheet(q.width,q.height),c=out.getContext('2d');
  c.shadowColor='#000c';c.shadowBlur=px*3.5;c.shadowOffsetY=px*1.5;c.drawImage(q,0,0);
  sprites.set(key,sp={img:out,glow});return sp;
}
// 짐승의 자세: 웅크리기 → 덮치기, 맞으면 밀려나며 휘청
function beastPose(b,z){
  const p={x:0,y:0,rot:0,sx:1,sy:1};
  if(b.slam){const t=1-b.slam.t/1.3;p.rot=-.28*Math.min(1,t*1.6);p.sy=1+.1*t;p.x=Math.sin(time*40)*2*t;return p}
  if(b.strike>0){const t=1-b.strike/STRIKE,a=Math.sin(Math.min(1,t*1.5)*Math.PI);p.x=b.face*a*z*.55;p.y=-Math.sin(t*Math.PI)*z*.14;p.rot=.2*a;p.sx=1+.13*a;p.sy=1-.08*a}
  else if(b.angry&&b.cd<.34&&b.cd>0&&me&&dist(b,hero)<z+44){const w=1-b.cd/.34;p.x=-(hero.x>=b.x?1:-1)*w*z*.2;p.rot=-.12*w;p.sx=1+.07*w;p.sy=1-.13*w}
  if(b.hit>0){const h=b.hit/.3,away=me&&b.x>=hero.x?1:-1;p.x+=away*h*h*z*.34+Math.sin(b.hit*95)*3*h;p.rot-=away*b.face*.2*h;p.sx*=1-.12*h;p.sy*=1+.1*h}
  return p;
}
// 쓰러지는 모습: 뒤로 넘어가며 사라져요
function drawFall(q){
  const t=1-q.t/1.1,k=q.size/24,foot=q.size*.72,sp=beastSprite(q.type,0),down=Math.min(1,t*2.6);
  g.save();g.globalAlpha=t<.55?1:Math.max(0,1-(t-.55)/.45);
  g.translate(q.x+q.dir*down*q.size*.6,q.y+foot-Math.sin(down*Math.PI)*q.size*.3);g.rotate(q.dir*down*down*1.45);g.scale(q.face,1-.15*down);
  if(t<.12)g.filter='brightness(2.4)';
  g.drawImage(sp.img,-72*k,-80*k-foot,144*k,108*k);g.restore();
}
// 베기 자국과 발톱 자국
function drawSlashes(){
  for(const q of slashes){
    const t=1-q.t/q.life,fade=1-t*t,s=q.size;
    if(t<0)continue;
    g.save();g.translate(q.x,q.y);g.scale(q.dir*s,s);
    if(q.claw)for(let i=-1;i<2;i++){const d=Math.min(1,t*3);
      g.beginPath();g.moveTo(12+i*9,-18);g.quadraticCurveTo(4+i*9,0,12+i*9-24*d,-18+38*d);
      g.strokeStyle=`rgba(150,10,5,${fade})`;g.lineWidth=5*fade+1;g.stroke();g.strokeStyle=`rgba(255,190,170,${fade})`;g.lineWidth=1.6*fade;g.stroke()}
    else{
      g.globalCompositeOperation='lighter';g.rotate([.75,-.75,0][q.style]);
      for(const [w,o] of [[9,.35],[3.5,.95]]){g.beginPath();
        if(q.style===2){g.moveTo(-34+t*20,0);g.lineTo(18+t*26,0)}else g.arc(-12,0,28+t*14,-1.15,1.15);
        g.strokeStyle=`rgba(${q.color},${o*fade})`;g.lineWidth=w*fade+.5;g.stroke()}
      for(let i=0;i<8;i++){const a=i*.785+.3,r0=6+t*22,r1=r0+(i%2?9:18)*fade;g.beginPath();g.moveTo(14+Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(14+Math.cos(a)*r1,Math.sin(a)*r1);g.strokeStyle=`rgba(255,240,190,${fade})`;g.lineWidth=2.2*fade;g.stroke()}
      const r=17*(1-t),gr=g.createRadialGradient(14,0,0,14,0,r+1);gr.addColorStop(0,`rgba(255,255,255,${fade})`);gr.addColorStop(1,`rgba(${q.color},0)`);blob(14,0,r+1,r+1,gr);
    }
    g.restore();
  }
}
function drawBeast(b){
  const s=statOf(b),z=s.size,hop=b.type==='rabbit'?Math.abs(Math.sin(time*5+b.wx))*5:Math.sin(time*4+b.wx)*1.5;
  const breath=1+Math.sin(time*3+b.wy)*.025,k=z/24,p=beastPose(b,z);
  shadow(b.x+p.x,b.y+z*.72,z*1.15);
  const moving=b.angry||b.back||Math.hypot(b.wx-b.x,b.wy-b.y)>3;
  const sp=beastSprite(b.type,Math.floor((time*(moving?14:5)+b.ox)%FRAMES));
  const foot=z*.72,px=b.x+p.x,py=b.y-hop+p.y+foot,rot=p.rot*b.face,cos=Math.cos(rot),sin=Math.sin(rot),sx=b.face*p.sx,sy=p.sy*breath;
  g.save();g.translate(px,py);g.rotate(rot);g.scale(sx,sy);
  if(b.hit>.2)g.filter='brightness(2.2)';
  g.drawImage(sp.img,-72*k,-80*k-foot,144*k,108*k);
  g.restore();
  for(const [x,y,r] of sp.glow){const u=x*k*sx,v=(y*k-foot)*sy;eyes.push([px+u*cos-v*sin,py+u*sin+v*cos,r*k])}
  const mine=me?me.lv:1,hard=s.lv>mine+3?'#ff7a6a':s.lv>mine?'#ffd24a':'#fff',top=b.y-z*(b.hidden?2.55:BEASTS[b.type].top||{brachio:3.15,trex:2.75,mammoth:2.15,rabbit:2.1,trike:2.15,raptor:1.8,saber:1.75,boar:1.45}[BEASTS[b.type].base||b.type]||1.75);
  label(b.hidden?`⭐ ${map==='cave'?s.lv+'층':'Lv.'+s.lv} ${s.name}`:`${s.boss?'👑 ':''}${b.stat?s.lv+'층':'Lv.'+s.lv} ${s.name}${b.hard?' ⚔️':''}`,b.x,top-8,b.hidden?'#ffd23f':hard,s.boss||b.hidden?15:12);
  if(b.hp<b.max){g.fillStyle='#000a';g.fillRect(b.x-22,top-4,44,6);g.fillStyle='#ff3b2f';g.fillRect(b.x-21,top-3,42*Math.max(0,b.hp)/b.max,4)}
  if(b.chase&&b.angry)label('💢',b.x+z*.9,top-4+Math.sin(time*10)*3,'#fff',18);
  if(b===target){g.beginPath();g.ellipse(b.x,b.y+z*.7,z*1.3,z*.5,0,0,7);g.lineWidth=3;g.strokeStyle='#ff3b30';g.stroke()}
}
const decoCache=new Map();
function drawDeco(d){
  const area=regionOf(d),far=area==='volcano'?1200:area==='jungle'?700:dist(d,HOME)>480?600:300,big=d.s>1,v=(d.x|0)%3;
  const key=[map,d.k,far,big,v].join();let q=decoCache.get(key);
  if(!q){
    const px=2.2,main=g;q=sheet(100*px,104*px);
    g=q.getContext('2d');g.setTransform(px,0,0,px,50*px,82*px);g.lineJoin=g.lineCap='round';ink=1;
    paintDeco({x:0,y:0,s:1,k:d.k},area,far,big,v);
    g=main;ink=2;
    finish(q,px,d.k==='rock'?TEX.grain:d.k==='tree'?TEX.fur:null,map==='volcano'?'#ff9a5a':'#d6ecc0');
    decoCache.set(key,q);
  }
  const s=d.s,sway=d.k==='rock'?0:Math.sin(time*1.4+d.x)*.025;
  if(d.k!=='grass')shadow(d.x+5,d.y+(d.k==='rock'?9*s:4),(d.k==='rock'?22:30)*s);
  g.save();g.translate(d.x,d.y);g.transform(1,0,-sway,1,0,0);g.drawImage(q,-50*s,-82*s,100*s,104*s);g.restore();
}
function paintDeco(d,area,far,big,v){
  const s=d.s,sway=0;
  // 잎사귀를 작은 덩어리 여러 개로 흩뿌려 풍성하게
  const leaves=(x,y,rx,ry,cols,n)=>{for(let i=0;i<n;i++){const a=rnd(0,7),r=Math.sqrt(Math.random());blob(x+Math.cos(a)*r*rx,y+Math.sin(a)*r*ry,rnd(2.5,5),rnd(1.8,3.5),cols[i%cols.length])}};
  if(d.k==='tree'&&(area==='forest'||area==='snow')){ // 침엽수
    const snow=area==='snow',c=snow?'#27444a':'#16301f';;stick(d.x-4*s,d.y-14*s,8*s,15*s,'#3b2618');
    for(const [y,w] of [[-12,30],[-30,24],[-47,17]]){
      poly([[d.x-w*s,d.y+y*s],[d.x+sway*.4,d.y+(y-30)*s],[d.x+w*s,d.y+y*s]],c);
      leaves(0,(y-9)*s,w*.7*s,9*s,snow?['#35586088','#1c333888']:['#234a2acc','#0e2212cc','#376b3899'],34);
      if(snow)poly([[d.x-w*s*.4,d.y+(y-18)*s],[d.x+sway*.4,d.y+(y-30)*s],[d.x+w*s*.4,d.y+(y-18)*s],[d.x,d.y+(y-13)*s]],'#d5e4f0');
    }
    return;
  }
  if(area==='snow'&&d.k==='grass')return oval(d.x,d.y,9*s,4*s,'#b9cbdc');
  if(d.k==='grass'){
    if(far>950)return oval(d.x,d.y,7*s,4.5*s,'#4a3c34');
    for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(d.x+i*3,d.y);g.quadraticCurveTo(d.x+i*5,d.y-9*s,d.x+i*9+sway,d.y-(15-Math.abs(i)*3)*s);g.lineWidth=3;g.strokeStyle=i%2?'#1c3a20':'#2f4f28';g.stroke()}
  }else if(d.k==='rock'){
    const c=far>950?'#4c3a35':'#6c6a68';
    poly([[d.x-19*s,d.y+8*s],[d.x-13*s,d.y-8*s],[d.x-1*s,d.y-15*s],[d.x+14*s,d.y-7*s],[d.x+20*s,d.y+8*s],[d.x+4*s,d.y+12*s]],c);
    poly([[d.x-10*s,d.y-6*s],[d.x-1*s,d.y-12*s],[d.x+6*s,d.y-6*s],[d.x-3*s,d.y-3*s]],tone(c,.35));
  }else if(far>1050){ // 말라버린 나무;
    poly([[d.x-6*s,d.y],[d.x-3*s,d.y-30*s],[d.x-18*s,d.y-46*s],[d.x-2*s,d.y-36*s],[d.x,d.y-58*s],[d.x+4*s,d.y-34*s],[d.x+19*s,d.y-44*s],[d.x+5*s,d.y-26*s],[d.x+7*s,d.y]],'#2c1c18');
  }else if(far>500&&d.s>1){ // 둥근 숲나무;
    poly([[d.x-8*s,d.y],[d.x-5*s,d.y-30*s],[d.x+5*s,d.y-30*s],[d.x+8*s,d.y]],'#8b5a2b');
    for(const [ox,oy,r] of [[-18,-36,19],[18,-36,19],[0,-56,24],[0,-36,21]])oval(d.x+ox*s+sway*.6,d.y+oy*s,r*s,r*.85*s,'#1d3a2a');
    leaves(0,-42,34,30,['#27513a','#163024','#356b45','#4a855288'],150);
  }else{ // 야자수;
    poly([[d.x-6*s,d.y],[d.x-2*s,d.y-22*s],[d.x+1*s,d.y-44*s],[d.x+8*s,d.y-43*s],[d.x+5*s,d.y-20*s],[d.x+6*s,d.y]],'#a06a35');
    for(let i=1;i<5;i++){g.beginPath();g.moveTo(d.x-4*s,d.y-i*8*s);g.lineTo(d.x+5*s,d.y-i*8*s-2);g.lineWidth=1.5;g.strokeStyle='#6b3a1f';g.stroke()}
    const x=d.x+4*s,y=d.y-45*s;
    for(const [ex,ey,c] of [[-34,8,'#1b4a2a'],[34,6,'#1b4a2a'],[-24,-17,'#2a5f31'],[26,-18,'#2a5f31'],[2,-27,'#376e38']]){
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+ex*s*.4,y+(ey-16)*s,x+ex*s+sway,y+ey*s);g.quadraticCurveTo(x+ex*s*.5,y+(ey+2)*s,x,y+5*s);g.closePath();g.fillStyle=paint(c,y-24*s,y+10*s);g.fill();edge();
    }
    for(const [ex,ey] of [[-34,8],[34,6],[-24,-17],[26,-18],[2,-27]]){g.strokeStyle='#8fbf6a66';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+ex*.45,y+ey-12,x+ex,y+ey);g.stroke();
      for(let i=1;i<6;i++){const t=i/6,lx=x+2*(1-t)*t*ex*.45+t*t*ex,ly=y+2*(1-t)*t*(ey-12)+t*t*ey;g.beginPath();g.moveTo(lx,ly);g.lineTo(lx+(ex<0?-5:5),ly+6);g.stroke()}}
    oval(x-5*s,y+5*s,4.5*s,4.5*s,'#8b5a2b');oval(x+5*s,y+5*s,4.5*s,4.5*s,'#8b5a2b');
  }
}
function portal(p,color,text,sub){
  const a=.55+Math.sin(time*3)*.15;shadow(p.x,p.y+26,48);
  g.save();g.translate(p.x,p.y-12);
  g.beginPath();g.ellipse(0,0,26,38,0,0,7);g.fillStyle=color;g.globalAlpha=a*.6;g.fill();g.globalAlpha=1;
  for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,0,22-i*6,33-i*9,0,time*2+i,time*2+i+4);g.lineWidth=3;g.strokeStyle='#ffffffaa';g.stroke()}
  g.restore();
  for(const k of [-1,1])stick(p.x+k*34-7,p.y-48,14,74,'#7b766d');
  stick(p.x-45,p.y-62,90,16,'#8d877c');
  label(text,p.x,p.y-(sub?86:70),'#fff',13);
  if(sub)label(sub,p.x,p.y-70,'#ffe45c',12);
}
function drawCaveGate(){
  const {x,y}=CAVE_GATE;
  shadow(x,y+30,82);
  poly([[x-82,y+28],[x-72,y-18],[x-46,y-50],[x-14,y-64],[x+22,y-58],[x+56,y-40],[x+76,y-8],[x+84,y+28]],'#5b5550');
  poly([[x-72,y-18],[x-46,y-50],[x-14,y-64],[x-26,y-40],[x-54,y-22]],'#77706a');
  poly([[x+22,y-58],[x+56,y-40],[x+76,y-8],[x+46,y-24]],'#3f3a37');
  g.beginPath();g.moveTo(x-38,y+28);g.quadraticCurveTo(x-42,y-36,x,y-38);g.quadraticCurveTo(x+42,y-36,x+38,y+28);g.closePath();
  const dark=g.createRadialGradient(x,y+14,4,x,y+4,46);dark.addColorStop(0,'#000');dark.addColorStop(.7,'#120a10');dark.addColorStop(1,'#35222a');
  g.fillStyle=dark;g.fill();g.lineWidth=3;g.strokeStyle='#1d1614';g.stroke();
  for(const [dx,len] of [[-24,13],[-10,20],[6,11],[21,17]])tri(x+dx,y-32+Math.abs(dx)*.28,0,len,4.5,'#857d74'); // 종유석
  // 어둠 속에서 번뜩이는 눈
  if(time%5<3.4)for(const dx of [-7,7])blob(x+dx,y-2+Math.sin(time*2)*1.5,2.6,1.8,'#ff3a1f');
  for(const k of [-1,1]){ // 횃불
    const tx=x+k*52,f=Math.sin(time*11+k)*3;stick(tx-2.5,y-6,5,32,'#6b4423');
    const a=g.createRadialGradient(tx,y-14,2,tx,y-14,34);a.addColorStop(0,'rgba(255,150,40,.6)');a.addColorStop(1,'rgba(255,150,40,0)');blob(tx,y-14,34,34,a);
    for(const [w,h,c] of [[7,19,'#ff6b1a'],[4,12,'#ffd23f']]){g.beginPath();g.moveTo(tx-w,y-7);g.quadraticCurveTo(tx-w,y-7-h*.6,tx+f*w/7,y-7-h-f);g.quadraticCurveTo(tx+w,y-7-h*.6,tx+w,y-7);g.fillStyle=c;g.fill()}
  }
  for(const k of [-1,1]){oval(x+k*70,y+28,8,6,'#e6dcc0');blob(x+k*70-3,y+27,1.6,2,'#1d1614');blob(x+k*70+3,y+27,1.6,2,'#1d1614')} // 해골
  if(typeof ready!=='function'||!ready(ROCKS))label('🕳️ 동굴 도전',x,y-74,'#ffb46a',14);
}
function drawLairs(){
  if(map==='town')drawCaveGate();
  if(map!=='town'&&map!=='cave'){portal(HOME,'#ffc53d','🏕️ 마을로 가는 관문');drawStall(LAND_STALL,'🏪 지역 상점','#4a2f8c')}
  for(const [k,r] of Object.entries(REGIONS)){
    if(k!==map)continue;
    g.save();g.translate(r.x,r.y+25);g.scale(1,.5);
    g.beginPath();g.arc(0,0,120,0,7);g.fillStyle='#00000040';g.fill();g.setLineDash([16,12]);g.lineWidth=5;g.strokeStyle=r.color+'88';g.stroke();g.restore();
    const o=me&&ownerOf(k);
    if(o){const x=r.x-95,y=r.y+20,w=Math.sin(time*5)*5;stick(x-3,y-90,6,92,'#8b5a2b');poly([[x+3,y-90],[x+48,y-80+w],[x+3,y-62]],r.color);label(o.id,x+4,y-98,'#fff',11)}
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
  g.beginPath();g.arc(x,y,R,0,7);g.fillStyle={town:'#4a6238',forest:'#1c3822',jungle:'#14403a',snow:'#66788f',volcano:'#4a1d14',cave:'#2a2230'}[map]||AT[map].ground[1];g.fill();g.lineWidth=3;g.strokeStyle='#c9a26a';g.stroke();
  g.font='13px system-ui';g.textAlign='center';g.textBaseline='middle';
  if(map==='town'){
    blob(x,y,HOME_R*k,HOME_R*k,'#c9a26a');
  }else if(map!=='cave'){
    blob(x,y,3.5,3.5,'#ffc53d');
    g.fillText(contested(map)?'⚔️':'👑',...at(REGIONS[map]));
  }
  g.textBaseline='alphabetic';
  blob(...at(hero),3.5,3.5,'#fff');
}
function drawStall({x:sx,y:sy},text,cloth){
  shadow(sx,sy+28,44);
  stick(sx-32,sy-20,5,46,'#6b3a1f');stick(sx+27,sy-20,5,46,'#6b3a1f');
  stick(sx-36,sy+4,72,22,'#8b5a2b');oval(sx-16,sy+1,7,6,'#ffd23f');oval(sx,sy+1,6,7,'#7fd8ff');oval(sx+16,sy+1,7,6,'#e8453c');
  for(let i=0;i<6;i++)poly([[sx-42+i*14,sy-38],[sx-28+i*14,sy-38],[sx-28+i*14,sy-18],[sx-35+i*14,sy-12],[sx-42+i*14,sy-18]],i%2?'#f3ead2':cloth);
  label(text,sx,sy-44,'#ffe45c',13);
}
function drawHome(){
  for(const [dx,dy,c] of [[18,118,'#d99a55'],[112,62,'#cf8f62']]){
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
  drawStall(STALL,'🏪 상점','#c4361f');
  label('🏕️ 마을 (체력 회복)',HOME.x,HOME.y+164,'#fff',13);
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
  const hiddenFight=me&&beasts.some(b=>b.hidden&&!b.dead&&(b.angry||target===b)); // 히든 캐릭터와 싸울 때는 긴박한 곡
  const fight=hiddenFight||me&&beasts.some(b=>!b.dead&&b.angry&&statOf(b).boss),king=beasts.some(b=>!b.dead&&(b.dread||b.stat&&b.stat.king)),want=hiddenFight||king?'hidden':fight?'boss':map==='cave'?'cave'+((floor-1)/100|0)%8:here?REGIONS[here]&&REGIONS[here].song||here:'village';
  if(want!==nextSong){nextSong=want;songWait=hiddenFight||king?0:fight?(map==='cave'?1.2:0):map==='cave'?3:1.2} // 동굴에서는 금방 끝나는 싸움마다 곡이 바뀌지 않게 조금 기다려요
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
  if(typeof countryWeather==='function')countryWeather();
  if(v>.05)for(let i=0;i<55;i++){const x=wrap(i*101+Math.sin(time*1.5+i)*35,vw),y=vh-wrap(i*71+time*(40+i%6*16),vh+20),r=1+i%3;blob(x,y,r,r,`rgba(255,${90+i%5*30},30,${v*(.55+Math.sin(time*6+i)*.3)})`)}
}
function draw(){
  atmosphere(Math.min(.05,Math.max(0,time-lastDraw)));lastDraw=time;
  if(!groundReady){makeGround();groundReady=true}
  const d=cv.width/vw,sw=vw/zoom,sh=vh/zoom;
  cam.x=Math.max(0,Math.min(W-sw,hero.x-sw/2+(shake?rnd(-shake,shake):0)));cam.y=Math.max(0,Math.min(W-sh,hero.y-sh/2+(shake?rnd(-shake,shake):0)));
  g.setTransform(d*zoom,0,0,d*zoom,-cam.x*d*zoom,-cam.y*d*zoom);
  g.lineJoin=g.lineCap='round';
  g.drawImage(ground,0,0,W,W);
  if(map==='town'){drawHome();if(typeof drawDais==='function')drawDais()}
  drawLairs();
  eyes=[];
  const seen=o=>o.x>cam.x-100&&o.x<cam.x+sw+100&&o.y>cam.y-100&&o.y<cam.y+sh+100;
  const list=[...(typeof landmarkList==='function'?landmarkList():[]),...deco.filter(seen).map(o=>[o.y,()=>drawDeco(o)]),...beasts.filter(b=>!b.dead&&seen(b)).map(b=>[b.y,()=>drawBeast(b)])];
  list.push(...falls.filter(seen).map(o=>[o.y,()=>drawFall(o)]));
  const hall=map==='town'&&me&&typeof thronesList==='function';
  if(hall)list.push(...thronesList());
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
  if(hall)throneLabels();
  drawSlashes();
  if(typeof drawBubbles==='function')drawBubbles();
  for(const t of texts)label(String(t.msg),t.x,t.y-(1-t.t)*34,t.color,15);
  // 흘러가는 안개, 날리는 불씨, 화면 가장자리의 어둠
  for(const q of bolts){g.beginPath();let x=q.x+25,y=q.y-230;g.moveTo(x,y);for(let i=1;i<=6;i++){x=q.x+(i<6?rnd(-18,18):0);y=q.y-230+i*38;g.lineTo(x,y)}
    g.lineWidth=7;g.strokeStyle='#ffe45c99';g.stroke();g.lineWidth=2.5;g.strokeStyle='#fff';g.stroke()}
  g.setTransform(d,0,0,d,0,0);
  weather();
  if(me&&hero.hurt>0){const a=hero.hurt/.45*.55,v=g.createRadialGradient(vw/2,vh/2,Math.min(vw,vh)*.3,vw/2,vh/2,Math.hypot(vw,vh)*.55);v.addColorStop(0,'rgba(190,10,0,0)');v.addColorStop(1,`rgba(190,10,0,${a})`);g.fillStyle=v;g.fillRect(0,0,vw,vh)}
  for(let i=0;i<5;i++){const x=((i*311+time*(9+i*2))%(vw+400))-200,y=(i*197+40)%(vh+60);
    g.save();g.translate(x,y);g.scale(1,.3);const f=g.createRadialGradient(0,0,0,0,0,170);f.addColorStop(0,'rgba(170,180,210,.11)');f.addColorStop(1,'rgba(170,180,210,0)');blob(0,0,170,170,f);g.restore()}
  for(let i=0;i<12;i++){const x=(i*131+Math.sin(time+i)*30+time*6)%vw,y=vh-((i*89+time*(16+i*2))%(vh+20));
    blob(x,y,1.6,1.6,`rgba(255,${110+i*8},40,${.35+Math.sin(time*5+i)*.25})`)}
  g.fillStyle=shade;g.fillRect(0,0,vw,vh);
  if(me){
    drawMap();
    if(map==='cave')label(`🕳️ ${floor}층 · 내 최고 ${me.cave}층`,vw/2,vh-182,'#ffd9a0',15);
    const boss=beasts.find(b=>!b.dead&&b.angry&&statOf(b).boss);
    if(boss){const s=statOf(boss),w=Math.min(360,vw-40),x=(vw-w)/2,y=vh-150;
      g.fillStyle='#000b';g.fillRect(x-2,y-2,w+4,14);g.fillStyle='#d6231b';g.fillRect(x,y,w*Math.max(0,boss.hp)/boss.max,10);label(`👑 ${s.name}`,vw/2,y-8,'#ffd9a0',14)}
    if(banner){g.globalAlpha=Math.min(1,banner.t);const y=vh*.34;g.fillStyle='rgba(10,4,0,.7)';g.fillRect(0,y-42,vw,84);
      label(banner.title,vw/2,y,banner.color,Math.min(30,vw/13));label(banner.sub,vw/2,y+28,'#fff',14);g.globalAlpha=1}
  }
  if(press&&press.drag)for(const [x,y,r,c] of [[press.x,press.y,44,'#fff4'],[press.x+press.dx,press.y+press.dy,20,'#fffb']]){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
}
function hud(){
  $('who').textContent=`Lv.${me.lv} ${me.id} · 💰 ${me.gold.toLocaleString()}`;
  $('hpBar').style.width=Math.max(0,me.hp/maxHp()*100)+'%';$('hpText').textContent=`체력 ${Math.ceil(me.hp)} / ${maxHp()}${barrier>0?' 🫧'+short(R(barrier)):''}`;
  $('xpBar').style.width=(me.lv>=LV_MAX?100:me.xp/need(me.lv)*100)+'%';$('xpText').textContent=me.lv>=LV_MAX?'👑 최고 레벨':`경험치 ${Math.floor(me.xp)} / ${need(me.lv)}`;
  $('stat').textContent=`💪 ${short(str())}  🛡️ ${short(def())}  🦴 ${short(me.kills)}  🚩 ${me.conq.length}/${Object.keys(REGIONS).length}`;
  $('shopBtn').classList.toggle('hide',!shopNear());
  $('meat').textContent=me.meat;
  if(buffs.str>0)$('stat').textContent+=`  🔴${Math.ceil(buffs.str)}초`;
  if(buffs.def>0)$('stat').textContent+=`  🍄${Math.ceil(buffs.def)}초`;
}
const short=v=>v>=10000?(v/10000).toFixed(v>=1e6?0:1)+'만':String(v); // 큰 숫자 줄여 쓰기
let picked=null; // {kind:'item'|'use', key}
const statText=k=>[['힘',ITEMS[k].str],['방어',ITEMS[k].def],['체력',ITEMS[k].hp]].filter(x=>x[1]).map(x=>`${x[0]} +${x[1].toLocaleString()}`)
  .concat(SPEED[k]?[`속도 +${SPEED[k]}%`]:[]).join(' · ');
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function cell(icon,name,count,color,onclick){
  const b=el('button','cell');
  const ic=el('span','ic');ic.append(icon);b.append(ic,el('span','nm',name));
  if(count>1)b.append(el('span','cnt',String(count)));
  b.style.borderColor=color;b.onclick=onclick;return b;
}
function drawDoll(){ // 장착한 모습 미리보기
  const c=$('doll'),main=g,pos={x:hero.x,y:hero.y,face:hero.face,walk:hero.walk,swing:hero.swing,hurt:hero.hurt};
  g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
  g.setTransform(2.7,0,0,2.7,c.width/2-32,c.height-66);g.lineJoin=g.lineCap='round';
  Object.assign(hero,{x:0,y:0,face:1,walk:0,swing:0,hurt:0});
  drawHero(true);
  Object.assign(hero,pos);g=main;
}
function bag(){
  for(const slot in SLOTS){
    const k=me[slot],[name,icon]=SLOTS[slot],box=$('slot-'+slot);box.textContent='';
    const c=k?cell(pic(k),ITEMS[k].name,1,rarity(k),()=>{picked={kind:'item',key:k};bag()}):cell(icon,name,1,'#b99a66',null);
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
    const c=cell(pic(k),ITEMS[k].name,me.bag[k],rarity(k),()=>{picked={kind:'item',key:k};bag()});
    if(me[ITEMS[k].type]===k)c.classList.add('worn');else if(fresh.has(k))c.append(el('span','new','NEW'));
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
  if(!confirm(`${!use&&RELICS[k]?'🌟 아주 귀한 전설 유물이에요! 정말 ':''}${name} ${n}개를 버릴까요?${worn?'\n착용 중인 장비예요. 버리면 해제돼요.':''}`))return;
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
    const it=ITEMS[k],on=me[it.type]===k,title=el('b','',it.name);title.style.color=rarity(k);title.prepend(pic(k),' ');
    text.append(title,el('br'),el('small','',`${SLOTS[it.type][0]} · ${statText(k)}`));
    fresh.delete(k);if(!on)text.append(el('br'),el('small','',me[it.type]?`지금 착용: ${ITEMS[me[it.type]].name} · 바꾸면 이렇게 달라져요`:'지금 이 자리는 비어 있어요'),deltaRow(k));
    const power=(RELICS[k]||SHOP[k]||{}).power;if(power)text.append(el('br'),el('small','',`✨ ${power}`));
    const pt=effectText(k);if(pt)text.append(el('br'),el('small','proc',pt));
    const set=setText(k);if(set){const s=el('small','',set);s.style.whiteSpace='pre-line';text.append(el('br'),s)}
    act(on?'해제':'장착',()=>{if(on){me[it.type]='';dirty=true}else equip(k);showOffer()});
    dropButtons(k,false,act);
  }
}

/* ---------- 상점 ---------- */
const STALL={x:HOME.x-112,y:HOME.y+40},LAND_STALL={x:HOME.x-150,y:HOME.y+35};
const stallAt=()=>map==='town'?STALL:LAND_STALL;
const shopNear=()=>map==='town'?dist(hero,HOME)<HOME_R:dist(hero,LAND_STALL)<170;
let shopTab='buy';
const better=k=>worth(k)>worth(me[ITEMS[k].type]); // 지금 입은 것보다 좋은 장비는 한꺼번에 팔지 않아요
const spare=k=>me[ITEMS[k].type]===k?0:me.bag[k]||0; // 착용 중인 장비는 팔 수 없어요
function shopRow(icon,name,info,color,buttons){
  const row=el('div','row'),text=el('div','txt'),title=el('b','',typeof icon==='string'?`${icon} ${name}`:name);title.style.color=color;if(typeof icon!=='string')title.prepend(icon);
  text.append(title,el('small','',info));row.append(text);
  for(const [label,fn,off] of buttons){const b=el('button','',label);b.disabled=!!off;b.onclick=()=>{fn();me.hp=Math.min(me.hp,maxHp());hud();shop()};row.append(b)}
  $('shopList').append(row);
}
// 팔 때는 묻지 않아요. 대신 방금 판 것은 상점에서 되돌릴 수 있어요
let undo=null,was=null;
const before=()=>was={bag:{...me.bag},use:{...me.use},meat:me.meat};
function sold(gain){const back=[];for(const k in was.bag){const n=was.bag[k]-(me.bag[k]||0);if(n>0)back.push(['bag',k,n])}for(const k in was.use){const n=was.use[k]-(me.use[k]||0);if(n>0)back.push(['use',k,n])}undo={who:me,gain,back,meat:was.meat-me.meat};me.gold+=gain;keep()}
function unsell(){if(!undo||undo.who!==me||me.gold<undo.gain)return;for(const [w,k,n] of undo.back)me[w][k]=(me[w][k]||0)+n;me.meat+=undo.meat;me.gold-=undo.gain;undo=null;log('↩️ 방금 판 것을 되돌렸어요');keep()}
function buy(k){
  if(me.gold<SHOP[k].price||me.bag[k])return;
  if(!confirm(`${ITEMS[k].name}을(를) ${SHOP[k].price.toLocaleString()}원에 살까요?`))return;
  me.gold-=SHOP[k].price;me.bag[k]=1;fresh.add(k);keep();
  const now=me[ITEMS[k].type],tell=now?compareGear(k).map(x=>`${x.n} ${x.d>0?'▲':'▼'}${short(Math.abs(x.d))}${x.u}`).join('\n'):'';
  if(!now||confirm(`${ITEMS[k].name}을(를) 샀어요! 지금 바로 장착할까요?\n\n지금 장비: ${ITEMS[now].name}\n${tell}`))equip(k);else log('🎒 가방에 넣어뒀어요');
}
const bulk=()=>Object.keys(ITEMS).filter(k=>!special(k)&&!Object.values(REGIONS).some(r=>r.trophy===k)&&spare(k)>0);
function shop(){
  const list=$('shopList'),top=list.scrollTop;list.textContent='';
  $('gold').textContent=`💰 ${me.gold.toLocaleString()}원`;
  $('tabBuy').classList.toggle('on',shopTab==='buy');$('tabSell').classList.toggle('on',shopTab==='sell');
  if(shopTab==='buy'){
    const town=map==='town',star=!town&&contested(map);
    $('shopNote').textContent=town?'':REGIONS[map].space?'🚀 우주 상점! 몬스터를 잡아 모은 돈으로 최고의 장비를 사세요':star?`★ ${ownerOf(map).id}님이 차지한 땅이라 강화 장비가 들어왔어요`:'다른 유저가 이 땅을 차지하면 ★강화 장비가 들어와요';
    let shopHead='';
    for(const k in SHOP){const far=!town&&REGIONS[map].space;if(town?SHOP[k].zone:SHOP[k].zone!==map||!far&&SHOP[k].star!==star)continue;
      const head=far&&(ITEMS[k].limited?'💎 한정판 · 여기서만 팔아요':ITEMS[k].star?'★ 강화 세트':'🚀 행성 세트');if(head&&head!==shopHead){shopHead=head;list.append(el('h3','spaceHead',head))}const own=!!me.bag[k],p=SHOP[k].price;
      shopRow(pic(k),ITEMS[k].name,statText(k)+(SHOP[k].power?` · ✨${SHOP[k].power}`:'')+(effectText(k)?`\n${effectText(k)}`:''),'#e8590c',[[own?'보유 중':`${p.toLocaleString()}원`,()=>buy(k),own||me.gold<p]])}
    for(const k in SUPPLY)shopRow(USES[k].icon,USES[k].name,`${USES[k].text} · 보유 ${me.use[k]||0}`,'#4a2c12',
      [[`${SUPPLY[k]}원`,()=>{if(me.gold>=SUPPLY[k]){me.gold-=SUPPLY[k];me.use[k]=(me.use[k]||0)+1;keep()}},me.gold<SUPPLY[k]]]);
  }else{
    $('shopNote').textContent='';
    if(undo&&undo.who===me){const b=el('button','wide',`↩️ 방금 판 것 되돌리기 (-${undo.gain.toLocaleString()}원)`);b.disabled=me.gold<undo.gain;b.onclick=unsell;list.append(b)}
    const spares=bulk().filter(k=>!better(k)),total=spares.reduce((sum,k)=>sum+spare(k)*priceOf(k),0);
    if(spares.length){const b=el('button','wide',`안 쓰는 장비만 팔기 (+${total.toLocaleString()}원)`);
      b.onclick=()=>{before();for(const k of spares){const n=spare(k);me.bag[k]-=n;if(me.bag[k]<1)delete me.bag[k]}sold(total);hud();shop()};list.append(b)}
    // 착용 장비를 뺀 모든 것을 한 번에
    const uses=Object.keys(USES).filter(k=>me.use[k]&&k!=='breaker'),every=Object.keys(ITEMS).filter(k=>!special(k)&&!better(k)&&spare(k)>0),usePrice=k=>priceOfUse(k);
    const sum=me.meat*4+uses.reduce((a,k)=>a+me.use[k]*usePrice(k),0)+every.reduce((a,k)=>a+spare(k)*priceOf(k),0);
    if(sum){const b=el('button','wide',`💰 전부 팔기 (+${sum.toLocaleString()}원)`);
      b.onclick=()=>{before();
        me.meat=0;for(const k of uses)me.use[k]=0;for(const k of every)delete me.bag[k];sold(sum);hud();shop()};list.append(b)}
    // 지금 입은 것보다 약한 심연 장비 정리
    const weak=Object.keys(ITEMS).filter(k=>ITEMS[k].set!==undefined&&spare(k)>0&&worth(k)<worth(me[ITEMS[k].type])),weakSum=weak.reduce((a,k)=>a+spare(k)*priceOf(k),0);
    if(weak.length){const b=el('button','wide',`🔮 약한 심연 장비 ${weak.length}개 팔기 (+${weakSum.toLocaleString()}원)`);
      b.onclick=()=>{before();for(const k of weak)delete me.bag[k];sold(weakSum);hud();shop()};list.append(b)}
    if(me.meat)shopRow('🍖','고기',`${me.meat}개 · 개당 4원`,'#4a2c12',[['1개',()=>{before();me.meat--;sold(4)}],['전부',()=>{before();const n=me.meat;me.meat=0;sold(n*4)}]]);
    for(const k in USES)if(me.use[k]){const p=priceOfUse(k);
      shopRow(USES[k].icon,USES[k].name,`${me.use[k]}개 · 개당 ${p}원`,'#4a2c12',[['1개',()=>{before();me.use[k]--;sold(p)}],['전부',()=>{before();const n=me.use[k];me.use[k]=0;sold(n*p)}]])}
    for(const k in ITEMS)if(spare(k)>0)shopRow(pic(k),ITEMS[k].name,`${spare(k)}개 · 개당 ${priceOf(k)}원`,rarity(k),
      [['1개',()=>{before();me.bag[k]--;if(me.bag[k]<1)delete me.bag[k];sold(priceOf(k))}],['전부',()=>{const n=spare(k);before();delete me.bag[k];sold(n*priceOf(k))}]]);
    if(!list.children.length)list.textContent='팔 수 있는 물건이 없어요. 사냥을 다녀오세요!';
  }
  list.scrollTop=top;
  $('shopModal').classList.remove('hide');
}
function openShop(){if(!me)return;$('shopTitle').textContent=map==='town'?'🏪 원시 상점':`${REGIONS[map].icon} ${REGIONS[map].name} 상점`;shopTab='buy';target=dest=null;auto=false;$('auto').classList.remove('on');$('shopList').scrollTop=0;shop()}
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
    const in3d=window.Skin&&window.Skin.ready,p=in3d?window.Skin.pickW(e.clientX,e.clientY):{x:cam.x+e.clientX/zoom,y:cam.y+e.clientY/zoom};
    if(shopNear()&&dist(p,stallAt())<48){press=null;return openShop()}
    const hit=in3d?window.Skin.pickB(e.clientX,e.clientY):beasts.filter(b=>!b.dead&&Math.hypot(b.x-p.x,b.y-p.y)<statOf(b).size+22).sort((a,b)=>dist(a,p)-dist(b,p))[0];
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
// 게임하는 동안 휴대폰 화면이 저절로 꺼지지 않게 해요 (다른 앱에 다녀오면 풀리므로 다시 걸어요)
let awake=null,asking=false;
async function keepAwake(){
  if(!me||document.hidden||asking||awake&&!awake.released||!navigator.wakeLock)return;
  asking=true;
  try{awake=await navigator.wakeLock.request('screen')}catch(e){awake=null} // 절전 모드면 거절될 수 있어요
  asking=false;
}
addEventListener('visibilitychange',()=>{document.hidden?Music.stop():me&&Music.start();keepAwake()});
// 휴대폰에서 소리가 멈췄다면 다음 터치 때 다시 켜요
addEventListener('pointerup',()=>{if(me){Music.wake();keepAwake()}});
$('rankClose').onclick=()=>$('rankModal').classList.add('hide');
$('close').onclick=()=>$('bagModal').classList.add('hide');
const closeMenu=()=>$('menuModal').classList.add('hide');
function quit(){me=null;location.reload()}
$('menu').onclick=()=>{$('menuMsg').textContent='';$('menuMusic').textContent=Music.on?'🔊 음악 끄기':'🔇 음악 켜기';$('menuModal').classList.remove('hide')};
$('resume').onclick=closeMenu;
$('menuCave').onclick=()=>{
  if(chased()){log('😡 쫓기는 중에는 동굴에 갈 수 없어요');return $('menuMsg').textContent='😡 쫓기는 중에는 갈 수 없어요'}
  closeMenu();if(map==='cave')return;
  pickFloor();
};
$('menuMusic').onclick=()=>{Music.toggle();soundIcon();$('menuMusic').textContent=Music.on?'🔊 음악 끄기':'🔇 음악 켜기'};
$('saveNow').onclick=async()=>{$('menuMsg').textContent='저장 중...';$('menuMsg').textContent=await save()?'✅ 저장했어요':'⚠️ 이 기기에만 저장했어요'};
$('saveQuit').onclick=async()=>{
  $('menuMsg').textContent='저장 중...';
  const ok=await save();
  if(!ok&&cloud){$('menuMsg').textContent='⚠️ 온라인 저장에 실패했어요. 다시 눌러주세요';return}
  quit();
};
addEventListener('pagehide',()=>{if(dirty)keep()});
const chased=()=>map!=='cave'&&beasts.some(b=>!b.dead&&b.angry&&b.chase);
function showMap(){
  const list=$('mapList'),run=chased();list.textContent='';
  $('mapMsg').textContent=run?'😡 쫓기는 중에는 순간이동할 수 없어요. 관문을 지나 마을로!':'';
  for(const key of ['town',...Object.keys(REGIONS)]){
    if(key===SPACE[0][0])list.append(el('h3','spaceHead','🚀 우주 원정 · 레벨 100~2000'));
    const r=REGIONS[key],o=r&&ownerOf(key),row=el('div','row'),text=el('div','txt'),here=key===map;
    text.append(el('b','',r?`${r.icon} ${r.name} (Lv.${r.lv})`:'🏕️ 마을'),
      el('small','',!r?'체력 회복 · 상점':!o?'아직 주인이 없어요':`👑 점령: ${o.id}${contested(key)?' · 몬스터 강화, ★장비 판매':''}`));
    const walk=key==='town'&&(run||map==='town');
    const lock=locked(key),b=el('button','',walk?'걸어가기':here?'현재 위치':lock?`🔒 Lv.${gateLv(key)}`:'이동');
    b.disabled=!walk&&(here||run||lock);if(lock)row.style.opacity=.55;
    b.onclick=()=>{
      $('mapModal').classList.add('hide');stopAuto();target=null;
      if(walk){dest={...HOME};log(map==='town'?'마을로 걸어가요':'귀환 관문으로 걸어가요')}
      else if(key==='town'){goHome();log('🏕️ 마을로 이동했어요')}
      else enter(key);
    };
    row.append(text,b);list.append(row);
  }
  const row=el('div','row'),text=el('div','txt'),b=el('button','',map==='cave'?'도전 중':'도전');
  text.append(el('b','','🕳️ 동굴 도전 (최종장)'),el('small','',`${TOP_FLOOR}층까지 강해지는 몬스터 · ${me.lv<CAVE_LV?`🔒 레벨 ${CAVE_LV}부터`:`내 최고 ${me.cave}층`}`));
  b.disabled=run||map==='cave'||me.lv<CAVE_LV;b.onclick=()=>{$('mapModal').classList.add('hide');pickFloor()};
  row.append(text,b);list.append(row);
  $('mapModal').classList.remove('hide');
}
$('topMap').onclick=()=>$('home').onclick();
// 어느 층부터 도전할지 골라요: 1층, 또는 100층부터 50층 간격
const CAVE_LV=100; // 동굴은 이 레벨부터 들어갈 수 있어요
function pickFloor(){
  if(me.lv<CAVE_LV){announce('🔒 동굴은 아직 위험해요',`레벨 ${CAVE_LV}부터 들어갈 수 있어요 (지금 Lv.${me.lv})`,'#ffb46a');banner.t=2.5;return log(`🔒 동굴은 레벨 ${CAVE_LV}부터 들어갈 수 있어요`)}
  const list=$('floorList');list.textContent='';
  for(const f of [1,...Array.from({length:TOP_FLOOR/50},(_,i)=>50+i*50)]){
    const king=kingAt(f),open=f<=(Math.floor(me.cave/100)+1)*100;
    const b=el('button',king?'king':'',`${king?'👑 ':''}${f}층`),n=floorAtk(f);b.disabled=!open;b.append(el('small','',!open?`🔒 ${Math.floor((f-1)/100)*100}층 왕부터`:f<=me.cave?'✅ 돌파함':king?king[0]:`${f>=DOOM_FLOOR?'💀 ':''}공격력 ${n.toLocaleString()}`));if(f===Math.max(1,Math.floor(me.cave/50)*50))b.id='floorNow';
    b.onclick=()=>{$('caveModal').classList.add('hide');enterCave(f)};list.append(b)}
  $('floorNote').textContent=`내 기록 ${me.cave}층 · 👑 100층마다 왕을 쓰러뜨려야 기록이 남고 다음 구간이 열려요 · 💀 ${DOOM_FLOOR}층부터 초살 공격`;
  $('caveModal').classList.remove('hide');
  const now=$('floorNow');list.scrollTop=now?Math.max(0,now.offsetTop-list.offsetTop-60):0;
}
$('caveNo').onclick=()=>$('caveModal').classList.add('hide');
$('topCave').onclick=()=>$('menuCave').onclick();
$('mapClose').onclick=()=>$('mapModal').classList.add('hide');
$('home').onclick=async()=>{showMap();await refreshLands();if(!$('mapModal').classList.contains('hide'))showMap()};
//()=>{auto=false;$('auto').classList.remove('on');target=null;dest={...HOME};log(map==='town'?'마을로 걸어가요':'귀환 관문으로 걸어가요')};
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
  keepAwake();me.hp=Math.min(me.hp,maxHp());$('pw').value='';$('pw').blur();
  try{localStorage.setItem('stoneage-last',id)}catch(e){}
  $('id').blur();
  for(const el of ['login'])$(el).classList.add('hide');
  $('hud').classList.remove('hide');$('sound').classList.remove('hide');$('actions').classList.remove('hide');$('topBar').classList.remove('hide');
  log(isNew?`환영해요, ${id}님! 마을 밖의 슬라임부터 사냥해보세요`:`다시 오셨네요, ${id}님!`);
  if(me.pastCave&&!me.king){announce('👑 동굴 기록이 새로 시작돼요','이제 100층마다 있는 왕을 쓰러뜨려야 기록이 남아요','#ffd23f');banner.t=5;log(`이전에 간 ${me.pastCave}층은 왕을 이기지 않아서 기록에서 빠졌어요`)}
  if(restored)log('저장 안 된 진행을 불러왔어요. 메뉴에서 저장해주세요');
  refreshLands();setInterval(refreshLands,60000);
  if(isNew)save();else{$('sync').textContent=cloud?'☁️ 온라인 연결됨':'⚠️ 이 기기에만 저장돼요';if(cloud&&!restored)publishRank(me)}
}
$('start').onclick=start;
for(const el of ['id','pw'])$(el).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&!me&&!$('start').disabled)$('start').click()});
try{$('id').value=localStorage.getItem('stoneage-last')||''}catch(e){}
setInterval(()=>{if(dirty)keep()},5000);
addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)keep()});
addEventListener('resize',size);size();
let last=0,smooth=.016;
function frame(now){
  // 프레임 간격이 들쭉날쭉해도 걸음이 부드럽게 보이도록 고르게 펴요
  smooth+=(Math.min(.05,(now-last)/1000||0)-smooth)*.2;last=now;const stop=window.Skin&&Skin.takeStop&&Skin.takeStop(smooth),dt=window.frameDt=stop?smooth*.18:smooth; // 큰 한 방에는 시간이 잠깐 느려져요
  if(me){if(!document.querySelector('.modal:not(.hide)'))update(dt);hud()}else time+=dt;
  draw();requestAnimationFrame(frame);
}
setMap('town');
requestAnimationFrame(frame);
