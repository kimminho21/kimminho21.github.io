'use strict';
// 새 몬스터 50종: 지역마다 두 종류씩 더 살아요. [이름, 속성]
const MORE={
  town:[['식인 새싹','poison'],['보물상자 미믹','sun']],
  forest:[['독침 말벌','sun'],['호박 허수아비','fire']],jungle:[['이끼 거북','earth'],['흡혈 박쥐','blood']],snow:[['심술 눈사람','ice'],['얼음 수정령','ice']],volcano:[['불씨 정령','fire'],['용암 게','fire']],
  korea:[['각시탈 귀신','ghost'],['두억시니','thunder']],japan:[['한냐 가면','blood'],['저주받은 두루마리','blossom']],china:[['비취 현무','jade'],['홍련 박쥐','fire']],india:[['맹독 전갈','poison'],['연분홍 식인화','blossom']],
  egypt:[['황금 전갈','sun'],['파라오의 눈','holy']],greece:[['아라크네','blood'],['외눈 감시자','steel']],norway:[['심해 바위게','ice'],['오로라 정령','jade']],mexico:[['선인장 투사','wind'],['태양신의 가면','sun']],
  russia:[['검은 눈사람','dark'],['겨울 망령','ice']],usa:[['방호복 좀비','poison'],['황야의 선인장 악당','earth']],
  moon:[['달 정찰기','moon'],['월광 수정','moon']],mars:[['오염된 탐사대원','fire'],['화성 침략기','fire']],venus:[['산성 말벌','poison'],['유황 식인꽃','poison']],io:[['용암 거북','fire'],['태양 불씨','sun']],
  saturn:[['고리 순찰기','sun'],['황금 가면','holy']],neptune:[['심해 아귀','ice'],['발광 해파리','ice']],comet:[['번개 해파리','thunder'],['혜성 박쥐','thunder']],nebula:[['꿈꾸는 눈','galaxy'],['별의 마도서','galaxy']],
  void:[['심연의 눈','dark'],['공허의 거미 여인','dark']],genesis:[['타락한 신의 가면','holy'],['태초의 대악마','doom']]
};
for(const [zone,L] of Object.entries(MORE))L.forEach(([name,el],i)=>{
  const key=zone+(i?'_c':'_a'),space=!!(REGIONS[zone]&&REGIONS[zone].space);let st;
  if(space){const n=SPACE.findIndex(q=>q[0]===zone),p=SPACE[n],H=spaceHard(n),s=BEASTS[zone+(i?'_s':'_m')],L=Math.round(p[3]+(p[4]-p[3])*(i?.72:.22)),F=L-(L%5?0:1);st={lv:L,hp:R(floorHp(F)*(i?.31:.25)*H.hp*BRUTE(n).hp),atk:R(floorAtk(L)*(i?.58:.5)*H.atk*BRUTE(n).atk),xp:s.xp};DROPS[key]=DROPS[zone+(i?'_s':'_m')]}
  else if(zone==='town'){st=i?{lv:5,hp:170,atk:15,xp:75,ring:[600,1250]}:{lv:2,hp:50,atk:5,xp:20,ring:[280,800]};DROPS[key]=DROPS[i?'skel':'mush']}
  else{const base={forest:['spider','orc'],jungle:['raptor','liz'],snow:['saber','yeti'],volcano:['trike','golem']}[zone]||[zone+'_m',zone+'_s'],s=BEASTS[base[i]],k=i?1.1:.9;st={lv:s.lv+(i?1:0),hp:R(s.hp*k),atk:R(s.atk*k),xp:R(s.xp*k)};DROPS[key]=DROPS[base[i]]}
  BEASTS[key]={name,speed:[95,80][i],size:32,ring:[320,1220],count:zone==='town'?6:7,...(zone==='town'?{}:{zone}),...st};SPACE_EL[key]=el;MONSTERS[key]=MONSTERS.wolf});
// 새 식구가 늘어난 만큼 원래 몬스터 수는 조금 줄여서 붐비지 않게 해요
for(const [k,s] of Object.entries(BEASTS))if(!/_[ac]$/.test(k)&&s.count>1)s.count=Math.max(6,Math.round(s.count*.68));
