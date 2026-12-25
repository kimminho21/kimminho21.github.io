'use strict';
// 슬애기게임: 동물·공룡 말고도 온갖 몬스터가 나와요 (그림은 모두 코드로 직접 그려요)
const poly2=(d,box,c,o)=>hide(d,box,c,o);
const oval2=(x,y,rx,ry,c,o={})=>hide(`M${x-rx},${y} A${rx},${ry} 0 1,1 ${x+rx},${y} A${rx},${ry} 0 1,1 ${x-rx},${y} Z`,[x-rx,y-ry,x+rx,y+ry],c,o);

/* ----- 두 발 몬스터 공통 뼈대 ----- */
function walker(ph,glow,o){
  const {skin,cloth='#5a3a22',k=1,iris='#ff8a12',arms='swing'}=o,dark=hue(skin,-.3);
  const step=Math.sin(ph)*5,bob=Math.abs(Math.cos(ph))*1.5;
  g.save();g.translate(0,20);g.scale(k,k);g.translate(0,-20);
  if(o.back)o.back(ph,bob);
  joint([[-4,0,8],[-6-step*.5,9,6],[-6-step,18,5]],dark);joint([[-6-step,18,5],[1-step,19,3]],dark);
  const stiff=arms==='stiff';
  if(!stiff)joint([[-6,-16-bob,7],[-14,-7-bob,5],[-13-step*.6,2-bob,4]],dark);
  poly2(`M-11,${2-bob} C-15,${-12-bob} -10,${-24-bob} 2,${-23-bob} C13,${-22-bob} 14,${-10-bob} 9,${3-bob} Z`,[-15,-25,14,4],skin,{fur:o.fur,stripes:o.stripes});
  poly2(`M-10,${-4-bob} L10,${-4-bob} L12,${7-bob} L6,${4-bob} L2,${9-bob} L-3,${4-bob} L-11,${8-bob} Z`,[-11,-4,12,9],cloth);
  joint([[3,0,8],[7+step*.5,9,6],[6+step,18,5]],skin);joint([[6+step,18,5],[14+step,19,3.4]],skin);
  g.save();g.translate(4,-29-bob);o.head(ph,glow,skin);g.restore();
  const hx=stiff?30:17+step*.4,hy=(stiff?-17:-4)-bob+(stiff?Math.sin(ph)*1.5:0);
  if(o.weapon){g.save();g.translate(hx,hy);g.rotate(.45+Math.sin(ph)*.18);o.weapon(ph);g.restore()}
  joint([[5,-17-bob,8],[stiff?17:13,(stiff?-18:-9)-bob,6],[hx,hy,5]],skin);
  oval2(hx,hy,3.6,3.4,skin);
  g.restore();
}
const mface=(glow,skin,iris,open=true)=>{eye(glow,5,-2,2.5,skin,iris);if(open){g.fillStyle='#2a0806';g.beginPath();g.moveTo(2,5);g.quadraticCurveTo(9,9,13,4);g.quadraticCurveTo(8,5,2,5);g.fill();teeth(4,5,11,4.6,4,2.6,.8)}};
const headBall=(skin,rx=11,ry=10)=>oval2(0,0,rx,ry,skin);
const club2=ph=>{joint([[0,4,4],[1,-12,6],[2,-22,9]],'#6a4526');for(const [x,y] of [[-3,-22],[7,-20],[2,-27]])horn(`M${x-2},${y} L${x},${y-6} L${x+2},${y} Z`,[x-2,y-6,x+2,y],'#e6dab4')};
const axe2=()=>{joint([[0,6,3.6],[0,-26,3.6]],'#5a3a1c');horn('M1,-28 Q17,-34 15,-18 Q9,-16 1,-18 Z',[1,-34,17,-16],'#c2ccd8')};
const sword2=()=>{joint([[0,5,3.6],[0,-3,3.6]],'#3a2416');box(-6,-6,12,3,'#c8a850',1);horn('M-3,-6 L-2,-27 L1,-33 L4,-26 L3,-6 Z',[-3,-33,4,-6],'#cfd8e0')};

/* ----- 몬스터 그림 ----- */
const M={
  slime(ph,glow){const s=Math.sin(ph),w=21+s*3,h=30-s*4;
    poly2(`M${-w},18 C${-w-3},${18-h*.6} ${-w*.55},${18-h} 2,${18-h} C${w*.7},${18-h} ${w+3},${18-h*.55} ${w},18 Q0,23 ${-w},18 Z`,[-w-3,18-h,w+3,22],'#3fc46a');
    blob(-w*.45,18-h*.7,5,3.4,'#ffffff88');blob(-w*.62,18-h*.45,2,2,'#ffffff66');
    for(const x of [4,14]){blob(x,18-h*.52,3.4,4.2,'#10240f');blob(x-1,18-h*.56,1.2,1.4,'#fff')}
    g.fillStyle='#10240f';g.beginPath();g.arc(9,18-h*.3,3.4,0,3.14);g.fill();
  },
  goblin(ph,glow){walker(ph,glow,{skin:'#6a9a3a',cloth:'#7a4a24',k:.86,weapon:club2,head:(p,gl,sk)=>{
    for(const d of [-1,1])horn(`M${d*8},-2 Q${d*20},-10 ${d*26},-13 Q${d*17},0 ${d*8},5 Z`,[-26,-13,26,5],'#6a9a3a');
    headBall(sk);horn('M9,0 Q18,2 14,5 Q11,4 8,4 Z',[8,0,18,5],'#5a8a2a');mface(gl,sk,'#ffd23f')}})},
  orc(ph,glow){walker(ph,glow,{skin:'#4f7040',cloth:'#3a2a20',k:1.12,weapon:axe2,head:(p,gl,sk)=>{
    headBall(sk,11,11);mface(gl,sk,'#ff5a1a');for(const x of [5,11])horn(`M${x},7 Q${x+1},-1 ${x+4},0 Q${x+2},4 ${x+3},8 Z`,[x,-1,x+4,8]);
    tufts([[-9,-6],[0,-11],[7,-8]],8,8,-2,'#140c08',2)},back:()=>poly2('M-10,-20 L-20,8 L-6,2 Z',[-20,-20,-6,8],'#7a1f18')})},
  skeleton(ph,glow){walker(ph,glow,{skin:'#ddd8c4',cloth:'#3c3248',weapon:sword2,head:(p,gl)=>{
    oval2(0,-1,10,9.5,'#e8e2cc');poly2('M-3,6 L10,5 L8,11 L-1,11 Z',[-3,5,10,11],'#d8d0b4');teeth(0,7,8,6.6,5,2.4,.7);
    for(const x of [1,8]){blob(x,-1,2.8,3,'#0d0503');blob(x,-1,1.3,1.3,'#ff4a2a');gl.push([x,-1,1.6])}blob(5,3,1,1.4,'#2a1c14')}});
    g.save();for(const y of [-18,-13,-8])line(-6,y,[2,y+2],8,y-1,'#4a4438',1.3);g.restore()},
  mushroom(ph,glow){const s=Math.sin(ph)*2;
    for(const d of [-1,1])oval2(d*8+d*s,17,6,3.4,'#d8c4a0');
    poly2(`M-10,17 C-14,4 -10,-8 0,-8 C11,-8 14,4 11,17 Z`,[-14,-8,14,17],'#efe0c0');
    poly2(`M-26,${-7+s} C-26,${-30+s} -8,${-38+s} 2,${-37+s} C18,${-36+s} 29,${-24+s} 27,${-7+s} Q0,${-16+s} -26,${-7+s} Z`,[-26,-38,29,-7],'#c8303c');
    for(const [x,y,r] of [[-14,-22,5],[3,-30,4],[16,-20,4.5],[-1,-17,2.6]])blob(x,y+s,r,r*.75,'#fff2dc');
    eye(glow,1,1,2.4,'#efe0c0','#b040ff');eye(glow,9,1,2.2,'#efe0c0','#b040ff');teeth(0,8,10,7.4,4,3,.9)},
  spider(ph,glow){const s='#2a1e30';
    for(let i=0;i<4;i++)for(const d of [-1,1]){const w=Math.sin(ph+i*1.6+d)*3,x=d*(12+i*7);joint([[d*3,-2+i,5],[x*.9,-22+i*4+w*.5,3.4],[x*1.45+w,18,1.6]],d<0?hue(s,-.3):s)}
    oval2(-13,-7,17,13,s,{fur:'#4a3a58'});poly2('M-17,-14 L-9,-14 L-13,-6 L-9,2 L-17,2 L-13,-6 Z',[-17,-14,-9,2],'#d8242c');
    oval2(8,-1,11,9,hue(s,.08),{fur:'#4a3a58'});
    for(const [x,y,r] of [[11,-5,2],[16,-4,1.7],[13,-1,1.3],[17,0,1.1]]){blob(x,y,r,r,'#ff2a2a');glow.push([x,y,r])}
    for(const x of [13,18])horn(`M${x},4 Q${x+4},9 ${x},14 Q${x+1},9 ${x-2},5 Z`,[x-2,4,x+4,14])},
  lizard(ph,glow){walker(ph,glow,{skin:'#2f8a72',cloth:'#6a4a20',stripes:'#14463a88',weapon:()=>{joint([[0,14,3],[0,-34,3]],'#7a5a2a');horn('M-4,-33 L0,-46 L4,-33 Z',[-4,-46,4,-33],'#cfd8e0')},
    back:ph=>joint([[-8,0,10],[-22,8+Math.sin(ph)*3,6],[-36,4+Math.sin(ph)*6,1.5]],'#2f8a72'),
    head:(p,gl,sk)=>{tufts([[-10,-4],[0,-10],[6,-8]],6,9,-2.2,'#e8a020',2.4);poly2('M-9,0 C-9,-12 6,-12 12,-6 L22,-1 Q22,5 14,5 L-2,9 Z',[-9,-12,22,9],sk,{scales:true});eye(gl,4,-4,2.5,sk,'#ffd23f');teeth(9,4,20,2.6,5,2.6,.8)}})},
  yeti(ph,glow){walker(ph,glow,{skin:'#dfe8f2',cloth:'#aebccc',fur:'#ffffff',k:1.2,head:(p,gl,sk)=>{
    headBall(sk,12,11);oval2(5,1,7,6.5,'#7a9ab8');mface(gl,'#7a9ab8','#40e0ff');for(const d of [-1,1])horn(`M${d*7},-8 Q${d*16},-14 ${d*13},-22 Q${d*11},-13 ${d*3},-10 Z`,[-16,-22,16,-8],'#8aa0b8');
    tufts([[-12,2],[-4,10],[6,11]],8,8,2.2,'#e8f0fa',2.4)}})},
  golem(ph,glow){const s='#4c4440',st=Math.sin(ph)*3;
    for(const d of [-1,1]){poly2(`M${d*4+d*st},2 L${d*17+d*st},3 L${d*18+d*st},19 L${d*5+d*st},19 Z`,[-22,2,22,19],hue(s,-.15),{spots:'#00000055'})}
    poly2('M-24,-24 L-10,-38 L14,-36 L25,-20 L17,3 L-15,4 Z',[-24,-38,25,4],s,{spots:'#00000066'});
    for(const d of [-1,1]){poly2(`M${d*20},-30 L${d*35},-22 L${d*33},-6 L${d*22},-10 Z`,[-35,-30,35,-6],s,{spots:'#00000055'});poly2(`M${d*24},-6 L${d*39},${-3+d*st} L${d*37},${12+d*st} L${d*24},${10+d*st} Z`,[-39,-6,39,15],hue(s,.08),{spots:'#00000055'})}
    poly2('M-6,-38 L-3,-48 L11,-47 L15,-37 L5,-32 Z',[-6,-48,15,-32],hue(s,.05));
    for(const x of [2,10]){blob(x,-41,2.2,1.6,'#ffd23f');glow.push([x,-41,2])}
    const a=.65+Math.sin(ph)*.35;for(const pts of [[-16,-18,-6,-12,-9,-2],[6,-28,2,-16,12,-8],[-4,-30,-2,-22,-10,-20]]){line(pts[0],pts[1],[pts[2],pts[3]],pts[4],pts[5],`rgba(255,110,20,${a})`,2.6);line(pts[0],pts[1],[pts[2],pts[3]],pts[4],pts[5],`rgba(255,230,120,${a})`,.9)}
    blob(1,-14,4.5,5,`rgba(255,150,30,${a})`);glow.push([1,-14,3])},
  dragon(ph,glow){const s='#a8261c',flap=Math.sin(ph)*9;
    const wing=(dx,c)=>poly2(`M${-6+dx},-16 Q${-18+dx},${-52+flap} ${-44+dx},${-54+flap} Q${-34+dx},${-42+flap} ${-42+dx},${-30+flap*.7} Q${-28+dx},${-32+flap*.6} ${-28+dx},${-18+flap*.3} Q${-18+dx},-22 ${6+dx},-10 Z`,[-44,-62,12,-6],c);
    wing(14,'#5a100c');
    joint([[-14,0,14],[-32,8,8],[-50,-2+flap*.5,2]],s);horn(`M-48,${-4+flap*.5} L-59,${-10+flap*.5} L-52,${4+flap*.5} Z`,[-59,-10,-48,4],'#e6b840');
    for(const [x,o] of [[-10,0],[10,2]]){const w=Math.sin(ph+o)*3;joint([[x,-2,11],[x+6,8,7],[x+w,18,5]],hue(s,-.2));for(const c of [1,5])claw(x+w+c,18,4.5)}
    oval2(-2,-6,20,14,s,{scales:true,belly:'M-16,2 Q4,8 20,-4 L20,12 L-16,12 Z',bellyColor:'#e8b060'});
    joint([[8,-10,15],[22,-26,10],[24,-40,8]],s);
    poly2('M16,-48 C20,-57 34,-54 38,-48 L52,-45 Q53,-40 46,-40 L30,-36 Q18,-36 16,-48 Z',[16,-57,53,-36],s,{scales:true});
    hinge(30,-38,.18+Math.sin(ph)*.12,()=>{poly2('M28,-39 L48,-38 Q46,-33 34,-33 Z',[28,-39,48,-33],hue(s,-.15));teeth(34,-38,46,-37.6,5,-2.6,.8)});
    teeth(36,-40,50,-41,5,3.4,.9);
    horn('M20,-50 Q12,-62 2,-64 Q12,-56 16,-45 Z',[2,-64,20,-45]);horn('M27,-52 Q24,-64 16,-70 Q22,-60 22,-51 Z',[16,-70,27,-51]);
    eye(glow,29,-47,2.6,s,'#ffd23f');wing(0,'#8a1a14');
    const p=(ph/6.2832*2)%1;blob(56+p*10,-39,3+p*5,2+p*3,`rgba(255,${180-p*120|0},30,${.8-p*.8})`)},
  ghost(ph,glow){const f=Math.sin(ph)*3;
    g.save();g.globalAlpha=.86;g.translate(0,f-8);
    poly2(`M-17,16 C-20,-4 -18,-34 1,-35 C20,-34 21,-8 18,8 L24,17 L13,13 L8,${22+f} L1,13 L-6,${21-f} L-10,13 L-24,${18+f} Z`,[-24,-35,24,24],'#cfe4f4');
    for(const x of [1,12]){blob(x,-18,3.4,4.6,'#14202e');blob(x,-17,1.4,1.8,'#7ff4ff');glow.push([x,-17,1.8])}
    blob(8,-6,3,4.4+f*.3,'#1c2a3a');joint([[13,-6,6],[24,-10+f,4],[31,-6+f,2]],'#cfe4f4');
    g.restore()},
  minotaur(ph,glow){walker(ph,glow,{skin:'#7a4a2a',cloth:'#b8902a',fur:'#a87048',k:1.18,weapon:axe2,head:(p,gl,sk)=>{
    for(const d of [-1,1])horn(`M${d*7},-6 Q${d*22},-6 ${d*22},-22 Q${d*16},-12 ${d*4},-11 Z`,[-22,-22,22,-6]);headBall(sk,10,11);
    oval2(9,3,8,6,'#a8705a');for(const x of [11,15])blob(x,3,1,1.6,'#2a100a');line(10,7,[13,12],16,7,'#e8b426',1.6);eye(gl,4,-4,2.3,sk,'#ff2a12')}})},
  dokkaebi(ph,glow){walker(ph,glow,{skin:'#c8503a',cloth:'#c89a2a',k:1.05,weapon:club2,head:(p,gl,sk)=>{
    horn('M-2,-9 L1,-24 L6,-9 Z',[-2,-24,6,-9],'#f2c94a');headBall(sk);mface(gl,sk,'#ffe14a');tufts([[-11,4],[-9,-6],[0,-10]],10,10,3.6,'#1a100c',2.4)}})},
  jiangshi(ph,glow){g.save();g.translate(0,-Math.abs(Math.sin(ph))*7);walker(0,glow,{skin:'#a8c0a0',cloth:'#1f2f5a',arms:'stiff',head:(p,gl,sk)=>{
    headBall(sk,10,10);mface(gl,sk,'#ff2a2a');poly2('M-13,-5 Q0,-10 13,-5 L9,-14 Q0,-20 -9,-14 Z',[-13,-20,13,-5],'#1c1a30');blob(0,-19,2.6,2.6,'#e8243c');
    box(3,-8,7,17,'#f2d23f',1);line(6,-5,[8,1],5,6,'#c4241c',1.2)}});g.restore()},
  naga(ph,glow){const s='#3a8a5a',w=Math.sin(ph)*3;
    joint([[-44+w,10,2],[-30,18,8],[-12,12,13],[4,17,14],[14,6,12],[4,-10,12],[6,-18,11]],s);
    for(let i=0;i<5;i++)blob(-18+i*8,17,3,1.6,'#d8c070');
    poly2('M-10,-44 Q6,-62 24,-44 Q22,-28 12,-24 L2,-24 Q-10,-30 -10,-44 Z',[-10,-62,24,-24],'#2a6a48',{scales:true});
    oval2(8,-37,9,9,s,{scales:true});eye(glow,11,-40,2.3,s,'#ffd23f');fang(12,-31,5);fang(17,-32,4);
    line(17,-33,[24,-31],29,-34+w,'#e8243c',1.2);
    joint([[6,-18,7],[18,-12,5],[26,-20+w,4]],s);horn(`M25,${-20+w} Q34,${-30+w} 28,${-38+w} Q30,${-28+w} 23,${-22+w} Z`,[23,-38,34,-20],'#cfd8e0')},
  mummy(ph,glow){walker(ph,glow,{skin:'#d8ccaa',cloth:'#b8a880',arms:'stiff',head:(p,gl)=>{
    oval2(0,0,10,11,'#d8ccaa');for(const y of [-7,-1,6])line(-10,y,[0,y+3],10,y-2,'#8a7c5c',1.2);blob(6,-2,3.4,2.4,'#140c06');blob(6,-2,1.2,1.2,'#3affc0');gl.push([6,-2,1.6])}});
    for(const y of [-16,-9,-2])line(-9,y,[1,y+3],9,y-2,'#8a7c5c',1.1)},
  troll(ph,glow){walker(ph,glow,{skin:'#5a7a8a',cloth:'#4a3a28',k:1.25,weapon:club2,head:(p,gl,sk)=>{
    headBall(sk,10,9);oval2(11,2,5.5,7,'#6a8a9a');mface(gl,sk,'#ffb02a');horn('M6,8 Q6,0 10,1 Q8,5 10,9 Z',[6,0,10,9]);
    tufts([[-9,-3],[0,-9],[6,-7]],9,11,-2.3,'#3a6a3a',2.6)}})},
  calavera(ph,glow){walker(ph,glow,{skin:'#efe6d0',cloth:'#c4247a',weapon:sword2,head:(p,gl)=>{
    for(let i=0;i<6;i++)blob(-11+i*4.4,-11+Math.abs(i-2.5),3,3,['#ff8a1a','#ffd23f','#e8247a'][i%3]);
    oval2(0,0,10,10,'#fff6e0');for(const x of [1,8]){blob(x,-1,3.2,3.2,'#c4247a');blob(x,-1,1.6,1.6,'#140503');gl.push([x,-1,1])}teeth(0,7,9,6.6,5,2.2,.7)}})},
  witch(ph,glow){const f=Math.sin(ph)*3;g.save();g.translate(0,f-10);
    joint([[-34,8,3],[30,4,3]],'#7a5228');tufts([[-34,4],[-32,8],[-34,12]],9,14,3.14,'#c89a4a',2);
    poly2('M-14,8 C-12,-10 -6,-20 4,-20 C12,-18 14,-6 16,8 Z',[-14,-20,16,8],'#3a2658');
    oval2(7,-25,7.5,8,'#a8c08a');horn('M13,-25 Q21,-22 14,-20 Z',[13,-25,21,-20],'#8aa870');eye(glow,9,-27,1.8,'#a8c08a','#c040ff');
    poly2('M-9,-30 Q6,-36 22,-31 L13,-32 L2,-52 L-12,-50 L0,-45 L0,-33 Z',[-12,-52,22,-30],'#1c1030');
    joint([[4,-10,6],[16,-4,4],[22,3,3]],'#3a2658');g.restore();
    for(let i=0;i<3;i++){const p=(ph/6.2832+i/3)%1;blob(-38-p*12,-f+8-10,2,2,`rgba(190,110,255,${.8-p*.8})`)}},
  zombie(ph,glow){walker(ph,glow,{skin:'#7a9a6a',cloth:'#4a3420',arms:'stiff',head:(p,gl,sk)=>{
    headBall(sk,10,10);blob(1,-2,3,3,'#1a1008');blob(8,-3,2.4,2.4,'#f4f0d8');blob(9,-3,1,1,'#a3140a');g.fillStyle='#2a0806';g.fillRect(2,5,9,3);
    poly2('M-17,-7 Q0,-12 19,-7 Q2,-3 -17,-7 Z',[-17,-12,19,-3],'#6a4020');poly2('M-8,-10 L-6,-20 Q1,-15 7,-20 L9,-10 Z',[-8,-20,9,-10],'#7a4a26')}})}
};
const TOP={slime:1.3,goblin:2.4,orc:3,skeleton:2.8,mushroom:2.4,spider:1.7,lizard:2.8,yeti:3.1,golem:3,dragon:3.2,ghost:2.4,minotaur:3.1,dokkaebi:3,jiangshi:3,naga:2.9,mummy:2.7,troll:3.2,calavera:2.8,witch:3,zombie:2.8};
const setArt=(type,kind)=>{MONSTERS[type]=M[kind];BEASTS[type].top=TOP[kind]};

/* ----- 원래 자리에 있던 짐승 바꾸기 (저장 데이터는 그대로) ----- */
BEASTS.rabbit.name='초록 슬라임';setArt('rabbit','slime');BEASTS.rabbit.count=14;
BEASTS.boar.name='고블린';setArt('boar','goblin');BEASTS.boar.count=12;
BEASTS.trex.name='화염룡 이그니스';setArt('trex','dragon');

/* ----- 새 몬스터 ----- */
function addMonster(type,kind,stat,drops){BEASTS[type]=stat;DROPS[type]=drops;setArt(type,kind)}
const low=[['meat',.3],['berry',.3],['leaf',.1],['stone',.07],['flower',.05]];
addMonster('mush','mushroom',{name:'독버섯 요괴',lv:2,hp:55,atk:6,xp:22,speed:45,size:18,ring:[280,800],count:10},low);
addMonster('skel','skeleton',{name:'해골 병사',lv:4,hp:130,atk:13,xp:55,speed:60,size:22,ring:[700,1250],count:10},[['meat',.3],['bonebat',.08],['axe',.05],['herb',.1],['feather',.05]]);
addMonster('spider','spider',{name:'독거미',lv:7,hp:240,atk:21,xp:105,speed:100,size:24,ring:[320,1220],count:10,zone:'forest'},[['meat',.4],['herb',.2],['wolftooth',.05],['horn2',.04]]);
addMonster('orc','orc',{name:'오크 전사',lv:8,hp:330,atk:25,xp:135,speed:75,size:27,ring:[500,1220],count:9,zone:'forest'},[['meat',.5],['power',.08],['spear',.06],['wolfcoat',.05],['wolfboot',.05]]);
addMonster('liz','lizard',{name:'리자드맨',lv:12,hp:560,atk:39,xp:290,speed:95,size:29,ring:[320,1220],count:12,zone:'jungle'},[['meat',.6],['blade',.05],['boneboot',.05],['shroom',.1],['amber',.04]]);
addMonster('yeti','yeti',{name:'설인',lv:16,hp:1100,atk:54,xp:580,speed:80,size:34,ring:[320,1220],count:12,zone:'snow'},[['meat',.8],['bigmeat',.15],['power',.1],['wolfhead',.05],['claw',.06]]);
addMonster('golem','golem',{name:'용암 골렘',lv:21,hp:2100,atk:74,xp:1050,speed:45,size:40,ring:[340,1220],count:10,zone:'volcano'},[['bigmeat',.3],['shroom',.2],['scale',.08],['skull',.08],['scaleboot',.07]]);
BEASTS.wolf.count=14;BEASTS.raptor.count=12;BEASTS.saber.count=10;BEASTS.trike.count=9;

/* ----- 나라마다 전설 속 몬스터 하나씩 ----- */
for(const [key,kind,name] of [['korea','dokkaebi','도깨비'],['japan','ghost','원혼 유령'],['china','jiangshi','강시'],['india','naga','나가'],['egypt','mummy','미라'],
  ['greece','minotaur','미노타우로스'],['norway','troll','트롤'],['mexico','calavera','죽음의 춤꾼'],['russia','witch','바바야가'],['usa','zombie','좀비 총잡이']]){
  const lv=parseInt(REGIONS[key].lv,10)+2,R2=Math.round;
  addMonster(key+'_s',kind,{name,lv,hp:R2(1.5*lv*lv+50*lv),atk:R2(3.9*lv),xp:R2(2.8*lv*lv),speed:90,size:34,ring:[320,1220],count:12,zone:key},[['meat',.8],['bigmeat',.15],['herb',.12],['power',.09],['shroom',.08]]);
  BEASTS[key+'_m'].count=14;
}

/* ----- 동굴에는 온갖 몬스터가 섞여 나와요 (5층마다 우두머리) ----- */
CAVE_LINE.splice(0,CAVE_LINE.length,'skel','spider','orc','liz','trex','yeti','golem','saber','raptor','brachio','boar','trike','usa_s','greece_s','wolfking','japan_s','india_s','golem','norway_s','mammoth');

/* ----- 마을 사냥터 새로 채우기 ----- */
delete worlds.town;setMap('town');
