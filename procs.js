'use strict';
// 발동 효과: 무기는 때릴 때, 갑옷은 맞을 때 확률로 터져요
const ABYSS_EL=['dark','ice','fire','thunder','holy','blood','poison','earth','moon','sun','galaxy','doom','moon','fire','poison','fire','earth','ice','thunder','galaxy','dark','holy','wind','holy','doom','dark'];
const WEAPON_EL={club:'stone',stone:'stone',bonebat:'stone',claw:'blood',fang:'blood',meteor:'galaxy',thunder:'thunder',moonclaw:'moon',beastspear:'wind',frost:'ice',lava:'fire',ivory:'ice',horn:'earth',hwando:'wind',katana:'blossom',guandao:'jade',trishula:'thunder',khopesh:'sun',olympus:'holy',viking:'ice',macuahuitl:'sun',morningstar:'earth',tomahawk:'thunder',relic_hammer:'sun',myth_blade:'galaxy',sp_dumbbell:'earth',
  lg_spear:'thunder',lg_sword:'galaxy',lg_maul:'sun',lg_fsword:'fire',lg_ibow:'ice',lg_dscythe:'dark',h_ko1:'ghost',h_jp1:'wind',h_cn1:'jade',h_in1:'poison',h_eg1:'dark',h_gr1:'steel',h_no1:'ice',h_mx1:'blood',h_ru1:'steel',h_us1:'fire'};
const bare=k=>(k||'').replace(/_x$/,'');
const elemOf=k=>{const it=ITEMS[k];return it&&it.set!==undefined?ABYSS_EL[it.set]:WEAPON_EL[bare(k)]||'steel'};
// 이름, 아이콘, 추가 피해 배율, {burn 초당 피해·초, stun 멈춤 초, chain 주변 수, hits 연속 타격, heal 회복, weak 공격 약화 초, haste 다음 공격 빨라짐}
const WPROC={
  steel:['급소 찌르기','🗡️',1.8,{}],stone:['묵직한 강타','🪨',1.3,{stun:.8}],fire:['화염 폭발','🔥',1.2,{burn:[.3,3]}],ghost:['도깨비불','👻',1.3,{burn:[.35,3]}],
  jade:['용의 분노','🐉',.8,{hits:3}],ice:['빙결','❄️',.9,{stun:2}],thunder:['연쇄 번개','⚡',1.9,{chain:3}],holy:['심판의 빛','✨',1.5,{heal:.08}],
  blood:['출혈 폭주','🩸',1,{heal:.05,burn:[.25,3]}],poison:['맹독','☠️',.5,{burn:[.5,5]}],earth:['지진','🌋',1.3,{stun:1,chain:5}],moon:['월광 난무','🌙',.75,{hits:3}],
  sun:['태양 폭발','☀️',2.2,{chain:2}],galaxy:['블랙홀','🌌',2.4,{chain:5}],dark:['영혼 흡수','💜',1.5,{heal:.03,weak:4}],doom:['종말의 선고','💀',4,{}],
  blossom:['벚꽃 난무','🌸',.55,{hits:4}],wind:['질풍 베기','🌪️',1.5,{haste:.2}]
};
// 갑옷: thorn 되돌려주기, block 막기, dodge 피하기, heal 회복, rage 분노, burst 속성 폭발, shield 잠깐 무적
const APROC={
  thorn:['가시 반격','🌵',p=>`공격력의 ${R(p*100)}%로 되돌려줘요`],block:['철벽 방어','🛡️',()=>'그 공격을 완전히 막아요'],dodge:['그림자 회피','💨',()=>'그 공격을 피하고 바로 반격해요'],
  heal:['생명의 은총','💚',p=>`체력을 ${R(p*100)}% 회복해요`],rage:['분노 폭발','😡',()=>'5초 동안 힘 +40%'],burst:['','💥',p=>`주변에 공격력의 ${R(p*100)}% 피해`],shield:['무적의 결계','🔮',p=>`${p}초 동안 피해를 받지 않아요`]
};
const ARMOR_FX={leaf:['thorn',.5],fur:['dodge'],hide:['block'],wolfcoat:['rage'],bone:['thorn',.8],raptorarmor:['dodge'],scale:['block'],longneck:['heal',.08],king:['rage'],phoenix:['burst',1.2,'fire'],ranger:['dodge'],yoroi:['rage'],maharaja:['heal',.1],
  relic_armor:['shield',2],myth_armor:['burst',2.2,'galaxy'],sp_coat:['block'],sp_bandage:['heal',.15],h_ko2:['rage'],h_cn2:['thorn',1.2],h_eg2:['heal',.1],h_gr3:['shield',1.5],h_no2:['rage'],h_ru2:['block']};
const ABYSS_AFX=[['dodge'],['burst',1.2,'ice'],['burst',1.5,'fire'],['burst',1.7,'thunder'],['heal',.12],['rage'],['burst',1.8,'poison'],['block'],['dodge'],['burst',2.4,'sun'],['shield',2],['burst',3.2,'doom']];
const BURST_NAME={fire:'불꽃 폭발',ice:'서리 폭발',thunder:'번개 반격',poison:'독안개',sun:'태양의 노여움',galaxy:'별의 폭발',doom:'종말의 파동'};
const PROC={}; // 장비별 {p 확률, ...}
for(const k in ITEMS){
  const it=ITEMS[k],star=/_x$/.test(k)?.03:0,deep=it.set!==undefined?powOf(it.set):-1,rare=/^sp_/.test(k)?.3:/^myth_/.test(k)?.27:/^relic_/.test(k)?.24:0;
  if(it.type==='weapon'){const part=it.fx&&it.fx.part; // 검은 자주, 둔기는 드물지만 세게, 창은 효과가 길게
    const base=rare||(deep>=0?.17+deep*.008:it.str<40?.08:it.str<160?.12:.15);
    PROC[k]={el:elemOf(k),p:Math.round((base*(part==='w1'?1.2:part==='w2'?.75:1)+star)*100)/100,mul:part==='w2'?1.6:1,dur:part==='w3'?1.5:1};
  }else if(it.type==='armor'){const [kind,v=0,el]=deep>=0?ABYSS_AFX[it.set%12]:ARMOR_FX[bare(k)]||['block'];
    const scale={thorn:1.2,block:.8,dodge:.85,heal:.8,rage:.9,burst:1.1,shield:.5}[kind];
    PROC[k]={kind,v,el,p:Math.round(((rare||(deep>=0?.15+deep*.007:it.def<12?.08:it.def<40?.12:.15))*scale+star)*100)/100}}
}
// 모든 무기에 '때릴 때마다 체력 회복'이 붙어요. 둔기는 한 방이 크고, 창과 지팡이가 가장 많이 회복해요
for(const k in ITEMS)if(ITEMS[k].type==='weapon'){
  const it=ITEMS[k],part=it.fx&&it.fx.part,had=PERK[k]&&PERK[k].steal||0;
  const v=had||(it.set!==undefined?(part==='w2'?.008:.011)+it.set*.0007:/^sp_/.test(k)?.025:/^relic_/.test(k)?.015:it.str<40?.004:it.str<160?.007:.01);
  PERK[k]={...PERK[k],steal:Math.round(v*(/_x$/.test(k)?1.2:1)*1000)/1000};
  for(const T of [RELICS,SHOP])if(T[k]&&T[k].power)T[k].power=T[k].power.split(' · ').filter(x=>!/체력.*흡수/.test(x)).join(' · ');
}
function procText(k){const q=PROC[k];if(!q)return '';
  if(!q.kind)return `${skillText(k)}\n🩸 때릴 때마다 체력 ${R(PERK[k].steal*1000)/10}% 회복\n${hitText(q)}`;
  if(q.kind){const [n,i,t]=APROC[q.kind];return `${q.kind==='burst'?'💥 '+BURST_NAME[q.el]:i+' '+n} · 맞을 때 ${R(q.p*100)}% 확률로 ${t(q.v)}`}
}
function hitText(q){
  const [n,i,m,o]=WPROC[q.el],L=[`${o.hits?o.hits+'번 연속 ':''}추가 피해 ${R(m*q.mul*100)}%`];
  if(o.burn)L.push(`${R(o.burn[1]*q.dur)}초 동안 매초 ${R(o.burn[0]*q.mul*100)}%`);if(o.stun)L.push(`${R(o.stun*q.dur*10)/10}초 멈춤`);if(o.chain)L.push('주변까지 번짐');if(o.heal)L.push(`체력 ${R(o.heal*100)}% 회복`);if(o.weak)L.push('적 공격 약화');if(o.haste)L.push('바로 다시 공격');
  return `${i} ${n} · 때릴 때 ${R(q.p*100)}% 확률로 ${L.join(', ')}`}

/* ---------- 발동 ---------- */
const procFx=[]; // 3D 화면이 가져가서 그려요
const power={rage:0,shield:0};
let procHits=[];
const showProc=(el,x,y,size=1.5,stun=0)=>{if(procFx.length<24)procFx.push({el,x,y,size,stun})};
function wound(b,d,color='#ffd28a'){ // 추가 피해. 쓰러지면 정리까지
  if(b.dead||b.hp<=0||!beasts.includes(b))return;
  d=quirkIn(b,Math.max(1,Math.round(d)));b.hp-=d;b.hit=.3;float(b.x+rnd(-26,26),b.y-statOf(b).size-rnd(8,30),d||'회피!',color);if(b.hp<=0&&!reborn(b)){fall(b);kill(b)}
}
const stun=(b,t)=>{if((b.stunCd||0)>0)return false;b.stun=t;b.stunCd=t+4;return true}; // 연달아 멈추지는 못해요
function weaponProc(b){ // 때릴 때. 맞은 상대의 마지막 처리는 attack()이 해요
  const q=PROC[me.weapon];if(!q||Math.random()>=q.p)return false;
  const [name,icon,m,o]=WPROC[q.el],base=str()*q.mul;
  float(hero.x,hero.y-70,`${icon} ${name}!`,'#ffe27a');shake=Math.max(shake,8);
  const near=beasts.filter(x=>x!==b&&!x.dead&&x.angry&&dist(x,b)<190).slice(0,o.chain||0),frozen=o.stun?stun(b,o.stun*q.dur):false;
  heroFx('proc',b.x,b.y,{el:q.el,stun:frozen?o.stun*q.dur:0});
  const pd=quirkIn(b,Math.round(base*m));b.hp-=pd;float(b.x+rnd(-20,20),b.y-statOf(b).size-26,pd||'회피!','#ffb040');
  if(o.hits)for(let i=1;i<o.hits;i++)procHits.push({t:i*.13,b,d:base*m,el:q.el});
  for(const [i,x] of near.entries())procHits.push({t:.08+i*.07,b:x,d:base*m*.7,el:q.el});
  if(o.burn)b.burn={t:o.burn[1]*q.dur,d:base*o.burn[0],n:1,el:q.el};
  if(o.heal)me.hp=Math.min(maxHp(),me.hp+maxHp()*o.heal);
  if(o.weak)b.weak=o.weak*q.dur;
  if(o.haste)hero.cd=o.haste;
  return true;
}
function armorProc(b,dmg){ // 맞을 때. 실제로 받을 피해를 돌려줘요
  if(power.shield>0){float(hero.x,hero.y-50,'무적','#c8a8ff');return 0}
  if(b.weak>0)dmg=Math.ceil(dmg*.65);
  const q=PROC[me.armor];if(!q||Math.random()>=q.p)return dmg;
  const [n,icon]=APROC[q.kind];float(hero.x,hero.y-74,q.kind==='burst'?`💥 ${BURST_NAME[q.el]}!`:`${icon} ${n}!`,'#9fe8ff');
  if(q.kind==='block'){showProc('block',hero.x,hero.y);return 0}
  if(q.kind==='dodge'){showProc('wind',hero.x,hero.y,1.1);hero.cd=0;return 0}
  if(q.kind==='heal'){showProc('heal',hero.x,hero.y);me.hp=Math.min(maxHp(),me.hp+maxHp()*q.v);return dmg}
  if(q.kind==='rage'){showProc('rage',hero.x,hero.y);power.rage=5;return dmg}
  if(q.kind==='shield'){showProc('shield',hero.x,hero.y);power.shield=q.v;return 0}
  if(q.kind==='thorn'){showProc('earth',b.x,b.y,.9);procHits.push({t:.05,b,d:str()*q.v});return dmg}
  showProc(q.el,hero.x,hero.y,2.1);if(q.el==='ice')stun(b,1.5);if(q.el==='poison')b.burn={t:4,d:str()*.3,n:1,el:'poison'};
  for(const x of beasts)if(!x.dead&&dist(x,hero)<200&&(x===b||x.angry))procHits.push({t:.1,b:x,d:str()*q.v});
  return dmg;
}
function procTick(dt){
  power.rage=Math.max(0,power.rage-dt);power.shield=Math.max(0,power.shield-dt);
  skillWait=Math.max(0,skillWait-dt);ultWait=Math.max(0,ultWait-dt);if(skillName&&(skillName.t-=dt)<=0)skillName=null;
  const due=procHits.filter(h=>(h.t-=dt)<=0);procHits=procHits.filter(h=>h.t>0);
  for(const h of due){if(h.shake){shake=Math.max(shake,h.shake);continue}if(h.pull){const [x,y]=h.pull;for(const b of beasts)if(!b.dead&&!b.hidden&&!statOf(b).boss){const l=Math.hypot(b.x-x,b.y-y);if(l<300&&l>26){const k=Math.min(9,l-24)/l;b.x-=(b.x-x)*k;b.y-=(b.y-y)*k}}continue}if(h.twice){hero.combo++;hero.big=false}if(h.el)showProc(h.el,h.b.x,h.b.y,.9);wound(h.b,h.d*rnd(.9,1.1),h.skill?'#ff8af0':'#ffb040')}
  for(const b of [...beasts]){
    b.stunCd=Math.max(0,(b.stunCd||0)-dt);b.weak=Math.max(0,(b.weak||0)-dt);
    if(b.burn){if(b.dead||!b.angry){b.burn=null;continue}b.burn.t-=dt;if((b.burn.n-=dt)<=0){b.burn.n=1;const d=b.burn.d;showProc(b.burn.el,b.x,b.y,.55);if(b.burn.t<=0)b.burn=null;wound(b,d*rnd(.9,1.1),'#ff8a5a')}}
  }
}
