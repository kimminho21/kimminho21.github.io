'use strict';
// 얼굴 꾸미기: 머리 모양, 수염, 눈매, 머리색, 피부색
const FACE={
  hair:{label:'머리',opts:[['short','짧은 머리'],['crew','스포츠'],['bald','민머리'],['topknot','상투'],['mohawk','모히칸'],['wavy','곱슬'],['long','긴 머리']]},
  beard:{label:'수염',opts:[['none','없음'],['stubble','까칠'],['mustache','콧수염'],['goatee','염소'],['full','덥수룩']]},
  eye:{label:'눈매',opts:[['normal','기본'],['sharp','날카롭게'],['soft','순하게'],['glasses','안경']]},
  color:{label:'머리색',opts:[['#1c120c','검정'],['#5a3418','갈색'],['#a8641f','밤색'],['#d8b25a','금색'],['#a8a8a8','은색'],['#9a2a1a','붉은색']]},
  skin:{label:'피부',opts:[['#d9a47a','밝게'],['#b4744c','구릿빛'],['#8a5436','짙게']]}
};
const DEFAULT_FACE={hair:'short',beard:'stubble',eye:'normal',color:'#1c120c',skin:'#b4744c'};
const faceOf=f=>Object.fromEntries(Object.entries(FACE).map(([k,v])=>[k,v.opts.some(o=>o[0]===(f&&f[k]))?f[k]:DEFAULT_FACE[k]]));
let SKIN=DEFAULT_FACE.skin,SKIN_D='#8f5637',HAIR=DEFAULT_FACE.color,face=DEFAULT_FACE;
function useFace(f){face=faceOf(f);SKIN=face.skin;SKIN_D=tone(face.skin,-.22);HAIR=face.color}

function paintBackHair(){
  if(face.hair==='long')poly([[-5,-34],[-11,-27],[-12,-16],[-8,-19],[-7,-12],[-3,-19],[2,-22]],HAIR);
}
function paintTopHair(){
  const h=face.hair;
  if(h==='bald'){blob(2,-34,2.6,1.4,'#ffffff55');return}
  if(h==='crew'){g.globalAlpha=.85;poly([[-4,-31],[-3.5,-35.5],[0,-37.8],[6,-37.6],[9.6,-34.5],[6,-35],[1,-34],[-1.5,-30]],HAIR);g.globalAlpha=1;return}
  if(h==='long'){poly([[-4,-30],[-2,-39],[4,-41],[11,-37],[11,-33],[7,-34],[3,-35],[-1,-31],[-3,-24]],HAIR);return}
  if(h==='mohawk'){poly([[-4,-31],[-5,-38],[-1,-37],[0,-45],[3,-39],[6,-46],[7,-38],[11,-41],[9.6,-34],[4,-36],[-1,-33]],HAIR);return}
  if(h==='wavy'){for(const [x,y,r] of [[-3,-31,3.4],[-2.5,-35.5,3.8],[1.5,-38,4.2],[6,-37.5,3.8],[9.4,-35,2.8]])oval(x,y,r,r,HAIR);return}
  poly([[-4,-29],[-4.6,-35],[-1,-38.8],[5,-39.4],[10,-36.5],[10.6,-33],[7.6,-34.6],[3,-34.2],[0,-32],[-1.6,-28]],HAIR); // 짧은 머리
  if(h==='topknot'){oval(1.5,-42,3.8,3.6,HAIR);stick(-1.5,-39.6,6,2,'#a3241c')}
}
function paintBeard(){
  const b=face.beard;
  if(b==='full')poly([[-1,-27],[2,-24],[6,-23],[11,-24],[11,-19],[8,-20],[6,-15],[3,-19],[0,-18],[-2,-23]],HAIR);
  else if(b==='stubble'){g.globalAlpha=.35;blob(5.5,-23,5,2.8,HAIR);g.globalAlpha=1}
  else if(b==='mustache')poly([[5,-23.6],[8,-25.2],[12,-23.2],[8.4,-23.8]],HAIR);
  else if(b==='goatee')poly([[5.5,-21.6],[10.5,-21.8],[9,-16.5],[6.5,-17.5]],HAIR);
}
function paintEyes(preview){
  const e=face.eye,blink=!preview&&time%3.4<.12;
  if(e==='sharp')line(3.5,-32.6,[7,-31.8],11,-29.6,HAIR,2.3);
  else if(e==='soft')line(4,-32.4,[7.4,-33.8],10.6,-32,HAIR,1.3);
  else line(3.5,-31.5,[7,-33],11,-30.8,HAIR,2.2);
  if(blink)line(6,-29,[7.4,-28.6],9,-29,HAIR,1);
  else if(e==='sharp'){blob(7.8,-28.8,1.8,.8,'#efe3d0');blob(8.3,-28.8,.8,.8,'#1d0f08')}
  else if(e==='soft'){blob(7.6,-29,1.7,1.5,'#fff');blob(8,-28.9,1.2,1.3,'#1d0f08');blob(7.7,-29.4,.4,.4,'#fff')}
  else{blob(7.6,-29,1.7,1.1,'#efe3d0');blob(8.1,-29,1,1,'#1d0f08')}
  if(e==='glasses'){g.strokeStyle='#14100c';g.lineWidth=1;g.beginPath();g.arc(8,-28.6,3,0,7);g.stroke();line(5,-29,[2,-30],0,-28.5,'#14100c',1)}
}

/* ---------- 꾸미기 창 ---------- */
function drawFacePreview(){
  const c=$('faceView'),main=g,pos={x:hero.x,y:hero.y,face:hero.face,walk:hero.walk,swing:hero.swing,hurt:hero.hurt},hat=me.hat;
  g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
  g.setTransform(5.2,0,0,5.2,c.width/2-14,c.height+52);g.lineJoin=g.lineCap='round';
  Object.assign(hero,{x:0,y:0,face:1,walk:0,swing:0,hurt:0});
  me.hat=''; // 머리 모양이 보이게 투구는 잠깐 벗겨요
  drawHero(true);
  me.hat=hat;Object.assign(hero,pos);g=main;
}
function faceMenu(){
  const list=$('faceList');list.textContent='';
  const cur=faceOf(me.face);
  for(const [key,part] of Object.entries(FACE)){
    const row=el('div','frow'),btns=el('div','fbtns');row.append(el('b','',part.label),btns);
    for(const [value,name] of part.opts){
      const b=el('button',cur[key]===value?'on':'',key==='color'||key==='skin'?'':name);
      if(key==='color'||key==='skin'){b.style.background=value;b.classList.add('chip');b.title=name;b.setAttribute('aria-label',name)}
      b.onclick=()=>{me.face={...cur,[key]:value};keep();faceMenu()};
      btns.append(b);
    }
    list.append(row);
  }
  drawFacePreview();
}
function openFace(){if(!me)return;stopAuto();target=dest=null;$('menuModal').classList.add('hide');$('faceModal').classList.remove('hide');faceMenu()}
$('menuFace').onclick=openFace;
$('faceClose').onclick=()=>{$('faceModal').classList.add('hide');save()};
