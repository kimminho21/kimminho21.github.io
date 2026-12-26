'use strict';
// 우주 원정: 지구를 넘어 행성 10곳, 레벨 100~2000. 갈수록 어마어마하게 강해요
// [열쇠, 이름, 그림, 시작 레벨, 끝 레벨, 색, 바닥, 노래, [몬스터1], [몬스터2], [보스], [전리품, 그림]]
const SPACE=[
  ['moon','달 · 고요의 바다','🌕',100,150,'#d8dcec',['#8a8c98','#4a4c58'],'space',['월석 골렘','moon'],['달토끼 무사','moon'],['월광 늑대왕','moon'],['달의 핵','🌕']],
  ['mars','화성 · 붉은 전장','🔴',200,260,'#ff8a5a',['#a04a2c','#5a2414'],'space',['화성 문어','fire'],['모래벌레','earth'],['화성 전쟁군주','fire'],['화성의 심장석','🟥']],
  ['venus','금성 · 산성 늪','🟡',330,400,'#ffe06a',['#a08a34','#5a4a18'],'space',['황산 슬라임','poison'],['산성 거미','poison'],['금성의 여왕거미','poison'],['황금 독침','🦂']],
  ['io','이오 · 끓는 화산','🌋',480,560,'#ff9a30',['#7a5a24','#3a1a0a'],'space',['용암 랩터','fire'],['화산 골렘','fire'],['이오의 화룡','fire'],['꺼지지 않는 용의 불','🔥']],
  ['saturn','토성 · 고리의 성채','🪐',660,750,'#e8d0a0',['#8a7850','#40341c'],'space',['고리 파수꾼','sun'],['운석 들소','earth'],['토성의 거신','earth'],['토성의 고리 조각','🪐']],
  ['neptune','해왕성 · 얼음 심해','🔵',880,980,'#7ac0ff',['#2a5a90','#10284a'],'cosmos',['심해 촉수괴','ice'],['얼음 랩터','ice'],['리바이어던','ice'],['심해의 진주','🔵']],
  ['comet','혜성 · 별똥별 군도','☄️',1120,1230,'#9affea',['#2a4a50','#0c1c22'],'cosmos',['혜성 늑대','thunder'],['우주 해적','thunder'],['혜성 매머드','thunder'],['혜성의 꼬리','☄️']],
  ['nebula','성운 · 별들의 요람','🌌',1370,1490,'#f0a0ff',['#4a2a6a','#1a0c30'],'cosmos',['성운 유령','galaxy'],['별빛 여우','galaxy'],['성운의 구미호','galaxy'],['아기별','🌟']],
  ['void','블랙홀 · 사건의 지평선','⚫',1640,1770,'#a080ff',['#1a1428','#08060e'],'cosmos',['공허의 기사','dark'],['공허 촉수','dark'],['별을 삼키는 자','dark'],['특이점','⚫']],
  ['genesis','우주의 끝 · 태초의 문','✨',1900,2000,'#ffe8a0',['#3a3050','#141020'],'cosmos',['종말의 사도','doom'],['시간의 파수병','sun'],['우주의 창조주','holy'],['창조주의 눈물','✨']]
];
// 행성마다 다음 행성 시작 레벨까지 빈틈없이 몬스터가 살아요
SPACE.forEach((s,i)=>s[4]=SPACE[i+1]?SPACE[i+1][3]:2000);
const SPACE_EL={},MOB_LV={};
const spaceHard=i=>({hp:1.15+.055*i,atk:i?3.4+1.3*i:1.6}); // 행성 몬스터의 세기 배율. 뒤로 갈수록 세져요
const BRUTE=i=>({hp:Math.min(1.5,1.1+.1*i),atk:Math.min(1.2,1+.06*Math.max(0,i-1))}); // 우주에는 약한 몬스터가 없어요. 늘어난 체력만큼 경험치도 더 줘요
SPACE.forEach(([key,name,icon,lv,top,color,ground,song,m1,m2,boss,[tname,ticon]],i)=>{
  REGIONS[key]={name,icon,lv:`${lv}~${top}`,boss:key+'_b',trophy:key+'_t',color,country:true,space:true,song,x:HOME.x,y:HOME.y-1050};
  AT[key]={ground,patch:['200,200,220','40,40,60','120,120,150'],blade:null,tree:'mesa',sky:'',mark:'arch'};mood[key]=0;
  const base={size:34,ring:[320,1220],zone:key},mid=Math.round(lv+(top-lv)*.45);
  const put=(k,[n,el],L,hp,atk,xp,ex)=>{BEASTS[k]={name:n,lv:L,hp:R(hp*spaceHard(i).hp*(ex.boss?1:BRUTE(i).hp)),atk:R(atk*(ex.boss?1.25:spaceHard(i).atk*BRUTE(i).atk)),xp:R(xp),speed:100,...base,...ex};SPACE_EL[k]=el;MONSTERS[k]=MONSTERS.wolf};
  const F=v=>v-(v%5?0:1); // 5층 단위 우두머리 배율을 피해요
  put(key+'_m',m1,lv+5,floorHp(F(lv))*.24,floorAtk(lv)*.5,need(lv)/3.5,{count:14});
  put(key+'_s',m2,mid,floorHp(F(mid))*.3,floorAtk(mid)*.58,need(mid)/2.8,{count:12,size:38,speed:90});
  put(key+'_b',boss,top,floorHp(F(top))*2.6,floorAtk(top)*1,need(top)*4,{count:1,boss:true,size:86,speed:85});
  DROPS[key+'_m']=[['meat',.8],['bigmeat',.2],['herb',.12],['power',.1]];DROPS[key+'_s']=[['meat',.8],['bigmeat',.25],['shroom',.12],['power',.1]];DROPS[key+'_b']=[['meat',1],['bigmeat',1],['power',.8],['shroom',.8],['breaker',.5]];
  ITEMS[key+'_t']=E(tname,'acc',R(ABYSS_STR(1+i)*.2),R(ABYSS_DEF(1+i)*.12),R(ABYSS_HP(1+i)*.16),'');ICON[key+'_t']=ticon;PERK[key+'_t']={might:.05+.01*i,crit:.05+.01*i};
});

// 어느 행성이든 비슷한 시간에 넘어가요: 다음 행성까지 남은 레벨이 많을수록 한 마리가 주는 경험치도 커져요
const PLANET_KILLS=i=>280+i*22+Math.max(0,i-6)*55; // 한 행성을 넘어가는 데 잡는 몬스터 수. 뒤 행성일수록 많아져요. 줄이면 더 빨리 올라요
const spaceXp=(s,xp)=>{const i=SPACE.findIndex(q=>q[0]===s.zone),p=SPACE[i];if(!p)return xp;const cap=Math.min(LV_MAX,p[4]+10),n=(p[4]-p[3])/PLANET_KILLS(i),strong=s.lv>=p[3]+(p[4]-p[3])*.4;return Math.round(need(Math.min(me.lv,cap))*n*(s.boss?20:(strong?1.3:1)*BRUTE(i).hp))};
const spaceGap=k=>{const p=SPACE.find(q=>q[0]===k);return p?p[4]-p[3]:0};
