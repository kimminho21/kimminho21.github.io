'use strict';
// 전설 유물: 히든 캐릭터와 동굴에서만 아주 드물게 나와요. 상점에 없고 팔 수 없어요
const RELICS={
  relic_hammer:{item:E('태초의 거인 망치','weapon',600,0,0,'relic'),icon:'🔨',power:'25% 확률로 치명타 (피해 200%)'},
  relic_helm:{item:E('거신의 황금 투구','hat',150,130,1500,'relicHat'),icon:'👑',power:'힘 +15%'},
  relic_armor:{item:E('영원의 용린갑','armor',80,300,3200,'#d9a520'),icon:'🐉',power:'받는 피해 -25%'},
  relic_boots:{item:E('천공의 날개신','boots',70,120,1000,'#ffe27a'),icon:'🪽',power:'이동속도 +60%'},
  relic_heart:{item:E('태양의 심장','acc',170,110,1800,''),icon:'☀️',power:'체력이 매초 3% 회복'}
};
for(const [k,r] of Object.entries(RELICS)){ITEMS[k]=r.item;ICON[k]=r.icon}
PERK.relic_hammer={crit:.25};PERK.relic_helm={might:.15};PERK.relic_armor={guard:.25};PERK.relic_heart={regen:.03};
ICON.relic=RELICS.relic_hammer.icon;ICON.relicHat=RELICS.relic_helm.icon;
SPEED.relic_boots=60;

// 획득 판정. 아직 없는 것부터 나오고, 다 모았으면 큰돈으로 받아요
function rollRelic(chance){
  if(Math.random()>=chance)return false;
  const left=Object.keys(RELICS).filter(k=>k.startsWith('relic_')&&!me.bag[k]);
  if(!left.length){me.gold+=20000;log('🌟 전설의 보물! +20,000원');return true}
  const k=left[Math.random()*left.length|0];
  gain(k);
  announce('🌟 전설 유물 획득!',`${ITEMS[k].name} · ${RELICS[k].power}`,'#ffd23f');banner.t=5;
  for(let i=0;i<4;i++)burst(hero.x+rnd(-70,70),hero.y-rnd(10,90),['#ffd23f','#fff6c0'][i%2],30,260);
  save();return true;
}

/* ---------- 모습 ---------- */
const goldGlow=(x,y,r,a=.5)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(255,215,80,${a+Math.sin(time*4)*.12})`);gr.addColorStop(1,'rgba(255,215,80,0)');blob(x,y,r,r,gr)};
WEAPON_ART.relic_hammer=()=>{
  g.save();g.scale(.8,.8);
  goldGlow(0,-46,30);haft(-40,'#4a2c14',5.6);lash(-6);
  poly([[-19,-58],[-13,-64],[13,-64],[19,-58],[19,-38],[13,-32],[-13,-32],[-19,-38]],'#e0aa22');
  for(const x of [-19,19])poly([[x,-55],[x*1.35,-48],[x,-41]],'#fff1b0');
  facet([[-13,-62],[13,-62],[9,-55],[-9,-55]],'#ffffff66');
  vein([[-8,-54],[0,-46],[-4,-38]],'#7ff4ff',2);vein([[8,-54],[2,-46],[8,-38]],'#7ff4ff',2);
  oval(0,-47,4.5,4.5,'#ff5a2a');
  g.restore();
};
const baseArmor=armorArt,baseHat=hatArt,baseAcc=accArt,baseFoot=footArt;
armorArt=k=>{baseArmor(k);if(k!=='relic_armor')return;
  for(const y of [3,8,13])for(const x of [-8,0,8]){g.beginPath();g.arc(x+(y===8?4:0),y-2,4,0,Math.PI);g.lineWidth=1.6;g.strokeStyle='#7a4a05';g.stroke()}
  for(const x of [-14,14]){oval(x,0,9,7,'#ffd23f');tri(x,-5,x<0?-6:6,-13,3.5,'#fff4d6')}
  goldGlow(0,4,12,.7);oval(0,4,3.5,3.5,'#ff5a2a');
};
hatArt=k=>{if(k!=='relic_helm')return baseHat(k);
  goldGlow(0,-38,26,.4);
  for(const s of [-1,1])poly([[s*12,-30],[s*27,-40],[s*25,-58],[s*19,-45],[s*9,-39]],'#fff1c8');
  poly([[-17,-22],[-16,-36],[-7,-44],[0,-52],[7,-44],[16,-36],[17,-22],[9,-27],[-9,-27]],'#f2bc2a');
  oval(0,-36,3.6,4.4,'#ff3b3b');for(const x of [-9,9])oval(x,-33,2,2,'#7ff4ff');
};
accArt=k=>{if(k!=='relic_heart')return baseAcc(k);
  goldGlow(1,7,14,.8);
  for(let i=0;i<8;i++){const a=i*Math.PI/4+time;tri(1+Math.cos(a)*5,7+Math.sin(a)*5,Math.cos(a)*5,Math.sin(a)*5,1.8,'#ffd23f')}
  oval(1,7,5.5,5.5,'#ff7a1f');blob(0,5.5,2,2,'#fff6c0');
};
footArt=(x,k)=>{if(k!=='relic_boots')return baseFoot(x,k);
  stick(x-4.5,9,9,9,'#e6b32c');oval(x+2,18,7,4.5,'#e6b32c');stick(x-4.5,11,9,2.5,'#fff1b0');
  for(const y of [8,12,16])poly([[x-4,y],[x-20,y-8],[x-13,y-1],[x-4,y+3]],'#fffdf0');
};

/* ---------- 신화 장비: 동굴에서만, 아주아주 드물게 ---------- */
const MYTHS={
  myth_blade:{item:E('창세의 검','weapon',1100,0,0,'myth'),icon:'🗡️',power:'치명타 30% · 공격 시 체력 3% 흡수',perk:{crit:.3,steal:.03}},
  myth_crown:{item:E('천지의 왕관','hat',300,260,3000,'mythHat'),icon:'👑',power:'힘 +25% · 경험치 +50%',perk:{might:.25,xp:.5}},
  myth_armor:{item:E('혼돈의 갑주','armor',150,600,7000,'#3a1a5a'),icon:'🛡️',power:'받는 피해 -40%',perk:{guard:.4}},
  myth_boots:{item:E('시공의 발걸음','boots',140,240,2000,'#8a5aff'),icon:'👢',power:'이동속도 +90% · 치명타 10%',perk:{crit:.1}},
  myth_tear:{item:E('세계수의 눈물','acc',320,220,4000,''),icon:'💧',power:'체력이 매초 6% 회복',perk:{regen:.06}}
};
for(const [k,m] of Object.entries(MYTHS)){RELICS[k]=m;ITEMS[k]=m.item;ICON[k]=m.icon;PERK[k]=m.perk}
ICON.myth=MYTHS.myth_blade.icon;ICON.mythHat=MYTHS.myth_crown.icon;SPEED.myth_boots=90;
// 10층 아래에서는 안 나와요. 깊이 내려갈수록 조금씩 잘 나와요
function rollMyth(level,boss,hidden){
  if(level<10)return false;
  const chance=(hidden?.04:boss?.012:.0012)*(1+Math.min(level,100)/50);
  if(Math.random()>=chance)return false;
  const left=Object.keys(MYTHS).filter(k=>!me.bag[k]);
  if(!left.length){me.gold+=100000;log('🌌 신화의 보물! +100,000원');return true}
  const k=left[Math.random()*left.length|0];
  gain(k);
  announce('🌌 신화 장비 획득!!',`${ITEMS[k].name} · ${MYTHS[k].power}`,'#d9a8ff');banner.t=6;
  for(let i=0;i<7;i++)burst(hero.x+rnd(-90,90),hero.y-rnd(10,110),['#d9a8ff','#7fd8ff','#fff'][i%3],34,300);
  shake=10;save();return true;
}
const mythGlow=(x,y,r)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(180,110,255,${.6+Math.sin(time*4)*.15})`);gr.addColorStop(1,'rgba(90,200,255,0)');blob(x,y,r,r,gr)};
WEAPON_ART.myth_blade=()=>{g.save();g.scale(.86,.86);mythGlow(0,-46,30);haft(-12,'#1c1030',5);
  poly([[-16,-14],[-5,-19],[5,-19],[16,-14],[5,-11],[-5,-11]],'#e8b426');poly([[-7,-18],[-9,-60],[0,-82],[9,-60],[7,-18]],'#5a3aa8');
  poly([[-3,-20],[-4,-58],[0,-74],[4,-58],[3,-20]],'#e6dcff');vein([[0,-22],[-2,-36],[2,-48],[0,-66]],'#7ff4ff',1.6);oval(0,-14,3.6,3.6,'#7ff4ff');g.restore()};
const armorM=armorArt,hatM=hatArt,accM=accArt,footM=footArt;
armorArt=k=>{armorM(k);if(k!=='myth_armor')return;for(const s of [-1,1]){poly([[s*11,-1],[s*24,-13],[s*21,1],[s*28,4],[s*15,9]],'#5a2a8a');vein([[s*13,1],[s*22,-9]],'#7ff4ff',1.4)}mythGlow(0,5,13);poly([[0,0],[5,5],[0,12],[-5,5]],'#7ff4ff')};
hatArt=k=>{if(k!=='myth_crown')return hatM(k);mythGlow(0,-42,28);poly([[-18,-24],[-22,-50],[-11,-38],[-8,-58],[0,-42],[8,-58],[11,-38],[22,-50],[18,-24]],'#e8c04a');for(const [x,y] of [[0,-34],[-11,-31],[11,-31]])oval(x,y,3,3.6,'#b060ff')};
accArt=k=>{if(k!=='myth_tear')return accM(k);mythGlow(1,8,16);poly([[1,-2],[7,8],[5,13],[1,15],[-3,13],[-5,8]],'#7ff4ff');blob(-1,8,1.6,2.6,'#fff')};
footArt=(x,k)=>{if(k!=='myth_boots')return footM(x,k);stick(x-4.5,9,9,9,'#4a2a8a');oval(x+2,18,7,4.5,'#4a2a8a');stick(x-4.5,11,9,2.5,'#7ff4ff');mythGlow(x-4,16,11);for(const y of [9,15])poly([[x-4,y],[x-18,y-5],[x-4,y+3]],'#c8a8ff')};

/* ---------- 초월 장비: 히든 캐릭터마다 하나씩, 가장 드물고 가장 강해요 ---------- */
const SUPREME={
  hv0:['sp_dumbbell',E('투신의 황금 쌍추','weapon',1800,100,2000,'sp0'),'⚒️','치명타 40% · 힘 +30%',{crit:.4,might:.3}],
  hv1:['sp_shoes',E('번개 발의 천상 신발','boots',300,400,4000,'#ff5a8a'),'👟','이동속도 +120% · 사냥 돈 +200%',{gold:2}],
  hv2:['sp_glasses',E('시간 술사의 혜안 안경','hat',500,420,5000,'sp2'),'🕶️','경험치 +100% · 치명타 20%',{xp:1,crit:.2}],
  hv3:['sp_coat',E('철벽 장군의 외투','armor',300,950,11000,'#4a5a24'),'🧥','받는 피해 -50%',{guard:.5}],
  hv4:['sp_tie',E('도박사의 황금 넥타이','acc',650,380,6000,''),'👔','사냥 돈 +300% · 힘 +15%',{gold:3,might:.15}],
  hv5:['sp_coupon',E('흡혈 여왕의 피의 계약서','acc',480,480,7000,''),'📜','공격 시 체력 4% 흡수 · 사냥 돈 +150%',{steal:.04,gold:1.5}],
  hv6:['sp_bandage',E('되살아난 파라오의 붕대','armor',260,700,15000,'#e8e2d4'),'🩹','체력이 매초 8% 회복',{regen:.08}],
  hv7:['sp_ram',E('기계 심장의 황금 회로','acc',600,450,8000,''),'💾','치명타 30% · 경험치 +60%',{crit:.3,xp:.6}]
};
for(const [k,item,icon,power,perk] of Object.values(SUPREME)){RELICS[k]={item,icon,power,perk,supreme:true};ITEMS[k]=item;ICON[k]=icon;PERK[k]=perk}
ICON.sp0=SUPREME.hv0[2];ICON.sp2=SUPREME.hv2[2];SPEED.sp_shoes=120;
function rollSupreme(type){
  const [k,,icon,power]=SUPREME[type],boss=HIDDEN[type].boss;
  if(Math.random()>=(boss?.05:.015))return false;
  if(me.bag[k]){me.gold+=200000;log('💫 초월의 보물! +200,000원');return true}
  gain(k);
  announce(`💫 초월 장비 획득!!! ${icon}`,`${ITEMS[k].name} · ${power}`,'#7ff4ff');banner.t=7;
  for(let i=0;i<10;i++)burst(hero.x+rnd(-120,120),hero.y-rnd(0,130),['#ffd23f','#7ff4ff','#ff7ad0','#fff'][i%4],36,340);
  shake=14;save();return true;
}
WEAPON_ART.sp_dumbbell=()=>{goldGlow(0,-48,30,.6);haft(-44,'#7a7f88',6);lash(-6);
  stick(-20,-56,40,9,'#cfd6de');for(const s of [-1,1]){stick(s*14-4.5,-67,9,31,'#e8b426');stick(s*22-3.5,-63,7,23,'#ffd86a')}glint(0,-52,10,'255,250,200')};
const armorS=armorArt,hatS=hatArt,accS=accArt,footS=footArt;
armorArt=k=>{armorS(k);
  if(k==='sp_coat'){for(const x of [-13,13]){oval(x,0,8,6,'#e8b426')}stick(-12,8,24,4,'#3a2616');for(const y of [2,6])for(const x of [-4,4])oval(x,y,1.6,1.6,'#ffd23f');goldGlow(0,4,12,.5)}
  if(k==='sp_bandage'){for(let y=1;y<15;y+=4)vein([[-13,y],[13,y-3]],'#b8b0a0',1.6);oval(0,5,4,4,'#e8243c');goldGlow(0,5,13,.6)}};
hatArt=k=>{if(k!=='sp_glasses')return hatS(k);goldGlow(0,-32,26,.5);for(const x of [-8,9]){g.beginPath();g.arc(x,-30,8,0,7);g.fillStyle='#7ff4ff55';g.fill();g.lineWidth=2.6;g.strokeStyle='#e8b426';g.stroke()}vein([[-1,-31],[2,-31]],'#e8b426',2.6);poly([[-9,-42],[-6,-54],[0,-46],[6,-54],[9,-42]],'#ffd23f')};
accArt=k=>{
  if(k==='sp_tie'){goldGlow(1,10,15,.7);return poly([[-2,0],[4,0],[3,4],[7,15],[1,21],[-5,15],[-1,4]],'#ffd23f')}
  if(k==='sp_coupon'){goldGlow(1,8,15,.7);stick(-7,2,16,12,'#ff5a8a');return vein([[-3,11],[5,5]],'#fff',2)}
  if(k==='sp_ram'){goldGlow(1,8,15,.8);stick(-10,4,22,9,'#e8b426');for(let i=0;i<4;i++)stick(-8+i*5,6,3.4,4,'#15171c');return}
  accS(k)};
footArt=(x,k)=>{if(k!=='sp_shoes')return footS(x,k);goldGlow(x,17,13,.6);stick(x-4.5,11,9,7,'#ff5a8a');oval(x+2,18,8,4.5,'#fff');vein([[x-3,17],[x+8,16]],'#ff5a8a',2);for(const y of [10,15])poly([[x-4,y],[x-19,y-6],[x-4,y+3]],'#ffd23f')};
