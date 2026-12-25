'use strict';
// 장비에 붙는 공격 스킬: 물건 50가지 × 움직임 9가지 = 450가지. 장비마다 정해진 조합이 붙어서 같은 장비는 늘 같은 스킬을 가져요
const AFX_OBJ={axe:['도끼','steel'],trident:['삼지창','ice'],club:['도깨비방망이','ghost'],anchor:['닻','ice'],pyramid:['피라미드','sun'],totem:['토템','wind'],icicle:['고드름','ice'],foot:['거인의 발','earth'],barbell:['바벨','steel'],gift:['선물상자','blossom'],
  missile:['미사일','fire'],coin:['금화','sun'],star:['별','galaxy'],saturn:['토성','galaxy'],eye:['심연의 눈','dark'],tusk:['상아','earth'],mushroom:['독버섯','poison'],web:['거미줄','poison'],hourglass:['모래시계','holy'],bone:['뼈다귀','dark'],
  cactus:['선인장','wind'],tomb:['비석','ghost'],lantern:['도깨비등불','ghost'],gem:['비취 보석','jade'],snowflake:['눈꽃','ice'],bell:['범종','holy'],paw:['맹수 발톱','blood'],bullet:['탄환','steel'],tentacle:['촉수','dark'],crown:['왕관','holy'],
  drum:['천둥북','thunder'],cog:['태엽','steel'],heart:['심장','blood'],feather:['깃털','wind'],scarab:['황금 풍뎅이','sun'],dice:['운명의 주사위','galaxy'],horseshoe:['말발굽','earth'],comet3:['혜성','fire'],candle:['저주의 촛불','dark'],fan:['부채','blossom'],
  drumstick:['거대 고기','earth'],prism:['달 수정','moon'],shield:['방패','holy'],spearhead:['창','steel'],fist:['강철 주먹','stone'],palm:['여래의 손','jade'],skull:['해골','doom'],hammer:['번개 망치','thunder'],scythe:['사신의 낫','doom'],crescent:['초승달','moon'],
  peak:['바위산','earth'],planet:['불덩이','fire'],petal:['꽃잎','blossom']};
const AFX_MOVE={drop:['낙하',.72],rain:['소나기',.85],orbit:['회전진',1.05],erupt:['분출',.55],throw:['투척',.7],clap:['협공',.8],rush:['돌격',.85],spiral:['회오리',1],mortar:['포격',.95]};
// 부위마다 터지는 때: [설명, 확률, 피해 배율]
const AFX_WHEN={weapon:['때릴 때',.065,1.8],hat:['치명타 때',.16,1.7],armor:['맞을 때',.13,2],boots:['움직이는 중 적이 가까우면',.4,1.5],acc:['처치할 때',.5,2]};
const afxHash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const AFX={};
for(const k in ITEMS){const it=ITEMS[k],w=AFX_WHEN[it.type];if(!w)continue;const star=/_x$/.test(k),deep=it.set!==undefined,v=it.str+it.def+it.hp/12;
  const n=(it.type==='weapon'?(v<40?1:v<160?2:3):v<60&&!deep?1:2)+(it.limited||star?1:0),os=Object.keys(AFX_OBJ).filter(o=>!deep||!/^(drumstick|gift|coin|barbell|dice|horseshoe|cactus)$/.test(o)),ms=Object.keys(AFX_MOVE);let h=afxHash(k);const used=new Set;AFX[k]=[];
  const next=()=>(h=Math.imul(h^(h>>>15),2246822519)+0x9e3779b9>>>0);
  while(AFX[k].length<n){const o=os[next()%os.length],m=ms[(next()>>>3)%ms.length];if(used.has(o)||used.has(m))continue;used.add(o).add(m);
    const pow=w[2]*(1+(deep?.25+powOf(it.set)*.05:v>160?.15:0))*(star||it.limited?1.15:1)*(.88+(next()%25)/100);
    AFX[k].push({o,m,name:`${AFX_OBJ[o][0]} ${AFX_MOVE[m][0]}`,el:AFX_OBJ[o][1],p:w[1],d:R(pow*20)/20})}}
const affixText=k=>(AFX[k]||[]).map(a=>`🎇 [${a.name}] ${AFX_WHEN[ITEMS[k].type][0]} ${R(a.p*1000)/10}% · 주변까지 ${R(a.d*100)}% 피해`).join('\n');
let afxWait=0,afxStep=0;
function affixFire(slot,b){ // 그 부위에 붙은 스킬 가운데 하나를 골라 터뜨려요
  const L=AFX[me[slot]];if(!L||afxWait>0||!b||b.dead)return false;const a=L[Math.random()*L.length|0];if(Math.random()>=Math.min(.6,a.p*(slot==='weapon'?L.length:1)))return false;
  afxWait=1.3;const t=AFX_MOVE[a.m][1],d=str()*a.d*(1+trait('skilldmg')*.5);procFx.push({ev:'affix',pat:a.m+':'+a.o,el:a.el,x:b.x,y:b.y});float(hero.x,hero.y-74,`🎇 ${a.name}!`,SKILL_COLOR[a.el]);
  procHits.push({t,b,d,skill:1},{t,shake:9});for(const x of beasts)if(x!==b&&!x.dead&&(x.angry||dist(x,b)<90)&&!x.hidden&&dist(x,b)<190)procHits.push({t:t+.04,b:x,d:d*.65,skill:1});return true}
function affixTick(dt){
  afxWait=Math.max(0,afxWait-dt);if(!me||(afxStep+=dt)<3)return;const mv=Math.hypot(hero.x-(affixTick.x||0),hero.y-(affixTick.y||0));afxStep=0;affixTick.x=hero.x;affixTick.y=hero.y;
  if(mv>12){const b=beasts.filter(q=>!q.dead&&q.angry&&dist(q,hero)<230).sort((p,q)=>dist(p,hero)-dist(q,hero))[0];affixFire('boots',b)}
}
