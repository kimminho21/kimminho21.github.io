'use strict';
// 새 장비가 나오면 자동으로 바꾸지 않고, 지금 장비와 비교해서 직접 고르게 해요
const fresh=new Set(); // 아직 안 살펴본 새 장비 (가방에 NEW 표시)
let offers=[],offerT=0;
// 바꿔 입으면 달라지는 실제 능력치 (세트 효과까지 계산)
function compareGear(k){
  const slot=ITEMS[k].type,was=me[slot],read=()=>[str(),def(),maxHp(),R(Math.min(.8,.05+perk('crit'))*100),R(Math.min(.65,perk('guard'))*100),SPEED[me.boots]||0];
  const a=read();me[slot]=k;const b=read();me[slot]=was;
  return [['💪 힘',''],['🛡️ 방어',''],['❤️ 체력',''],['💥 치명타','%'],['🧱 피해 감소','%'],['👟 속도','%']].map(([n,u],i)=>({n,u,a:a[i],b:b[i],d:b[i]-a[i]})).filter(x=>x.d);
}
function deltaRow(k){
  const box=el('div','delta'),L=compareGear(k);
  if(!L.length)box.append(el('span','','능력치는 그대로예요'));
  for(const x of L)box.append(el('span',x.d>0?'up':'down',`${x.n} ${x.d>0?'▲':'▼'}${short(Math.abs(x.d))}${x.u}`));
  return box;
}
function equip(k){me[ITEMS[k].type]=k;fresh.delete(k);me.hp=Math.min(me.hp,maxHp());dirty=true;keep();hud();log(`🔧 ${ITEMS[k].name} 장착`)}
function offer(k){ // gain()이 새 장비를 얻을 때 불러요
  const slot=ITEMS[k].type;fresh.add(k);
  if(!me[slot])return equip(k); // 빈 자리는 바로 입어요
  if(worth(k)<worth(me[slot])*.75&&!(RELICS[k]&&ITEMS[k].set===undefined))return; // 많이 약한 건 가방에만
  offers=offers.filter(x=>x!==k);offers.push(k);if(offers.length>8)offers.shift();if(offers.length===1)offerT=20;showOffer();
}
function showOffer(){
  const box=$('newGear');offers=offers.filter(k=>me&&me.bag[k]&&me[ITEMS[k].type]!==k);
  if(!me||!offers.length){box.classList.add('hide');return}
  const k=offers[0],it=ITEMS[k],now=me[it.type];box.textContent='';box.style.borderColor=rarity(k);
  const top=el('div','ngTop'),name=el('b','',it.name),x=el('button','ngX','✕');name.style.color='#ffe9b0';const ic=el('span','ngIc');ic.append(pic(k));top.append(ic,name,x);
  const tip=effectText(k).split('\n').filter(Boolean).slice(0,3).join('\n');
  const btn=el('div','ngBtn'),yes=el('button','','장착하기'),more=el('button','','자세히'),no=el('button','','가방에 두기');btn.append(yes,more,no);
  box.append(top,el('small','',`${SLOTS[it.type][0]} · 지금: ${now?ITEMS[now].name:'없음'}${offers.length>1?` · 새 장비 ${offers.length-1}개 더`:''}`),deltaRow(k));if(tip)box.append(el('small','ngTip',tip));box.append(btn);
  const next=()=>{offers.shift();offerT=20;showOffer()};
  yes.onclick=()=>{equip(k);next()};no.onclick=next;x.onclick=()=>{offers=[];showOffer()};more.onclick=()=>{offers.shift();showOffer();picked={kind:'item',key:k};fresh.delete(k);bag()};
  box.classList.remove('hide');
}
setInterval(()=>{ // 고르지 않으면 20초 뒤 가방에 그대로 둬요. 창을 보고 있을 때는 시간이 멈춰요
  if(!offers.length||!me||document.hidden||document.querySelector('.modal:not(.hide)'))return;
  if(--offerT<=0){offers.shift();offerT=20;showOffer()}
},1000);
