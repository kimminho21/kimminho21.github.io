'use strict';
// 3D 화면: 게임 규칙과 저장은 그대로 쓰고 그리기만 3D로 해요. 2D 화면은 없어요
window.B3={HOME,THRONES,CAVE_GATE,LAND_STALL,LEGEND_STALL,REGIONS,BEASTS,ITEMS,CAVE_R,Music,lookOf,faceOf,champions,slashColor,statOf,SPACE_EL,
  get map(){return map},get floor(){return floor},get hero(){return hero},get me(){return me},get beasts(){return beasts},get deco(){return deco},get rings(){return rings},get bolts(){return bolts},get target(){return target},get shake(){return shake},get procFx(){return procFx},get power(){return power},elemOf,peers:()=>typeof Net==='undefined'?[]:Net.near()};
function bubble(text,p,y){ // 머리 위 말풍선
  if(!p.ok)return;g.font='bold 13px system-ui';const L=[];let l='';for(const c of text){if(g.measureText(l+c).width>170&&L.length<3){L.push(l);l=''}l+=c}L.push(l);
  const w=Math.max(...L.map(t=>g.measureText(t).width))+20,h=L.length*17+10,x=Math.max(6,Math.min(vw-w-6,p.x-w/2)),top=y-h-8;
  g.beginPath();g.roundRect(x,top,w,h,11);g.fillStyle='#fffdf5f2';g.fill();g.strokeStyle='#5a3a1c';g.lineWidth=1.5;g.stroke();g.beginPath();g.moveTo(p.x-6,top+h-1);g.lineTo(p.x,y);g.lineTo(p.x+6,top+h-1);g.fill();
  g.fillStyle='#2a1710';g.textAlign='center';L.forEach((t,i)=>g.fillText(t,x+w/2,top+19+i*17))}
function label3(text,p,color,size=13){if(!p.ok)return;label(text,p.x,p.y,color,size)}
function compass(){ // 내 위치가 보이는 둥근 지도
  const R=Math.min(62,vw*.12),x=vw-R-12,y=R+70,r0=map==='cave'?CAVE_R:560,k=R/r0;
  const at=(px,py)=>{let dx=(px-hero.x)*k,dy=(py-hero.y)*k;const d=Math.hypot(dx,dy),out=d>R-6;if(out){dx*=(R-6)/d;dy*=(R-6)/d}return [x+dx,y+dy,out]};
  g.save();g.beginPath();g.arc(x,y,R,0,7);g.fillStyle='rgba(8,8,12,.72)';g.fill();g.save();g.clip();
  const wall=map==='cave'?null:[(0-hero.x)*k+x,(0-hero.y)*k+y,W*k,W*k];
  if(wall){g.fillStyle=({town:'#3a4a2c',forest:'#1c3822',jungle:'#14403a',snow:'#8093a8',volcano:'#4a1d14'}[map]||AT[map].ground[0])+'cc';g.fillRect(...wall);g.strokeStyle='#e8c06a';g.lineWidth=2;g.strokeRect(...wall)}
  if(map==='town'){g.beginPath();g.arc((HOME.x-hero.x)*k+x,(HOME.y-hero.y)*k+y,HOME_R*k,0,7);g.fillStyle='#8f7f68';g.fill()}
  for(const b of beasts)if(!b.dead){const [bx,by,o]=at(b.x,b.y);if(o&&!b.hidden&&!statOf(b).boss)continue;const big=b.hidden||statOf(b).boss;blob(bx,by,big?4:2.3,big?4:2.3,b.hidden?'#ffe04a':big?'#ff4a2a':b.angry?'#ff7a4a':'#d8503a')}
  for(const q of Net.near()){const [a,b]=at(q.x,q.y);blob(a,b,3.4,3.4,'#4fd8ff')}
  g.restore();g.font='13px system-ui';g.textAlign='center';g.textBaseline='middle';
  const pin=(e,p)=>{const [a,b]=at(p.x,p.y);g.fillText(e,a,b)};
  if(map==='town'){pin('🏪',STALL);pin('⚜️',LEGEND_STALL);pin('🕳️',CAVE_GATE);pin('👑',{x:HOME.x,y:HOME.y-100})}
  else if(map!=='cave'){pin('🏕️',HOME);pin('🏪',LAND_STALL);pin('👑',REGIONS[map])}
  // 나: 바라보는 쪽을 가리키는 화살표
  const a=window.Skin.hero?-window.Skin.hero.ry+Math.PI:0;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-9);g.lineTo(6,7);g.lineTo(0,3.5);g.lineTo(-6,7);g.closePath();g.fillStyle='#7ff4ff';g.strokeStyle='#04222a';g.lineWidth=2;g.stroke();g.fill();g.restore();
  g.textBaseline='alphabetic';g.beginPath();g.arc(x,y,R,0,7);g.lineWidth=3;g.strokeStyle='#b8904a';g.stroke();g.lineWidth=1;g.strokeStyle='#2a1c0c';g.beginPath();g.arc(x,y,R+2.5,0,7);g.stroke();
  label('북',x,y-R+12,'#ffe0a0',10);
  label(map==='town'?'🏕️ 마을':map==='cave'?`🕳️ 동굴 ${floor}층`:`${REGIONS[map].icon} ${REGIONS[map].name}`,x-(map==='town'||map==='cave'?0:Math.max(0,60-R+20)),y+R+17,'#ffe9c0',12);
  g.restore();
}
function draw3d(){
  atmosphere(Math.min(.05,Math.max(0,time-lastDraw)));lastDraw=time;
  const K=window.Skin;K.draw();
  const d=cv.width/vw,s=(x,y,h)=>K.toScreen(x,y,h);
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,vw,vh);g.lineJoin=g.lineCap='round';
  weather();
  if(map==='town'){
    const top=champions();THRONES.forEach((t,i)=>{const p=s(HOME.x+t.dx,HOME.y+t.dy,3.5*t.s+(t.h||0)),who=top[i];if(!p.ok)return;if(i===5)p.y-=26; // 6위 이름이 7·8위와 겹치지 않게
      if(who){label(`${i+1}위 ${who.id}`,p.x,p.y-14,i?'#fff':'#ffe45c',i?12:15);label(`🕳️ ${Number(who.cave)}층`,p.x,p.y+1,'#ffd9a0',11)}else label(`${i+1}위 · 비어 있음`,p.x,p.y,'#cfc6b4',11)});
    label3('🏪 상점',s(STALL.x,STALL.y-10,3.1),'#ffe45c');label3('⚜️ 전설 상점',s(LEGEND_STALL.x,LEGEND_STALL.y-10,3.6),'#ffc020',15);label3(me&&me.lv<CAVE_LV?`🔒 동굴 (Lv.${CAVE_LV}부터)`:'🕳️ 동굴 도전',s(CAVE_GATE.x,CAVE_GATE.y,4.2),'#ffb46a',15);
  }else if(map!=='cave'){
    label3('🏕️ 마을로 가는 관문',s(HOME.x,HOME.y,3.6),'#ffd98a',14);label3('🏪 지역 상점',s(LAND_STALL.x,LAND_STALL.y-10,3.1),'#ffe45c');
    const o=me&&ownerOf(map);if(o)label3(`🚩 ${o.id}님의 땅`,s(REGIONS[map].x,REGIONS[map].y+90,.4),REGIONS[map].color,14);
  }
  for(const b of beasts){if(b.dead||Math.hypot(b.x-hero.x,b.y-hero.y)>720)continue;const st=statOf(b),h=K.height(b),p=s(b.x,b.y,h+.25);if(!p.ok)continue;
    const mine=me?me.lv:1,c=b.hidden?'#ffd23f':st.elite?'#7fe8ff':st.lv>mine+3?'#ff7a6a':st.lv>mine?'#ffd24a':'#f4ead4',big=st.boss||b.hidden,near=Math.hypot(b.x-hero.x,b.y-hero.y)<330;
    if(near||big||b===target||b.angry)label(b.hidden?`⭐ ${map==='cave'?st.lv+'층':'Lv.'+st.lv} ${st.name}`:`${st.dread?'☠️ 재앙 ':st.boss?'👑 ':st.elite?'💠 ':''}${map==='cave'?st.lv+'층':'Lv.'+st.lv} ${st.name}${b.hard?' ⚔️':''}`,p.x,p.y-9,c,big?15:12);
    if(b.hp<b.max||b===target){const w=big?96:58;g.fillStyle='#0a0504dd';g.fillRect(p.x-w/2-1,p.y-4,w+2,7);const gr=g.createLinearGradient(0,p.y-3,0,p.y+2);gr.addColorStop(0,'#ff5a3a');gr.addColorStop(1,'#8a1208');g.fillStyle=gr;g.fillRect(p.x-w/2,p.y-3,w*Math.max(0,b.hp)/(b.max||st.hp),5)}
    if((b.hidden||b.dread||st.king)&&b.say){g.font='bold 13px system-ui';const w=g.measureText(b.say.text).width+18,y=p.y-54;g.beginPath();g.roundRect(p.x-w/2,y,w,25,11);g.moveTo(p.x-6,y+25);g.lineTo(p.x,y+34);g.lineTo(p.x+6,y+25);g.fillStyle='#fffdf5';g.fill();g.fillStyle='#2a1707';g.textAlign='center';g.fillText(b.say.text,p.x,y+17)}}
  if(me){
    Net.tick(window.frameDt||.016);
    for(const q of Net.near()){const p=s(q.x,q.y,2.45);if(!p.ok)continue;label(`Lv.${q.lv} ${q.id}`,p.x,p.y,'#9fe8ff',12);if(q.say)bubble(q.say.text,p,p.y-14)}
    const p=s(hero.x,hero.y,2.45);label3(`Lv.${me.lv} ${me.id}`,p,'#ffe9a8',12);if(hero.say)bubble(hero.say.text,p,p.y-14);
  }
  for(const t of texts){const p=s(t.x,t.y+38,1.6);if(!p.ok)continue;const n=/^-?[\d,]+$/.test(String(t.msg)),hot=String(t.msg).length>=5;g.globalAlpha=Math.min(1,t.t*2.4);const pop=t.t>.88?1+(t.t-.88)*5:1;
    g.font=`900 ${(n?(hot?25:21):15)*pop}px Georgia,"Apple SD Gothic Neo",serif`;g.textAlign='center';g.lineWidth=4;g.strokeStyle='#120804dd';const y=p.y-(1-t.t)*52;g.strokeText(t.msg,p.x,y);g.fillStyle=t.color;g.fillText(t.msg,p.x,y);g.globalAlpha=1}
  if(!me)return;
  if(skillName){ // 스킬 이름: 크게 나타났다가 사라져요
    const n=skillName,a=(n.ult?2.2:1.5)-n.t,z=a<.14?(n.ult?3:1.9)-a/.14*(n.ult?2:.9):1+a*.04,px=Math.min(n.ult?66:46,vw/(n.ult?8.5:10)),y=vw<700?Math.max(vh*.32,n.ult?262:240):vh*.2;g.save();g.translate(vw/2,y);g.scale(z,z);g.globalAlpha=Math.min(1,n.t*2.5);
    g.font=`900 ${px}px Georgia,"Apple SD Gothic Neo",serif`;g.textAlign='center';g.lineWidth=7;g.strokeStyle='#0a0408';g.strokeText(n.text,0,0);g.shadowColor=n.color;g.shadowBlur=22;g.fillStyle=n.color;g.fillText(n.text,0,0);g.shadowBlur=0;if(n.ult){g.font=`900 ${px*.3}px Georgia,serif`;g.lineWidth=4;g.strokeText('★ 궁극기 ★',0,-px*1.02);g.fillStyle='#fff';g.fillText('★ 궁극기 ★',0,-px*1.02);g.font=`900 ${px}px Georgia,"Apple SD Gothic Neo",serif`}
    const w=g.measureText(n.text).width*.62,l=g.createLinearGradient(-w,0,w,0);l.addColorStop(0,'#0000');l.addColorStop(.5,n.color);l.addColorStop(1,'#0000');g.fillStyle=l;g.fillRect(-w,px*.32,w*2,2.5);g.restore()}
  // 연속 공격 수
  if(hero.chain>=5&&time-hero.chainT<2.4){const n=hero.chain,a=time-hero.chainT,z=a<.12?1.45-a*3.7:1,col=n>=100?'#ff5a80':n>=50?'#ffb030':n>=25?'#ffe45c':'#ffffff',x=vw-(vw<700?64:120),y=vh*.47;g.save();g.translate(x,y);g.rotate(-.1);g.scale(z,z);g.globalAlpha=Math.min(1,(2.4-a)*2);g.textAlign='center';g.lineWidth=6;g.strokeStyle='#120606';const f=Math.min(54,30+n*.2);g.font=`900 ${f}px Georgia,serif`;g.strokeText(n,0,0);g.shadowColor=col;g.shadowBlur=16;g.fillStyle=col;g.fillText(n,0,0);g.shadowBlur=0;g.font='900 13px Georgia,serif';g.lineWidth=4;g.strokeText('COMBO',0,17);g.fillStyle='#fff';g.fillText('COMBO',0,17);g.restore()}
  compass();
  if(map==='cave')label(kingAt(floor)?`👑 ${floor}층의 왕 · 이기면 기록!`:`🕳️ ${floor}층 · 👑 왕까지 ${nextKing(floor)-floor}층 · 내 기록 ${me.cave}층`,vw/2,vh-182,'#ffd9a0',15);
  const boss=beasts.find(b=>!b.dead&&b.angry&&(statOf(b).boss||b.hidden));
  if(boss){const st=statOf(boss),w=Math.min(460,vw*.62),x=(vw-w)/2,y=vw<700?vh-150:46;g.fillStyle='#000c';g.fillRect(x-3,y-3,w+6,16);g.strokeStyle='#a07a3c';g.lineWidth=1.5;g.strokeRect(x-3,y-3,w+6,16);const gr=g.createLinearGradient(0,y,0,y+10);gr.addColorStop(0,'#ff5a3a');gr.addColorStop(1,'#7a0c06');g.fillStyle=gr;g.fillRect(x,y,w*Math.max(0,boss.hp)/(boss.max||st.hp),10);label(`${st.dread?'☠️':'👑'} ${st.name}`,vw/2,y-10,'#ffc0a0',16)}
  if(banner){g.globalAlpha=Math.min(1,banner.t);const y=vh*.3,gr=g.createLinearGradient(0,0,vw,0);gr.addColorStop(0,'rgba(6,4,2,0)');gr.addColorStop(.5,'rgba(6,4,2,.82)');gr.addColorStop(1,'rgba(6,4,2,0)');g.fillStyle=gr;g.fillRect(0,y-52,vw,100);
    const ln=g.createLinearGradient(0,0,vw,0);ln.addColorStop(.1,'rgba(220,170,80,0)');ln.addColorStop(.5,'rgba(255,214,130,.95)');ln.addColorStop(.9,'rgba(220,170,80,0)');g.fillStyle=ln;g.fillRect(0,y-52,vw,1.5);g.fillRect(0,y+47,vw,1.5);
    label(banner.title,vw/2,y,banner.color,Math.min(36,vw/12));label(banner.sub,vw/2,y+30,'#fff',14);g.globalAlpha=1}
  if(press&&press.drag)for(const [x,y,r,c] of [[press.x,press.y,44,'#fff3'],[press.x+press.dx,press.y+press.dy,20,'#fffa']]){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
}
const fxText=()=>{if($('menuFx')&&window.Skin&&window.Skin.boom)$('menuFx').textContent='💥 타격 이펙트: '+(window.Skin.boom()?'폭발':'기본')};
if($('menuFx'))$('menuFx').onclick=()=>{const K=window.Skin;if(K&&K.boom){K.boom(!K.boom());fxText()}};
if($('menuQual'))$('menuQual').onclick=()=>{const q={high:'mid',mid:'low',low:'high'}[window.Skin.quality()];window.Skin.setQuality(q);qualText()};
// 두 손가락으로 벌리거나 오므리면 화면이 가까워지고 멀어져요
{let gap=0;const far=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
  cv.addEventListener('touchstart',e=>{if(e.touches.length===2)gap=far(e)},{passive:true});
  cv.addEventListener('touchmove',e=>{if(e.touches.length===2&&gap&&window.Skin&&window.Skin.zoom){const n=far(e);window.Skin.zoom(gap/n);gap=n;press=null;dest=null}},{passive:true});
  cv.addEventListener('touchend',e=>{if(e.touches.length<2)gap=0},{passive:true})}
const qualText=()=>{if(window.Skin&&window.Skin.quality)$('menuQual').textContent='🖥️ 화질: '+{high:'높음',mid:'중간',low:'낮음'}[window.Skin.quality()]};
$('menu').addEventListener('click',()=>{qualText();fxText()});
{
  const note=$('load3d'),go=$('start');note.textContent='⚔️ 3D 화면을 준비하는 중… 0%';
  let failed=false;go.disabled=true;go.textContent='3D 준비 중…';
  draw=()=>{g.setTransform(1,0,0,1,0,0);g.fillStyle='#07060a';g.fillRect(0,0,cv.width,cv.height)}; // 준비될 때까지는 어두운 화면
  addEventListener('skin3d',e=>{note.textContent=`⚔️ 3D 화면을 준비하는 중… ${Math.round(e.detail*100)}%`});
  addEventListener('error',e=>{if(/skin\.js/.test(e.filename||'')&&!(window.Skin&&window.Skin.ready))dispatchEvent(new Event('skin3dfail'))});
  addEventListener('skin3dready',()=>{if(failed)return;note.textContent='⚔️ 3D 준비 완료!';draw=draw3d;go.disabled=false;go.textContent='모험 시작';qualText()});
  addEventListener('skin3dfail',()=>{failed=true;note.textContent='3D 화면을 켜지 못했어요. 인터넷 연결을 확인하고 다시 시도하거나, 크롬·사파리 최신 버전으로 열어주세요.';go.disabled=false;go.textContent='다시 시도';go.onclick=()=>location.reload()});
  const s=document.createElement('script');s.type='module';s.src='3d/skin.js?v=79';s.onerror=()=>dispatchEvent(new Event('skin3dfail'));document.head.append(s);
}
