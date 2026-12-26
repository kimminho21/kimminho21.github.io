'use strict';
// 동굴의 왕 20명: 100층마다 기다려요. 왕을 쓰러뜨려야 그 층이 내 기록으로 남아요
// [이름, 몸, 속성, 자기 기술 셋, 마무리, 기운, 색, 속 빛, 첫마디]
const KINGS=[
  ['동굴왕 그라쉬','orc','earth','mountain','throw:axe','clap:fist',1,11,'#e08a30','#fff0c0','여기부터는 내 땅이다!'],
  ['미궁왕 아스테리온','greece_s','blood','bloodmoon','drop:axe','rush:horseshoe',6,3,'#e02828','#ffc0a0','미궁에서 나간 자는 없다'],
  ['서리왕 요툰하임','norway_b','ice','tsunami','drop:hammer','erupt:icicle',9,6,'#50b8ff','#f0ffff','영원히 얼어붙어라'],
  ['독니왕 바실리스크','india_s','poison','hydra','spiral:web','rain:trident',5,4,'#60e020','#f0ffb0','내 눈을 보아라...'],
  ['불꽃왕 이프리트','io_b','fire','phoenix','orbit:lantern','drop:comet3',2,3,'#ff5010','#ffe080','재만 남겨주마!'],
  ['달그림자 여왕','korea_b','moon','eclipse','spiral:fan','orbit:crescent',3,1,'#90a8ff','#ffffff','달빛 아래 춤추자꾸나'],
  ['뇌전왕 토르발드','mars_b','thunder','hammer','clap:drum','storm',4,2,'#ffe030','#ffffff','하늘이 노하셨다!'],
  ['모래왕 세트','egypt_b','sun','drop:pyramid','rain:scarab','spiral:scarab',7,8,'#f0b830','#fff8c0','영생의 모래에 묻혀라'],
  ['거미여제 샬롯','venus_b','poison','mortar:web','clap:web','rush:spearhead',8,5,'#c040e0','#ffd0ff','맛있는 냄새가 나는구나'],
  ['용제 발라카스','trex','fire','apocalypse','dragon','rain:skull',2,3,'#ff3010','#ffd060','천 년 만의 도전자로군'],
  ['해왕 크라켄','neptune_m','ice','drop:anchor','erupt:tentacle','rain:planet',5,5,'#2090ff','#b0ffff','깊은 바다로 끌고 가마'],
  ['거신왕 타이탄','saturn_b','stone','fist','drop:foot','clap:peak',1,10,'#d8b070','#fff4d0','작은 것들이 겁도 없이'],
  ['꽃의 여왕 만드라','india_c','blossom','lotus','orbit:heart','rain:mushroom',3,9,'#ff60b0','#ffffff','내 정원의 거름이 되렴'],
  ['폭풍왕 케찰','mexico_b','wind','tornado','drop:totem','orbit:feather',0,9,'#30e0b0','#ffffa0','바람은 내 편이다'],
  ['검의 군주 아르곤','void_m','steel','swords','throw:shield','rain:spearhead',6,0,'#c0d0f0','#ffffff','검을 들어라'],
  ['사신왕 모르스','genesis_m','dark','reaper','drop:tomb','orbit:skull',8,7,'#8040ff','#e8d0ff','네 이름이 명부에 있구나'],
  ['별의 황제 노바','nebula_b','galaxy','supernova','rain:star','spiral:prism',6,9,'#e060ff','#ffffe0','별이 되어 사라져라'],
  ['공허왕 아자토스','void_b','dark','blackhole','spiral:eye','mortar:eye',8,10,'#6030ff','#ffc0ff','......'],
  ['타락천사 루시엘','genesis_b','holy','angel','drop:crown','rain:feather',7,8,'#ffe070','#ffffff','빛이 너를 심판하리라'],
  ['심연왕 메가로돈','neptune_m','dark','tsunami','drop:anchor','rain:scarab',5,5,'#1a4a9a','#80e0ff','바닥없는 어둠에서 올라와라'],
  ['철갑왕 아이언헬름','norway_b','steel','hammer','drop:hammer','clap:drum',1,9,'#9fb4c8','#ffffff','녹슬지 않는 내 몸을 뚫어 봐라'],
  ['혈월 여제 카밀라','korea_b','blood','eclipse','spiral:fan','rain:skull',3,1,'#a00030','#ffb0d0','피의 달이 떴구나'],
  ['화산왕 헤파이스','io_b','fire','phoenix','throw:axe','orbit:lantern',2,3,'#ff6a20','#fff0a0','쇳물 속에서 다시 태어나라'],
  ['독안개 여왕 히드라','india_s','poison','hydra','rain:trident','spiral:web',5,4,'#50c020','#e8ffb0','머리를 베어도 또 자란다'],
  ['태양왕 라사','egypt_b','sun','angel','drop:pyramid','rain:scarab',7,8,'#ffb020','#fff4b0','태양의 심판을 받아라'],
  ['폭풍 기사 발키리','mars_b','thunder','storm','clap:drum','drop:comet3',4,2,'#ffe060','#ffffff','하늘의 뜻대로 떨어져라'],
  ['석화 거인 메두사','saturn_b','stone','mountain','drop:foot','clap:peak',1,10,'#a09080','#e8e0d0','돌이 되어 영원히 서 있거라'],
  ['꽃의 천사 리리스','venus_b','blossom','lotus','orbit:heart','rain:mushroom',3,9,'#ff80c0','#ffffff','아름답게 시들어라'],
  ['성운 방랑자 아틀라스','nebula_b','galaxy','supernova','rain:star','spiral:prism',6,9,'#8050ff','#fff0ff','별의 무게를 견뎌라'],
  ['최후의 왕 슬애기','genesis_c','doom','palm','drop:skull','spiral:crown',0,10,'#ff2050','#ffe0a0','드디어 왔구나. 나를 넘어 봐라!']
];
const kingAt=f=>f%100===0&&f>0?KINGS[Math.min(KINGS.length,f/100)-1]:null;
const nextKing=f=>Math.min(TOP_FLOOR,Math.ceil(f/100)*100);
// 왕의 몸값: 보통 층보다 체력 2.2배, 공격력 1.12배
function kingStat(f,st){const k=kingAt(f);return k?{...st,name:k[0],hp:R(st.hp*(2.2+Math.max(0,f-2000)/1000)),atk:R(st.atk*1.12),xp:st.xp*6,boss:true,king:true,speed:110,size:Math.max(st.size,46),el:k[2],sig:[k[3],k[4],k[6],k[7],k[8],k[9],k[5]]}:st}
function crownKing(f){ // 왕을 쓰러뜨렸을 때: 기록, 상금, 심연 장비
  const k=kingAt(f),first=me.cave<f,gold=f*(first?1500:400);me.cave=me.king=Math.max(me.king,f);me.gold+=gold;
  announce(first?`👑 ${f}층 기록 달성!`:`👑 ${k[0]} 격파!`,`${k[0]} 격파 · +${gold.toLocaleString()}원${first?' · 새 기록이 랭킹에 올라가요':''}`,'#ffd23f');banner.t=4;
  log(`👑 ${k[0]}을(를) 쓰러뜨렸어요!`);for(let i=0;i<6;i++)burst(hero.x+rnd(-90,90),hero.y-rnd(10,100),i%2?'#ffffff':'#ffd23f',34,320);
  const keep={...banner};for(let n=first?2:1;n>0;n--)for(let t=0;t<40&&!rollAbyss(f,true,true);t++);if(banner)Object.assign(banner,keep);
}
