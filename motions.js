// 유닛마다 다른 공격 모션 (그림에 맞춰 골랐어요)
(function(g){
const GROUP={
  fire:'화염 개미,잿불 파수꾼,드레이크 집행관,화염 정령,드레이크 소각자,재앙의 화룡,화염의 심장,지옥불 드레이크,드레이크 감시자,타오르는 망령',
  axe:'오크 투사,오크 학살자,오크 폭군,광전사,해골 깃발의 대군주,드워프 전사,드워프 왕,트롤 전사',
  sword:'화전민 도적,드레이크 검객,나가 검사,나가 쌍검사,나가 근위병,결투가,방패 검병,성기사 부관,대검 용사,왕실 근위대,황금 왕실전사,대기사,왕국 원수,백마의 성기사,엘프 검사,숲의 검호,엘프 대장,약탈 고블린',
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
const RANGED=['fire','arrow','shot','bomb','water','ice','ghost','fireball','holy','leaf'];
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
function sparks(x,y,color,n=10,far=55){for(let i=0;i<n;i++){const a=rand(0,6.28),d=rand(far*.4,far);
  bit(x,y,12,12,'',[{transform:T(0,0),opacity:1},{transform:T(Math.cos(a)*d,Math.sin(a)*d,0,.2),opacity:0}],{duration:rand(280,460),easing:'ease-out'},dot(color))}}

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
  async bomb(a,b){const dx=b[0]-a[0],dy=b[1]-a[1];
    bit(a[0],a[1],30,30,svg('<circle cx="50" cy="56" r="40" fill="#222" stroke="#888" stroke-width="6"/><path d="M62 22Q70 0 92 6" stroke="#c9a" stroke-width="7" fill="none"/><circle cx="92" cy="6" r="10" fill="#ffd040"/>'),
      [{transform:T(0,0,0)},{transform:T(dx/2+60,dy/2,360)},{transform:T(dx,dy,720)}],{duration:420,easing:'linear'});
    await wait(420);bit(b[0],b[1],150,150,'',[{transform:'scale(.2)',opacity:1},{transform:'scale(1)',opacity:0}],{duration:420,easing:'ease-out'},dot('#ff5a10'));sparks(b[0],b[1],'#ffb030',22,90)},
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
  async ghost(a,b){const dx=b[0]-a[0],dy=b[1]-a[1];
    for(let i=0;i<5;i++){const s=i%2?1:-1;bit(a[0],a[1],46,46,svg('<path d="M50 5C20 5 15 35 20 60L10 95L32 80L50 96L66 80L90 95L80 60C85 35 80 5 50 5Z" fill="#b8ffe8" opacity=".8"/><circle cx="38" cy="38" r="7"/><circle cx="62" cy="38" r="7"/>'),
      [{transform:T(0,0,0,.4),opacity:0},{transform:T(dx/2+s*50,dy/2,s*20,1),opacity:1},{transform:T(dx,dy,0,.8),opacity:0}],{duration:420,delay:i*55},'filter:drop-shadow(0 0 8px #50e0b0)')}
    await wait(520);sparks(b[0],b[1],'#80ffd0',12,60)},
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

// 가까이 붙어서 때리는 공격: 무기가 내려오는 순간에 끝나요
const arc=(x,y,rot,color='#fff')=>bit(x,y,130,130,svg(`<path d="M8 70Q50 -15 96 52Q52 22 8 70Z" fill="${color}"/>`),
  [{transform:`rotate(${rot-50}deg) scale(.5)`,opacity:0},{transform:`rotate(${rot}deg) scale(1.1)`,opacity:1,offset:.35},{transform:`rotate(${rot+40}deg) scale(1.2)`,opacity:0}],{duration:300},'filter:drop-shadow(0 0 7px #ffd070)');
const strike={
  async axe(b){bit(b[0],b[1],110,110,svg('<rect x="46" y="14" width="9" height="84" rx="3" fill="#8a5a2a" stroke="#3a2008" stroke-width="2"/><path d="M50 14Q92 0 96 34Q80 52 54 40Z" fill="#dfe6ee" stroke="#444" stroke-width="3"/><path d="M50 18Q26 12 22 30Q34 44 50 36Z" fill="#aab4bd" stroke="#444" stroke-width="3"/>'),
      [{transform:'translate(-30px,-30px) rotate(-110deg)',opacity:0},{transform:'translate(-20px,-25px) rotate(-85deg)',opacity:1,offset:.45},{transform:'translate(0,-5px) rotate(55deg)',opacity:1,offset:.75},{transform:'translate(0,0) rotate(70deg)',opacity:0}],{duration:420,easing:'ease-in'},'transform-origin:50% 90%');
    await wait(300);arc(b[0],b[1],30,'#ffd0b0');sparks(b[0],b[1],'#ff6040',14,60)},
  async sword(b){arc(b[0],b[1],25);await wait(130);arc(b[0],b[1],-160,'#cfe8ff');await wait(90);sparks(b[0],b[1],'#ffffff',10,55)},
  async spear(b,a){const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,ux=Math.cos(ang*Math.PI/180),uy=Math.sin(ang*Math.PI/180);
    bit(b[0]-ux*55,b[1]-uy*55,130,18,svg('<rect x="0" y="6" width="100" height="6" fill="#8a5a2a"/><path d="M96 0L130 9L96 18Z" fill="#eef3f8" stroke="#555" stroke-width="2"/>','0 0 130 18'),
      [{transform:T(-ux*60,-uy*60,ang),opacity:0},{transform:T(-ux*70,-uy*70,ang),opacity:1,offset:.45},{transform:T(ux*14,uy*14,ang),opacity:1,offset:.75},{transform:T(0,0,ang),opacity:0}],{duration:360,easing:'ease-in'});
    await wait(260);sparks(b[0],b[1],'#fff0c0',12,55)},
  async smash(b){bit(b[0],b[1],100,100,svg('<rect x="45" y="30" width="11" height="68" rx="4" fill="#7a5030"/><rect x="18" y="6" width="66" height="38" rx="8" fill="#9aa0a8" stroke="#333" stroke-width="4"/>'),
      [{transform:'translateY(-90px) rotate(-60deg)',opacity:0},{transform:'translateY(-80px) rotate(-35deg)',opacity:1,offset:.45},{transform:'translateY(-6px) rotate(8deg)',opacity:1,offset:.75},{transform:'translateY(0) rotate(8deg)',opacity:0}],{duration:420,easing:'ease-in'});
    await wait(310);bit(b[0],b[1]+28,180,60,'',[{transform:'scale(.2)',opacity:1},{transform:'scale(1)',opacity:0}],{duration:400},'border-radius:50%;border:5px solid #e8c890;box-shadow:0 0 18px #c89050');sparks(b[0],b[1],'#d8b070',16,75)},
  async bite(b){const jaw=d=>bit(b[0],b[1]+d*26,110,48,svg(`<path d="${d<0?'M0 0H110L98 14L88 46L74 14L62 34L50 14L38 34L26 14L14 46L10 14Z':'M0 48H110L98 34L88 2L74 34L62 14L50 34L38 14L26 34L14 2L10 34Z'}" fill="#fff" stroke="#7a0a0a" stroke-width="3"/>`,'0 0 110 48'),
      [{transform:`translateY(${d*44}px)`,opacity:0},{transform:`translateY(${d*34}px)`,opacity:1,offset:.35},{transform:`translateY(${-d*14}px)`,opacity:1,offset:.65},{transform:'translateY(0)',opacity:0}],{duration:380,easing:'ease-in'});
    jaw(-1);jaw(1);await wait(240);sparks(b[0],b[1],'#d81818',16,60)},
  async claw(b){for(let i=0;i<3;i++)bit(b[0]+(i-1)*24,b[1],26,120,svg('<path d="M20 0Q2 60 6 120Q22 55 20 0Z" fill="#fff" stroke="#e02a18" stroke-width="4"/>','0 0 26 120'),
      [{clipPath:'inset(0 0 100% 0)',transform:'rotate(28deg)',opacity:1},{clipPath:'inset(0)',transform:'rotate(28deg)',opacity:1,offset:.45},{transform:'rotate(28deg)',clipPath:'inset(0)',opacity:0}],{duration:380,delay:i*45});
    await wait(200);sparks(b[0],b[1],'#ff5030',12,55)},
  async sting(b,a){const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,ux=Math.cos(ang*Math.PI/180),uy=Math.sin(ang*Math.PI/180);
    for(let i=0;i<3;i++){bit(b[0]-ux*30+(i-1)*18,b[1]-uy*30,70,20,svg('<path d="M0 0Q40 4 70 10Q40 16 0 20Q16 10 0 0Z" fill="#c8ff50" stroke="#355008" stroke-width="2"/>','0 0 70 20'),
      [{transform:T(-ux*40,-uy*40,ang),opacity:1},{transform:T(ux*14,uy*14,ang),opacity:1},{transform:T(-ux*10,-uy*10,ang),opacity:0}],{duration:170,delay:i*90,fill:'none'})}
    await wait(280);sparks(b[0],b[1],'#a0f020',14,50)},
  async tentacle(b){for(const s of [-1,1])bit(b[0]+s*40,b[1]+20,90,150,svg(`<path d="${s<0?'M5 150C-10 80 20 30 70 25C105 22 95 75 65 62':'M85 150C100 80 70 30 20 25C-15 22 -5 75 25 62'}" fill="none" stroke="#7a3fa8" stroke-width="17" stroke-linecap="round" stroke-dasharray="340" /><path d="${s<0?'M5 150C-10 80 20 30 70 25':'M85 150C100 80 70 30 20 25'}" fill="none" stroke="#e8a8e0" stroke-width="5" stroke-dasharray="2 14"/>`,'0 0 90 150'),
      [{transform:`translateY(70px) rotate(${s*40}deg) scale(.3)`,opacity:0},{transform:`translateY(0) rotate(${-s*8}deg) scale(1)`,opacity:1,offset:.6},{transform:`rotate(${-s*14}deg)`,opacity:0}],{duration:480,delay:s>0?70:0});
    await wait(330);sparks(b[0],b[1],'#70c8ff',14,70)}
};
// 유닛의 공격 모션 하나. 카드는 선 자리에서 움직이지 않고 무기·마법 효과만 나와요.
// el: 카드, from: 카드 가운데, to: 맞는 곳, h: 카드 높이. 맞는 순간에 돌아와요
async function motionAttack(name,el,from,to,h){
  const kind=MOTION[name]||'sword',dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
  sfx(kind,RANGED.includes(kind)?60:120);
  if(RANGED.includes(kind)){await wait(90);await shoot[kind]([from[0]+ux*h*.45,from[1]+uy*h*.45],to)}
  else await strike[kind](to,from);
}
g.MOTION=MOTION;g.motionAttack=motionAttack;
})(window);
