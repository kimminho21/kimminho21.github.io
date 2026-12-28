'use strict';
// 전설 상점: 시작 마을에서 돈으로만 사는 장비. 동굴 2000~3000층용이고, 여기 장비에서만 전용 특수공격이 나가요
const LEGEND_STALL={x:HOME.x+108,y:HOME.y-4};
const LEGEND={ // [이름, 종류, 아이콘, 바탕이 되는 영겁 장비, 가격, 빛 색, 특수능력, 설명]
  lg_spear:['뇌신의 창 「만뢰」','weapon','🔱','ab25_w3',30000000,'#38e8ff',{crit:.25,steal:.05},'전용기 [만뢰강림] 18% 확률: 주변 모든 적에게 벼락 600% + 1.5초 멈춤'],
  lg_sword:['시공의 검 「찰나」','weapon','⚔️','ab25_w1',30000000,'#c060ff',{crit:.35,steal:.03},'전용기 [시공 베기] 16% 확률: 시간을 멈추고 7연참(900%), 주변 300%'],
  lg_maul:['태초의 망치 「개벽」','weapon','🔨','ab25_w2',30000000,'#ff9a20',{might:.15,steal:.03},'전용기 [천지개벽] 10% 확률: 적을 끌어모아 1800% 대폭발'],
  lg_hat:['천신의 광륜','hat','👑','ab25_hat',20000000,'#ffe070',{might:.18},'전설 5부위를 모두 갖추면 [황금 검우]'],
  lg_armor:['불멸자의 성갑','armor','🛡️','ab25_armor',20000000,'#ffe070',{guard:.38},'전설 5부위를 모두 갖추면 [황금 검우]'],
  lg_boots:['유성의 각반','boots','🥾','ab25_boots',15000000,'#ffe070',{crit:.14},'전설 5부위를 모두 갖추면 [황금 검우]'],
  lg_ring:['창세의 고리','acc','💍','ab25_ring',15000000,'#ffe070',{crit:.2,gold:1},'전설 5부위를 모두 갖추면 [황금 검우]']
};
for(const [k,[name,type,icon,from,price,c,perk,power]] of Object.entries(LEGEND)){
  const a=ITEMS[from],up=v=>Math.round(v*1.1); // 영겁 장비보다 10% 강해요
  ITEMS[k]=Object.assign(E('⚜️ '+name,type,up(a.str),up(a.def),up(a.hp),a.look),{legend:true,fx:{...a.fx,c,glow:'#ffd23f'}});
  PERK[k]=perk;ICON[k]=icon;
  if(type==='boots')SPEED[k]=up(SPEED[from]);
  if(WEAPON_ART[from])WEAPON_ART[k]=WEAPON_ART[from];
  SHOP[k]={price,zone:'legend',star:false,power:[...Object.entries(perk).map(([n,v])=>PERK_TEXT[n](v)),power].join(' · ')};
}

/* ---------- 전용 특수공격 ---------- */
const legendSet=()=>Object.keys(SLOTS).every(s=>ITEMS[me[s]]&&ITEMS[me[s]].legend);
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
  if(legendSet()&&++legendHits%8===0){const all=near(300,8);if(!fired)say('🗡️ 황금 검우!','#ffe070');show('rain',all);fired=true;
    for(let i=0;i<3;i++)all.forEach((x,j)=>procHits.push({t:.45+i*.16+j*.03,b:x,d:S*1.4,skill:1}))}
  return fired;
}
