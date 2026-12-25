'use strict';
// 전설 유물: 히든 몬스터와 동굴에서만 아주 드물게 나와요. 상점에 없고 팔 수 없어요
const RELICS={
  relic_hammer:{item:E('태초의 거인 망치','weapon',280,0,0,'relic'),icon:'🔨',power:'25% 확률로 치명타 (피해 2.5배)'},
  relic_helm:{item:E('거신의 황금 투구','hat',90,70,700,'relicHat'),icon:'👑',power:'힘 +15%'},
  relic_armor:{item:E('영원의 용린갑','armor',40,160,1400,'#d9a520'),icon:'🐉',power:'받는 피해 -25%'},
  relic_boots:{item:E('천공의 날개신','boots',35,60,400,'#ffe27a'),icon:'🪽',power:'이동속도 +60%'},
  relic_heart:{item:E('태양의 심장','acc',95,60,800,''),icon:'☀️',power:'체력이 매초 3% 회복'}
};
for(const [k,r] of Object.entries(RELICS)){ITEMS[k]=r.item;ICON[k]=r.icon}
ICON.relic=RELICS.relic_hammer.icon;ICON.relicHat=RELICS.relic_helm.icon;
SPEED.relic_boots=60;

// 획득 판정. 아직 없는 것부터 나오고, 다 모았으면 큰돈으로 받아요
function rollRelic(chance){
  if(Math.random()>=chance)return false;
  const left=Object.keys(RELICS).filter(k=>!me.bag[k]);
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
