'use strict';
// 재앙: 지역마다 하나씩, 아주 가끔 내려오는 무시무시한 몬스터.
// 빨간 원을 직접 움직여 피하면 이길 수 있지만, 자동사냥만 돌리고 있으면 철퇴를 맞아요
// [이름, 몸, 속성, 기술 셋, 마무리, 기운, 색, 속 빛, 한마디]
const DREADS={
  forest:['숲을 삼킨 자 팡그리','wolfking','blood','clap:paw','rush:tusk','drop:skull',6,3,'#ff2040','#ffc0c0','졸고 있느냐?'],
  jungle:['태고의 발 그라운드','brachio','earth','drop:foot','rain:foot','rush:foot',1,11,'#a0d040','#ffffc0','쿵. 쿵. 쿵.'],
  snow:['눈사태왕 블리자','yeti','ice','drop:snowflake','clap:peak','rain:icicle',9,6,'#70d0ff','#ffffff','손이 얼어서 못 움직이나?'],
  volcano:['잿더미 군주 마그누스','golem','fire','apocalypse','mortar:peak','rush:comet3',2,3,'#ff4808','#ffe070','타 버려라!'],
  korea:['산군 흑호','korea_m','dark','bloodmoon','clap:drum','rush:paw',8,7,'#7038d0','#f0c0ff','어흥! 떡 하나 주면 안 잡아먹지'],
  japan:['백귀야행의 주인','japan_b','ghost','skull','orbit:lantern','spiral:fan',2,1,'#40a0ff','#e0f8ff','오늘 밤은 네 차례다'],
  china:['혼돈룡 잠룡','china_b','thunder','dragon','orbit:gem','storm',4,2,'#40c8ff','#ffffa0','용의 단잠을 깨웠구나'],
  india:['천 개의 팔 나가라자','india_s','poison','hydra','rain:trident','orbit:shield',3,4,'#50e060','#f0ffb0','피할 테면 피해 봐라'],
  egypt:['저주의 파라오','egypt_s','sun','drop:pyramid','rain:scarab','orbit:tomb',7,8,'#ffc020','#ffffc0','내 잠을 깨운 죄, 무겁다'],
  greece:['지옥문지기 케르베','egypt_m','fire','clap:skull','phoenix','rush:bone',2,3,'#ff5020','#ffd090','크르르르르...'],
  norway:['세계를 삼키는 뱀','greece_b','ice','tsunami','drop:anchor','spiral:tentacle',5,5,'#3080ff','#c0ffff','바다가 너를 부른다'],
  mexico:['죽음의 여왕 카트리나','mexico_s','blossom','orbit:skull','lotus','rain:candle',3,9,'#ff40a0','#ffe0a0','나와 춤추지 않겠어?'],
  russia:['불사신 코셰이','skel','dark','reaper','rain:bone','drop:tomb',8,7,'#9050ff','#e0ffe0','나는 죽지 않는다'],
  usa:['현상금 백만 데드우드','usa_s','steel','rain:bullet','mortar:bullet','drop:horseshoe',0,0,'#ffb040','#ffffff','손 놓고 있으면 총 맞는다'],
  moon:['월식의 늑대신','moon_b','moon','eclipse','spiral:crescent','orbit:crescent',3,10,'#90a0ff','#ffffff','달이 지워진다'],
  mars:['전쟁병기 아레스','mars_b','fire','rain:missile','drop:missile','throw:axe',0,3,'#ff3018','#ffe090','목표 확인. 제거한다'],
  venus:['유황 여왕벌','venus_a','poison','rain:spearhead','clap:heart','mortar:planet',5,4,'#d8ff10','#ffffc0','위이이이이잉'],
  io:['태양을 문 용','io_b','sun','phoenix','apocalypse','drop:comet3',2,3,'#ff9010','#ffffff','한입 거리구나'],
  saturn:['고리의 심판자','saturn_b','holy','drop:saturn','orbit:saturn','angel',7,10,'#ffe090','#ffffff','판결은 사형'],
  neptune:['심해의 공포 레비아','neptune_a','ice','clap:trident','tsunami','drop:anchor',5,5,'#2070ff','#ffffa0','빛을 따라왔구나'],
  comet:['멸종의 혜성','comet_b','thunder','drop:comet3','storm','rush:tusk',4,2,'#40ffd8','#ffffff','공룡도 그렇게 사라졌지'],
  nebula:['꿈을 먹는 눈','nebula_a','galaxy','spiral:eye','supernova','rain:star',6,9,'#ff70e0','#ffffff','자동으로 꿈꾸고 있었느냐'],
  void:['허무','void_b','dark','blackhole','drop:eye','rush:tentacle',8,7,'#6020ff','#ffb0ff','... ... ...'],
  genesis:['종말의 시계','genesis_s','doom','drop:hourglass','orbit:cog','swords',7,8,'#ff2850','#ffe080','네 시간은 끝났다']
};
let dreadWait=rnd(240,480),dreadHits=0;
const DREAD_HIT=[.5,.8,1.3]; // 연달아 맞을수록 아파요: 체력의 50% → 80% → 끝. 한 번 피하면 처음으로
function dreadStat(){ // 내 힘에 맞춰 세져서, 어떤 장비로도 만만하지 않아요
  const cr=Math.min(.8,.05+perk('crit')),mul=1+cr*(1+trait('critdmg')),d=maxHp()*.05/guard(),k=def()+1;
  return {hp:R(str()*mul*105),atk:R((d+Math.sqrt(d*d+4*d*k))/2),lv:Math.max(me.lv+20,parseInt(REGIONS[map].lv,10)+30)};
}
function dreadCome(zone=map){
  const D=DREADS[zone];if(!D)return null;const a=rnd(0,Math.PI*2),x=Math.max(80,Math.min(W-80,hero.x+Math.cos(a)*250)),y=Math.max(80,Math.min(W-80,hero.y+Math.sin(a)*210)),t=dreadStat();
  const b={type:D[1],dread:true,stat:{name:D[0],...t,xp:0,speed:150,size:Math.max(48,BEASTS[D[1]].size),boss:true,dread:true,el:D[2],sig:[D[3],D[4],D[6],D[7],D[8],D[9],D[5]]},x,y,wx:x,wy:y,ox:x,oy:y,hp:t.hp,max:t.hp,hard:false,cd:2,angry:true,chase:true,back:false,dead:0,wt:0,face:1,slam:null,stun:2.2,life:150,dw:1,say:{text:D[10],t:5}};
  beasts.push(b);dreadHits=0;announce(`☠️ 재앙 강림 · ${D[0]}`,auto?'“자동사냥이라고? 철퇴를 내려 주마!” 빨간 원을 직접 피하세요!':`“${D[10]}” · 빨간 원을 피하면서 싸우세요!`,'#ff4050');banner.t=4.5;
  log('☠️ 재앙이 나타났어요! 원을 세 번 연달아 맞으면 끝이에요');shake=18;for(let i=0;i<4;i++)burst(x+rnd(-40,40),y+rnd(-40,40),i%2?'#ff2040':'#401020',40,320);return b;
}
function dreadTick(dt){
  const b=beasts.find(q=>q.dread);
  if(b){if(b.say&&(b.say.t-=dt)<=0)b.say=null;if((b.life-=dt)<=0){beasts.splice(beasts.indexOf(b),1);if(target===b)target=null;log(`💨 ${b.stat.name}이(가) 하늘로 사라졌어요`);dreadWait=rnd(480,900)}return}
  if(!DREADS[map]||me.lv<15||hiddenFightNow())return;
  // 자동사냥을 돌리고 있으면 더 빨리 찾아와요
  if((dreadWait-=dt*(auto?1.7:1))<=0){dreadWait=rnd(480,900);dreadCome()}
}
const hiddenFightNow=()=>beasts.some(b=>!b.dead&&b.angry&&(b.hidden||statOf(b).boss));
function dreadSlam(b,x,y,r){ // 원이 터질 때
  ring(x,y,'#ff2040');burst(x,y,'#ff2040',50,360);shake=Math.max(shake,18);b.strike=STRIKE;
  if(Math.hypot(hero.x-x,hero.y-y)>=r){dreadHits=0;float(hero.x,hero.y-46,'회피!','#8affc0');b.stun=1.4;float(b.x,b.y-80,'빈틈!','#ffe45c');return false}
  const dmg=takeHit(b,maxHp()*DREAD_HIT[Math.min(2,dreadHits)]);dreadHits++;me.hp-=dmg;float(hero.x,hero.y-46,`🔨 철퇴 -${dmg.toLocaleString()}`,'#ff4050');dirty=true;hurtHero(b,dmg);
  if(me.hp>0&&dreadHits<3)log(`🔨 철퇴 ${dreadHits}번째! 원을 피하면 숫자가 처음으로 돌아가요`);return me.hp<=0;
}
function dreadWin(b){ // 재앙에게 쓰러졌을 때
  beasts.splice(beasts.indexOf(b),1);const was=auto;faint();if(beasts.includes(b)||me.hp<=0||map!=='town')return; // 불사조 갑옷으로 살아나면 재앙은 그냥 떠나요
  if(was){const g=Math.floor(me.gold*.1);me.gold-=g;announce('🔨 자동사냥 철퇴!',`${b.stat.name}에게 당했어요 · 경험치 -10% · 돈 -${g.toLocaleString()}원`,'#ff4050');log('🔨 자동사냥만 믿다가 철퇴를 맞았어요!')}
  else announce(`☠️ ${b.stat.name}에게 쓰러졌어요`,'다음엔 원을 세 번 연달아 맞지 않게 피해 보세요','#ff4050');
  banner.t=5;dreadWait=rnd(480,900);keep();
}
function beatDread(b){
  const lv=Math.max(me.lv,parseInt(REGIONS[map].lv,10)),gold=lv*(REGIONS[map].space?9000:2500),xp=need(me.lv)*3;
  beasts.splice(beasts.indexOf(b),1);if(target===b)target=null;me.kills++;me.gold+=gold;me.xp+=xp;dreadWait=rnd(480,900);
  for(let i=0;i<8;i++)burst(b.x+rnd(-90,90),b.y+rnd(-60,60),['#ffd23f','#ffffff','#ff4050'][i%3],40,340);
  if(levelUp()){me.hp=maxHp();log(`🎉 레벨 ${me.lv}!`)}for(let i=0;i<5;i++)gain('bigmeat');
  if(REGIONS[map].space)for(let i=0;i<2;i++)for(let t=0;t<30&&!rollSpace(map,true);t++);else if(me.lv>=80)for(let t=0;t<30&&!rollAbyss(Math.max(100,me.cave),true,true);t++);else rollRelic(.5);
  announce(`🏆 재앙 격파! ${b.stat.name}`,`레벨 3개 분량 경험치 · +${gold.toLocaleString()}원 · 희귀 장비`,'#ffd23f');banner.t=5;save();
}
