'use strict';
// 세계 원정: 나라 테마 지역 10곳. 높은 지역일수록 짐승도 상점 장비도 강해요
const R=(o)=>Math.round(o);
// [열쇠, 이름, 국기, 레벨, 색, 바닥, 얼룩, 풀, 나무, 날씨, 명소]
const LANDS=[
  ['korea','한국 · 백두대간','🇰🇷',28,'#7fd0a0',['#3f5c34','#1e3020'],['110,150,80','30,60,34','150,110,70'],['#1c3818','#3f6a2c','#86ac54'],'pine','petal','hanok'],
  ['japan','일본 · 벚꽃 골짜기','🇯🇵',34,'#ffa8c8',['#4a5a44','#26302a'],['210,130,160','50,70,46','150,120,100'],['#2a4020','#557040','#9ab070'],'sakura','sakura','torii'],
  ['china','중국 · 용의 죽림','🇨🇳',40,'#ff6b5a',['#44603a','#1c2e1e'],['150,160,90','24,52,30','140,100,60'],['#163418','#2f6a30','#70a848'],'bamboo','leaf','pagoda'],
  ['india','인도 · 코끼리 밀림','🇮🇳',47,'#ffb02a',['#5a5a2c','#2c2a14'],['180,140,60','40,66,30','150,80,50'],['#2c3810','#5c7024','#a8b048'],'banyan','firefly','dome'],
  ['egypt','이집트 · 파라오 사막','🇪🇬',54,'#ffd23f',['#c29a58','#8a6834'],['240,206,130','140,100,50','214,170,100'],null,'palm','sand','pyramid'],
  ['greece','그리스 · 신들의 언덕','🇬🇷',61,'#7fc4ff',['#8a9462','#566040'],['230,226,206','90,110,64','170,150,110'],['#56662c','#8a9a48','#c0c878'],'olive','leaf','temple'],
  ['norway','노르웨이 · 북해 피오르','🇳🇴',68,'#9fe8ff',['#607488','#2e4054'],['220,238,250','40,66,90','130,160,180'],null,'pine','aurora','longship'],
  ['mexico','멕시코 · 태양의 신전','🇲🇽',76,'#8fe05a',['#8a6a3a','#4a3418'],['210,150,80','60,80,30','170,90,50'],['#4a5a18','#7a8a28','#b8b850'],'cactus','firefly','stepped'],
  ['russia','러시아 · 동토의 왕국','🇷🇺',85,'#c8b8ff',['#9aa4b8','#5a627a'],['246,248,255','90,96,130','190,190,220'],null,'birch','snow','onion'],
  ['usa','미국 · 붉은 황야','🇺🇸',95,'#ff8a4a',['#a85a34','#63301c'],['230,140,90','100,48,30','200,120,70'],['#6a5a24','#8a7a34','#b0984c'],'mesa','sand','arch']
];
const AT={}; // 지역별 꾸밈 정보

/* ----- 짐승: 뼈대는 다시 쓰고, 색과 장식을 바꿔요 ----- */
const HEAD={saber:[33,-30],wolf:[29,-27],wolfking:[29,-27],boar:[24,-16],trike:[33,-20],raptor:[32,-37],mammoth:[34,-44],trex:[32,-56],brachio:[41,-70]};
function tinted(base,color,extra,behind){
  const draw=MONSTERS[base]; // 원래 그림을 기억해 둬요
  return (ph,glow)=>{
    draw(ph,glow);
    g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.48;g.fillStyle=color;g.fillRect(-80,-90,160,130);g.restore();
    if(behind){g.save();g.globalCompositeOperation='destination-over';behind(ph);g.restore()}
    if(extra){g.save();g.translate(...HEAD[base]);extra(ph);g.restore()}
  };
}
const spikes=(c,pts)=>{for(const p of pts)horn(p,[-14,-26,14,4],c)};
const DECOR={
  gat(){hide('M-13,-4 Q0,-8 13,-4 Q0,0 -13,-4 Z',[-13,-8,13,0],'#16100c');hide('M-6,-5 L-5,-16 Q0,-18 5,-16 L6,-5 Z',[-6,-18,6,-5],'#1c1410');line(-5,-4,[-2,8],3,10,'#c4361f',1.4)},
  oni(){spikes('#f0e4c0',['M-9,-4 Q-14,-18 -8,-24 Q-7,-14 -2,-7 Z','M5,-7 Q10,-20 17,-22 Q10,-14 11,-4 Z'])},
  dragon(){spikes('#ffe27a',['M-6,-4 Q-16,-18 -26,-18 Q-14,-12 -11,0 Z','M0,-6 Q-2,-22 -14,-28 Q-8,-18 -6,-3 Z']);for(const d of [-1,1])line(8,3,[22,3+d*9],30,-4+d*12,'#ffd23f',1.6)},
  gold(){box(-12,-6,22,6,'#f2bc2a',2);for(const x of [-8,-1,6]){blob(x,-3,1.8,1.8,'#e8243c')}line(2,0,[4,12],1,20,'#f2bc2a',2.4);blob(1,21,2.6,2.6,'#e8243c')},
  nemes(){hide('M-13,8 L-12,-8 Q0,-18 10,-8 L6,-4 L-3,-4 L-4,10 Z',[-13,-18,10,10],'#e8b426',{stripes:'#1f3f8cee'});blob(3,-10,2,2.4,'#2fc0d0')},
  laurel(){for(let i=0;i<8;i++){const a=3.5+i*.3;g.save();g.translate(Math.cos(a)*10,Math.sin(a)*9);g.rotate(a);blob(0,0,1.8,4,i%2?'#9ab83a':'#d8c04a');g.restore()}},
  frost(){spikes('#cfefff',['M-10,-3 Q-22,-12 -20,-28 Q-12,-16 -3,-8 Z','M4,-8 Q8,-26 20,-32 Q14,-18 12,-4 Z'])},
  quetzal(){for(let i=0;i<7;i++){const a=-3.1+i*.3;g.save();g.translate(-2,-3);g.rotate(a);hide('M4,-2 Q20,-5 28,0 Q18,4 4,2 Z',[4,-5,28,4],['#1fae6a','#e8b426','#d8402a'][i%3],{line:.5});g.restore()}},
  crown(){hide('M-10,-3 L-12,-17 L-5,-10 L0,-20 L5,-10 L12,-17 L10,-3 Z',[-12,-20,12,-3],'#f2bc2a');blob(0,-7,2,2,'#3a7ae8')},
  cowboy(){hide('M-18,-3 Q-10,-9 0,-7 Q12,-9 19,-4 Q2,2 -18,-3 Z',[-18,-9,19,2],'#7a4a24');hide('M-9,-7 L-8,-17 Q-4,-14 0,-18 Q4,-14 8,-17 L9,-7 Z',[-9,-18,9,-7],'#8a5a2c');box(-9,-10,18,3,'#3a2010',1)}
};
const tails=ph=>{for(let i=0;i<7;i++){const a=2.55+i*.25+Math.sin(ph+i)*.06;joint([[-20,-4,6],[-20+Math.cos(a)*22,-4+Math.sin(a)*20,11],[-20+Math.cos(a+.18)*44,-4+Math.sin(a+.18)*38,2]],'#f4e6d0')}};
const heads=ph=>{for(const [dx,dy,k] of [[-16,6,0],[8,-6,2]]){const sw=Math.sin(ph+k)*3;joint([[10+dx*.3,-14,13],[22+dx,-36+dy,9],[34+dx+sw,-56+dy,6]],'#5a3a72');hide(`M${28+dx+sw},${-60+dy} Q${40+dx+sw},${-70+dy} ${50+dx+sw},${-56+dy} L${36+dx+sw},${-52+dy} Z`,[28+dx,-70+dy,50+dx,-52+dy],'#6a4a86',{scales:true});blob(40+dx+sw,-61+dy,1.6,1.4,'#ffd23f')}};
// 지역별 [보통 짐승: 뼈대, 이름, 색, 장식], [우두머리: 뼈대, 이름, 색, 장식, 뒤 장식, 크기], 전리품
const FAUNA={
  korea:[['saber','백두산 호랑이','#f07a12'],['wolfking','구미호','#ffe9cf',DECOR.gat,tails,54],['여우구슬','🔮']],
  japan:[['boar','요괴 멧돼지','#7a2a8a',DECOR.oni],['trex','오니 폭룡','#d81e1e',DECOR.oni,null,78],['오니의 뿔','👹']],
  china:[['trike','옥갑 기수','#1fb489'],['brachio','청룡','#1d7ae0',DECOR.dragon,null,76],['청룡의 여의주','🐉']],
  india:[['saber','벵골 호랑이','#e8500a'],['mammoth','코끼리 대왕','#8a8f98',DECOR.gold,null,74],['마하라자의 루비','♦️']],
  egypt:[['wolf','사막 자칼','#171310'],['trex','악어신 소베크','#2a7a3a',DECOR.nemes,null,80],['호루스의 눈','👁️']],
  greece:[['boar','칼리돈 멧돼지','#d8c8a0',DECOR.laurel],['brachio','히드라','#6a3a9a',null,heads,80],['메두사의 비늘','🐍']],
  norway:[['wolf','서리 늑대','#bfe8ff',DECOR.frost],['mammoth','서리 거인 요툰','#4aa8e8',DECOR.frost,null,80],['서리 거인의 심장','🧊']],
  mexico:[['raptor','깃털 랩터','#18a870',DECOR.quetzal],['brachio','케찰코아틀','#20c05a',DECOR.quetzal,null,82],['태양신의 깃','🪶']],
  russia:[['saber','시베리아 백호','#f2f6ff'],['mammoth','차르 매머드','#d8dcf0',DECOR.crown,null,84],['차르의 인장','🔱']],
  usa:[['boar','황야의 들소','#4a2812',DECOR.oni],['trex','황야의 폭군','#c8641e',DECOR.cowboy,null,88],['황금 보안관 별','⭐']]
};

/* ----- 지역 상점 장비: [무기], [두 번째 장비] ----- */
const W_STATS=[175,195,215,240,265,295,325,360,400,450];
const W_PRICE=[6000,8000,10000,13000,16000,20000,25000,31000,38000,48000];
const GOODS={
  korea:[['hwando','환두대도'],['gat','선비의 갓','hat','gat']],
  japan:[['katana','요도 무라마사'],['yoroi','사무라이 갑옷','armor','#8c1f28']],
  china:[['guandao','청룡언월도'],['jade','황제의 옥패','acc','amber']],
  india:[['trishula','시바의 삼지창'],['maharaja','마하라자 예복','armor','#d8791a']],
  egypt:[['khopesh','파라오의 낫검'],['nemes','파라오 두건','hat','nemes']],
  greece:[['olympus','올림포스의 창'],['hermes','헤르메스의 신발','boots','#f2e6b8']],
  norway:[['viking','바이킹 양날도끼'],['vhelm','바이킹 뿔투구','hat','viking']],
  mexico:[['macuahuitl','태양전사의 흑요검'],['sunstone','태양의 돌','acc','heart']],
  russia:[['morningstar','차르의 철퇴'],['ushanka','백곰 털모자','hat','ushanka']],
  usa:[['tomahawk','천둥새 도끼'],['cowboot','개척왕의 장화','boots','#7a4a24']]
};
// 뒤로 갈수록 특수 능력이 붙어요
const POWERS=[
  [{gold:.2},{xp:.15}],[{crit:.1},{guard:.08}],[{steal:.01},{regen:.01}],[{crit:.12},{xp:.2}],[{gold:.4},{guard:.12}],
  [{steal:.015},{regen:.012}],[{crit:.18},{guard:.15}],[{steal:.02},{xp:.3}],[{crit:.22},{guard:.18}],[{crit:.25,steal:.02},{gold:.6,regen:.015}]
];
const PERK_TEXT={crit:v=>`치명타 확률 +${R(v*100)}%`,steal:v=>`공격 시 체력 ${v*100}% 흡수`,guard:v=>`받는 피해 -${R(v*100)}%`,regen:v=>`매초 체력 ${R(v*1000)/10}% 회복`,xp:v=>`경험치 +${R(v*100)}%`,gold:v=>`사냥 돈 +${R(v*100)}%`};

LANDS.forEach(([key,name,icon,lv,color,ground,patch,blade,tree,sky,mark],i)=>{
  const [[nb,nname,ncolor,nextra],[bb,bname,bcolor,bextra,bbehind,bsize],[tname,ticon]]=FAUNA[key];
  const mob=key+'_m',boss=key+'_b',trophy=key+'_t';
  REGIONS[key]={name,icon,lv:`${lv}~${lv+4}`,boss,trophy,color,country:true,x:HOME.x,y:HOME.y-1050};
  AT[key]={ground,patch,blade,tree,sky,mark};
  mood[key]=0;
  const hp=R(1.2*lv*lv+40*lv),atk=R(3.6*lv),xp=R(2.4*lv*lv);
  BEASTS[mob]={name:nname,lv,hp,atk,xp,speed:100,size:BEASTS[nb].size+4,ring:[320,1220],count:20,zone:key,base:nb};
  BEASTS[boss]={name:bname,lv:lv+4,hp:hp*7,atk:R(atk*1.5),xp:xp*8,speed:80,size:bsize,count:1,zone:key,boss:true,base:bb};
  MONSTERS[mob]=tinted(nb,ncolor,nextra);MONSTERS[boss]=tinted(bb,bcolor,bextra,bbehind);
  DROPS[mob]=[['meat',.8],['bigmeat',.1],['herb',.12],['power',.06],['horn2',.04]];
  DROPS[boss]=[['meat',1],['bigmeat',1],['power',.6],['shroom',.6]];
  ITEMS[trophy]=E(tname,'acc',30+i*9,20+i*7,200+i*90,'');ICON[trophy]=ticon;
  // 상점 장비와 ★강화판
  const [[wk,wname],[ok,oname,slot,look]]=GOODS[key];
  const sells=[[wk,wname,'weapon',W_STATS[i],0,0,wk,W_PRICE[i],POWERS[i][0]],
    [ok,oname,slot,20+i*8,40+i*14,350+i*150,look,R(W_PRICE[i]*.8),POWERS[i][1]]];
  for(const [k0,n,type,a,d,h,lk,price,perks] of sells)for(const star of [false,true]){
    const k=star?k0+'_x':k0,up=v=>R(v*(star?1.25:1));
    ITEMS[k]=E((star?'★ ':'')+n,type,up(a),up(d),up(h),type==='armor'||type==='boots'?lk:k0);
    PERK[k]=perks;
    SHOP[k]={price:R(price*(star?1.3:1)),zone:key,star,power:Object.entries(perks).map(([p,v])=>PERK_TEXT[p](v)).join(' · ')};
    if(type==='hat'){ART[k]=lk;ICON[k0]={gat:'🎩',nemes:'👳',viking:'🪖',ushanka:'🧢'}[lk]}
    if(type==='acc'){ART[k]=lk;ICON[k]=star?'🌟':'📿'}
    if(type==='weapon')ICON[k0]='⚔️';
    if(k0==='hermes')SPEED[k]=up(34);
    if(k0==='cowboot')SPEED[k]=up(48);
  }
});

/* ----- 무기 그림 ----- */
const blade=(pts,c)=>poly(pts,c);
Object.assign(WEAPON_ART,{
  hwando(){haft(-10,'#3a2014',5);oval(0,8,5,5,'#e8b426');blob(0,8,2,2,'#5a3a10');blade([[-3.5,-12],[-4,-58],[0,-68],[3.5,-58],[3.5,-12]],'#cfd6de');vein([[0,-14],[0,-58]],'#7a8490');stick(-8,-13,16,3.5,'#e8b426')},
  katana(){haft(-12,'#141018',4.6);lash(-4);lash(2);g.beginPath();g.moveTo(-2.5,-13);g.quadraticCurveTo(-4,-44,9,-70);g.quadraticCurveTo(5,-44,3.5,-13);g.closePath();g.fillStyle='#e8eef4';g.fill();edge();vein([[1,-15],[1,-40],[6,-60]],'#c4243c',1);oval(0,-12,6,3,'#2a2024')},
  guandao(){haft(-42,'#8c1f20',5);blade([[-3,-42],[-6,-60],[2,-78],[18,-82],[10,-72],[15,-62],[6,-52],[4,-42]],'#d5e2ea');vein([[0,-46],[2,-64],[10,-76]],'#1fb489',2);oval(0,-41,5,4,'#e8b426');for(const x of [-6,-2,2])vein([[0,-39],[x-3,-29]],'#e8243c',1.4)},
  trishula(){haft(-46,'#7a5a2a',5);oval(0,-44,6,3.5,'#e8b426');blade([[-2,-46],[-3,-68],[0,-82],[3,-68],[2,-46]],'#f2c94a');for(const s of [-1,1])blade([[s*2,-46],[s*15,-52],[s*16,-66],[s*11,-76],[s*11,-62],[s*8,-55],[s*2,-52]],'#f2c94a');blob(0,-52,2.6,2.6,'#e8243c')},
  khopesh(){haft(-16,'#4a2c14',5);g.beginPath();g.moveTo(-3,-16);g.lineTo(-3,-38);g.quadraticCurveTo(-20,-56,-2,-70);g.quadraticCurveTo(16,-70,16,-52);g.quadraticCurveTo(8,-66,-1,-60);g.quadraticCurveTo(-8,-50,3,-38);g.lineTo(3,-16);g.closePath();g.fillStyle='#e8b426';g.fill();edge();vein([[0,-20],[0,-38],[-8,-52]],'#1f6fb0',2)},
  olympus(){haft(-52,'#d8d2c0',4.6);lash(-20);blade([[-8,-52],[0,-84],[8,-52],[0,-58]],'#ffe27a');for(const s of [-1,1])blade([[s*3,-54],[s*16,-62],[s*10,-52],[s*15,-46],[s*4,-48]],'#fff6d0');glint(0,-62,13,'255,240,150')},
  viking(){haft(-48,'#5a3a1c',5.4);lash(-8);for(const s of [-1,1])blade([[s*2,-56],[s*19,-68],[s*24,-50],[s*19,-34],[s*2,-44]],'#aebdca');for(const s of [-1,1])vein([[s*19,-64],[s*21,-50],[s*17,-38]],'#eef8ff',1.6);oval(0,-50,4,4,'#7fd8ff');blade([[-3,-56],[0,-66],[3,-56]],'#aebdca')},
  macuahuitl(){haft(-12,'#6b3a1a',5);blade([[-6,-12],[-9,-66],[0,-72],[9,-66],[6,-12]],'#9a5a2a');for(let y=-64;y<-16;y+=10)for(const s of [-1,1])blade([[s*7.6,y],[s*15,y+3],[s*7.6,y+8]],'#221a2a');oval(0,-40,4,4,'#ffd23f');vein([[0,-64],[0,-48]],'#18a870',2)},
  morningstar(){haft(-40,'#3a2a20',5.6);lash(-6);for(let i=0;i<10;i++){const a=i*.628;tri(Math.cos(a)*11,-52+Math.sin(a)*11,Math.cos(a)*11,Math.sin(a)*11,3,'#dfe4ee')}oval(0,-52,13,13,'#6a7288');oval(-4,-56,4,4,'#c8d0e0');blob(0,-52,3,3,'#e8243c')},
  tomahawk(){haft(-50,'#8a5a2c',4.6);lash(-44);blade([[2,-56],[18,-66],[22,-52],[18,-38],[2,-46]],'#c8d4e0');blade([[-2,-54],[-16,-50],[-2,-46]],'#7a4a24');for(const [y,c] of [[-36,'#e8243c'],[-30,'#1f8ae0'],[-24,'#f4f0e0']])blade([[-2,y],[-14,y+10],[-3,y+5]],c);glint(14,-52,14,'150,210,255')}
});
for(const [wk] of Object.values(GOODS).map(g=>g[0]))WEAPON_ART[wk+'_x']=()=>{WEAPON_ART[wk]();for(const y of [-24,-44,-62])glint(Math.sin(time*5+y)*9,y,6,'255,215,80')};

/* ----- 머리에 쓰는 장비 그림 ----- */
const hatBefore=hatArt;
hatArt=k=>{
  if(k==='gat'){oval(0,-30,28,6,'#171210');poly([[-12,-32],[-10,-50],[10,-50],[12,-32]],'#1d1613');vein([[-18,-28],[-8,-6],[2,-4]],'#e8b426',1.6)}
  else if(k==='nemes'){poly([[-20,-6],[-18,-34],[-8,-44],[8,-44],[18,-34],[20,-6],[11,-10],[10,-28],[-10,-28],[-11,-10]],'#f2bc2a');for(const x of [-17,-13,13,17])vein([[x,-34],[x,-12]],'#1f3f8c',2.4);oval(0,-44,3,5,'#2fc0d0')}
  else if(k==='viking'){poly([[-17,-24],[-15,-38],[0,-46],[15,-38],[17,-24]],'#9aa8b8');for(const s of [-1,1])poly([[s*14,-32],[s*30,-40],[s*28,-56],[s*22,-43],[s*13,-39]],'#f2e8d0');stick(-17,-27,34,5,'#7a5a2a')}
  else if(k==='ushanka'){poly([[-18,-24],[-17,-42],[0,-48],[17,-42],[18,-24]],'#f0f2f8');for(const s of [-1,1])oval(s*16,-18,6,11,'#dfe2ee');stick(-18,-30,36,7,'#e4e7f2');oval(0,-34,3.4,3.4,'#e8243c')}
  else hatBefore(k);
};

/* ----- 나라별 나무와 명소 ----- */
const decoBefore=paintDeco;
paintDeco=(d,area,far,big,v)=>{
  const a=AT[area];if(!a)return decoBefore(d,area,far,big,v);
  const s=d.s,t=a.tree;
  const clump=(x,y,rx,ry,cols,n)=>{for(let i=0;i<n;i++){const an=rnd(0,7),r=Math.sqrt(Math.random());blob(x+Math.cos(an)*r*rx,y+Math.sin(an)*r*ry,rnd(2.5,5),rnd(1.8,3.6),cols[i%cols.length])}};
  if(d.k==='rock'){const c={egypt:'#b89258',usa:'#a4502c',norway:'#5a6a7c',russia:'#aab2c6',greece:'#d8d4c8'}[area]||'#76726a';
    return poly([[-19*s,8*s],[-13*s,-9*s],[-1*s,-16*s],[14*s,-8*s],[20*s,8*s],[4*s,12*s]],c)}
  if(d.k==='grass'){
    if(!a.blade){const c={egypt:'#d8b878',norway:'#d8ecf8',russia:'#eef2fc'}[area];return oval(0,0,9*s,3.6*s,c)}
    for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*3,0);g.quadraticCurveTo(i*5,-9*s,i*9,-(15-Math.abs(i)*3)*s);g.lineWidth=3;g.strokeStyle=a.blade[i&1];g.stroke()}
    return;
  }
  if(t==='sakura'||t==='olive'||t==='banyan'){
    stick(-5*s,-30*s,10*s,31*s,t==='olive'?'#7a6a50':'#4a2e22');
    if(t==='banyan')for(const x of [-24,-15,14,23])stick(x*s,-30*s,2.6*s,30*s,'#5a3c26');
    const cols={sakura:['#ffb8d0','#f48ab0','#ffd8e6','#e06a96'],olive:['#7a8a50','#94a466','#5a6a38'],banyan:['#2c5a26','#46782c','#1a3c18']}[t];
    for(const [x,y,r] of [[-18,-38,18],[18,-38,18],[0,-56,22],[0,-38,20]])oval(x*s,y*s,r*s,r*.8*s,cols[1]);
    clump(0,-44*s,34*s,28*s,cols,160);
  }else if(t==='bamboo'){
    for(const [x,h] of [[-14,56],[-2,72],[11,62]]){stick((x-2.5)*s,-h*s,5*s,h*s,'#5a9a3a');for(let y=12;y<h;y+=14)stick((x-3.5)*s,-y*s,7*s,2*s,'#3a6a24');
      for(const [dx,dy] of [[-13,2],[13,-4],[-9,-10],[10,8]])poly([[x*s,(-h+6)*s],[(x+dx)*s,(-h+dy)*s],[(x+dx*.5)*s,(-h+dy+6)*s]],'#3f7a2c')}
  }else if(t==='cactus'){
    stick(-7*s,-52*s,14*s,53*s,'#3f7a44');stick(-24*s,-36*s,9*s,20*s,'#3f7a44');stick(-18*s,-22*s,12*s,8*s,'#3f7a44');stick(15*s,-44*s,9*s,22*s,'#3f7a44');stick(6*s,-30*s,12*s,8*s,'#3f7a44');
    for(const x of [-3,3])vein([[x*s,-49*s],[x*s,-2*s]],'#2a5a30',1.4);oval(0,-54*s,5*s,3*s,'#ff5a8a');
  }else if(t==='birch'){
    stick(-4*s,-58*s,8*s,59*s,'#e8e6e0');for(const y of [-50,-38,-27,-14])stick(-4*s,y*s,5*s,2.4*s,'#3a3632');
    for(const [x,y] of [[-14,-44],[13,-52],[-9,-62],[10,-34]]){vein([[0,y*s+8*s],[x*s,y*s]],'#8a8680',2.2);clump(x*s,y*s,11*s,8*s,['#c8d4e8','#f4f7ff','#a8b4cc'],20)}
  }else if(t==='palm')decoBefore(d,'town',700,true,v);
  else if(t==='mesa'){
    if(v)return decoBefore(d,'volcano',1200,big,v);
    poly([[-26*s,2],[-18*s,-34*s],[-14*s,-46*s],[12*s,-46*s],[18*s,-32*s],[27*s,2]],'#b0542c');for(const y of [-12,-25,-38])vein([[-21*s,y*s],[20*s,y*s]],'#e8a060',2.4);
  }else decoBefore(d,area==='norway'?'snow':'forest',far,big,v);
};
const MARKS={
  hanok(){stick(-46,-34,92,36,'#e8dcc0');for(const x of [-44,-18,12,38])stick(x,-34,6,36,'#8c3a24');stick(-12,-24,24,26,'#5a3a20');
    poly([[-68,-30],[-46,-44],[-30,-62],[30,-62],[46,-44],[68,-30],[30,-38],[-30,-38]],'#3a4450');vein([[-32,-61],[32,-61]],'#8a96a4',4);for(let x=-36;x<=36;x+=12)vein([[x,-58],[x*1.3,-40]],'#22282e',2)},
  torii(){for(const x of [-34,28])stick(x,-74,8,76,'#d8341e');stick(-46,-62,92,7,'#d8341e');poly([[-58,-84],[-50,-74],[50,-74],[58,-84],[30,-80],[-30,-80]],'#1c1418');stick(-5,-74,10,13,'#f2c94a')},
  pagoda(){for(let i=0;i<4;i++){const w=42-i*8,y=-i*27;stick(-w*.6,y-22,w*1.2,24,'#a82a20');blob(0,y-8,5,8,'#ffd23f');poly([[-w-8,y-20],[-w*.6,y-30],[w*.6,y-30],[w+8,y-20],[w*.5,y-25],[-w*.5,y-25]],'#1f7a52')}stick(-2,-122,4,16,'#e8b426')},
  dome(){stick(-44,-38,88,40,'#f4ecdc');for(const x of [-52,46]){stick(x,-70,7,72,'#f4ecdc');oval(x+3.5,-72,7,9,'#e8d8b0')}poly([[-27,-38],[-31,-58],[-16,-76],[0,-90],[16,-76],[31,-58],[27,-38]],'#fff8ea');stick(-1.5,-102,3,13,'#e8b426');g.beginPath();g.moveTo(-13,2);g.quadraticCurveTo(-13,-30,0,-34);g.quadraticCurveTo(13,-30,13,2);g.fillStyle='#5a3a28';g.fill();edge()},
  pyramid(){poly([[-86,4],[0,-108],[18,4]],'#e0b862');poly([[0,-108],[86,4],[18,4]],'#a8823c');for(let y=-84;y<0;y+=16){const w=(108+y)*.77;vein([[-w,y],[w*.3+3,y+3]],'#00000033',1.5)}poly([[-10,-95],[0,-108],[9,-96]],'#ffe27a')},
  temple(){stick(-62,-6,124,10,'#e8e4d8');for(let x=-52;x<=42;x+=23){stick(x,-62,11,58,'#f4f1e8');for(const k of [3,7])vein([[x+k,-58],[x+k,-8]],'#c8c2b0',1)}stick(-60,-72,120,11,'#dcd6c6');poly([[-64,-72],[0,-100],[64,-72]],'#ece8dc');blob(0,-82,6,6,'#c8a850')},
  longship(){poly([[-70,-18],[-50,8],[48,8],[72,-22],[52,-14],[-52,-12]],'#7a4a24');vein([[-56,-3],[58,-3]],'#3a2010',2);for(let x=-40;x<=40;x+=20){oval(x,-10,8,8,'#c4361f');blob(x,-10,2.6,2.6,'#e8b426')}stick(-2,-94,4,82,'#5a3a1c');poly([[-34,-86],[34,-86],[28,-38],[-28,-38]],'#f0ead8');for(const x of [-20,0,20])poly([[x-5,-86],[x+5,-86],[x+4,-38],[x-4,-38]],'#b82a24');poly([[70,-22],[80,-48],[68,-44],[62,-20]],'#8a5a2c')},
  stepped(){for(let i=0;i<5;i++){const w=76-i*13;stick(-w,-i*19-14,w*2,19,i%2?'#b09a70':'#9a845c')}stick(-16,-118,32,24,'#8a7450');stick(-7,-110,14,16,'#2a1c10');poly([[-13,4],[-8,-94],[8,-94],[13,4]],'#c8b488');for(let y=-86;y<0;y+=9)vein([[-11,y],[11,y]],'#6a5434',1.4)},
  onion(){for(const [x,h,c,c2] of [[-38,52,'#2f6fd0','#f4f0e0'],[38,56,'#2a9a5a','#ffd23f'],[0,82,'#c4361f','#ffd23f']]){stick(x-13,-h,26,h+2,'#d8cfc0');stick(x-4,-h+14,8,13,'#3a2a3a');
    g.beginPath();g.moveTo(x-13,-h);g.bezierCurveTo(x-28,-h-18,x-4,-h-24,x,-h-40);g.bezierCurveTo(x+4,-h-24,x+28,-h-18,x+13,-h);g.closePath();g.fillStyle=c;g.fill();edge();for(const k of [-7,0,7])vein([[x+k*1.6,-h-4],[x+k,-h-19],[x,-h-37]],c2,1.6);stick(x-1,-h-50,2,10,'#e8b426')}},
  arch(){poly([[-72,4],[-66,-62],[-42,-92],[0,-102],[42,-92],[66,-62],[72,4],[42,4],[38,-46],[20,-66],[-20,-66],[-38,-46],[-42,4]],'#c0603a');for(const y of [-20,-40])vein([[-68,y],[-42,y]],'#e8a878',2.5),vein([[42,y],[68,y]],'#e8a878',2.5);vein([[-40,-86],[40,-86]],'#e8a878',2.5)}
};
const MARK_AT=[[-250,-90,1.15],[260,-60,1],[-290,330,.85],[300,350,.9],[-190,-520,.9]];
const landmarkList=()=>{const a=AT[map];return !a?[]:MARK_AT.map(([dx,dy,s])=>[HOME.y+dy,()=>{const x=HOME.x+dx,y=HOME.y+dy;shadow(x,y+4,74*s);g.save();g.translate(x,y);g.scale(s,s);ink=1.6;MARKS[a.mark]();ink=2;g.restore()}])};

/* ----- 날씨 ----- */
function countryWeather(){
  const wrap=(n,m)=>((n%m)+m)%m;
  for(const [key,a] of Object.entries(AT)){
    const m=mood[key];if(!(m>.05))continue;
    if(a.sky==='sakura'||a.sky==='petal'||a.sky==='leaf'){
      const cols=a.sky==='sakura'?['#ffb8d0','#ffd8e6']:a.sky==='petal'?['#ffffff','#ffc8d8']:['#b8d058','#d8a848'];
      for(let i=0;i<(a.sky==='sakura'?60:26);i++){const x=wrap(i*97+time*(30+i%5*12)+Math.sin(time*2+i)*24,vw),y=wrap(i*139+time*(34+i%4*14),vh);
        g.save();g.translate(x,y);g.rotate(time*2+i);g.globalAlpha=m*.9;blob(0,0,4.2,2.2,cols[i&1]);g.restore()}
    }else if(a.sky==='sand'){g.fillStyle=`rgba(230,170,90,${.12*m})`;g.fillRect(0,0,vw,vh);g.strokeStyle=`rgba(255,226,160,${.4*m})`;g.lineWidth=1.2;g.beginPath();
      for(let i=0;i<60;i++){const x=wrap(i*131+time*(260+i%6*50),vw+80)-40,y=wrap(i*89+Math.sin(time+i)*12,vh);g.moveTo(x,y);g.lineTo(x+16,y+2)}g.stroke()}
    else if(a.sky==='snow'){for(let i=0;i<120;i++){const x=wrap(i*83+time*(55+i%7*14),vw),y=wrap(i*131+time*(60+i%5*22),vh),r=1+i%3;blob(x,y,r,r,`rgba(255,255,255,${.85*m})`)}}
    else if(a.sky==='firefly'){for(let i=0;i<30;i++){const x=wrap(i*157+Math.sin(time*.7+i)*60,vw),y=wrap(i*113+Math.cos(time*.9+i*2)*50,vh),al=m*Math.max(0,Math.sin(time*2+i*1.7));blob(x,y,6,6,`rgba(255,214,90,${al*.2})`);blob(x,y,2,2,`rgba(255,236,150,${al})`)}}
    else if(a.sky==='aurora'){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const gr=g.createLinearGradient(0,0,0,vh*.45);gr.addColorStop(0,`rgba(${['80,255,170','80,200,255','180,110,255'][i]},${.2*m})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.moveTo(0,0);for(let x=0;x<=vw+40;x+=40)g.lineTo(x,vh*(.16+i*.08)+Math.sin(x*.012+time*(.5+i*.2)+i*2)*38);g.lineTo(vw+40,0);g.fill()}g.restore();
      for(let i=0;i<40;i++){const x=wrap(i*83+time*20,vw),y=wrap(i*131+time*(40+i%5*14),vh);blob(x,y,1.6,1.6,`rgba(230,245,255,${.8*m})`)}}
  }
}
