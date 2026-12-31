// 유닛마다 다른 공격 모션 (그림에 맞춰 골랐어요)
(function(g){
const GROUP={
  fire:'화유병,화공대,화전차,왕흘,전단',
  axe:'사마착,진시황,촉자,늑대 사냥꾼,저자의 백정,율복,악양,위 무후,한나라 부병',
  sword:'진나라 보졸,진나라 밀정,돌격 검사,감무,상앙,왕분,백기,몽오,초나라 민병,강남 자객,강남 검객,심윤술,당매,소양,초 장왕,제나라 민병,직하 문객,기격 검사,호위 문객,의협 문객,제 위왕,호복 검사,백부장,모수,인상여,조괄,평원군,방난,연나라 민병,진무양,연나라 자객,극신,역수의 검객,태자 단,소진,형가,연 소왕,견습 무졸,위무졸,공손연,태자 신,신릉군,위 문후,한나라 보졸,한나라 검병,섭정,단규,횡양군 성,한 소후',
  spear:'진나라 장창병,극병,이신,창기병,몽염,왕전,초나라 수병,투망병,장교,초나라 전차병,자문,항연,성문 창병,전분,전차 창병,광장,사마양저,변방 수비병,기수,호복 기병,돌격 전차,호첩,이목,조 무령왕,요동 돌기,기겁,악간,진개,악의,위나라 징집병,위나라 극병,위나라 철기,중갑 무졸,용가,무졸 백부장,방연,오기,포연,공중붕,한 경후,한 애후',
  smash:'흑갑 방패병,중갑 방패수,저리질,장한,나루 수비병,등나무 방패병,초나라 갑사,전투 코끼리,경양,굴개,방패 검병,중갑 보병,달자,전영,전기,조나라 목동,진군 고수,방패 기병,중갑 기병,비의,악승,염파,역수 수비병,장성 방패병,고점리,번어기,장거,자지,소공 석,이문 수문병,주해,위나라 방패병,진비,공숙좌,단간목,위 혜왕,관문 수비병,당계 대장장이,한나라 방패병,풍정,의양 수비대,한궐,한 선혜왕',
  arrow:'화시병,진나라 척후,쇠뇌 방진,위염,어부 궁수,양유기,제나라 궁병,매 사냥꾼,제나라 신궁,호복 궁수,척후 기병,대군 궁기,조나라 명궁,사마상,조사,요동 궁수,하서 궁수,한나라 궁병,견습 노수,강노수,경노 사수,시력 강노수,정국,한비',
  shot:'',
  bomb:'',
  bite:'사냥개,전투견',
  claw:'화우 돌격대',
  sting:'',
  water:'초나라 무녀,영윤의 서기,잠수병,태사 점술가,수공대,굴원,투월초,춘신군,손숙오',
  ice:'',
  tentacle:'',
  ghost:'',
  fireball:'사마조,이사',
  holy:'약초꾼,의원,편작,추기,안영,풍환,맹상군,관중,방사 노생,전광,국무,소대,추연,곽외,위나라 서기,후영,서문표,적황,혜시,이회,엄중자,장개지,장평,장량,신불해',
  leaf:''
};
const MOTION={};for(const [k,v] of Object.entries(GROUP))for(const n of v.split(','))MOTION[n]=k;
const RANGED=['fire','arrow','shot','water','ice','fireball','holy','leaf'];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rand=(a,b)=>a+Math.random()*(b-a);
// 효과음: 공격 종류마다 하나 (The Battle for Wesnoth 효과음). 🔇를 누르면 같이 꺼져요
const AC=g.AudioContext||g.webkitAudioContext,SOUNDS=[...Object.keys(GROUP),'cast_fire','cast_water','cast_light','cast_nature'],buffers={},played=[];
let audio=null;
function unlock(){ // 휴대폰은 화면을 한 번 눌러야 소리를 틀 수 있어요
  if(!AC)return;
  if(!audio){audio=new AC();for(const n of SOUNDS)fetch(`sfx/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(b=>buffers[n]=b).catch(()=>{})}
  if(audio.state==='suspended')audio.resume();
}
document.addEventListener('pointerdown',unlock,true);
function sfx(name,delay=0){
  name={cast_yan:'cast_nature',cast_wei:'cast_light',cast_han:'cast_water'}[name]||name;
  if((typeof muted!=='undefined'&&muted)||document.hidden||!audio||!buffers[name])return;
  const s=audio.createBufferSource(),v=audio.createGain();s.buffer=buffers[name];v.gain.value=g.SFXVOL??.8;s.connect(v).connect(audio.destination);s.start(audio.currentTime+delay/1000);played.push(name);
}
g.sfx=sfx;g.SFX={buffers,played,names:SOUNDS};
// 화면의 (x,y)를 가운데로 하는 효과 조각 하나
function bit(x,y,w,h,html,frames,opt,css=''){
  const d=document.createElement('div');d.className='mfx';d.style.cssText=`left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px;${css}`;d.innerHTML=html;document.body.append(d);
  const o=Object.assign({fill:'both'},opt);d.animate(frames,o);setTimeout(()=>d.remove(),(o.delay||0)+o.duration+30);return d}
const svg=(body,vb='0 0 100 100')=>`<svg viewBox="${vb}" width="100%" height="100%" overflow="visible">${body}</svg>`;
const dot=(c)=>`border-radius:50%;background:radial-gradient(circle,#fff 0,${c} 45%,transparent 72%)`;
const T=(x,y,r=0,s=1)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
// 빛줄기처럼 튀는 불꽃
function sparks(x,y,color,n=10,far=55){for(let i=0;i<n*1.6;i++){const a=rand(0,6.28),d=rand(far*.5,far*1.35),deg=a*180/Math.PI,len=rand(10,26),c=Math.cos(a),q=Math.sin(a);
  bit(x,y,len,rand(1.6,3.2),'',[{transform:T(c*6,q*6,deg,.6),opacity:1},{transform:T(c*d*.75,q*d*.75,deg,1),opacity:1,offset:.55},{transform:T(c*d,q*d+rand(8,26),deg,.15),opacity:0}],
    {duration:rand(300,520),easing:'cubic-bezier(.1,.7,.3,1)'},`border-radius:2px;background:linear-gradient(90deg,transparent,${color} 45%,#fff);box-shadow:0 0 6px ${color};mix-blend-mode:screen`)}}
// 맞는 순간: 번쩍임 + 충격파 + 불꽃
function impact(x,y,color,size=150){
  bit(x,y,size,size,'',[{transform:'scale(.15)',opacity:1},{transform:'scale(.9)',opacity:.9,offset:.3},{transform:'scale(1.2)',opacity:0}],{duration:320,easing:'ease-out'},
    `border-radius:50%;background:radial-gradient(circle,#fff 0,#fff8 12%,${color} 30%,transparent 66%);mix-blend-mode:screen`);
  bit(x,y,size*1.7,7,'',[{transform:'scaleX(.1)',opacity:1},{transform:'scaleX(1)',opacity:0}],{duration:300,easing:'ease-out'},`border-radius:50%;background:radial-gradient(closest-side,#fff,${color} 45%,transparent);mix-blend-mode:screen`);
  [0,80].forEach((delay,i)=>bit(x,y,size,size,'',[{transform:'scale(.2)',opacity:0},{opacity:.95,offset:.1},{transform:`scale(${1.15+i*.3})`,opacity:0}],{duration:420,delay,easing:'cubic-bezier(.1,.7,.3,1)'},
    `border-radius:50%;border:${3-i}px solid ${color};box-shadow:0 0 14px ${color},inset 0 0 14px ${color}`));
  sparks(x,y,color,12,size*.5)}
// 끝이 뾰족한 검광
const slash=(x,y,rot,color,len=190,delay=0)=>bit(x,y,len,34,svg(`<path d="M0 17Q100 2 200 17Q100 32 0 17Z" fill="${color}" opacity=".55"/><path d="M14 17Q100 11 186 17Q100 23 14 17Z" fill="#fff"/>`,'0 0 200 34'),
  [{transform:`rotate(${rot}deg) translateX(${-len*.3}px) scale(.1,.6)`,opacity:0},{transform:`rotate(${rot}deg) scale(1.05,1)`,opacity:1,offset:.3},{transform:`rotate(${rot}deg) translateX(${len*.12}px) scale(1.2,.1)`,opacity:0}],
  {duration:320,delay,easing:'ease-out'},`filter:drop-shadow(0 0 6px ${color}) drop-shadow(0 0 14px ${color})`);
// 바닥이 갈라지는 금
const crack=(x,y,color)=>bit(x,y,190,90,svg(['M95 45L70 38 52 48 30 34 4 40','M95 45L120 34 138 44 160 28 188 32','M95 45L84 62 62 66 48 84','M95 45L112 60 134 62 150 82','M95 45L92 22 104 4']
  .map(d=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linejoin="bevel"/><path d="${d}" fill="none" stroke="#fff" stroke-width="1.6"/>`).join(''),'0 0 190 90'),
  [{transform:'scale(.2)',opacity:1},{transform:'scale(1)',opacity:1,offset:.25},{transform:'scale(1.04)',opacity:0}],{duration:620,easing:'ease-out'},`filter:drop-shadow(0 0 6px ${color})`);
// 튀어 오르는 돌조각
function debris(x,y,n=10){for(let i=0;i<n;i++){const dx=rand(-80,80),up=rand(25,75),s=rand(6,13);
  bit(x,y,s,s,'',[{transform:T(0,0,0),opacity:1},{transform:T(dx*.6,-up,rand(90,200)),opacity:1,offset:.45},{transform:T(dx,rand(5,35),rand(200,420),.6),opacity:0}],{duration:rand(420,600),easing:'ease-out'},
    'background:linear-gradient(135deg,#c9b08a,#4a3826);clip-path:polygon(20% 0,100% 25%,75% 100%,0 70%)')}}

// 멀리서 쏘는 공격: 맞는 순간에 끝나요
const shoot={
  async fire(a,b){ // 입에서 불 뿜기
    const dx=b[0]-a[0],dy=b[1]-a[1];
    for(let i=0;i<46;i++){const s=rand(20,44),sp=rand(-26,26);
      bit(a[0],a[1],s,s,'',[{transform:T(0,0,0,.3),opacity:1},{transform:T(dx*.55+sp*.5,dy*.55,0,1),opacity:1,offset:.55},{transform:T(dx+sp,dy+rand(-20,20),0,1.7),opacity:0}],
        {duration:380,delay:i*9,easing:'ease-out'},`border-radius:50%;mix-blend-mode:screen;background:radial-gradient(circle,#fff6b0 0,${i%3?'#ff8a1e':'#e8340c'} 45%,transparent 70%)`)}
    await wait(380);sparks(b[0],b[1],'#ff9a2a',14,70)},
  async arrow(a,b){const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
    for(let i=0;i<3;i++){const o=(i-1)*14;bit(a[0],a[1],56,12,svg('<path d="M0 6H46" stroke="#e9d3a0" stroke-width="3"/><path d="M40 0L56 6L40 12Z" fill="#fff"/><path d="M0 0L10 6L0 12" fill="none" stroke="#d0503a" stroke-width="3"/>','0 0 56 12'),
      [{transform:T(o,0,ang),opacity:1},{transform:T(b[0]-a[0]+o*.4,b[1]-a[1],ang),opacity:1,offset:.92},{opacity:0,transform:T(b[0]-a[0]+o*.4,b[1]-a[1],ang)}],{duration:240,delay:i*90,easing:'linear'})}
    await wait(400);sparks(b[0],b[1],'#ffe6a8',8,40)},
  async shot(a,b){sparks(a[0],a[1],'#ffd060',12,36);
    bit(a[0],a[1],20,20,'',[{transform:T(0,0)},{transform:T(b[0]-a[0],b[1]-a[1])}],{duration:150},dot('#ffb020')+';box-shadow:0 0 14px 5px #ffcc55');
    await wait(150);sparks(b[0],b[1],'#ffb040',16,65)},
  fireball:(a,b)=>orb(a,b,'#ff6a1e',46),
  async water(a,b){const dx=b[0]-a[0],dy=b[1]-a[1];
    for(let i=0;i<34;i++){const s=rand(12,24),w=Math.sin(i*.7)*14;
      bit(a[0],a[1],s,s,'',[{transform:T(0,0),opacity:1},{transform:T(dx/2+w,dy/2),opacity:1},{transform:T(dx+w*.3,dy),opacity:.3}],{duration:300,delay:i*8},`border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#4ab8ff 45%,#1560c0aa 70%,transparent)`)}
    await wait(330);sparks(b[0],b[1],'#7ad0ff',16,75)},
  async ice(a,b){const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
    for(let i=0;i<7;i++){const o=rand(-22,22);bit(a[0],a[1],44,16,svg('<path d="M0 8L22 0L44 8L22 16Z" fill="#dff6ff" stroke="#5ac0ff" stroke-width="2"/>','0 0 44 16'),
      [{transform:T(o,o*.4,ang,.6),opacity:1},{transform:T(b[0]-a[0]+o*.5,b[1]-a[1]+o*.3,ang,1.1),opacity:1}],{duration:230,delay:i*40,fill:'none'})}
    await wait(380);bit(b[0],b[1],110,110,svg('<g stroke="#cdf2ff" stroke-width="5" fill="none"><path d="M50 2V98M2 50H98M16 16L84 84M84 16L16 84"/></g>'),
      [{transform:'scale(.2) rotate(0)',opacity:1},{transform:'scale(1) rotate(30deg)',opacity:1,offset:.5},{transform:'scale(1.15) rotate(35deg)',opacity:0}],{duration:450},'filter:drop-shadow(0 0 8px #4ac0ff)')},
  async holy(a,b){ // 하늘에서 내리꽂히는 빛
    bit(a[0],a[1],90,90,'',[{transform:'scale(.2)',opacity:1},{transform:'scale(1)',opacity:0}],{duration:300},dot('#ffe070'));await wait(170);
    bit(b[0],b[1]-150,56,340,'',[{transform:'scaleX(.1)',opacity:0},{transform:'scaleX(1)',opacity:1,offset:.3},{transform:'scaleX(.3)',opacity:0}],{duration:460},'background:linear-gradient(90deg,transparent,#ffe680,#fff,#ffe680,transparent);mix-blend-mode:screen');
    await wait(150);sparks(b[0],b[1],'#ffe680',16,70)},
  async leaf(a,b){const dx=b[0]-a[0],dy=b[1]-a[1];
    for(let i=0;i<20;i++){const s=rand(-55,55);bit(a[0],a[1],22,14,svg('<path d="M0 7Q11 -4 22 7Q11 18 0 7Z" fill="#8ee060" stroke="#2c6a20"/>','0 0 22 14'),
      [{transform:T(0,0,0),opacity:1},{transform:T(dx/2+s,dy/2,360),opacity:1},{transform:T(dx+s*.15,dy+s*.15,720),opacity:1}],{duration:330,delay:i*14,fill:'none'})}
    await wait(500);sparks(b[0],b[1],'#a8ff70',14,60)}
};
async function orb(a,b,c,s){const dx=b[0]-a[0],dy=b[1]-a[1];
  for(let i=0;i<7;i++)bit(a[0],a[1],s-i*5,s-i*5,'',[{transform:T(0,0),opacity:1-i*.13},{transform:T(dx,dy),opacity:1-i*.13}],{duration:300,delay:i*24,easing:'ease-in',fill:'none'},dot(c)+`;box-shadow:0 0 ${18-i*2}px ${c}`);
  await wait(310);sparks(b[0],b[1],c,18,75)}

// 가까이서 싸우는 공격: 카드가 몸통으로 들이받고 바로 물러나요
const HIT={axe:'#ff8a40',sword:'#bfe2ff',spear:'#ffd680',smash:'#ffc466',bite:'#ff3030',claw:'#ff5030',sting:'#b8f040',tentacle:'#70c8ff',ghost:'#80ffd0',bomb:'#ff6a20'};
async function slam(kind,el,from,to,h){
  const dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,go=Math.max(h*.3,len-h*.72),tilt=ux<-.05?-7:7,color=HIT[kind]||'#ffd680';
  const at=(d,r,sc)=>({translate:`${ux*d}px ${uy*d}px`,rotate:r+'deg',scale:String(sc)});
  if(el)el.animate([at(0,0,1),{...at(-h*.2,-tilt,1.06),offset:.34,easing:'cubic-bezier(.7,0,1,1)'},{...at(go,tilt,1.08),offset:.56},{...at(go*.82,tilt*.4,1.02),offset:.66,easing:'ease-out'},at(0,0,1)],{duration:520});
  await wait(290);
  const x=to[0]-ux*h*.2,y=to[1]-uy*h*.2;
  impact(x,y,color,kind==='smash'||kind==='bomb'?185:135);
  if(kind==='smash'){crack(to[0],to[1]+22,'#ff9a30');debris(to[0],to[1]+26,14)}
  if(kind==='bomb'){debris(x,y,12);sparks(x,y,'#ffb030',18,95)}
  if(kind==='sword'||kind==='axe')slash(x,y,38,color,200);
  if(kind==='claw')for(let i=0;i<3;i++)slash(x+(i-1)*24,y,62,color,170,i*35);
  await wait(60)}

// 유닛의 공격 모션 하나. 카드는 선 자리에서 움직이지 않고 무기·마법 효과만 나와요.
// el: 카드, from: 카드 가운데, to: 맞는 곳, h: 카드 높이. 맞는 순간에 돌아와요
async function motionAttack(name,el,from,to,h){
  const kind=MOTION[name]||'sword',dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
  sfx(kind,RANGED.includes(kind)?60:120);
  if(RANGED.includes(kind)){await wait(90);await shoot[kind]([from[0]+ux*h*.45,from[1]+uy*h*.45],to)}
  else await slam(kind,el,from,to,h);
}
g.MOTION=MOTION;g.motionAttack=motionAttack;
})(window);
