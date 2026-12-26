'use strict';
// 명예의 왕좌: 동굴 랭킹 1~10위가 자기 장비를 입고 마을 북쪽 단상에서 춤춰요
const THRONES=[ // 자리(마을 중심 기준), 크기, 바라보는 쪽, 색
  {dx:0,dy:-116,s:1.12,face:1,metal:'#e9b62c',cloth:'#a3201c'},
  {dx:-76,dy:-98,s:.96,face:1,metal:'#c3ccd6',cloth:'#274a8c'},
  {dx:76,dy:-98,s:.96,face:-1,metal:'#c47a3d',cloth:'#2f6b3c'},
  {dx:-142,dy:-60,s:.86,face:1,metal:'#8d877c',cloth:'#5a3a6e'},
  {dx:142,dy:-60,s:.86,face:-1,metal:'#8d877c',cloth:'#5a3a6e'},
  // 6~10위: 뒤쪽 높은 단(h)
  {dx:0,dy:-170,s:.82,h:1.7,face:1,metal:'#6f8f86',cloth:'#2f5d66'},
  {dx:-58,dy:-164,s:.82,h:1.5,face:1,metal:'#6f8f86',cloth:'#2f5d66'},
  {dx:58,dy:-164,s:.82,h:1.5,face:-1,metal:'#6f8f86',cloth:'#2f5d66'},
  {dx:-114,dy:-144,s:.8,h:1.3,face:1,metal:'#6f8f86',cloth:'#2f5d66'},
  {dx:114,dy:-144,s:.8,h:1.3,face:-1,metal:'#6f8f86',cloth:'#2f5d66'}
];
function champions(){
  if(!me)return [];
  const mine={id:me.id,lv:me.lv,cave:me.cave,look:lookOf(me),face:me.face};
  return [...others.filter(r=>r.id!==me.id).map(r=>({...r,cave:kingRec(r)})),mine].filter(r=>Number(r.cave)>0&&Number.isFinite(r.lv))
    .sort((a,b)=>b.cave-a.cave||b.lv-a.lv).slice(0,10);
}
const sitters=new Map(),SIT_PX=2.2;
const STEPS=8; // 춤 한 바퀴의 장면 수
function dancer(look,head,f0){ // 그 사람의 장비로 춤추는 장면을 한 번씩 그려 두고 다시 써요
  const worn={};
  for(const slot in SLOTS){const k=look&&look[slot];worn[slot]=typeof k==='string'&&Object.hasOwn(ITEMS,k)&&ITEMS[k].type===slot?k:''}
  const f=faceOf(head),ph=f0/STEPS*Math.PI*2,key=[f0,...Object.values(worn),...Object.values(f)].join();let q=sitters.get(key);if(q)return q;
  q=sheet(210*SIT_PX,170*SIT_PX);
  const main=g,player=me,pose={x:hero.x,y:hero.y,walk:hero.walk,swing:hero.swing,hurt:hero.hurt};
  try{
    me={...player,...worn,face:f};Object.assign(hero,{x:0,y:0,walk:ph,swing:0,hurt:0});
    g=q.getContext('2d');g.setTransform(SIT_PX,0,0,SIT_PX,105*SIT_PX,118*SIT_PX);g.lineJoin=g.lineCap='round';ink=1.4;
    g.translate(0,19);g.rotate(Math.sin(ph)*.13);g.translate(0,-19);
    paintHero(true,{hand:[15+Math.cos(ph)*5,-25-Math.sin(ph)*9],angle:-.25+Math.sin(ph+.6)*.55,lean:0,dx:0,p:-1,style:0});
    g=main;ink=2;finish(q,SIT_PX,null,'#ffe2b0');
  }finally{me=player;g=main;ink=2;Object.assign(hero,pose)}
  if(sitters.size>90)sitters.clear();
  sitters.set(key,q);return q;
}
function drawDais(){ // 왕좌가 놓인 돌바닥
  const x=HOME.x,y=HOME.y-72;
  blob(x,y+5,176,64,'#00000045');blob(x,y,172,61,'#6f6a61');blob(x,y-3,162,54,'#8a847a');
  poly([[x-18,y+56],[x-13,y-22],[x+13,y-22],[x+18,y+56]],'#8c2320'); // 붉은 길
}
function drawThrone(t,rank,who){
  const x=HOME.x+t.dx,y=HOME.y+t.dy,m=t.metal;
  g.save();g.translate(x,y);g.scale(t.s,t.s);
  shadow(0,20,32);
  g.save();g.scale(t.face,1);
  if(rank===0){const a=g.createRadialGradient(0,-24,8,0,-24,62);a.addColorStop(0,`rgba(255,210,70,${.5+Math.sin(time*3)*.12})`);a.addColorStop(1,'rgba(255,210,70,0)');blob(0,-24,62,62,a)}
  poly([[-27,8],[-25,-50],[-15,-64],[-5,-50],[-3,8]],m);            // 등받이
  poly([[-22,2],[-21,-46],[-15,-55],[-9,-46],[-8,2]],t.cloth);
  oval(-15,-67,4.5,4.5,rank<3?'#ff4a3d':'#cfc6b4');
  poly([[-28,6],[20,6],[24,14],[-28,14]],m);                          // 앉는 자리
  poly([[-26,14],[22,14],[22,24],[-26,24]],tone(m,-.3));
  if(!who){poly([[-6,4],[16,4],[14,8],[-4,8]],t.cloth)}
  poly([[-27,-8],[-6,-8],[-4,-2],[-27,-2]],m);oval(-4,-5,4,4,m);     // 팔걸이
  if(who){ // 단상 위에서 신나게 춤을 춰요
    const beat=time*7+rank*1.7,f=((beat/(Math.PI*2)*STEPS)%STEPS)|0,flip=Math.sin(beat/8)>0?1:-1;
    g.save();g.translate(1+Math.sin(beat/2)*5,5-Math.abs(Math.sin(beat))*6);g.scale(flip,1);g.drawImage(dancer(who.look,who.face,f),-105,-118,210,170);g.restore();
    for(let i=0;i<2;i++){const p=(time*.5+i*.5+rank*.2)%1;g.globalAlpha=1-p;label(i?'♪':'♫',(i?22:-24)+Math.sin(p*9)*4,-42-p*26,['#ffe45c','#8fe8ff','#ffb0d8'][(rank+i)%3],14);g.globalAlpha=1}
  }
  g.restore();
  poly([[-20,24],[20,24],[24,34],[-24,34]],'#5d574d');
  label(`${rank+1}위`,0,32,['#ffd23f','#e8eef5','#f0a868','#fff','#fff'][rank],11);
  g.restore();
}
function thronesList(){
  const top=champions();
  return THRONES.map((t,i)=>[HOME.y+t.dy+20,()=>drawThrone(t,i,top[i])]);
}
function throneLabels(){
  const top=champions();
  label('👑 명예의 왕좌 · 동굴 랭킹',HOME.x,HOME.y-240,'#ffd23f',14);
  THRONES.forEach((t,i)=>{
    const who=top[i],x=HOME.x+t.dx,y=HOME.y+t.dy-80*t.s;
    if(who){label(String(who.id),x,y-13,i?'#fff':'#ffe45c',i?12:14);label(`🕳️ ${Number(who.cave)}층`,x,y+1,'#ffd9a0',11)}
    else label('비어 있음',x,y,'#cfc6b4',11);
  });
}
