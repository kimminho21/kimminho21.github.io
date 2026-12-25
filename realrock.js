'use strict';
// 실제 돌을 스캔한 모델(Poly Haven, CC0)로 만든 그림을 게임 빛에 맞춰 넣어요
const ROCKS=new Image(),COBBLE=new Image(),RN=192;
const ready=i=>i.complete&&i.naturalWidth>0;
for(const [i,src] of [[ROCKS,'rocks.webp'],[COBBLE,'cobble.webp']]){i.onload=()=>{rockSheets.clear();decoCache.clear();groundReady=false};i.src=src}
// 지역 색 [덧입힐 색, 세기]과 위에 쌓인 것(눈, 이끼, 모래)
const ROCK_TONE={town:['#6a6e62',.34],forest:['#3a4a3a',.5],jungle:['#2f4a44',.5],snow:['#8fa2ba',.5],volcano:['#2c1c1a',.6],cave:['#4a4250',.6],korea:['#66705e',.35],japan:['#6a6468',.4],china:['#4a5a48',.45],india:['#6a5a40',.35],
  egypt:['#c89a58',.5],greece:['#d8d2c0',.45],norway:['#5a6c80',.5],mexico:['#96683c',.35],russia:['#9ca8bc',.5],usa:['#a04c28',.5]};
const ROCK_TOP={town:'70,96,40,.42',forest:'48,84,36,.6',jungle:'40,96,56,.6',snow:'240,247,255,.95',russia:'244,247,255,.95',norway:'225,238,248,.7',korea:'74,104,48,.5',china:'60,110,50,.55',japan:'90,110,60,.45',india:'84,96,40,.4',egypt:'236,206,140,.5',volcano:'255,96,30,.12'};
const rockSheets=new Map();
function rockSheet(){ // 지역 빛에 맞춰 물들인 돌 모음
  const key=map in ROCK_TONE?map:'town';let q=rockSheets.get(key);if(q)return q;
  q=sheet(RN*5,RN*2);const c=q.getContext('2d'),[tone,k]=ROCK_TONE[key];c.drawImage(ROCKS,0,0);
  c.globalCompositeOperation='source-atop';
  c.globalAlpha=.55;c.fillStyle='#7d7c7a';c.globalCompositeOperation='saturation';c.fillRect(0,0,q.width,q.height); // 누런 기를 빼요
  c.globalCompositeOperation='destination-in';c.globalAlpha=1;c.drawImage(ROCKS,0,0);c.globalCompositeOperation='source-atop';
  c.globalAlpha=.12;c.fillStyle='#fff';c.fillRect(0,0,q.width,q.height);
  c.globalAlpha=k*.62;c.fillStyle=tone;c.fillRect(0,0,q.width,q.height);
  c.globalAlpha=1;
  for(let i=0;i<10;i++){const x=i%5*RN,y=(i/5|0)*RN;
    if(ROCK_TOP[key]){const t=c.createLinearGradient(0,y,0,y+RN*.6);const v=ROCK_TOP[key].split(',');t.addColorStop(0,`rgba(${ROCK_TOP[key]})`);t.addColorStop(.55,`rgba(${v[0]},${v[1]},${v[2]},${v[3]*.35})`);t.addColorStop(1,`rgba(${v[0]},${v[1]},${v[2]},0)`);c.fillStyle=t;c.fillRect(x,y,RN,RN*.6)}
    const s=c.createLinearGradient(0,y+RN*.35,0,y+RN);s.addColorStop(0,'rgba(10,8,16,0)');s.addColorStop(1,'rgba(10,8,16,.42)');c.fillStyle=s;c.fillRect(x,y+RN*.35,RN,RN*.65)}
  // 땅에 묻힌 듯 밑동을 살짝 흐리게
  c.globalCompositeOperation='destination-out';
  for(let r=0;r<2;r++){const s=c.createLinearGradient(0,r*RN+RN*.86,0,r*RN+RN*.985);s.addColorStop(0,'rgba(0,0,0,0)');s.addColorStop(1,'rgba(0,0,0,.9)');c.fillStyle=s;c.fillRect(0,r*RN+RN*.86,q.width,RN*.14)}
  rockSheets.set(key,q);return q;
}
function realRock(c,x,y,w,i,flip=1,rot=0){ // (x,y)는 돌이 땅에 닿는 곳
  i=((i%10)+10)%10;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(flip,1);c.drawImage(rockSheet(),i%5*RN,(i/5|0)*RN,RN,RN,-w/2,-w*.93,w,w);c.restore();
}
const decoOld=drawDeco;
drawDeco=d=>{
  if(d.k!=='rock'||!ready(ROCKS))return decoOld(d);
  const id=(d.x*7+d.y*13)|0,w=62*d.s;
  // 돌 아래 짙은 접촉 그림자와 옆으로 드리운 그림자
  blob(d.x+7*d.s,d.y+6*d.s,w*.52,w*.17,'rgba(6,5,12,.34)');blob(d.x+1,d.y+4*d.s,w*.42,w*.12,'rgba(6,5,12,.5)');
  realRock(g,d.x,d.y+10*d.s,w,id,id&1?-1:1);
  if(map!=='cave'&&map!=='volcano'&&map!=='snow'&&map!=='russia'&&map!=='egypt'){ // 밑동에 난 풀
    const cols=(typeof AT==='object'&&AT[map]&&AT[map].blade)||{forest:['#0e2410','#2a5a2c'],jungle:['#0a3028','#1c6250']}[map]||['#2c4a20','#58803a'];
    g.lineCap='round';for(let i=0;i<7;i++){const x=d.x+(i-3)*w*.125,h=(5+(id>>i&3)*2.2)*d.s;g.beginPath();g.moveTo(x,d.y+(8+(i&1)*2)*d.s);g.quadraticCurveTo(x+1,d.y+8*d.s-h*.6,x+((id>>i&1)?4:-4)*d.s,d.y+8*d.s-h);g.lineWidth=1.7;g.strokeStyle=cols[i&1];g.stroke()}
  }
};
// 마을 바닥: 진짜 돌길과 돌 울타리
function realVillage(c){
  if(ready(COBBLE)){
    const n=sheet(420,420),k=n.getContext('2d');k.save();k.scale(.24,.24);k.fillStyle=k.createPattern(COBBLE,'repeat');k.fillRect(0,0,1750,1750);k.restore();
    k.fillStyle='rgba(92,66,40,.38)';k.fillRect(0,0,420,420);
    k.globalCompositeOperation='destination-in';const a=k.createRadialGradient(210,210,90,210,210,HOME_R+6);a.addColorStop(0,'#000');a.addColorStop(.75,'#000d');a.addColorStop(1,'#0000');k.fillStyle=a;k.fillRect(0,0,420,420);
    c.save();c.globalAlpha=.92;c.drawImage(n,HOME.x-210,HOME.y-210);c.restore();
  }
  if(ready(ROCKS))for(let a=0,i=0;a<6.2;a+=.125,i++){
    const x=HOME.x+Math.cos(a)*(HOME_R+5),y=HOME.y+Math.sin(a)*(HOME_R+5),w=22+(i*37%11);
    c.fillStyle='rgba(6,5,12,.4)';c.beginPath();c.ellipse(x+3,y+4,w*.5,w*.24,0,0,7);c.fill();realRock(c,x,y+8,w,i*3+1,i&1?-1:1)}
}
// 동굴 입구: 진짜 바위를 쌓아요
const gateOld=drawCaveGate;
drawCaveGate=()=>{
  gateOld();if(!ready(ROCKS))return;
  const {x,y}=CAVE_GATE;
  for(const [dx,dy,w,i,f] of [[-52,-22,72,3,1],[50,-20,72,8,-1],[-22,-40,66,0,1],[20,-40,68,2,-1],[0,-46,60,3,-1],[-68,14,66,5,1],[68,14,68,0,-1],[-56,32,44,7,1],[57,33,46,9,1],[-80,34,34,1,1],[82,34,32,6,-1]])realRock(g,x+dx,y+dy,w,i,f);
  for(const k of [-1,1]){const tx=x+k*45,f=Math.sin(time*11+k)*3; // 바위 앞 횃불
    stick(tx-2,y-4,4,34,'#5a3a20');const a=g.createRadialGradient(tx,y-14,2,tx,y-14,40);a.addColorStop(0,'rgba(255,150,40,.6)');a.addColorStop(1,'rgba(255,150,40,0)');blob(tx,y-14,40,40,a);
    for(const [w,h,c] of [[7,19,'#ff6b1a'],[4,12,'#ffd23f']]){g.beginPath();g.moveTo(tx-w,y-4);g.quadraticCurveTo(tx-w,y-4-h*.6,tx+f*w/7,y-4-h-f);g.quadraticCurveTo(tx+w,y-4-h*.6,tx+w,y-4);g.fillStyle=c;g.fill()}}
  label('🕳️ 동굴 도전',x,y+58,'#ffb46a',14);
};
