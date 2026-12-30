// 유닛마다 다른 공격 모션 (그림에 맞춰 골랐어요)
(function(g){
const GROUP={
  fire:'화염 개미,잿불 파수꾼,드레이크 집행관,화염 정령,드레이크 소각자,재앙의 화룡,화염의 심장,지옥불 드레이크,드레이크 감시자,타오르는 망령',
  axe:'오크 투사,오크 학살자,오크 폭군,광전사,해골 깃발의 대군주,드워프 전사,드워프 왕,트롤 전사',
  sword:'화전민 도적,드레이크 검객,나가 검사,나가 쌍검사,나가 근위병,결투가,방패 검병,성기사 부관,대검 용사,왕실 근위대,황금 왕실전사,대기사,왕국 원수,빛의 대천사,엘프 검사,숲의 검호,엘프 대장,약탈 고블린',
  spear:'늑대 기수,인어 사냥꾼,인어 투사,산호 갑옷병,인어 창병,삼지창 용사,성문 창병,기마병,장창 기병,도끼창 기사,순례 기병,중장 보병,고블린 선동꾼',
  smash:'진흙 괴물,새끼 트롤,트롤,트롤 영웅,큰곰,설원의 거인,나가 철퇴병,철갑 망치병,드워프 수문병,파수 방패병,시골 민병,살아있는 고목,태고의 나무정령',
  arrow:'화염 쇠뇌수,성당 궁수,엘프 궁수,엘프 척후병,명사수,엘프 추적자,매 사냥꾼',
  shot:'용비늘 총병,룬 대장장이',
  bomb:'폭탄 개미',
  bite:'핏빛 박쥐,불개미 여왕,이빨 물고기,늪 악어,심해 포식어,붉은 늑대,검은 늑대,거대 늑대,익사한 망자,바다의 재앙,푸른 물뱀',
  claw:'불꼬리 맹수,덩굴꼬리 사자,그림자 괴수,그리핀,녹색 비룡,숲 멧돼지',
  sting:'바위 전갈,독거미,잠자리 요괴',
  water:'늪 해마,인어 견습사제,인어 요술사,나가 고리술사,인어 여사제,조류의 마녀',
  ice:'얼음등 새끼,빙각수,서리 망령',
  tentacle:'심해 오징어,심해의 크라켄,해구의 촉수',
  ghost:'안개 유령,수확의 망령,악몽마',
  fireball:'불씨 마녀',
  holy:'백색 마도사,백의의 치유사,빛의 여사제,대주교,대마도사,떠도는 약초상',
  leaf:'숲의 주술사,장미의 드루이드,나비날개 요정,숲의 여마법사,숲의 요정여왕,엘프 대군주'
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
