'use strict';
// 짐승 그림: 모두 코드로 직접 그려요. 오른쪽을 보고, 바닥은 y=20
let seed=1;
const rr=(a=0,b=1)=>a+(seed=seed*16807%2147483647)/2147483647*(b-a);
const OUT='#140b06';
function hue(c,a){const n=c[0]==='#'?[1,3,5].map(i=>parseInt(c.substr(i,2),16)):c.match(/[\d.]+/g).slice(0,3).map(Number);
  return `rgb(${n.map(v=>Math.round(a<0?v*(1+a):v+(255-v)*a)).join(',')})`}
// 몸통 한 덩어리: 색 그라데이션 → 안쪽 무늬 → 아래쪽 그늘 → 얇은 외곽선
function hide(d,[x0,y0,x1,y1],base,{belly,bellyColor,scales,fur,stripes,spots,line=.9}={}){
  const p=new Path2D(d),w=x1-x0,h=y1-y0;
  g.save();
  const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,hue(base,.22));gr.addColorStop(.45,base);gr.addColorStop(1,hue(base,-.45));
  g.fillStyle=gr;g.fill(p);g.clip(p);
  if(belly){g.fillStyle=bellyColor;g.fill(new Path2D(belly))}
  if(stripes){g.fillStyle=stripes;for(let x=x0+4;x<x1;x+=rr(6,10)){const t=rr(2,4),len=h*rr(.35,.7);g.beginPath();g.moveTo(x-t,y0-2);g.quadraticCurveTo(x+t*.2,y0+len*.6,x-t*.8,y0+len);g.quadraticCurveTo(x+t,y0+len*.4,x+t,y0-2);g.fill()}}
  if(spots){g.fillStyle=spots;for(let i=0;i<w*h/40;i++){g.beginPath();g.ellipse(rr(x0,x1),rr(y0,y0+h*.7),rr(.8,2.4),rr(.6,1.8),rr(0,3),0,7);g.fill()}}
  if(scales){g.lineWidth=.45;for(let y=y0,row=0;y<y1;y+=2.6,row++)for(let x=x0+(row%2)*1.6;x<x1;x+=3.2){
    g.strokeStyle='#0000004a';g.beginPath();g.arc(x+rr(-.3,.3),y,1.7,.15,3);g.stroke();
    if(rr()<.3){g.strokeStyle='#ffffff38';g.beginPath();g.arc(x,y+.8,1.2,.4,2.7);g.stroke()}}}
  if(fur){g.lineCap='round';for(let i=0;i<w*h/6;i++){const x=rr(x0,x1),y=rr(y0,y1),len=rr(2.5,6);g.lineWidth=rr(.35,.9);
    g.strokeStyle=rr()<.55?'#00000055':hue(fur,rr(0,.3));g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-len*.6,y+len*.15,x-len,y+len*rr(.2,.7));g.stroke()}}
  const sh=g.createLinearGradient(0,y0+h*.55,0,y1);sh.addColorStop(0,'#0000');sh.addColorStop(1,'#0008');g.fillStyle=sh;g.fillRect(x0-4,y0,w+8,h+4);
  g.restore();
  g.strokeStyle=OUT;g.lineWidth=line;g.stroke(p);
}
// 근육의 볼록함
function muscle(x,y,rx,ry,a=.22){
  g.save();g.translate(x,y);g.scale(1,ry/rx);
  const gr=g.createRadialGradient(-rx*.2,-rx*.4,0,0,0,rx);gr.addColorStop(0,`rgba(255,240,215,${a})`);gr.addColorStop(.65,'rgba(0,0,0,0)');gr.addColorStop(.85,'rgba(0,0,0,.18)');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,7);g.fill();g.restore();
}
// 관절이 있는 다리: 점 [x,y,굵기]를 이어 점점 가늘어지게
function joint(pts,color){
  const L=[],R=[];
  pts.forEach(([x,y,w],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;
    L.push([x-dy/n*w/2,y+dx/n*w/2]);R.unshift([x+dy/n*w/2,y-dx/n*w/2])});
  const all=[...L,...R],p=new Path2D(),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  p.moveTo(...mid(all[all.length-1],all[0]));all.forEach((q,i)=>p.quadraticCurveTo(...q,...mid(q,all[(i+1)%all.length])));p.closePath();
  const ys=all.map(q=>q[1]),gr=g.createLinearGradient(0,Math.min(...ys),0,Math.max(...ys));
  gr.addColorStop(0,color);gr.addColorStop(1,hue(color,-.4));
  g.fillStyle=gr;g.fill(p);g.strokeStyle=OUT;g.lineWidth=.8;g.stroke(p);
}
function claw(x,y,len,drop=2.4,color='#d8cfb0'){
  g.beginPath();g.moveTo(x-1.4,y-1.6);g.quadraticCurveTo(x+len*.8,y-1.8,x+len,y+drop);g.quadraticCurveTo(x+len*.4,y+.6,x-.8,y+1);g.closePath();
  g.fillStyle=color;g.fill();g.strokeStyle=OUT;g.lineWidth=.5;g.stroke();
}
// 걷기: 앞뒤로 움직이며 발을 들어요
const gait=(ph,off,a=5,up=3.5)=>[Math.sin(ph+off)*a,-Math.max(0,Math.cos(ph+off))*up];
// 공룡 뒷다리: 허벅지 → 무릎(앞) → 발목(뒤) → 발
function dinoLeg(x,y,ph,off,color,k=1){
  const [dx,dy]=gait(ph,off),fx=x+dx+2,fy=18+dy;
  joint([[x-2,y-2,13*k],[x+6+dx*.4,y+9,8*k],[x-4+dx*.7,fy-6,4.6*k],[fx,fy,4.2*k]],color);
  muscle(x+1,y+2,8*k,9*k);
  for(const [o,l] of [[-1,4.5],[3,5.5],[6,4.5]])claw(fx+o,fy+1,l*k);
  joint([[fx-1,fy,4*k],[fx+6*k,fy+1.5,2.4*k]],color);
}
// 네발짐승 다리. hind면 뒷무릎(비절)이 뒤로 꺾여요
function beastLeg(x,y,ph,off,color,{hind,w=8,paw='claw'}={}){
  const [dx,dy]=gait(ph,off,4.5,3),fy=18+dy,fx=x+dx+(hind?0:1);
  joint(hind?[[x,y-3,w*1.5],[x+4+dx*.3,y+6,w*.95],[x-4+dx*.7,fy-6,w*.55],[fx,fy,w*.55]]
    :[[x,y-3,w*1.25],[x-1.5+dx*.4,y+7,w*.8],[fx-.5,fy-5,w*.55],[fx,fy,w*.6]],color);
  if(paw==='hoof')hide(`M${fx-3.4},${fy-2} L${fx+2.6},${fy-2.4} L${fx+4.6},${fy+2.6} L${fx-3.6},${fy+2.6} Z`,[fx-4,fy-3,fx+5,fy+3],'#2a1c14',{line:.6});
  else{hide(`M${fx-3.5},${fy+2.5} Q${fx-4},${fy-2.5} ${fx},${fy-2.5} Q${fx+5.5},${fy-2} ${fx+5.5},${fy+2.5} Z`,[fx-4,fy-3,fx+6,fy+3],hue(color,.08),{line:.6});
    for(const o of [0,2.4,4.6])claw(fx+o,fy+1.6,2.6,1.4,'#e8e0c8')}
}
function fang(x,y,len,w=1.4,lean=0){
  g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w*.3+lean,y+len*.6,x+lean*1.6,y+len);g.quadraticCurveTo(x+w*.8+lean*.4,y+len*.4,x+w,y);g.closePath();
  const gr=g.createLinearGradient(0,y,0,y+len);gr.addColorStop(0,'#c9b98a');gr.addColorStop(1,'#fffbea');g.fillStyle=gr;g.fill();g.strokeStyle=OUT;g.lineWidth=.4;g.stroke();
}
function teeth(x0,y0,x1,y1,n,len,w=1.2){for(let i=0;i<n;i++){const t=(i+.5)/n;fang(x0+(x1-x0)*t,y0+(y1-y0)*t,len*(i%3===0?1.35:i%2?.75:1),w,.3)}}
// 털 뭉치, 가시: 선을 따라 뾰족하게
function tufts(line,n,len,ang,color,w=2.4){
  for(let i=0;i<n;i++){const t=i/(n-1||1)*(line.length-1),k=Math.min(line.length-2,t|0),f=t-k,
    x=line[k][0]+(line[k+1][0]-line[k][0])*f,y=line[k][1]+(line[k+1][1]-line[k][1])*f,a=ang+rr(-.25,.25),l=len*rr(.65,1.25);
    g.beginPath();g.moveTo(x-w,y+1);g.quadraticCurveTo(x+Math.cos(a)*l*.3,y+Math.sin(a)*l*.6,x+Math.cos(a)*l,y+Math.sin(a)*l);g.quadraticCurveTo(x+w*.4,y,x+w,y+1.5);g.closePath();
    g.fillStyle=i%2?color:hue(color,-.2);g.fill();g.strokeStyle=OUT;g.lineWidth=.4;g.stroke()}
}
function horn(d,[x0,y0,x1,y1],color='#e6dab4'){
  const p=new Path2D(d),gr=g.createLinearGradient(x0,y1,x1,y0);gr.addColorStop(0,hue(color,-.45));gr.addColorStop(.6,color);gr.addColorStop(1,'#fffdf0');
  g.fillStyle=gr;g.fill(p);g.strokeStyle=OUT;g.lineWidth=.7;g.stroke(p);
}
// 번뜩이는 눈 + 찌푸린 눈두덩
function eye(glow,x,y,r,skin,iris='#ff8a12'){
  blob(x,y,r*1.55,r*1.2,'#0d0503');
  const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'#ffe27a');gr.addColorStop(.55,iris);gr.addColorStop(1,'#a3140a');blob(x,y,r,r*.8,gr);
  blob(x+r*.1,y,r*.18,r*.75,'#120402');blob(x-r*.35,y-r*.3,r*.18,r*.16,'#fff');
  g.beginPath();g.moveTo(x-r*2.2,y-r*1.5);g.quadraticCurveTo(x,y-r*1.7,x+r*2,y-r*.2);g.quadraticCurveTo(x,y-r*.8,x-r*1.8,y-r*.5);g.closePath();g.fillStyle=hue(skin,-.3);g.fill();g.strokeStyle=OUT;g.lineWidth=.5;g.stroke();
  glow.push([x,y,r*.8]);
}
// 아래턱: 턱관절(px,py)을 중심으로 벌려요
function hinge(px,py,a,fn){g.save();g.translate(px,py);g.rotate(a);g.translate(-px,-py);fn();g.restore()}
const scar=(x,y,s=1)=>{for(const o of [0,3.2]){g.beginPath();g.moveTo(x+o*s,y);g.quadraticCurveTo(x+(o+4)*s,y+3*s,x+(o+5)*s,y+8*s);g.strokeStyle='#7a120c';g.lineWidth=1.5*s;g.stroke();g.strokeStyle='#e8907866';g.lineWidth=.5*s;g.stroke()}};
const drool=(x,y,ph)=>{const p=(ph/6.2832)%1;g.beginPath();g.moveTo(x,y);g.lineTo(x+.3,y+2+p*7);g.strokeStyle='#dff3ff99';g.lineWidth=.7;g.stroke();blob(x+.3,y+2+p*8,.9,1.3,`rgba(225,245,255,${.85-p*.6})`)};

const MONSTERS={
  rabbit(ph,glow){ // 뿔 달린 흉폭한 산토끼
    const s='#8a7a6c',open=.12+.3*(Math.sin(ph)+1)/2;
    hide('M5,-14 C-4,-26 -10,-40 -7,-47 C0,-42 8,-28 12,-16 Z',[-10,-47,12,-14],hue(s,-.2),{fur:s});
    beastLeg(6,6,ph,3,hue(s,-.3),{w:5});beastLeg(-10,6,ph,0,hue(s,-.3),{hind:true,w:6});
    tufts([[-18,0],[-20,6]],4,8,2.9,'#d8d0c4');
    hide('M-19,3 C-20,-12 -6,-18 4,-12 C14,-8 16,4 10,10 C2,17 -14,16 -19,3 Z',[-20,-17,16,16],s,{fur:s,belly:'M-8,8 C2,4 12,4 14,6 L10,18 L-8,18 Z',bellyColor:'#cfc4b4'});
    muscle(-9,3,10,9);beastLeg(-6,7,ph,3.5,s,{hind:true,w:6.5});beastLeg(10,7,ph,.5,s,{w:5});
    hide('M6,-11 C10,-20 22,-18 27,-9 C31,-4 29,0 23,1 C16,3 8,0 6,-11 Z',[6,-19,31,3],hue(s,.05),{fur:s});
    g.fillStyle='#3d0a08';g.beginPath();g.moveTo(17,-1);g.lineTo(28,-3);g.lineTo(26,6);g.lineTo(17,4);g.fill();
    hinge(16,0,open,()=>{hide('M15,0 C20,3 24,3 27,1 C26,7 19,8 14,5 Z',[14,0,27,8],hue(s,-.1),{fur:s});teeth(19,2.5,26,1.5,4,-3,.9)});
    fang(23,-1.5,6,1.3,-.2);fang(27,-2.5,5,1.2);
    hide('M8,-15 C6,-30 9,-42 16,-49 C21,-40 19,-27 16,-14 Z',[6,-49,21,-14],s,{fur:s});
    hide('M11,-18 C10,-29 12,-38 15.5,-43 C18,-36 16.5,-27 14,-18 Z',[10,-43,18,-18],'#b06a68',{line:.4});
    horn('M18,-16 Q19,-27 29,-32 Q24,-24 24,-13 Z',[18,-32,29,-13],'#cdbb90');
    eye(glow,18,-9,2.6,s);blob(29,-5,2,1.6,'#2a1210');
    for(const dy of [-1,1.5])line(27,-3,[33,-4+dy*2],37,-2+dy*3,'#e8e0d066',.5);
  },
  boar(ph,glow){ // 가시 갈기 멧돼지
    const s='#5a3a26';
    beastLeg(10,4,ph,1.5,hue(s,-.35),{w:7,paw:'hoof'});beastLeg(-18,3,ph,3,hue(s,-.35),{hind:true,w:7,paw:'hoof'});
    line(-25,-6,[-34,-8],-33,4,OUT,2.2);tufts([[-34,3],[-32,3]],3,7,1.9,'#1d100a',1.5);
    tufts([[-24,-10],[-12,-19],[0,-24],[12,-19],[17,-13]],22,12,-2.1,'#1f1009',2);
    hide('M-27,-2 C-28,-15 -15,-18 -6,-20 C2,-27 16,-25 20,-14 C25,-4 20,10 8,12 C-6,15 -24,13 -27,-2 Z',[-28,-26,24,14],s,{fur:s,belly:'M-18,9 C-4,6 10,6 18,4 L14,18 L-18,18 Z',bellyColor:'#8a6448'});
    muscle(8,-8,14,14);muscle(-17,0,10,11);
    beastLeg(14,5,ph,4.6,s,{w:8,paw:'hoof'});beastLeg(-13,5,ph,0,s,{hind:true,w:8,paw:'hoof'});
    hide('M9,-16 C18,-21 30,-12 40,-2 C43,2 43,9 38,11 C28,13 14,9 11,0 C9,-6 8,-11 9,-16 Z',[8,-20,43,13],hue(s,.06),{fur:s});
    hinge(22,7,(Math.sin(ph)+1)*.08,()=>{hide('M19,6 C27,10 33,10 38,9 C36,15 24,16 18,11 Z',[18,6,38,16],hue(s,-.15),{fur:s});teeth(27,9.5,36,9,4,-2.6,.8)});
    hide('M37,-1 C41,-2 45,2 44,7 C43,11 39,12 37,10 C35,6 35,2 37,-1 Z',[35,-2,45,12],'#8c5048');
    for(const x of [39.5,42.5])blob(x,5,1,2,'#1d0807');
    horn('M29,9 C38,17 49,12 49,-3 C45,6 40,9 34,5 Z',[29,-3,49,16]);horn('M22,8 C27,17 35,18 39,12 C33,12 29,10 27,6 Z',[22,6,39,18],'#c9b98e');
    hide('M12,-13 C8,-23 13,-28 17,-27 C19,-22 21,-18 20,-13 Z',[8,-28,21,-13],hue(s,-.1),{fur:s});
    eye(glow,24,-6,2.1,s);scar(-10,-13,1.1);
    const p=(ph/6.2832)%1;blob(46+p*10,4-p*5,2+p*4,1.6+p*3,`rgba(225,228,235,${.4-p*.4})`);
  },
  wolf(ph,glow,king){ // 늑대 / 늑대왕
    const s=king?'#2b2d38':'#565d68',mane=king?'#c4c9d4':'#3d424c',open=.14+.34*(Math.sin(ph)+1)/2,wag=Math.sin(ph)*4;
    beastLeg(12,0,ph,1.5,hue(s,-.35),{w:6.5});beastLeg(-17,0,ph,3,hue(s,-.35),{hind:true,w:6.5});
    hide(`M-20,-6 C-32,-10 -40,${-24+wag} -54,${-22+wag} C-50,${-16+wag} -52,${-10+wag} -46,-8 C-42,${-1+wag*.5} -30,2 -18,4 Z`,[-55,-26,-18,4],s,{fur:s});
    tufts([[-48,-18+wag],[-38,-4],[-26,1]],9,9,2.5,s,2);
    hide('M-24,-3 C-23,-14 -10,-14 -2,-12 C6,-18 18,-18 22,-9 C25,0 18,9 8,9 C-2,8 -6,2 -14,5 C-20,8 -25,4 -24,-3 Z',[-25,-18,25,10],s,{fur:s,belly:'M-6,3 C4,6 14,4 24,-2 L22,14 L-6,14 Z',bellyColor:king?'#8a8f9c':'#9aa0a8'});
    muscle(12,-4,11,12);muscle(-16,-2,9,10);
    beastLeg(16,1,ph,4.6,s,{w:7});beastLeg(-13,1,ph,0,s,{hind:true,w:7.5});
    tufts([[-10,-12],[4,-16],[14,-20],[22,-22]],king?18:12,king?13:8,-2.4,mane,2.2);
    tufts([[10,2],[20,-4],[24,-10]],9,king?12:8,2.1,mane,2);
    hide('M11,-12 C14,-24 24,-28 31,-23 C35,-19 40,-18 49,-15 C51,-12 49,-10 45,-9 L28,-6 C24,1 12,0 11,-12 Z',[11,-28,51,1],hue(s,.05),{fur:s});
    g.fillStyle='#420c0a';g.beginPath();g.moveTo(26,-9);g.lineTo(47,-10);g.lineTo(42,2);g.lineTo(27,-2);g.fill();
    hinge(27,-7,open,()=>{blob(36,-5,7,1.6,'#a83a44');hide('M25,-7 C31,-4 40,-6 45,-6 C45,-1 36,3 24,0 Z',[24,-7,45,3],hue(s,-.08),{fur:s});teeth(30,-4.5,44,-6,6,-3.2,1)});
    teeth(30,-7.5,47,-10.5,7,3.6,1);fang(43,-10.5,7,1.5);
    for(let i=0;i<3;i++)line(36+i*3,-16.5,[37+i*3,-14.5],36+i*3,-12.5,'#00000066',.6);
    blob(49,-14,2.4,2,'#0b0607');
    for(const [x,c] of [[14,-.25],[23,0]])hide(`M${x},-21 C${x-1},-31 ${x+1},-37 ${x+4},-40 C${x+8},-32 ${x+10},-27 ${x+9},-21 Z`,[x-1,-40,x+10,-21],hue(s,c),{fur:s});
    eye(glow,30,-18,2.2,s,king?'#ff2a12':'#ffb012');
    if(king){scar(26,-25,.9);scar(-2,-9,1.2);horn('M17,-22 L15,-34 L22,-27 L25,-40 L29,-27 L35,-33 L32,-21 Z',[15,-40,35,-21],'#d8a62a')}
    if(open>.3)drool(41,-4+open*8,ph);
  },
  wolfking(ph,glow){this.wolf(ph,glow,true)},
  raptor(ph,glow){ // 깃털 볏을 가진 랩터
    const s='#7a6a2c',open=.1+.42*(Math.sin(ph)+1)/2,wag=Math.sin(ph)*5;
    dinoLeg(2,0,ph,Math.PI,hue(s,-.35),.95);
    hide(`M-12,-12 C-28,-14 -42,${-14+wag*.5} -62,${-22+wag} C-48,${-8+wag*.6} -30,4 -10,6 Z`,[-62,-28,-10,8],s,{scales:true,stripes:'#2a1a08bb'});
    hide('M-18,-6 C-14,-17 0,-18 10,-16 C13,-22 15,-30 20,-33 C28,-34 30,-26 24,-24 C20,-18 22,-8 16,-1 C8,9 -12,9 -18,-6 Z',[-18,-34,30,8],s,{scales:true,stripes:'#2a1a08bb',belly:'M-10,4 C4,4 14,-4 20,-14 C22,-20 24,-24 30,-24 L26,12 L-10,12 Z',bellyColor:'#c9a862'});
    muscle(6,-7,9,9);
    tufts([[-58,-20+wag],[-36,-11],[-18,-13],[-4,-17],[10,-18],[16,-30],[22,-34]],30,8,-2.5,'#a8281a',1.5);
    dinoLeg(-8,1,ph,0,s,1.05);claw(3,13,8,-6,'#f0e8d0');
    // 머리: 위턱, 아래턱
    g.fillStyle='#4a0d0a';g.beginPath();g.moveTo(24,-27);g.lineTo(47,-26);g.lineTo(42,-14);g.lineTo(24,-20);g.fill();
    hinge(24,-24,open,()=>{blob(34,-22.5,8,1.5,'#b0404a');hide('M22,-25 C28,-21 36,-23 45,-24 C43,-19 32,-17 22,-20 Z',[22,-25,45,-17],hue(s,-.05),{scales:true});teeth(29,-22,44,-23.6,7,-3,.9)});
    teeth(30,-27,48,-26.5,8,3.8,1);
    hide('M17,-31 C20,-40 30,-40 36,-35 C42,-34 49,-32 50,-28 C49,-26 46,-26 42,-26 L26,-26 C22,-25 18,-26 17,-31 Z',[17,-40,50,-25],hue(s,.08),{scales:true,stripes:'#2a1a0866'});
    blob(46,-31,1.2,.9,'#1a0a05');eye(glow,28,-33,2.4,s);tufts([[18,-34],[26,-39]],7,11,-2.7,'#d0521c',1.4);
    // 앞발
    joint([[10,-6,5.5],[16,0,3.6],[23,-1,2.6]],hue(s,.05));for(const [x,y] of [[23,-1],[22,1.5],[20,3]])claw(x,y,5,3.5);
    tufts([[9,-4],[16,1]],6,9,2.6,'#a8281a',1.3);
  },
  saber(ph,glow){ // 검치호
    const s='#b8864a',open=.14+.36*(Math.sin(ph)+1)/2,wag=Math.sin(ph)*5;
    beastLeg(14,0,ph,1.5,hue(s,-.35),{w:8});beastLeg(-18,0,ph,3,hue(s,-.35),{hind:true,w:7.5});
    joint([[-22,-6,7],[-34,-10+wag*.4,5],[-40,-20+wag,4],[-36,-27+wag,3]],s);
    hide('M-26,-4 C-25,-16 -12,-17 -3,-14 C6,-23 22,-22 25,-10 C27,0 18,10 6,9 C-4,8 -8,4 -16,7 C-24,9 -27,4 -26,-4 Z',[-27,-22,27,10],s,{fur:s,stripes:'#3a2008cc',belly:'M-10,4 C4,7 14,4 26,-2 L22,14 L-10,14 Z',bellyColor:'#e8d8b8'});
    muscle(13,-7,13,14);muscle(-17,-3,10,11);
    beastLeg(19,1,ph,4.6,s,{w:9.5});beastLeg(-13,1,ph,0,s,{hind:true,w:8.5});
    tufts([[8,0],[18,-4],[24,-14]],10,9,2.2,'#e8d8b8',2);
    g.fillStyle='#480d0a';g.beginPath();g.moveTo(28,-13);g.lineTo(45,-13);g.lineTo(42,5);g.lineTo(28,-2);g.fill();
    hinge(28,-10,open,()=>{blob(36,-7,6,1.8,'#b8444e');hide('M26,-10 C31,-6 38,-8 43,-8 C43,-1 35,3 26,-1 Z',[26,-10,43,3],hue(s,.1),{fur:s});teeth(33,-7,42,-8,4,-3.2,1)});
    hide('M16,-20 C18,-34 36,-35 42,-24 C48,-23 50,-17 46,-13 C40,-9 30,-12 26,-7 C18,-6 15,-12 16,-20 Z',[15,-35,49,-6],hue(s,.06),{fur:s,stripes:'#3a200899'});
    blob(42,-17,6,4,'#e8d8b866');teeth(32,-12,46,-13,5,3,.9);
    fang(37,-13,19,2.6,-1);fang(44,-14,18,2.4,-.6);
    blob(47,-20,2.4,1.8,'#2a100c');
    for(const dy of [0,2.5,5])line(44,-16+dy*.4,[52,-19+dy],57,-15+dy*2,'#fff6e888',.5);
    for(const [x,c] of [[18,-.3],[28,0]])hide(`M${x},-28 C${x-2},-36 ${x+2},-40 ${x+6},-37 C${x+9},-34 ${x+9},-30 ${x+7},-27 Z`,[x-2,-40,x+9,-27],hue(s,c),{fur:s});
    eye(glow,33,-24,2.3,s);scar(21,-28,.7);
    if(open>.32)drool(38,-1+open*6,ph);
  },
  trike(ph,glow){ // 전투에 닳은 트리케라톱스
    const s='#566a54';
    dinoLeg(-13,-1,ph,0,hue(s,-.35),1);beastLeg(8,2,ph,1.5,hue(s,-.35),{w:9});
    hide(`M-24,-8 C-38,-8 -50,2 -62,${10+Math.sin(ph)*3} C-46,14 -32,12 -20,8 Z`,[-62,-9,-20,14],s,{scales:true});
    hide('M-28,-2 C-28,-22 -10,-28 4,-22 C16,-18 20,-2 14,8 C4,17 -20,16 -28,-2 Z',[-28,-27,20,17],s,{scales:true,spots:'#26382499',belly:'M-20,8 C-4,6 8,6 18,0 L14,20 L-20,20 Z',bellyColor:'#a8a47c'});
    muscle(4,-4,13,15);
    tufts([[-24,-13],[-12,-23],[2,-22]],10,7,-2.1,'#2e3c28',2);
    dinoLeg(-18,0,ph,Math.PI,s,1.1);beastLeg(12,4,ph,4.6,s,{w:11});
    // 프릴
    const spike=[];for(let i=0;i<=9;i++){const a=2.55+i*.34;spike.push([17+Math.cos(a)*19,-13+Math.sin(a)*27])}
    for(const [x,y] of spike){const a=Math.atan2(y+13,x-17);horn(`M${x+Math.cos(a+1.57)*3},${y+Math.sin(a+1.57)*3} L${x+Math.cos(a)*8},${y+Math.sin(a)*8} L${x+Math.cos(a-1.57)*3},${y+Math.sin(a-1.57)*3} Z`,[x-8,y-8,x+8,y+8])}
    hide('M20,9 C2,7 -3,-14 5,-31 C12,-44 30,-42 33,-28 C37,-12 33,3 20,9 Z',[-3,-43,36,9],'#7a3a2a',{scales:true});
    for(const [x,y,r] of [[10,-27,5],[9,-12,4],[21,-34,4]]){blob(x,y,r,r*1.2,'#d8923a99');blob(x,y,r*.55,r*.7,'#1f0e08cc')}
    hide('M16,-16 C28,-24 40,-10 49,0 C54,4 55,10 50,13 L46,9 C40,13 28,14 20,8 C13,2 11,-10 16,-16 Z',[11,-22,55,14],hue(s,.08),{scales:true});
    hinge(30,9,(Math.sin(ph)+1)*.1,()=>hide('M26,9 C33,12 40,12 46,10 C45,17 33,18 26,13 Z',[26,9,46,18],hue(s,-.12),{scales:true}));
    horn('M46,-2 C54,1 58,9 52,16 C52,10 49,8 45,8 Z',[45,-2,58,16],'#b0986a');
    horn('M24,-16 C28,-34 38,-42 52,-46 C42,-34 37,-26 35,-11 Z',[24,-46,52,-11]);
    horn('M17,-19 C16,-33 22,-44 33,-52 C27,-38 27,-28 26,-17 Z',[16,-52,33,-17],'#c9b98e');
    horn('M45,-3 C48,-12 53,-17 58,-19 C55,-11 54,-5 51,4 Z',[45,-19,58,4]);
    for(const [x,y] of [[47,-42],[55,-17]])blob(x,y,2,2,'#7a120caa');
    eye(glow,32,-2,2.6,s);scar(-12,-14,1.3);scar(37,2,.6);
  },
  mammoth(ph,glow){ // 대왕 매머드
    const s='#54331f',sw=Math.sin(ph)*3;
    const leg=(x,off,c)=>{const [dx,dy]=gait(ph,off,3,3);joint([[x,-4,17],[x+dx*.4,8,12],[x+dx,19+dy,12.5]],c);tufts([[x-6+dx*.5,7],[x+6+dx*.5,7]],7,9,1.6,c,1.8);for(const o of [-3,1,5])blob(x+dx+o,20+dy,1.8,1.5,'#d8cfb0')};
    leg(8,1.5,hue(s,-.35));leg(-24,3,hue(s,-.35));
    line(-34,-12,[-44,-6],-42,8+sw,s,4);tufts([[-43,7+sw],[-40,7+sw]],4,9,1.8,'#2a180e',1.5);
    hide('M-36,-6 C-38,-26 -20,-28 -10,-30 C-4,-48 22,-50 30,-32 C34,-20 30,2 18,8 C0,16 -34,14 -36,-6 Z',[-38,-48,33,14],s,{fur:s});
    muscle(10,-22,16,19);muscle(-23,-6,12,13);
    tufts([[-34,1],[-20,6],[-4,7],[12,5],[22,1]],34,10,1.75,'#3d2314',2.2);tufts([[-32,-10],[-16,-4],[0,-2],[16,-8]],20,9,1.9,'#6a432a',1.8);
    leg(16,4.6,hue(s,.14));leg(-17,0,hue(s,.14));
    hide('M20,-38 C28,-52 46,-44 46,-28 C47,-18 45,-10 41,-5 L28,-6 C18,-10 16,-28 20,-38 Z',[16,-50,47,-5],hue(s,.08),{fur:s});
    tufts([[22,-40],[32,-47],[42,-40]],16,9,-1.9,'#6a432a',1.6);
    horn('M32,-9 C34,12 58,18 62,-8 C55,6 42,5 41,-12 Z',[32,-12,62,16],'#c4b48c');
    joint([[40,-22,14],[47,-4,10],[47+sw*.5,10,7],[53+sw,17,5],[60+sw,13,4]],hue(s,.05));
    for(let i=0;i<6;i++)line(42+i*.5,-10+i*4.2,[47,-8+i*4.2],51,-11+i*4.2,'#00000066',.7);
    horn('M34,-13 C32,10 56,21 66,0 C68,-6 66,-10 63,-12 C61,6 42,8 44,-15 Z',[32,-15,68,19]);
    hide('M22,-33 C12,-34 8,-18 17,-13 C24,-14 27,-24 22,-33 Z',[9,-34,27,-13],hue(s,-.18),{fur:s});
    eye(glow,36,-27,2.6,s);scar(-6,-26,1.5);scar(30,-40,.7);
  },
  brachio(ph,glow){ // 브라키오사우루스
    const s='#3f6258',sw=Math.sin(ph)*3;
    const leg=(x,off,c,k=1)=>{const [dx,dy]=gait(ph,off,3,2.5);joint([[x,-6,15*k],[x+dx*.4,7,10*k],[x+dx,19+dy,11*k]],c);for(const o of [-3,1,5])claw(x+dx+o,20+dy,2.6,1.4)};
    leg(10,1.5,hue(s,-.35),1.05);leg(-18,3,hue(s,-.35));
    hide(`M-24,-10 C-40,-10 -52,4 -66,${14+sw} C-48,16 -34,10 -20,8 Z`,[-66,-11,-20,16],s,{scales:true,stripes:'#122a22aa'});
    hide(`M4,-18 C14,-28 ${20+sw*.5},-44 ${27+sw},-60 C${30+sw},-68 ${42+sw},-66 ${40+sw},-57 C${34+sw*.5},-44 32,-24 22,-2 C16,4 6,0 4,-18 Z`,[4,-68,44,4],s,{scales:true,stripes:'#122a22aa',belly:`M22,4 C30,-20 ${33+sw*.5},-44 ${42+sw},-60 L50,4 Z`,bellyColor:'#9db08c'});
    hide('M-30,-4 C-28,-24 -6,-28 8,-24 C24,-20 28,-2 18,7 C4,17 -26,14 -30,-4 Z',[-30,-27,27,16],s,{scales:true,spots:'#1c382f99',belly:'M-22,7 C-4,4 10,6 26,-4 L20,20 L-22,20 Z',bellyColor:'#9db08c'});
    muscle(12,-8,14,16);muscle(-18,-4,11,13);
    tufts([[-26,-14],[-10,-25],[6,-25],[15+sw*.3,-34],[22+sw*.7,-48],[29+sw,-64]],24,6,-2.6,'#1c332c',1.6);
    leg(17,4.6,s,1.1);leg(-13,0,s);
    g.save();g.translate(sw,0);
    hinge(36,-61,(Math.sin(ph)+1)*.13,()=>{hide('M34,-61 C40,-58 46,-59 51,-60 C50,-55 40,-53 33,-57 Z',[33,-61,51,-53],hue(s,-.1),{scales:true});teeth(39,-59,50,-59.6,6,-2,.6)});
    hide('M28,-66 C30,-76 42,-76 45,-69 C51,-68 55,-65 54,-61 C48,-60 40,-60 34,-59 C28,-58 27,-61 28,-66 Z',[27,-76,55,-58],hue(s,.1),{scales:true});
    teeth(40,-60.5,53,-61,7,2.2,.6);blob(48,-66,1.1,.8,'#0b1a14');eye(glow,37,-68,2,s);
    g.restore();scar(-8,-18,1.4);
  },
  trex(ph,glow){ // 폭군 티라노
    const s='#6a3a26',open=.12+.4*(Math.sin(ph)+1)/2,wag=Math.sin(ph)*4;
    dinoLeg(0,-4,ph,Math.PI,hue(s,-.38),1.35);
    hide(`M-14,-22 C-30,-22 -46,${-12+wag*.5} -66,${-18+wag} C-52,${-2+wag*.6} -32,6 -10,6 Z`,[-66,-24,-10,8],s,{scales:true,stripes:'#1f0b05cc'});
    hide('M-20,-10 C-18,-26 -2,-28 4,-30 C6,-42 14,-50 24,-48 C32,-44 28,-30 26,-22 C26,-8 18,4 4,6 C-10,8 -20,2 -20,-10 Z',[-20,-49,30,8],s,{scales:true,stripes:'#1f0b05cc',belly:'M-10,4 C10,2 18,-12 22,-30 L34,-34 L30,12 L-10,12 Z',bellyColor:'#b8906a'});
    muscle(8,-16,13,16);
    tufts([[-60,-18+wag],[-38,-15],[-18,-22],[-2,-30],[8,-42],[18,-50]],28,9,-2.3,'#2a100a',1.8);
    for(let i=0;i<6;i++)line(17+i*.6,-24+i*4,[23,-21+i*4],27-i*1.6,-25+i*4.4,'#00000055',.7);
    dinoLeg(-11,-3,ph,0,s,1.45);
    g.fillStyle='#4a0806';g.beginPath();g.moveTo(17,-36);g.lineTo(58,-35);g.lineTo(52,-14);g.lineTo(18,-24);g.fill();
    hinge(18,-32,open,()=>{blob(36,-28,13,2.4,'#a83440');hide('M14,-34 C24,-27 40,-30 54,-32 C53,-24 40,-19 27,-20 C18,-21 14,-26 14,-34 Z',[14,-34,54,-19],hue(s,-.06),{scales:true,belly:'M18,-23 C28,-22 42,-24 54,-30 L54,-14 L18,-14 Z',bellyColor:'#a07c5a'});teeth(27,-29,53,-32,9,-5,1.4)});
    teeth(26,-37,59,-36,11,6.5,1.6);
    hide('M9,-44 C12,-60 26,-62 34,-56 C40,-58 46,-54 49,-49 C56,-48 63,-43 62,-37 C60,-35 56,-35 50,-35 L22,-35 C14,-33 8,-36 9,-44 Z',[8,-61,63,-33],hue(s,.08),{scales:true,stripes:'#1f0b0577'});
    for(const [x,y] of [[36,-55],[42,-52],[48,-49],[54,-46]])tufts([[x-2,y],[x+2,y+1]],2,4,-1.8,'#3a170c',1.4);
    horn('M20,-56 L24,-67 L31,-57 Z',[20,-67,31,-56],'#8a5a3a');
    blob(57,-43,1.8,1.3,'#160503');muscle(24,-40,9,8,.3);
    eye(glow,30,-48,3,s,'#ffb012');scar(36,-48,.9);scar(-4,-22,1.5);
    joint([[18,-14,8],[26,-5,4.6],[32,-8,3.4]],hue(s,.06));claw(32,-8,5.5,3.5);claw(31,-5,5,3.5);
    if(open>.3){drool(40,-31+open*14,ph);drool(52,-33+open*8,ph+2)}
  }
};
