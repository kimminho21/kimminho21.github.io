'use strict';
// 무기 스킬: 버튼 없이, 때리다 보면 확률로 저절로 나가요. 속성 18가지 × 무기 종류(검·도끼 / 둔기 / 창·지팡이)마다 달라요
// 모양: meteor 낙하, blades 검비, giant 거대한 검, whirl 회오리, fissure 땅 가르기, dragon 용, storm 번개 폭풍, cross 난무, beam 광선, nova 폭발
const SKILLS={
  steel:[['무영 난무','cross'],['강철 분쇄격','nova'],['일섬 관통','beam']],
  stone:[['회전 강타','whirl'],['대지 가르기','fissure'],['바위창 세례','blades']],
  fire:[['염왕의 대검','giant'],['화염 유성우','meteor'],['화룡 승천','dragon']],
  ghost:[['도깨비 회오리','whirl'],['도깨비불 세례','meteor'],['원혼의 폭풍','storm']],
  jade:[['비취 난무','cross'],['용맥 분출','fissure'],['청룡 강림','dragon']],
  ice:[['빙검 소나기','blades'],['빙하 대분출','fissure'],['절대영도','beam']],
  thunder:[['뇌광 난무','cross'],['천벌','storm'],['뇌창 관통','beam']],
  holy:[['심판의 대검','giant'],['성역 폭발','nova'],['천상의 빛줄기','beam']],
  blood:[['혈화 난무','cross'],['핏빛 폭발','nova'],['혈룡 포식','dragon']],
  poison:[['맹독 회오리','whirl'],['독우박','meteor'],['독룡 강림','dragon']],
  earth:[['산을 쪼개는 검','giant'],['대지 분열','fissure'],['천 개의 바위창','blades']],
  moon:[['월광 천참','cross'],['만월 폭발','nova'],['초승달 비','blades']],
  sun:[['태양신의 검','giant'],['태양 낙하','meteor'],['홍염 광선','beam']],
  galaxy:[['성검 유성군','blades'],['별들의 추락','meteor'],['은하룡 승천','dragon']],
  dark:[['심연의 소용돌이','whirl'],['암흑 대폭발','nova'],['영혼 폭풍','storm']],
  doom:[['종말의 대검','giant'],['멸망의 별','meteor'],['최후의 심판','storm']],
  blossom:[['만개 천참','cross'],['꽃보라 폭발','nova'],['꽃잎 회오리','whirl']],
  wind:[['폭풍 회전참','whirl'],['진공 폭발','nova'],['풍룡 질주','dragon']]
};
// 궁극기: 속성마다 하나. [이름, 모양, 처음 닿는 때, 때리는 간격, 횟수]. 드물게 나가지만 아주 강하고 더 넓게 맞아요
const ULTS={
  steel:['만검귀종','swords',1,.06,8],stone:['거신의 삼연권','fist',.47,.24,3],fire:['불사조 강림','phoenix',1.02,.12,4],ghost:['저승문의 아가리','skull',.88,.14,3],jade:['천룡 여래장','palm',.73,.22,2],
  ice:['빙하 대해일','tsunami',.55,.12,6],thunder:['뇌신의 철퇴','hammer',.69,.08,6],holy:['대천사 강림','angel',.55,.1,8],blood:['혈월의 처형','bloodmoon',.42,.24,4],poison:['맹독 히드라','hydra',.7,.11,6],
  earth:['태산 융기','mountain',.3,.12,5],moon:['개기월식','eclipse',1.18,.09,5],sun:['초신성','supernova',1.06,.12,4],galaxy:['블랙홀 붕괴','blackhole',1.38,.12,3],dark:['사신의 쌍낫','reaper',.62,.22,3],
  doom:['아포칼립스','apocalypse',1.17,.14,3],blossom:['만다라 연화','lotus',1.05,.11,5],wind:['천공의 대폭풍','tornado',.45,.13,8]
};
const ULT_WAIT=12;let ultWait=0;
const SKILL_HITS={meteor:6,blades:8,giant:1,whirl:7,fissure:4,dragon:3,storm:8,cross:10,beam:5,nova:3}; // 몇 번 때리는지
const SLAMMER=/^(club|stone|bonebat|thunder|morningstar|relic_hammer|sp_dumbbell|h_ko1)$|_w2$/,POKER=/spear$|^(tusk|ivory|horn|trishula|olympus|guandao|h_cn1|h_in1)$|_w3$/;
const skillOf=k=>{const it=ITEMS[k];if(!it||it.type!=='weapon')return null;
  const b=bare(k),el=elemOf(k),[name,pat]=SKILLS[el][SLAMMER.test(b)?1:POKER.test(b)?2:0],t=it.set===undefined?undefined:powOf(it.set),star=/_x$/.test(k);
  const rank=/^sp_/.test(k)?9:/^myth_/.test(k)?8:/^relic_/.test(k)?6:t!==undefined?4+t*.55:it.str<40?0:it.str<160?1.5:3; // 0~10
  const [un,up,ut,ug,uh]=ULTS[el],ult={name:un,pat:up,first:ut,gap:ug,hits:uh,p:Math.round((.022+rank*.0024)*1000)/1000,total:R((8+rank*.85)*(star?1.1:1)*10)/10};
  const side=SKILLS[el].filter(x=>x[0]!==name); // 같은 속성의 다른 스킬도 가끔 섞여 나가요
  return {ult,side,name,pat,el,p:Math.round((.05+rank*.006+(star?.015:0))*1000)/1000,total:R((3+rank*.35)*(star?1.1:1)*10)/10,hits:SKILL_HITS[pat],size:.85+rank*.06}};
const skillText=k=>{const s=skillOf(k);return s?`🌠 스킬 [${s.name}] · 때릴 때 ${R(s.p*1000)/10}% 확률로 ${s.hits>1?s.hits+'연타, ':''}주변까지 총 ${R(s.total*100)}% 피해\n🎲 가끔 [${s.side.map(x=>x[0]).join('], [')}]도 나가요\n🌟 궁극기 [${s.ult.name}] · ${R(s.ult.p*1000)/10}% 확률로 넓은 범위에 총 ${R(s.ult.total*100)}% 피해`:''};
let skillWait=0,skillName=null; // 화면에 뜨는 스킬 이름
const SKILL_COLOR={steel:'#e8f0ff',stone:'#ffd9a0',fire:'#ff9a50',ghost:'#8ac8ff',jade:'#7dffc0',ice:'#a8ecff',thunder:'#ffe96a',holy:'#fff3c0',blood:'#ff6a7a',poison:'#b8ff6a',earth:'#ffc98a',moon:'#b8c8ff',sun:'#ffd050',galaxy:'#e6a8ff',dark:'#c090ff',doom:'#ff5a80',blossom:'#ffb0d0',wind:'#a8ffe8'};
// 궁극기 터뜨리기
function ultimateSkill(b,s){
  const u=s.ult,d=str()*u.total*(1+trait('skilldmg'))/u.hits,end=u.first+u.gap*(u.hits-1);skillWait=3.5;ultWait=ULT_WAIT;hero.cd=1.1;skillName={text:u.name,color:SKILL_COLOR[s.el],t:2.2,ult:1};
  procFx.push({skill:u.pat,el:s.el,x:b.x,y:b.y,hx:hero.x,hy:hero.y,size:.95+(s.size-.85)*.6});
  for(let i=0;i<u.hits;i++){procHits.push({t:u.first+i*u.gap,b,d,skill:1});for(const x of beasts)if(x!==b&&!x.dead&&(x.angry||dist(x,b)<130)&&dist(x,b)<310&&!x.hidden)procHits.push({t:u.first+i*u.gap+.03,b:x,d:d*.7,skill:1})}
  // 블랙홀과 폭풍은 주변 몬스터를 가운데로 끌어당겨요 (보스는 안 끌려가요)
  if(u.pat==='blackhole'||u.pat==='tornado')for(let i=0;i<24;i++)procHits.push({t:.1+i*.05,pull:[b.x,b.y]});
  procHits.push({t:u.first,shake:14},{t:end,shake:22});return true;
}
function weaponSkill(b,force){
  const s=skillOf(me.weapon);if(!s)return false;
  if(force==='ult'||!force&&ultWait<=0&&skillWait<=0&&Math.random()<s.ult.p)return ultimateSkill(b,s);
  if(!force&&(skillWait>0||Math.random()>=s.p+trait('skill')))return false;
  if(!force&&Math.random()<.4)[s.name,s.pat]=s.side[Math.random()*s.side.length|0],s.hits=SKILL_HITS[s.pat];
  skillWait=3.5;hero.cd=.85;skillName={text:s.name,color:SKILL_COLOR[s.el],t:1.5};
  procFx.push({skill:s.pat,el:s.el,x:b.x,y:b.y,hx:hero.x,hy:hero.y,size:s.size});
  // 이펙트가 닿는 때에 맞춰 여러 번 나눠 때려요. 가까이 있는 다른 몬스터도 같이 맞아요
  const first={giant:.55,meteor:.45,blades:.5,dragon:.45,beam:.15,nova:.15}[s.pat]||.1,gap={meteor:.13,blades:.07,storm:.08,cross:.055,whirl:.1,fissure:.08,dragon:.16,beam:.1,nova:.16}[s.pat]||.1,d=str()*s.total*(1+trait('skilldmg'))/s.hits;
  for(let i=0;i<s.hits;i++){procHits.push({t:first+i*gap,b,d,skill:1});
    for(const x of beasts)if(x!==b&&!x.dead&&x.angry&&dist(x,b)<230)procHits.push({t:first+i*gap+.03,b:x,d:d*.7,skill:1})}
  procHits.push({t:first,shake:s.pat==='giant'?18:11});
  return true;
}
