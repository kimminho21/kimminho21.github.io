'use strict';
// 히든 몬스터: 지역과 동굴에 가끔 나타나는 아주 강한 친구들
// 세기(lv, hp, atk)는 아래에서 레벨에 맞춰 정해요
const HIDDEN={
  h0:{name:'김민호',title:'근육빵빵 최종보스',weight:4,speed:120,size:54,boss:true,reward:3,
    say:['3대 500은 치고 왔냐?','오늘은 하체 하는 날이다!','단백질... 단백질이 필요해','자세가 틀렸어. 다시!','한 세트만 더!'],lose:'근손실이... 왔다...'},
  h1:{name:'신동혁',title:'달리는 쇼핑왕',weight:10,speed:165,size:40,reward:1,
    say:['이거 1+1이라 두 개 샀어','신상 러닝화 나왔다!','장바구니는 못 참지','한 바퀴만 더 뛰고!'],lose:'택배 올 시간인데...'},
  h2:{name:'이주호',title:'두뇌파 러너',weight:10,speed:165,size:40,reward:1,
    say:['계산해보니 네가 질 확률 99%','페이스 4분 30초, 완벽해','그건 이렇게 풀면 돼','뛰면서 생각하면 더 잘 돼'],lose:'이건 계산에 없었는데!'},
  h3:{name:'전승규',title:'국경을 넘은 병사',weight:10,speed:115,size:42,reward:1,
    say:['동무, 거기 서라우!','날래날래 오라우!','그 고기, 같이 먹자우','내래 가만 안 두갔어!'],lose:'후퇴, 후퇴하라우!'},
  h4:{name:'최진우',title:'패션 투자자',weight:10,speed:110,size:41,reward:2,
    say:['지금이 저점이야!','오늘 코디 어때?','빨간불이다! 가즈아!','손절은 없다','이 셔츠 신상이야'],lose:'하한가라니...'},
  h5:{name:'한중현',title:'할인 정보통 러너',weight:10,speed:170,size:40,reward:2,
    say:['이거 오늘까지만 반값!','쿠폰 먹이면 더 싸','마라톤 접수 떴다!','카드 할인 챙겼어?'],lose:'특가 마감이라니!'},
  h6:{name:'김성훈',title:'걸어 다니는 종합병동',weight:10,speed:70,size:40,reward:1,
    say:['아이고 허리야...','오늘은 컨디션이 좀...','병원 갔다 와서 싸우자','무릎이 쑤시네, 비 오려나','파스 어디 갔지?'],lose:'조퇴하겠습니다...'},
  h7:{name:'이창재',title:'메모리 줍는 출장러',weight:10,speed:125,size:41,reward:2,
    say:['어? 메모리 떨어져 있네','출장비 처리해야지','DDR5다! 득템!','다음 주 또 출장이야'],lose:'비행기 시간 다 됐다!'}
};
for(const [k,h] of Object.entries(HIDDEN))BEASTS[k]={name:h.name,lv:999,hp:1,atk:0,xp:0,speed:h.speed,size:h.size,count:0,hidden:true};

const oneOf=a=>a[Math.random()*a.length|0];
const say=(b,text,t=2.8)=>{b.say={text,t};b.sayWait=rnd(4,9)};
function pickHidden(){
  let n=Math.random()*Object.values(HIDDEN).reduce((a,h)=>a+h.weight,0);
  for(const [k,h] of Object.entries(HIDDEN))if((n-=h.weight)<0)return k;
  return 'h1';
}
function makeHidden(k,x,y,stat){
  const h=HIDDEN[k],hp=stat.hp;
  return {type:k,hidden:true,stat:{name:h.name,speed:h.speed,size:h.size,boss:!!h.boss,...stat},x,y,wx:x,wy:y,ox:x,oy:y,hp,max:hp,hard:false,cd:1,
    angry:false,chase:false,back:false,dead:0,wt:0,face:1,slam:null,slamWait:3,life:90,sayWait:2,say:null};
}
// 지역에 나오는 히든 몬스터는 모두 레벨 100이 넘어요. 유물급 장비 없이는 이기기 어려워요
{const L={h1:105,h7:110,h5:115,h4:120,h6:125,h2:130,h3:140,h0:199};
  for(const [k,lv] of Object.entries(L)){const x=(lv-100)/100;Object.assign(HIDDEN[k],{lv,hp:Math.round(240000*(1+x*3.4)),atk:Math.round(1400*(1+x*2.6))})}}
// 레벨 제한이 없어요. 내 레벨과 동굴 기록을 따라 강해지고, 쓰러뜨릴 때마다 10레벨씩 더 세져서 돌아와요
function hiddenStat(k){
  const h=HIDDEN[k],n=me.beat[k]||0,m=h.boss?1.6:1,up=Math.max(0,me.lv-100),far=me.conq.reduce((a,k)=>REGIONS[k].space?Math.max(a,parseInt(REGIONS[k].lv,10)):a,0);
  const lv=h.lv+up+Math.floor(me.cave/2)+n*10,f=Math.max(1,me.cave,far),grow=1+(lvBonus(me.lv)-1)*1.6;
  return {lv,hp:Math.round(Math.max(h.hp,floorHp(f-(f%5?0:1))*1.8*m)*grow*(1+n*.08)),atk:Math.round(Math.max(h.atk,floorAtk(f)*1.25*(h.boss?1.15:1))*grow*(1+n*.04))};
}
// 지역: 들어설 때, 그리고 머무는 동안 가끔 나타나요
function appear(k=pickHidden()){
  const h=HIDDEN[k],a=rnd(0,Math.PI*2),x=Math.max(80,Math.min(W-80,hero.x+Math.cos(a)*260)),y=Math.max(80,Math.min(W-80,hero.y+Math.sin(a)*220));
  const st=hiddenStat(k),b=makeHidden(k,x,y,st);
  say(b,oneOf(h.say),4);beasts.push(b);
  announce('⚠️ 히든 몬스터 출몰!',`Lv.${st.lv} ${h.title} ${h.name}`,h.boss?'#ffd23f':'#ff8ad0');
  burst(x,y,'#ffd23f',30,220);return b;
}
function hiddenTick(dt){
  for(const b of beasts)if(b.hidden){
    if(b.say&&(b.say.t-=dt)<=0)b.say=null;
    if((b.sayWait-=dt)<=0)say(b,oneOf(HIDDEN[b.type].say));
    if(!b.angry)b.life-=dt;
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
  announce(`⚠️ ${floor}층 히든 몬스터!`,`${h.title} ${h.name}`,h.boss?'#ffd23f':'#ff8ad0');banner.t=2.4;
}
function beatHidden(b){
  const h=HIDDEN[b.type],gold=(400+b.stat.lv*150)*h.reward,xp=Math.round(need(me.lv)*.25*h.reward);
  beasts.splice(beasts.indexOf(b),1);target=null;me.beat[b.type]=(me.beat[b.type]||0)+1;setTimeout(()=>log(`😈 ${h.name}: 다음엔 더 강해져서 돌아온다! (Lv.${hiddenStat(b.type).lv})`),2500);rollAbyss(me.cave,true,true);hiddenWait=rnd(40,70);
  burst(b.x,b.y,'#ffd23f',45,260);ring(b.x,b.y+10,'#ffd23f');
  me.kills++;me.gold+=gold;me.xp+=xp;float(b.x,b.y-40,`+${gold}원 +${xp} EXP`,'#ffe45c');
  if(levelUp()){me.hp=maxHp();log(`🎉 레벨 ${me.lv}!`)}
  for(let i=0;i<h.reward;i++)gain('bigmeat');
  announce(`🏆 ${h.name} 격파!`,`“${h.lose}”`,'#ffd23f');save();
  rollRelic(h.boss?.3:.08);rollSupreme(b.type);rollBreaker(b.type);save();
}
// 히든 몬스터만 주는 층 돌파 부적
function rollBreaker(type){
  const boss=HIDDEN[type].boss;
  if(!boss&&Math.random()>=.4)return;
  const n=boss?3:1;me.use.breaker=(me.use.breaker||0)+n;log(`🧿 층 돌파 부적 ${n}개 획득! 동굴에서 써보세요`);
}

/* ---------- 모습 ---------- */
const skin='#e0ac84';
function person(ph,{top,pants,shoes,hair='#1c120c',wide=1,face=skin,bare,arms},extra){
  const step=Math.sin(ph)*5,dark=c=>hue(c,-.28);
  const arm=(x,d,c)=>{const hand=[x+d*7*wide,-6+Math.sin(ph+d)*2.5];joint([[x,-24,8*wide*wide],[x+d*6*wide,-16,6*wide*wide],[...hand,4.6*wide]],c);return hand};
  for(const [x,d] of [[-6,-1],[6,1]]){
    const fx=x*1.3+step*d*.8,lift=Math.max(0,Math.cos(ph)*d)*3;
    joint([[x,-2,9*wide],[x*1.2+step*d*.4,8,7],[fx,17-lift,5.6]],d<0?dark(pants):pants);
    hide(`M${fx-4},${15-lift} Q${fx+3},${12-lift} ${fx+8},${18-lift} L${fx+8},${20.5-lift} L${fx-4},${20.5-lift} Z`,[fx-4,12-lift,fx+8,21-lift],shoes,{line:.7});
  }
  const left=arm(-10*wide,-1,bare?dark(face):dark(top));
  hide(`M${-12*wide},-26 Q0,-33 ${12*wide},-26 L${8*wide},0 L${-8*wide},0 Z`,[-13*wide,-32,13*wide,0],top);
  joint([[0,-29,8*wide],[1,-34,7*wide]],face);
  hide('M-9,-42 C-9,-55 11,-55 11,-42 C11,-34 7,-30 1,-30 C-5,-30 -9,-34 -9,-42 Z',[-9,-52,11,-30],face);
  blob(-8.5,-41,2,3,dark(face));
  hide('M-10,-41 C-13,-57 14,-58 12,-43 C9,-48 5,-49 0,-49 C-4,-46 -7,-45 -8,-39 Z',[-12,-55,13,-39],hair,{line:.6});
  for(const x of [1,7.5]){blob(x,-42,2,1.5,'#fff');blob(x+.5,-42,1,1.1,'#160b05');line(x-2.4,-45.5,[x,-46.5],x+2.4,-45,hair,1.3)}
  line(3,-40,[5.5,-37],3.5,-36.5,'#8a553a',.9);line(.5,-34,[4,-32.5],8,-34.5,'#7a2e24',1.2);
  const right=arm(10*wide,1,bare?face:top);
  for(const [x,y] of [left,right])blob(x,y,3*wide,3*wide,face);
  if(extra)extra(left,right);
}
const box=(x,y,w,h,c,r=1.5)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();g.strokeStyle=OUT;g.lineWidth=.8;g.stroke()};
const glasses=()=>{g.strokeStyle='#111';g.lineWidth=1;for(const x of [1,8]){g.beginPath();g.arc(x,-42,3.1,0,7);g.stroke()}line(4,-42.5,[4.5,-43.5],5,-42.5,'#111')};
const band=c=>box(-9.5,-50,21,3.6,c,1.8);
Object.assign(MONSTERS,{
  h0(ph){ // 근육빵빵 최종보스
    const a=g.createRadialGradient(0,-18,6,0,-18,52);a.addColorStop(0,'#ffd23f77');a.addColorStop(1,'#ffd23f00');blob(0,-18,50,50,a);
    person(ph,{top:'#c4281c',pants:'#23252b',shoes:'#f0c02a',wide:1.55,bare:true},(l,r)=>{
      for(const [x,y] of [l,r]){box(x-9,y-1.6,18,3.2,'#aeb4bc');for(const d of [-11,7])box(x+d,y-7,4.5,14,'#33373f')}
      muscle(-8,-19,9,7,.35);muscle(8,-19,9,7,.35);line(0,-24,[0,-18],0,-10,'#00000066',1);
      muscle(-17,-20,7,6,.45);muscle(17,-20,7,6,.45);band('#f5f5f5');
    });
  },
  h1(ph){ // 달리기와 쇼핑
    person(ph,{top:'#2f8fd8',pants:'#2b2f36',shoes:'#ff6a2a',bare:true},(l,r)=>{
      [l,r].forEach(([x,y],i)=>{for(const [dx,c] of i?[[-3,'#e8527a'],[3,'#f2c14e']]:[[-8,'#5ec28a']]){line(x,y,[x+dx,y+1],x+dx+2,y+6,OUT,.8);box(x+dx-3,y+5,11,12,c);box(x+dx-1,y+9,7,3,'#ffffffcc')}});
      band('#ffffff');
    });
  },
  h2(ph){ // 머리 좋은 러너
    person(ph,{top:'#3c9d63',pants:'#1f2a44',shoes:'#e9e9e9',bare:true},(l)=>{
      box(-5,-20,11,9,'#fff');line(-2,-16,[1,-19],4,-14,'#222',1);
      box(l[0]-8,l[1]-6,11,13,'#7a3fb0');box(l[0]-6,l[1]-4,7,2,'#ffffffaa');
      glasses();band('#e23b3b');
      blob(14,-57,4.5,4.5,'#ffe45c');box(12,-53.5,4,3,'#bbb');
    });
  },
  h3(ph){ // 군복 아저씨
    person(ph,{top:'#6b6f3a',pants:'#565a2e',shoes:'#1b1612',face:'#cf9a72'},(l,r)=>{
      box(-9,-8,18,3.6,'#3a2616');box(-2,-8.4,5,4.4,'#c9a53a');
      for(const x of [-8,3])box(x,-22,6,6,'#5a5e31');
      for(const x of [-9,6])box(x,-28,5,3,'#c4261c');
      hide('M-11,-49 C-10,-58 12,-59 13,-50 L13,-48 L-11,-47 Z',[-11,-58,13,-47],'#6b6f3a');box(5,-49,13,3,'#2c2e18');
      g.fillStyle='#e2231a';g.beginPath();for(let i=0;i<5;i++){const a=-1.57+i*2.513;g.lineTo(3+Math.cos(a)*3.2,-52.5+Math.sin(a)*3.2)}g.fill();
      joint([[r[0]-12,r[1]+10,4],[r[0]+4,r[1]-6,3.6],[r[0]+12,r[1]-16,2]],'#5a3a22');
    });
  },
  h4(ph){ // 패션 투자자
    person(ph,{top:'#1f2f57',pants:'#c9b48a',shoes:'#5a3018',hair:'#3a2415'},(l,r)=>{
      g.fillStyle='#fff';g.beginPath();g.moveTo(-5,-29);g.lineTo(6,-29);g.lineTo(.5,-14);g.fill();
      g.fillStyle='#c4281c';g.beginPath();g.moveTo(-1,-28);g.lineTo(2,-28);g.lineTo(3,-17);g.lineTo(.5,-13);g.lineTo(-2,-17);g.fill();
      box(-9,-21,4,3,'#f2c14e',.5);
      box(r[0]-4,r[1]-12,13,18,'#15171c',2.5);
      [[0,8,'#2f6fe0'],[3,4,'#2f6fe0'],[6,7,'#e23b3b'],[9,2,'#e23b3b']].forEach(([x,y,c])=>box(r[0]-2.6+x*.85,r[1]-9+y*.8,2,7,c,.3));
      box(-3,-44.5,7,4.5,'#101216',2);box(5,-44.5,7,4.5,'#101216',2);line(4,-43,[4.5,-44],5,-43,'#101216',1);
    });
  },
  h5(ph){ // 할인 정보통
    person(ph,{top:'#f07a1f',pants:'#30343c',shoes:'#38c1d8',bare:true},(l,r)=>{
      box(-7,-24,3,22,'#fff3');box(5,-24,3,22,'#fff3');
      for(const [x,y,c] of [[l[0]-9,l[1]-7,'#ffe45c'],[r[0]+1,r[1]-10,'#ff5a8a']]){box(x,y,12,9,c,1);line(x+3,y+7,[x+6,y+4],x+9,y+2,'#7a1010',1.2);blob(x+3.4,y+3,1.4,1.4,'#7a1010');blob(x+8.6,y+6,1.4,1.4,'#7a1010')}
      band('#38c1d8');
    });
  },
  h6(ph){ // 늘 어딘가 아픈
    person(ph,{top:'#9fc4d8',pants:'#8fb0c4',shoes:'#6d6d6d',face:'#d9c0a8'},(l,r)=>{
      line(l[0],l[1],[l[0]-4,6],l[0]-6,20,'#8b5a2b',2.6);box(l[0]-5,l[1]-3,10,3,'#8b5a2b');
      hide('M-10,-49 C-6,-55 9,-55 12,-48 L11,-45 C3,-50 -4,-49 -9,-45 Z',[-10,-55,12,-45],'#f2efe8');
      box(6,-38,6,4,'#d8a878',1);box(-6,-18,10,7,'#f2efe8',1);
      line(r[0]-6,r[1]-3,[r[0]-2,r[1]],r[0]+2,r[1]-4,'#f2efe8',3);
      line(-1,-39,[1,-38],3,-39,'#6a5a7a88',1);line(6,-39,[8,-38],10,-39,'#6a5a7a88',1);
      blob(15,-46,1.8,2.8,'#7fd0ff');
    });
  },
  h7(ph){ // 메모리 줍는 출장러
    person(ph,{top:'#6a6f7a',pants:'#2e3138',shoes:'#241a12'},(l,r)=>{
      line(l[0],l[1],[l[0]-5,l[1]+1],l[0]-7,l[1]+7,'#222',1.6);
      box(l[0]-15,l[1]+7,15,17,'#2f5f9e',2.5);for(const x of [-11,-6])line(l[0]+x,l[1]+10,[l[0]+x,l[1]+15],l[0]+x,l[1]+21,'#ffffff55',1);
      for(const x of [-12,-3])blob(l[0]+x,l[1]+25,1.8,1.8,'#111');
      for(const [dx,dy,a] of [[2,-4,-.5],[5,0,.15]]){g.save();g.translate(r[0]+dx,r[1]+dy);g.rotate(a);box(-7,-3.5,19,7,'#1f8a4c',.8);for(let i=0;i<4;i++)box(-5+i*4,-2,3,3.4,'#15171c',.3);for(let i=0;i<8;i++)box(-5.5+i*2.2,2.6,1.2,1.6,'#f2c14e',0);g.restore()}
      glasses();
    });
  }
});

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
