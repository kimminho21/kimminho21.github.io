'use strict';
// 심연 장비: 동굴 100층부터 나와요. 12단계 세트 × 8부위 × (보통/★) = 192종
const ABYSS=[ // 이름, 색, 빛, [검, 둔기, 창/지팡이], 투구, 갑옷, 신발, 반지, 목걸이
  ['심연','#5a3ab0','#8a5aff',['심연의 장검','심연 파쇄추','심연의 뼈창'],'심연의 가면','심연의 흉갑','심연의 군화','심연의 반지','심연의 눈동자'],
  ['서리용','#5ab8e8','#7fe0ff',['서리용의 이빨검','빙하 망치','빙룡의 뿔창'],'서리용의 투구','빙룡 비늘갑주','서리 발톱장화','만년설 반지','얼어붙은 심장'],
  ['지옥불','#c83a12','#ff6a20',['지옥불 화염검','용암 심장망치','업화의 지팡이'],'염마의 뿔투구','지옥불 갑주','불길을 걷는 장화','업화의 반지','꺼지지 않는 불씨'],
  ['뇌신','#d8b020','#fff04a',['뇌신의 섬광검','천둥벼락 망치','번개 삼지창'],'뇌신의 관','폭풍 갑주','질풍 번개장화','낙뢰의 반지','폭풍의 눈'],
  ['성광','#f0e2b0','#fff6c0',['성광의 심판검','대천사의 철퇴','빛의 성창'],'대천사의 투구','성광의 판금갑','구름을 딛는 신','서약의 반지','천사의 눈물'],
  ['혈마','#a00a28','#ff2040',['혈마의 흡혈검','선혈의 대도끼','피의 낫지팡이'],'혈마의 왕관','핏빛 마갑','혈보 장화','피의 계약 반지','마르지 않는 성배'],
  ['독왕','#4a9a1c','#9aff30',['독왕의 송곳니검','부식의 곤봉','만독 지팡이'],'독왕의 뱀관','맹독 비늘갑주','늪을 삼킨 장화','독사의 반지','만독의 구슬'],
  ['거신','#8a98a8','#d0e8ff',['거신의 강철검','성벽 파괴추','거신의 기둥창'],'거신의 철투구','움직이는 요새','대지를 울리는 장화','강철 맹세 반지','거신의 핵'],
  ['월영','#4a5ac0','#a0b4ff',['월영의 초승달검','달그림자 전투도끼','월광 성좌창'],'월영의 복면','그믐달 갑주','그림자 걸음','보름달 반지','달의 파편'],
  ['태양신','#e89a10','#ffd040',['태양신의 황금검','일식의 망치','여명의 태양창'],'태양신의 황금관','작열하는 태양갑주','태양을 좇는 장화','황도의 반지','작은 태양'],
  ['은하','#9a3ad0','#f090ff',['은하를 가르는 검','초신성 망치','혜성의 창'],'성운의 관','은하수 갑주','별을 밟는 장화','토성의 고리','블랙홀 목걸이'],
  ['종말','#1c0c18','#ff2a6a',['종말의 마검','세계를 부수는 망치','최후의 창'],'종말의 왕관','종말의 갑주','시간의 끝을 걷는 장화','영원회귀의 반지','마지막 별의 심장'],
  // 여기부터 우주 세트: 행성마다 하나씩, 그 행성 몬스터만 떨어뜨려요
  ['월면','#b8bccc','#e8f0ff',['월광 티타늄 검','월석 망치','달 착륙선의 창'],'우주인의 헬멧','월면 탐사복','무중력 장화','초승달 고리','고요의 바다 조각'],
  ['화성','#b84a28','#ff7a40',['붉은 행성의 검','산화철 전쟁망치','화성 군주의 창'],'화성 군주의 투구','붉은 전쟁갑주','모래폭풍 장화','포보스의 반지','데이모스의 눈'],
  ['금성','#c8a830','#ffe850',['산성비의 검','황산 철퇴','여왕거미의 독침창'],'금빛 독관','산성 껍질갑주','늪을 걷는 장화','샛별의 반지','황금 고치'],
  ['이오','#b85a10','#ffa020',['분화하는 대검','화산핵 망치','용암 분출창'],'화룡의 투구','용암 비늘갑주','불길 도약장화','마그마 반지','화룡의 심장'],
  ['토성','#c8a868','#ffe0a0',['고리 절단검','거신의 운석망치','성채 파수창'],'고리의 왕관','성채 갑주','궤도를 도는 장화','얼음 고리 반지','토성의 저울'],
  ['해왕','#2a6ab8','#50b8ff',['심해의 검','해일 망치','리바이어던의 작살'],'심해왕의 관','리바이어던 비늘갑','해류를 타는 장화','트리톤의 반지','심해의 눈'],
  ['혜성','#3aa898','#90fff0',['유성을 베는 검','운석 파쇄추','혜성 꼬리창'],'별똥별 투구','혜성 질주복','빛보다 빠른 장화','별똥별 반지','소원의 별'],
  ['성운','#9a50c8','#ff90f0',['별을 잉태한 검','초신성의 망치','성운의 지팡이'],'성운의 여우관','별구름 예복','별안개를 걷는 신','쌍둥이별 반지','은하수 목걸이'],
  ['공허','#2a1c48','#9060ff',['사건의 지평선','중력 붕괴망치','공허를 꿰뚫는 창'],'공허의 가면','암흑물질 갑주','시공을 접는 장화','특이점 반지','삼켜진 별'],
  ['창조','#e8d080','#fff0a0',['창조주의 검','빅뱅 망치','태초의 빛'],'창조주의 후광','태초의 갑주','우주를 걷는 신발','무한의 반지','모든 것의 시작'],
  // 동굴 2000층 이후: 22~25단계 (인덱스 22부터 써서 기존 저장 키가 바뀌지 않아요)
  ['초월','#f4f0ff','#c8b0ff',['초월의 신검','초월 파괴추','무한의 창'],'초월의 왕관','초월의 갑주','시간을 넘는 장화','무한의 고리','초월의 심장'],
  ['신격','#ffd27a','#fff0b0',['신격 신성검','신의 철퇴','천상의 신창'],'신격의 관','신격 흉갑','구름 위를 걷는 장화','신들의 반지','신성의 핵'],
  ['심판','#3a0a0a','#ff3a3a',['심판의 처형검','파멸의 철퇴','단죄의 창'],'심판자의 투구','심판의 흑갑','죄를 짓밟는 장화','단죄의 반지','심판의 천칭'],
  ['영겁','#0a2a2a','#40fff0',['영겁의 시계검','영원의 망치','무한 회귀창'],'영겁의 관','영겁의 갑주','시간을 되감는 장화','윤회의 반지','영겁의 모래시계']
];
const SPACE_FROM=12,SPACE_POW=[1,2.8,4.4,6,7.5,8.9,10.1,11.2,12.4,13.6,15,16.5,18,19.5],powOf=t=>t<SPACE_FROM?t:SPACE_POW[t-SPACE_FROM];
const SWORDS=['longsword','silver_dagger','flamberge','gilded_sword','longsword','messer','rusted_blade','broad_greatsword','black_longsword','gilded_sword','flamberge','black_longsword'],
  MAULS=['flanged_mace','carpenter_hammer','quarry_maul','war_maul','flanged_mace','bearded_axe','flanged_mace','quarry_maul','bearded_axe','war_maul','quarry_maul','war_maul'],
  POLES=['bone_javelin','bone_javelin','skull_staff','bone_javelin','crescent_staff','crescent_staff','skull_staff','bone_javelin','crescent_staff','bone_javelin','crescent_staff','skull_staff'],
  HELMS=['sallet','visored_barbute','horned_helm','ornamented_great_helm','gothic_bascinet','war_helm','barbute','great_helm','bascinet','ornamented_great_helm','gothic_bascinet','war_helm'];
const ABYSS_FROM=[100,200,260,320,400,500,620,780,980,1230,1500,1750];
const DEEP_FROM=[2000,2250,2500,2750]; // 22~25단계가 나오기 시작하는 층 (2000층 이후)
const CAVE_TIERS=[...ABYSS_FROM.map((v,t)=>[t,v]),...DEEP_FROM.map((v,i)=>[22+i,v])]; // 단계별로 나오기 시작하는 층. 앞 단계 세트로 닿을 수 있는 곳이에요
const aKey=(t,p,star)=>`ab${t}_${p}${star?'_x':''}`,A_PARTS=['w1','w2','w3','hat','armor','boots','ring','neck'];
PERK_TEXT.might=v=>`힘 +${R(v*100)}%`;PERK_TEXT.ward=v=>`초살 공격을 ${R(v*100)}% 확률로 막아요`;
ABYSS.forEach(([set,c,glow,[w1,w2,w3],hat,armor,boots,ring,neck],t)=>{
  const pw=powOf(t),s=ABYSS_STR(pw),d=ABYSS_DEF(pw),h=ABYSS_HP(pw),k=Math.min(1.1,pw/11),st=t%12;
  for(const star of [false,true]){
    const up=v=>R(v*(star?1.25:1)),mark=star?'★ ':'';
    const add=(p,name,type,a,b,hp,look,icon,perk,m3)=>{
      const key=aKey(t,p,star);
      ITEMS[key]=Object.assign(E(mark+name,type,up(a),up(b),up(hp),look),{set:t,star,fx:{t,c,glow,m3,part:p,st}});
      if(perk)PERK[key]=perk;
      RELICS[key]={item:ITEMS[key],icon,power:Object.entries(perk||{}).map(([n,v])=>PERK_TEXT[n](v)).join(' · ')};ICON[key]=icon;
    };
    add('w1',w1,'weapon',s,0,0,'fang','⚔️',{crit:.22+.18*k},SWORDS[(t+(t>11?5:0))%12]);
    add('w2',w2,'weapon',s*1.22,d*.06,h*.05,'club','🔨',{might:.06+.1*k},MAULS[(t+(t>11?3:0))%12]);
    add('w3',w3,'weapon',s*.92,0,0,'spear','🔱',{steal:.02+.02*k,crit:.12+.1*k},POLES[(t+(t>11?7:0))%12]);
    add('hat',hat,'hat',s*.22,d*.22,h*.2,'aby',['🎭','🪖','👹','👑','😇','🧛','🐍','🗿','🥷','🌞','🌌','☠️','👨‍🚀','🪖','🐝','🐲','👑','🔱','☄️','🦊','🎭','😇','🌟','🪽','⚖️','⌛'][t],{might:.08+.1*k},HELMS[(t+(t>11?4:0))%12]);
    add('armor',armor,'armor',s*.08,d*.45,h*.42,c,'🛡️',{guard:.2+.15*k});
    add('boots',boots,'boots',s*.08,d*.18,h*.13,c,'🥾',{crit:.05+.07*k});
    add('ring',ring,'acc',s*.26,d*.1,h*.12,'','💍',{crit:.08+.12*k});
    add('neck',neck,'acc',s*.14,d*.16,h*.25,'',['👁️','💙','🔥','🌀','💧','🏆','🟢','⚙️','🌙','☀️','🕳️','💫','🌕','👁️','🟡','❤️‍🔥','⚖️','🫧','🌠','🌌','⚫','✨','🌟','☀️','⚖️','⌛'][t],{regen:.03+.04*k,guard:.05+.05*k});
    SPEED[aKey(t,'boots',star)]=R((40+pw*7)*(star?1.15:1));
    ICON.aby='👑';
  }
});
// 우주 상점 한정판: 드롭되지 않고 그 행성 상점에서만 팔아요. 같은 세트로 쳐요
const LIMITED=[['문라이트 엑스칼리버','은월의 여왕 드레스아머','달빛 다이아몬드'],['전쟁신 아레스의 대검','불멸의 군신갑','붉은 별 루비'],['여왕벌의 황금 레이피어','황금 여왕의 갑옷','샛별 옐로 다이아'],['용암왕의 파멸검','화룡왕의 비늘갑','영원한 불꽃 오팔'],['토성왕의 고리검','궤도 황제의 갑주','천 개의 고리 반지'],
  ['포세이돈의 심판검','심해황제의 갑옷','아틀란티스의 진주'],['별똥별 유성도','빛의 속도 슈트','소원을 이루는 별'],['은하 여제의 검','성운 여제의 로브','빅뱅의 조각'],['블랙홀 이터','무한 중력갑','시간이 멈춘 반지'],['신을 베는 검','신의 갑옷','전지전능의 눈']];
LIMITED.forEach((names,i)=>{const t=SPACE_FROM+i,pw=powOf(t),k=Math.min(1.1,pw/11),s=ABYSS_STR(pw)*1.5,d=ABYSS_DEF(pw)*1.5,h=ABYSS_HP(pw)*1.5,[,c,glow]=ABYSS[t];
  [['v1','weapon',s,d*.05,h*.05,'fang','⚔️',{crit:.28+.17*k,steal:.03+.02*k,might:.1+.05*k},['longsword','flamberge','gilded_sword','broad_greatsword','gilded_sword','longsword','flamberge','gilded_sword','black_longsword','broad_greatsword'][i]],
   ['v2','armor',s*.12,d*.45,h*.42,c,'🛡️',{guard:.25+.12*k,regen:.04+.04*k}],
   ['v3','acc',s*.26,d*.16,h*.22,'','💎',{crit:.12+.12*k,might:.1+.08*k,gold:1+.2*i}]].forEach(([p,type,a,b,hp,look,icon,perk,m3],j)=>{const key=aKey(t,p);
    ITEMS[key]=Object.assign(E('💎 '+names[j],type,R(a),R(b),R(hp),look),{set:t,limited:true,fx:{t,c,glow,m3,part:p,st:t%12}});PERK[key]=perk;ICON[key]=icon;
    RELICS[key]={item:ITEMS[key],icon,power:Object.entries(perk).map(([n,v])=>PERK_TEXT[n](v)).join(' · ')}})});
// 무기 아이콘: 기본 그림에 세트 색을 입혀요
for(const k in ITEMS)if(ITEMS[k].fx&&ITEMS[k].type==='weapon'){
  const {part,c,glow,t}=ITEMS[k].fx,base=part==='w1'||part==='v1'?['katana','fang','meteor','khopesh'][t%4]:part==='w2'?['morningstar','viking','relic_hammer'][t%3]:['trishula','olympus','guandao'][t%3];
  WEAPON_ART[k]=()=>{WEAPON_ART[base]();g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.55;g.fillStyle=c;g.fillRect(-90,-120,180,160);g.restore();
    g.save();g.globalCompositeOperation='destination-over';g.shadowColor=glow;g.shadowBlur=14;blob(0,-46,9,26,glow+'88');g.restore();if(ITEMS[k].star)for(const y of [-24,-44,-62])glint(y%3*3,y,7,'255,225,120')};
}

/* ---------- 세트 효과 ---------- */
const wornSet=()=>{const n={};for(const slot in SLOTS){const it=me&&ITEMS[me[slot]];if(it&&it.set!==undefined)n[it.set]=(n[it.set]||0)+1}return n};
const setBonus=(i,n,t=powOf(i))=>({...(n>=2&&{might:.1+.005*t}),...(n>=3&&{crit:.08+.005*t}),...(n>=4&&{guard:.08+.005*t}),...(n>=5&&{ward:.3+.03*t,steal:.01+.001*t})});
setPerk=name=>{let v=0;const n=wornSet();for(const t in n)v+=setBonus(+t,n[t])[name]||0;return v};
function setText(k){ // 가방 설명에 나오는 세트 안내
  const t=ITEMS[k].set;if(t===undefined)return '';
  const n=wornSet()[t]||0,one=(need,p)=>`${n>=need?'✅':'⬜'} ${need}개: ${p}`,b=setBonus(t,5),T=p=>PERK_TEXT[p](b[p]);
  return `${ABYSS[t][0]} 세트 (${Math.min(5,n)}/5) · ${t<SPACE_FROM?`동굴 ${ABYSS_FROM[t]}층부터`:t>=22?`동굴 ${DEEP_FROM[t-22]}층부터`:SPACE[t-SPACE_FROM][1]}\n${one(2,T('might'))}\n${one(3,T('crit'))}\n${one(4,T('guard'))}\n${one(5,`${T('ward')} + ${ABYSS[t][0]}의 날개`)}`;
}

/* ---------- 획득 ---------- */
const abyssPrice=k=>R(2000*(powOf(ITEMS[k].set)+1)**1.6)*(ITEMS[k].star?2:1);
function rollAbyss(f,boss,hidden){
  if(f<100||!f||Math.random()>=(hidden?.8:boss?.4:.12))return false;
  let j=CAVE_TIERS.findLastIndex(([,v])=>f>=v);if(j>0&&Math.random()<.25)j--;const t=CAVE_TIERS[j][0];
  const star=Math.random()<(hidden?.3:.1),keys=A_PARTS.map(p=>aKey(t,p,star)),left=keys.filter(k=>!me.bag[k]);
  // 없는 부위가 더 잘 나와요. 이미 가진 것은 바로 돈으로 바꿔요
  const k=left.length&&Math.random()<.75?left[Math.random()*left.length|0]:keys[Math.random()*keys.length|0];
  if(me.bag[k]){const v=abyssPrice(k);me.gold+=v;log(`💰 ${ITEMS[k].name} (중복) → ${v.toLocaleString()}원`);return true}
  gain(k);
  announce(`${star?'🌟':'🔮'} ${ABYSS[t][0]} 장비 획득!`,`${ITEMS[k].name} · ${RELICS[k].power}`,ABYSS[t][2]);banner.t=3.5;
  for(let i=0;i<4;i++)burst(hero.x+rnd(-70,70),hero.y-rnd(10,90),i%2?'#ffffff':ABYSS[t][2],28,280);
  save();return true;
}

// 우주 세트: 그 행성의 몬스터가 떨어뜨려요
function rollSpace(zone,boss,elite){
  const i=SPACE.findIndex(s=>s[0]===zone);if(i<0||Math.random()>=(boss?.7:elite?.3:.035))return false;
  const t=SPACE_FROM+i,star=Math.random()<(boss?.25:.12),left=A_PARTS.map(p=>aKey(t,p,star)).filter(k=>!me.bag[k]),all=A_PARTS.map(p=>aKey(t,p,star)),k=left.length&&Math.random()<.75?left[Math.random()*left.length|0]:all[Math.random()*all.length|0];
  if(me.bag[k]){const v=abyssPrice(k);me.gold+=v;log(`💰 ${ITEMS[k].name} (중복) → ${v.toLocaleString()}원`);return true}
  gain(k);announce(`🚀 ${ABYSS[t][0]} 세트 획득!`,`${ITEMS[k].name} · ${RELICS[k].power}`,ABYSS[t][2]);banner.t=3.5;for(let j=0;j<4;j++)burst(hero.x+rnd(-70,70),hero.y-rnd(10,90),j%2?'#ffffff':ABYSS[t][2],28,280);save();return true;
}
// 행성 상점: 한정판 3종, 그 행성 세트 8부위, ★강화 세트 8부위를 모두 팔아요
SPACE.forEach((s,i)=>{const put=(k,mul,star)=>{SHOP[k]={price:Math.round(abyssPrice(k)*mul/1000)*1000,zone:s[0],star,power:RELICS[k].power}};
  for(const p of ['v1','v2','v3'])put(aKey(SPACE_FROM+i,p),55,false);for(const star of [false,true])for(const p of A_PARTS)put(aKey(SPACE_FROM+i,p,star),12,star)});

/* ---------- 나라별 사냥 장비: 그 나라 몬스터에게서만 나와요 ---------- */
const HUNT={
  korea:[['h_ko1','도깨비 방망이','weapon','club','flanged_mace','morningstar'],['h_ko2','호피 갑옷','armor','#e08a2a'],['h_ko3','나막신','boots','#8a5a30']],
  japan:[['h_jp1','닌자 쌍인도','weapon','blade','silver_dagger','katana'],['h_jp2','닌자 복면','hat','🥷','sallet'],['h_jp3','오니의 가면','hat','👺','horned_helm']],
  china:[['h_cn1','비취 언월창','weapon','spear','crescent_staff','guandao'],['h_cn2','용린 비단갑옷','armor','#1f9a6a'],['h_cn3','소림 무승화','boots','#d8a030']],
  india:[['h_in1','코브라 지팡이','weapon','spear','skull_staff','trishula'],['h_in2','왕실 터번','hat','👳','hundsgugel'],['h_in3','만다라 부적','acc','🪷']],
  egypt:[['h_eg1','미라의 저주검','weapon','blade','rusted_blade','khopesh'],['h_eg2','미라 붕대갑','armor','#d8caa0'],['h_eg3','스카라베 목걸이','acc','🪲']],
  greece:[['h_gr1','스파르타 단검','weapon','blade','arming_sword','khopesh'],['h_gr2','스파르타 투구','hat','⛑️','barbute'],['h_gr3','황금 양털 망토','armor','#e8c860']],
  norway:[['h_no1','룬 전투도끼','weapon','axe','bearded_axe','viking'],['h_no2','곰가죽 전투복','armor','#6a4a34'],['h_no3','서리 걸음 장화','boots','#9ac8e8']],
  mexico:[['h_mx1','재규어 발톱','weapon','axe','hand_axe','macuahuitl'],['h_mx2','재규어 전사 투구','hat','🐆','visored_barbute'],['h_mx3','해골 축제 목걸이','acc','💀']],
  russia:[['h_ru1','코사크 기병도','weapon','fang','messer','katana'],['h_ru2','모피 대장군복','armor','#8a2030'],['h_ru3','설원 방한화','boots','#d8e0ea']],
  usa:[['h_us1','현상금 사냥꾼 검','weapon','fang','gilded_sword','meteor'],['h_us2','보안관 모자','hat','🤠','norman_helm'],['h_us3','황금광 부적','acc','🪙']]
};
Object.entries(HUNT).forEach(([key,list],i)=>list.forEach(([k,name,type,look,m3,art],j)=>{
  const w=W_STATS[i],stat={weapon:[w*.9,0,0],armor:[6+i*2,38+i*15,300+i*150],hat:[16+i*8,24+i*9,220+i*110],boots:[10+i*5,22+i*8,180+i*90],acc:[24+i*9,16+i*7,220+i*110]}[type].map(v=>R(v));
  const perk=[{crit:.05+i*.01},{guard:.05+i*.008},{gold:.2+i*.04}][j];
  ITEMS[k]=Object.assign(E(name,type,...stat,type==='hat'?k:look),{fx:type==='armor'||type==='boots'?{hunt:1,t:i,c:look}:{hunt:1,t:i,m3,c:'#ffffff'}});
  PERK[k]=perk;RELICS[k]={item:ITEMS[k],icon:look,power:Object.entries(perk).map(([n,v])=>PERK_TEXT[n](v)).join(' · ')};
  ICON[k]=type==='armor'?'🥋':type==='boots'?'🥾':look;
  if(type==='weapon')WEAPON_ART[k]=()=>{WEAPON_ART[art]();g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.3;g.fillStyle=REGIONS[key].color;g.fillRect(-90,-120,180,160);g.restore()};
  if(type==='boots')SPEED[k]=26+i*3;
  for(const m of ['_m','_s'])if(DROPS[key+m])DROPS[key+m].push([k,.025]);
  DROPS[key+'_b'].push([k,.35]);
}));

/* ---------- 500층 아래: 온 세상 몬스터가 섞여 나와요 ---------- */
const DEEP=Object.keys(BEASTS).filter(k=>!BEASTS[k].hidden&&!['rabbit','mush'].includes(k));
const floorBeast=f=>f<=100?CAVE_LINE[(f-1)%CAVE_LINE.length]:DEEP[(f*7+Math.floor(f/50)*3)%DEEP.length];
const floorTitle=f=>f<=500?'':f<=1000?'광폭한 ':f<=1500?'심연의 ':f<2000?'종말의 ':'초월의 ';
