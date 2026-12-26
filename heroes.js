'use strict';
// 히든 캐릭터: 지역과 동굴에 가끔 나타나는 아주 강한 존재들. 모두 지어낸 인물이고, 저마다 특성이 달라요
// 세기(lv, hp, atk)는 아래에서 레벨에 맞춰 정하고, 특성(gift)이 하는 일은 QUIRK에 있어요
const HIDDEN={
  hv0:{name:'발가르',title:'황금 투신',weight:4,speed:120,size:54,boss:true,reward:3,gift:['🔥','투신의 분노','체력이 절반 아래로 떨어지면 더 빠르고 세져요'],
    say:['무릎 꿇어라, 필멸자여!','더 세게! 그것밖에 안 되나!','천 번의 싸움, 천 번의 승리!','네 뼈가 울리는구나'],lose:'훌륭하다... 드디어 적수를 만났군'},
  hv1:{name:'키리엘',title:'번개 발의 암살자',weight:10,speed:170,size:40,reward:1,gift:['⚡','순간이동','공격을 가끔 피하고, 등 뒤로 순식간에 옮겨 와 바로 찔러요'],
    say:['느려. 너무 느려','뒤를 조심해야지?','눈 깜빡이지 마','벌써 끝났는데, 몰랐어?'],lose:'나보다... 빠르다고?'},
  hv2:{name:'오르벨',title:'시간 술사',weight:10,speed:110,size:41,reward:1,gift:['⏳','시간 되감기','가끔 내 공격을 늦추고, 위험해지면 한 번 체력을 되돌려요'],
    say:['이 장면, 벌써 세 번째 보는군','네 다음 행동은 알고 있다','시간은 내 편이지','조금만 되감아 볼까'],lose:'이 미래는... 본 적이 없어'},
  hv3:{name:'가르문',title:'철벽 장군',weight:10,speed:95,size:46,reward:1,gift:['🛡️','철벽','가끔 방패를 들어요. 그동안은 피해를 거의 받지 않아요'],
    say:['이 문은 열리지 않는다','한 걸음도 못 지나간다!','방패를 들어라!','성벽을 맨손으로 치는구나'],lose:'성벽이... 무너졌다'},
  hv4:{name:'루시앙',title:'황금 도박사',weight:10,speed:115,size:41,reward:1,gift:['🎲','운명의 주사위','때릴 때마다 주사위로 피해가 정해져요. 이기면 상금도 1~6배'],
    say:['인생은 한 방이지','전부 걸겠어!','6 나와라, 6!','운도 실력이야, 친구'],lose:'하하, 이번 판은 네가 가져가'},
  hv5:{name:'벨라트릭스',title:'흡혈 여왕',weight:10,speed:125,size:41,reward:2,gift:['🩸','흡혈','때릴 때마다 내 피를 마시고 체력을 채워요. 빨리 끝내야 해요'],
    say:['향기로운 피로구나','한 모금만 나눠 다오','밤은 아직 길단다','도망쳐 보렴, 재미있게'],lose:'이 목마름이... 끝나는구나'},
  hv6:{name:'세케르',title:'되살아난 파라오',weight:10,speed:80,size:42,reward:1,gift:['⚱️','부활','쓰러져도 한 번은 다시 일어나요'],
    say:['삼천 년 만의 손님이구나','내 잠을 깨운 값을 치러라','죽음은 이미 겪어 보았다','모래로 돌아가라'],lose:'이제야... 편히 잠들겠구나'},
  hv7:{name:'제로나인',title:'폭주한 기계 기사',weight:10,speed:125,size:43,reward:2,gift:['⚙️','과부하','싸울수록 세지다가 크게 터뜨려요. 그 뒤엔 과열로 잠깐 멈춰요'],
    say:['목표 확인. 제거 시작','출력 120퍼센트. 상승 중','경고. 경고. 경고','감정 모듈: 없음'],lose:'시스템... 종료...'}
};
for(const [k,h] of Object.entries(HIDDEN))BEASTS[k]={name:h.name,lv:999,hp:1,atk:0,xp:0,speed:h.speed,size:h.size,count:0,hidden:true};

const oneOf=a=>a[Math.random()*a.length|0];
const say=(b,text,t=2.8)=>{b.say={text,t};b.sayWait=rnd(4,9)};
function pickHidden(){
  let n=Math.random()*Object.values(HIDDEN).reduce((a,h)=>a+h.weight,0);
  for(const [k,h] of Object.entries(HIDDEN))if((n-=h.weight)<0)return k;
  return 'hv1';
}
function makeHidden(k,x,y,stat){
  const h=HIDDEN[k],hp=stat.hp;
  return {type:k,hidden:true,stat:{name:h.name,speed:h.speed,size:h.size,boss:!!h.boss,...stat},x,y,wx:x,wy:y,ox:x,oy:y,hp,max:hp,hard:false,cd:1,
    angry:false,chase:false,back:false,dead:0,wt:0,face:1,slam:null,slamWait:3,life:90,sayWait:2,say:null};
}
// 지역에 나오는 히든 캐릭터는 모두 레벨 100이 넘어요. 유물급 장비 없이는 이기기 어려워요
{const L={hv1:105,hv7:110,hv5:115,hv4:120,hv6:125,hv2:130,hv3:140,hv0:199};
  for(const [k,lv] of Object.entries(L)){const x=(lv-100)/100;Object.assign(HIDDEN[k],{lv,hp:Math.round(240000*(1+x*3.4)),atk:Math.round(1400*(1+x*2.6))})}}
// 레벨 제한이 없어요. 내 레벨과 동굴 기록을 따라 강해지고, 쓰러뜨릴 때마다 10레벨씩 더 세져서 돌아와요
function hiddenStat(k){
  const h=HIDDEN[k],n=me.beat[k]||0,m=h.boss?1.6:1,up=Math.max(0,me.lv-100),far=me.conq.reduce((a,k)=>REGIONS[k].space?Math.max(a,parseInt(REGIONS[k].lv,10)):a,0);
  const lv=h.lv+up+Math.floor(me.cave/2)+n*10,f=Math.max(1,me.cave,far),grow=1+(lvBonus(me.lv)-1)*1.6,deep=map==='cave'?floor:0;
  return {lv,hp:Math.round(Math.max(h.hp,floorHp(f-(f%5?0:1))*1.8*m)*Math.max(1,deepHp(deep)/3)*grow*(1+n*.08)),atk:Math.round(Math.max(h.atk,floorAtk(f)*1.25*(h.boss?1.15:1))*Math.max(1,deepAtk(deep)/5)*grow*(1+n*.04))};
}
// 지역: 들어설 때, 그리고 머무는 동안 가끔 나타나요
function appear(k=pickHidden()){
  const h=HIDDEN[k],a=rnd(0,Math.PI*2),x=Math.max(80,Math.min(W-80,hero.x+Math.cos(a)*260)),y=Math.max(80,Math.min(W-80,hero.y+Math.sin(a)*220));
  const st=hiddenStat(k),b=makeHidden(k,x,y,st);
  say(b,oneOf(h.say),4);beasts.push(b);
  announce('⚠️ 히든 캐릭터 출몰!',`Lv.${st.lv} ${h.title} ${h.name}`,h.boss?'#ffd23f':'#ff8ad0');
  tellGift(h);burst(x,y,'#ffd23f',30,220);return b;
}
function hiddenTick(dt){
  for(const b of beasts)if(b.hidden){
    if(b.say&&(b.say.t-=dt)<=0)b.say=null;
    if((b.sayWait-=dt)<=0)say(b,oneOf(HIDDEN[b.type].say));
    if(b.angry)quirkTick(b,dt);else{b.life-=dt;b.q=null}
  }
  if(map==='cave')return;
  const i=beasts.findIndex(b=>b.hidden&&!b.angry&&b.life<=0);
  if(i>=0){if(target===beasts[i])target=null;log(`💨 ${beasts[i].stat.name}이(가) 사라졌어요`);beasts.splice(i,1)}
  if(!regionOf()||beasts.some(b=>b.hidden))return;
  if((hiddenWait-=dt)<=0){hiddenWait=rnd(25,45);if(Math.random()<.45)appear()}
}
// 동굴: 몇 층마다 랜덤으로 끼어들어요. 그 층보다 훨씬 강해요
function caveHidden(){
  if(floor<3||Math.random()>=.18)return;
  const f=beasts[0],k=pickHidden(),h=HIDDEN[k],m=h.boss?1.6:1;
  const b=makeHidden(k,f.x,f.y,{lv:floor,hp:Math.round(f.stat.hp*1.8*m),atk:Math.round(f.stat.atk*1.25*(h.boss?1.15:1)),xp:f.stat.xp*3});
  Object.assign(b,{angry:true,chase:true,life:1e9});say(b,oneOf(h.say),4);beasts=[b];if(auto)target=b;
  announce(`⚠️ ${floor}층 히든 캐릭터!`,`${h.title} ${h.name}`,h.boss?'#ffd23f':'#ff8ad0');banner.t=2.4;tellGift(h);
}
function beatHidden(b){
  const h=HIDDEN[b.type],gold=(400+b.stat.lv*150)*h.reward*jackpot(b),xp=Math.round(need(me.lv)*.25*h.reward);
  beasts.splice(beasts.indexOf(b),1);target=null;me.beat[b.type]=(me.beat[b.type]||0)+1;setTimeout(()=>log(`😈 ${h.name}: 다음엔 더 강해져서 돌아온다! (Lv.${hiddenStat(b.type).lv})`),2500);rollAbyss(me.cave,true,true);hiddenWait=rnd(40,70);
  burst(b.x,b.y,'#ffd23f',45,260);ring(b.x,b.y+10,'#ffd23f');
  me.kills++;me.gold+=gold;me.xp+=xp;float(b.x,b.y-40,`+${gold}원 +${xp} EXP`,'#ffe45c');
  if(levelUp()){me.hp=maxHp();log(`🎉 레벨 ${me.lv}!`)}
  for(let i=0;i<h.reward;i++)gain('bigmeat');
  announce(`🏆 ${h.name} 격파!`,`“${h.lose}”`,'#ffd23f');save();
  rollRelic(h.boss?.3:.08);rollSupreme(b.type);rollBreaker(b.type);save();
}
/* ---------- 특성 ---------- */
const tellGift=h=>log(`${h.gift[0]} ${h.name}의 특성 · ${h.gift[1]}: ${h.gift[2]}`);
const giftText=(b,t,c='#ffd23f')=>float(b.x,b.y-b.stat.size-52,t,c);
const quirkOf=b=>b.q||(b.q={t:0,heat:0,healed:0});
function jackpot(b){if(b.type!=='hv4')return 1;const n=1+(Math.random()*6|0);log(`🎲 상금 주사위 ${n}! 돈을 ${n}배로 받았어요`);return n}
// 내가 준 피해가 특성 때문에 얼마로 바뀌는지
function quirkIn(b,d){
  if(!b.hidden)return d;const q=quirkOf(b);
  if(b.type==='hv1'&&Math.random()<.18){burst(b.x,b.y,'#9fe8ff',8,160);return 0}
  if(b.type==='hv3'&&q.wall>0){ring(b.x,b.y+10,'#a8c0e0');return Math.max(1,Math.round(d*.15))}
  return d;
}
// 히든 캐릭터가 나를 때릴 때
function quirkOut(b,d){
  const q=quirkOf(b);
  if(b.type==='hv0'&&q.rage)return d*1.35;
  if(b.type==='hv4'){const n=1+(Math.random()*6|0);giftText(b,`🎲 ${n}${n===6?'!!':''}`,n===6?'#ff5a4a':'#ffe45c');if(n===6)shake=Math.max(shake,12);return d*[.3,.6,.85,1.1,1.45,2][n-1]}
  if(b.type==='hv5'&&q.healed<.4){const h=Math.min(b.max-b.hp,b.max*.012);if(h>0){b.hp+=h;q.healed+=.012;giftText(b,'🩸 +'+Math.round(h).toLocaleString(),'#ff6a8a');burst(hero.x,hero.y-16,'#d8143c',10,150)}return d}
  if(b.type==='hv7')return d*(1+q.heat*.1);
  return d;
}
const quirkCd=b=>b.type==='hv0'&&quirkOf(b).rage?.65:b.type==='hv1'?.85:1;
function reborn(b){ // 파라오는 한 번 다시 일어나요
  if(b.type!=='hv6'||quirkOf(b).back)return false;
  b.q.back=true;b.hp=b.max*.4;b.burn=null;b.stun=1.4;b.dead=0;say(b,'죽음은 나를 두 번 부르지 못한다!',3.5);giftText(b,'⚱️ 부활!');log('⚱️ 세케르가 다시 일어났어요!');
  showProc('sun',b.x,b.y,1.8);burst(b.x,b.y,'#ffd23f',60,320);ring(b.x,b.y+10,'#ffd23f');shake=Math.max(shake,14);return true;
}
function quirkTick(b,dt){
  if(b.dead||b.hp<=0||me.hp<=0)return;const q=quirkOf(b),k=b.type,near=dist(b,hero)<330,f=b.hp/b.max;q.t+=dt;
  if(k==='hv0'&&!q.rage&&f<.5){q.rage=true;say(b,'이제부터가 진짜다!!',3.5);giftText(b,'🔥 투신의 분노!','#ff5a2a');showProc('rage',b.x,b.y,1.8);burst(b.x,b.y,'#ff7a2a',50,320);shake=Math.max(shake,14)}
  if(k==='hv1'&&near&&q.t>5&&!b.slam&&!(b.stun>0)){q.t=0;showProc('thunder',b.x,b.y,.8);const s=hero.face>0?-1:1;b.x=Math.max(30,Math.min(W-30,hero.x+s*(b.stat.size+14)));b.y=hero.y+4;b.face=-s;b.cd=.25;showProc('thunder',b.x,b.y,1);giftText(b,'⚡ 순간이동!','#9fe8ff')}
  if(k==='hv2'){
    if(!q.back&&f<.35){q.back=true;b.hp=Math.min(b.max,b.hp+b.max*.3);say(b,'다시, 처음부터',3.5);giftText(b,'⏪ 시간 되감기!','#7dffe0');showProc('heal',b.x,b.y,1.8);burst(b.x,b.y,'#7dffe0',46,280)}
    if(near&&q.t>9){q.t=0;hero.cd=Math.max(hero.cd,1.6);float(hero.x,hero.y-60,'⏳ 시간이 느려졌어요','#7dffe0');showProc('wind',hero.x,hero.y,1.1)}}
  if(k==='hv3'){if(q.wall>0){if((q.wall-=dt)<=0)giftText(b,'빈틈!','#ffe45c')}else if(near&&q.t>9){q.t=0;q.wall=3;giftText(b,'🛡️ 철벽!','#a8c0e0');showProc('shield',b.x,b.y,1.7);ring(b.x,b.y+10,'#a8c0e0')}}
  if(k==='hv7'&&near&&!b.slam&&!(b.stun>0)){
    if(q.boom){q.boom=false;q.heat=0;q.t=0;b.stun=3;giftText(b,'💨 과열! 지금이에요','#7dff9a')}
    else if(q.t>2){q.t=0;q.heat++;giftText(b,`⚙️ 출력 ${100+q.heat*10}%`,'#7dff9a');if(q.heat>=6){q.boom=true;b.slam={x:hero.x,y:hero.y,r:80,t:1.7,d:1.7};giftText(b,'💥 과부하!','#ff5a4a')}}}
}
// 히든 캐릭터만 주는 층 돌파 부적
function rollBreaker(type){
  const boss=HIDDEN[type].boss;
  if(!boss&&Math.random()>=.4)return;
  const n=boss?3:1;me.use.breaker=(me.use.breaker||0)+n;log(`🧿 층 돌파 부적 ${n}개 획득! 동굴에서 써보세요`);
}

for(const k in HIDDEN)MONSTERS[k]=MONSTERS.skel; // 모습은 3D(3d/skin.js)에서 만들어요

// 말풍선
function drawBubbles(){
  for(const b of beasts){
    if(!b.hidden||!b.say)continue;
    g.font='bold 13px system-ui';
    const w=g.measureText(b.say.text).width+18,y=b.y-b.stat.size*2.55-46;
    g.beginPath();g.roundRect(b.x-w/2,y,w,25,11);g.moveTo(b.x-6,y+25);g.lineTo(b.x,y+34);g.lineTo(b.x+6,y+25);
    g.fillStyle='#fffdf5';g.fill();g.lineWidth=1.5;g.strokeStyle='#4a2c12';g.stroke();
    g.fillRect(b.x-5,y+22,10,3);g.fillStyle='#2a1707';g.textAlign='center';g.fillText(b.say.text,b.x,y+17);
  }
}
