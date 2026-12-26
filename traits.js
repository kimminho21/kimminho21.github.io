'use strict';
// 부가 옵션: 모든 장비에 1~3개씩 붙어요. 부위마다 나오는 종류가 달라요
// [이름, 아이콘, 가장 약할 때, 가장 강할 때, 설명]
const pct=v=>R(v*1000)/10+'%';
const TRAITS={
  exec:['처형','🪓',.15,.5,v=>`체력이 30% 아래인 적에게 피해 +${pct(v)}`],
  first:['기습','🎯',.3,1,v=>`체력이 가득한 적에게 피해 +${pct(v)}`],
  boss:['거인 사냥꾼','👑',.08,.3,v=>`보스와 히든 캐릭터에게 피해 +${pct(v)}`],
  skill:['각성','🌠',.01,.04,v=>`스킬이 나갈 확률 +${pct(v)}`],
  skilldmg:['증폭','🔆',.15,.5,v=>`스킬 피해 +${pct(v)}`],
  critdmg:['급소 공략','💢',.15,.6,v=>`치명타 피해 +${pct(v)}`],
  double:['연속 공격','⚔️',.04,.15,v=>`${pct(v)} 확률로 한 번 더 때려요`],
  haste:['신속','💨',.04,.14,v=>`공격 속도 +${pct(v)}`],
  killheal:['승리의 기운','🍀',.03,.1,v=>`몬스터를 쓰러뜨리면 체력 ${pct(v)} 회복`],
  critheal:['흡혈 본능','🦇',.005,.02,v=>`치명타가 터지면 체력 ${pct(v)} 회복`],
  evade:['회피','🍃',.03,.1,v=>`${pct(v)} 확률로 공격을 피해요`],
  last:['불굴','🧱',.08,.25,v=>`체력이 35% 아래면 받는 피해 -${pct(v)}`],
  lowregen:['생존 본능','❤️‍🔥',.01,.04,v=>`체력이 35% 아래면 매초 ${pct(v)} 회복`],
  barrier:['보호막','🫧',.08,.25,v=>`12초마다 체력 ${pct(v)}만큼 막아주는 보호막`],
  counter:['역습','↩️',.5,1.5,v=>`공격을 막거나 피하면 힘의 ${pct(v)}로 되받아쳐요`],
  step:['속성 발자국','👣',.15,.5,v=>`걸을 때 가까운 적에게 매초 힘의 ${pct(v)} 피해`],
  undying:['불사','🕯️',.3,.6,v=>`쓰러질 피해를 버티고 체력 ${pct(v)} 회복 (2분에 한 번)`]
};
const TRAIT_POOL={weapon:['exec','critdmg','double','boss','first','haste','skilldmg','skill'],hat:['critdmg','skill','killheal','boss','critheal','skilldmg','exec'],
  armor:['last','barrier','counter','lowregen','killheal','evade'],boots:['evade','haste','step','counter','lowregen'],acc:['double','skill','barrier','critheal','boss','killheal','skilldmg']};
const TRAIT_CAP={evade:.35,double:.4,haste:.5,last:.5,skill:.12};
const TRAIT={};
for(const k in ITEMS){
  const it=ITEMS[k],b=bare(k),pool=TRAIT_POOL[it.type],star=/_x$/.test(k),t=it.set===undefined?undefined:powOf(it.set);
  const r=/^sp_/.test(k)?.85:/^myth_/.test(k)?.75:/^relic_/.test(k)?.6:t!==undefined?.35+t*.055:Math.min(.45,worth(k)/1300); // 0~1 등급
  const n=/^sp_/.test(k)||t>=8?3:r>=.3?2:1;let h=7;for(const c of b)h=(h*31+c.charCodeAt(0))%100003;
  const got=[];if(/^(sp_|myth_)/.test(k)&&['armor','acc'].includes(it.type)||t>=11&&it.type==='armor')got.push('undying');
  for(let i=0;got.length<n;i++){const x=pool[(h+i*(1+h%3))%pool.length]||pool[i%pool.length];if(!got.includes(x))got.push(x);else if(i>20){const y=pool.find(z=>!got.includes(z));if(!y)break;got.push(y)}}
  TRAIT[k]=got.map(x=>[x,Math.round((TRAITS[x][2]+(TRAITS[x][3]-TRAITS[x][2])*r)*(star?1.15:1)*1000)/1000]);
}
function trait(name){if(!me)return 0;let v=0;for(const s in SLOTS)for(const [n,x] of TRAIT[me[s]]||[])if(n===name)v=name==='undying'?Math.max(v,x):v+x;return Math.min(TRAIT_CAP[name]||9,v)}
const traitText=k=>(TRAIT[k]||[]).map(([n,v])=>`${TRAITS[n][1]} ${TRAITS[n][0]} · ${TRAITS[n][4](v)}`).join('\n');
const effectText=k=>[procText(k),affixText(k),traitText(k)].filter(Boolean).join('\n');

/* ---------- 적용 ---------- */
let barrier=0,barrierWait=0,undyingAt=0,stepWait=0,stepX=0,stepY=0;
const weakNow=()=>me.hp<maxHp()*.35;
const healBy=(v,color='#7dff9a')=>{if(me.hp<=0||me.hp>=maxHp())return;const h=maxHp()*v;me.hp=Math.min(maxHp(),me.hp+h);float(hero.x+rnd(-20,20),hero.y-34,'+'+Math.max(1,R(h)).toLocaleString(),color)};
function outMul(b){let m=1;const f=b.hp/b.max;if(f<.3)m+=trait('exec');if(f>.95)m+=trait('first');if(statOf(b).boss||b.hidden)m+=trait('boss');return m}
function onStrike(b,crit){ // 때린 뒤
  if(crit){const v=trait('critheal');if(v)healBy(v*(map==='cave'?1/(1+floor/300):1))}
  if(Math.random()<trait('double')){procHits.push({t:.17,b,d:str()*outMul(b),twice:true});float(hero.x,hero.y-58,'⚔️ 한 번 더!','#c8e8ff')}
  hero.cd/=1+trait('haste');
}
function counterBlow(b){const v=trait('counter');if(v&&b)procHits.push({t:.12,b,d:str()*v,el:PROC[me.weapon]?PROC[me.weapon].el:'steel'})}
function takeHit(b,dmg){ // 맞을 때: 회피 → 불굴 → 갑옷 효과 → 보호막
  if(b.hidden)dmg=Math.round(quirkOut(b,dmg));
  if(Math.random()<trait('evade')){float(hero.x,hero.y-50,'🍃 회피!','#a8ffd8');showProc('wind',hero.x,hero.y,.7);counterBlow(b);return 0}
  if(weakNow())dmg=Math.ceil(dmg*(1-trait('last')));
  const got=armorProc(b,dmg);if(got===0&&dmg>0)counterBlow(b);dmg=got;
  if(barrier>0&&dmg>0){const a=Math.min(barrier,dmg);barrier-=a;dmg-=a;float(hero.x,hero.y-52,`🫧 -${R(a).toLocaleString()}`,'#9fdcff');if(barrier<=0)showProc('block',hero.x,hero.y)}
  if(dmg>=me.hp&&time>=undyingAt){const v=trait('undying');if(v){undyingAt=time+120;me.hp=maxHp()*v;showProc('heal',hero.x,hero.y);showProc('shield',hero.x,hero.y);power.shield=1.5;log('🕯️ 불사의 힘으로 버텨냈어요! (2분 뒤 다시)');return 0}}
  return R(dmg);
}
function traitTick(dt){
  affixTick(dt);
  const v=trait('barrier');if(!v){barrier=0}else if(barrier<=0&&(barrierWait-=dt)<=0){barrierWait=12;barrier=maxHp()*v;if(beasts.some(b=>b.angry&&!b.dead))showProc('shield',hero.x,hero.y)}
  const lr=trait('lowregen');if(lr&&weakNow()&&me.hp>0)me.hp=Math.min(maxHp(),me.hp+maxHp()*lr*dt);
  const st=trait('step');if(st&&(stepWait-=dt)<=0){const moved=Math.hypot(hero.x-stepX,hero.y-stepY);stepX=hero.x;stepY=hero.y;stepWait=.5;
    if(moved>6){const near=beasts.filter(b=>!b.dead&&b.angry&&dist(b,hero)<110),el=PROC[me.weapon]?PROC[me.weapon].el:'steel';if(near.length){showProc(el,hero.x,hero.y,.5);for(const b of near)procHits.push({t:.05,b,d:str()*st*.5})}}}
}
