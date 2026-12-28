'use strict';
// 전설 상점: 시작 마을에서 돈으로만 사는 장비. 동굴 2000~3000층용이고, 여기 장비에서만 전용 특수공격이 나가요
const LEGEND_STALL={x:HOME.x+108,y:HOME.y-4};
const THEME={ // 테마 5부위를 모두 갖추면 그 테마의 세트기. 섞어서 5부위를 채우면 황금 검우
  gold:{name:'천신',color:'#ffe070',set:'황금 검우'},fire:{name:'염제',color:'#ff5a1a',set:'화산 분화'},
  ice:{name:'빙제',color:'#6ad8ff',set:'절대 영도'},dark:{name:'심연',color:'#b050ff',set:'흑룡 소용돌이'}
};
const LEGEND={ // [이름, 종류, 아이콘, 바탕이 되는 영겁 장비, 가격, 테마, 특수능력, 설명]
  lg_spear:['뇌신의 창 「만뢰」','weapon','🔱','ab25_w3',30000000,'gold',{crit:.25,steal:.05},'전용기 [만뢰강림] 18% 확률: 주변 모든 적에게 벼락 600% + 1.5초 멈춤'],
  lg_sword:['시공의 검 「찰나」','weapon','⚔️','ab25_w1',30000000,'gold',{crit:.35,steal:.03},'전용기 [시공 베기] 16% 확률: 시간을 멈추고 7연참(900%), 주변 300%'],
  lg_maul:['태초의 망치 「개벽」','weapon','🔨','ab25_w2',30000000,'gold',{might:.15,steal:.03},'전용기 [천지개벽] 10% 확률: 적을 끌어모아 1800% 대폭발'],
  lg_fsword:['염제의 대검 「겁화」','weapon','🗡️','ab25_w1',30000000,'fire',{might:.14,crit:.2},'전용기 [화룡 승천] 17% 확률: 주변에 불기둥 700% + 4초 동안 불태움'],
  lg_ibow:['빙제의 창 「만년설」','weapon','❄️','ab25_w3',30000000,'ice',{steal:.05,guard:.08},'전용기 [빙하 시대] 17% 확률: 주변을 3초 얼리고 500%'],
  lg_dscythe:['심연의 낫 「명계」','weapon','🌑','ab25_w2',30000000,'dark',{steal:.06,might:.08},'전용기 [영혼 수확] 15% 확률: 주변 900% + 체력 12% 회복'],
  lg_hat:['천신의 광륜','hat','👑','ab25_hat',20000000,'gold',{might:.18}],
  lg_fhat:['염제의 뿔관','hat','👹','ab25_hat',20000000,'fire',{might:.14,crit:.08}],
  lg_ihat:['빙제의 서리관','hat','💠','ab25_hat',20000000,'ice',{guard:.14,might:.1}],
  lg_dhat:['심연의 가면','hat','🎭','ab25_hat',20000000,'dark',{crit:.14,steal:.02}],
  lg_armor:['불멸자의 성갑','armor','🛡️','ab25_armor',20000000,'gold',{guard:.38}],
  lg_farmor:['염제의 화염갑','armor','🔥','ab25_armor',20000000,'fire',{guard:.3,might:.1}],
  lg_iarmor:['빙제의 빙결갑','armor','🧊','ab25_armor',20000000,'ice',{guard:.45}],
  lg_darmor:['심연의 흑룡갑','armor','🐲','ab25_armor',20000000,'dark',{guard:.3,steal:.03}],
  lg_boots:['유성의 각반','boots','🥾','ab25_boots',15000000,'gold',{crit:.14}],
  lg_fboots:['염제의 불꽃 장화','boots','🌋','ab25_boots',15000000,'fire',{might:.08,crit:.08}],
  lg_iboots:['빙제의 눈꽃 장화','boots','⛸️','ab25_boots',15000000,'ice',{guard:.1,crit:.08}],
  lg_dboots:['심연의 그림자 장화','boots','👣','ab25_boots',15000000,'dark',{crit:.1,steal:.02}],
  lg_ring:['창세의 고리','acc','💍','ab25_ring',15000000,'gold',{crit:.2,gold:1}],
  lg_fring:['염제의 화염 인장','acc','❤️‍🔥','ab25_ring',15000000,'fire',{might:.15}],
  lg_iring:['빙제의 눈 결정','acc','🔷','ab25_ring',15000000,'ice',{regen:.05,guard:.1}],
  lg_dring:['심연의 눈','acc','👁️','ab25_ring',15000000,'dark',{crit:.15,might:.08}]
};
for(const [k,[name,type,icon,from,price,theme,perk,desc]] of Object.entries(LEGEND)){
  const a=ITEMS[from],up=v=>Math.round(v*1.1),t=THEME[theme]; // 영겁 장비보다 10% 강해요
  ITEMS[k]=Object.assign(E('⚜️ '+name,type,up(a.str),up(a.def),up(a.hp),a.look),{legend:theme,fx:{...a.fx,c:t.color,glow:t.color}});
  PERK[k]=perk;ICON[k]=icon;
  if(type==='boots')SPEED[k]=up(SPEED[from]);
  if(WEAPON_ART[from])WEAPON_ART[k]=WEAPON_ART[from];
  SHOP[k]={price,zone:'legend',star:false,power:[...Object.entries(perk).map(([n,v])=>PERK_TEXT[n](v)),desc,`${t.name} 5부위: [${t.set}]`].filter(Boolean).join(' · ')};
}

/* ---------- 전용 특수공격 ---------- */
// 5부위가 모두 전설이면 세트 이름(테마), 아니면 ''
const legendSet=()=>{const l=Object.keys(SLOTS).map(s=>ITEMS[me[s]]&&ITEMS[me[s]].legend);return !l.every(Boolean)?'':l.every(x=>x===l[0])?l[0]:'gold'};
let legendHits=0;
function legendProc(b){ // 때릴 때마다 attack()이 불러요. 다른 발동 효과와 겹쳐서 나가요
  let fired=false;const S=str(),near=(r,max)=>beasts.filter(x=>!x.dead&&x.hp>0&&(x===b||x.angry&&dist(x,b)<r)).slice(0,max);
  const say=(text,color)=>{skillName={text,color,t:1.5,ult:false};fired=true};
  const show=(kind,list)=>heroFx('legend',b.x,b.y,{kind,pts:list.map(x=>[x.x,x.y])});
  const w=me.weapon,r=Math.random();
  if(w==='lg_spear'&&r<.18){const all=near(320,8);say('⚡ 만뢰강림!','#38e8ff');show('thunder',all);
    all.forEach((x,i)=>{stun(x,1.5);procHits.push({t:.25+i*.05,b:x,d:S*6,skill:1})})}
  else if(w==='lg_sword'&&r<.16){const all=near(230,6);say('⌛ 시공 베기!','#d890ff');show('time',all);
    for(const x of all)stun(x,1.2);for(let i=0;i<7;i++)procHits.push({t:.2+i*.07,b,d:S*9/7,skill:1});
    all.filter(x=>x!==b).forEach((x,i)=>procHits.push({t:.7+i*.04,b:x,d:S*3,skill:1}))}
  else if(w==='lg_maul'&&r<.1){const all=near(280,8);say('☀️ 천지개벽!','#ffb030');show('genesis',all);procHits.push({t:.05,pull:[b.x,b.y]});
    all.forEach((x,i)=>procHits.push({t:.75+i*.03,b:x,d:S*18,skill:1}));procHits.push({t:.75,shake:18})}
  else if(w==='lg_fsword'&&r<.17){const all=near(260,8);say('🐉 화룡 승천!','#ff6a20');show('dragon',all);
    all.forEach((x,i)=>{x.burn={t:4,d:S*.8,n:1,el:'fire'};procHits.push({t:.3+i*.05,b:x,d:S*7,skill:1})})}
  else if(w==='lg_ibow'&&r<.17){const all=near(300,8);say('❄️ 빙하 시대!','#8ae0ff');show('frost',all);
    all.forEach((x,i)=>{stun(x,3);procHits.push({t:.35+i*.05,b:x,d:S*5,skill:1})})}
  else if(w==='lg_dscythe'&&r<.15){const all=near(260,8);say('💀 영혼 수확!','#c070ff');show('reap',all);me.hp=Math.min(maxHp(),me.hp+maxHp()*.12);
    all.forEach((x,i)=>procHits.push({t:.4+i*.04,b:x,d:S*9,skill:1}))}
  const set=legendSet();
  if(set&&++legendHits%8===0){const all=near(300,8),t=THEME[set];if(!fired)say(`⚜️ ${t.set}!`,t.color);fired=true;
    show({gold:'rain',fire:'volcano',ice:'zero',dark:'vortex'}[set],all);
    if(set==='ice')for(const x of all)stun(x,1.5);
    if(set==='dark'){procHits.push({t:.05,pull:[b.x,b.y]});me.hp=Math.min(maxHp(),me.hp+maxHp()*.06)}
    for(let i=0;i<3;i++)all.forEach((x,j)=>procHits.push({t:.45+i*.16+j*.03,b:x,d:S*1.4,skill:1}))}
  return fired;
}
