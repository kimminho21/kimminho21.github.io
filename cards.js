// 카드 데이터. 종족은 나중에 unit에 race 칸을 더하면 돼요.
(function(g){
const EL={
  fire :{name:'불',  color:'#ff6a2a', dark:'#3a0d04', land:['잿불 화산','volcano']},
  water:{name:'물',  color:'#4ab8ff', dark:'#04213a', land:['가라앉은 늪','big-wave']},
  light:{name:'빛',  color:'#ffd45a', dark:'#33260a', land:['무너진 성소','church']},
  nature:{name:'자연',color:'#72d65a', dark:'#0d2a0b', land:['뒤틀린 숲','forest']}
};
const KW={rush:['돌진','나온 턴에 바로 공격해요'],guard:['수호','상대는 이 캐릭터부터 공격해야 해요'],
  freeze:['빙결','이 캐릭터에게 맞은 적은 다음 차례에 공격 못 해요'],pierce:['관통','상대의 방어력을 무시해요'],
  first:['선제','먼저 때려요. 처치하면 반격을 안 받아요'],drain:['흡수','공격으로 피해를 주면 내 라이프 +1']};

// 캐릭터: 속성마다 소울 1~6, 레벨마다 5종 [이름, 아이콘]
// 순서: 돌격형, 방패형, 균형형, 속성 능력, 정예(나올 때 효과)
const U={
fire:[
 [['불씨 임프','imp'],['재투성이 파수병','guards'],['화로 도마뱀','gecko'],['불꽃 사냥개','hound'],['잿불 마녀','witch-face']],
 [['화염 광신도','cultist'],['숯덩이 골렘','rock-golem'],['용암 전갈','scorpion'],['폭주하는 멧돼지','boar'],['불을 삼킨 자','fire-silhouette']],
 [['그을린 처형자','executioner-hood'],['흑요석 수문장','stone-bust'],['화염 박쥐떼','bat'],['불갈기 늑대','wolf-head'],['재의 사제','warlock-hood']],
 [['지옥문 망나니','battle-axe'],['쇳물 거인','giant'],['불타는 해골기사','skeleton'],['화염 질주마','horse-head'],['화산의 주술사','shambling-zombie']],
 [['용암 히드라','hydra'],['검게 탄 성벽','stone-tower'],['불의 만티코어','evil-bat'],['지옥 기병','mounted-knight'],['염옥의 군주','devil-mask']],
 [['종말의 화룡','dragon-head'],['마그마 타이탄','golem-head'],['불사의 화염새','eagle-emblem'],['재앙의 악마','daemon-skull'],['태초의 불꽃 마왕','horned-skull']]],
water:[
 [['늪 거머리','worm-mouth'],['껍질 병사','crab'],['심해 치어','piranha'],['안개 도깨비불','ghost'],['익사한 점술가','crystal-ball']],
 [['난파선 해적','pirate-skull'],['산호 방패병','shield-echoes'],['독해파리','jellyfish'],['서리 여우','fox-head'],['심연의 무녀','nun-face']],
 [['상어 이빨 전사','shark-jaws'],['거북 등껍질 수호자','turtle'],['늪의 악어','croc-jaws'],['얼음 망령','spectre'],['조류를 읽는 자','triton-head']],
 [['심해 작살꾼','trident'],['빙벽 골렘','ice-golem'],['검은 물뱀','sea-serpent'],['서리 마법사','wizard-face'],['세이렌','mermaid']],
 [['촉수 괴물','giant-squid'],['가라앉은 성기사','closed-barbute'],['해구의 포식자','angler-fish'],['빙결의 여왕','queen-crown'],['폭풍을 부르는 자','lightning-storm']],
 [['심연의 크라켄','kraken-tentacle'],['태고의 고래','sperm-whale'],['바다뱀 레비아탄','sea-dragon'],['만년설의 거룡','wyvern'],['수장된 왕','crowned-skull']]],
light:[
 [['떠도는 견습기사','swordman'],['촛불 수도자','candle-holder'],['성당 사냥꾼','archer'],['낡은 방패지기','round-shield'],['눈먼 예언자','third-eye']],
 [['순례 검객','broadsword'],['종지기','ringing-bell'],['은빛 매','hawk-emblem'],['성문 경비병','shield'],['치유의 수녀','prayer']],
 [['이단 심문관','crossed-swords'],['철갑 성전사','armor-vest'],['흰 사슴','deer-head'],['서약의 창병','spears'],['성가대장','lyre']],
 [['빛바랜 성기사','templar-shield'],['대성당 석상','gargoyle'],['그리핀 정찰병','griffin-symbol'],['왕실 근위대','visored-helm'],['주교','pope-crown']],
 [['심판의 기사','winged-sword'],['성벽의 거인','colombian-statue'],['백색 사자','lion'],['불멸의 수호자','knight-banner'],['타락하지 않은 성녀','angel-outfit']],
 [['여명의 천사','angel-wings'],['황금 골렘','metal-golem-head'],['태양의 용기사','sword-altar'],['최후의 성왕','crown'],['대천사 장','winged-emblem']]],
nature:[
 [['이끼 고블린','goblin-head'],['나무껍질 꼬마','treehouse'],['독거미 새끼','spider-face'],['가시 고슴도치','hedgehog'],['버섯 주술사','mushroom-gills']],
 [['숲 추적자','hood'],['늙은 그루터기','tree-face'],['검은 늑대','wolf-howl'],['뿔 달린 살모사','snake'],['까마귀 드루이드','raven']],
 [['야만 부족 전사','barbarian'],['바위곰','bear-head'],['송곳니 표범','saber-toothed-cat-head'],['거대 사마귀','praying-mantis'],['뿔피리 사냥꾼','hunting-horn']],
 [['트롤 약탈자','troll'],['뿌리 거인','oak'],['미노타우로스','minotaur'],['맹독 여왕거미','hanging-spider'],['늑대인간 족장','werewolf']],
 [['키메라','goat'],['산을 짊어진 코뿔소','rhinoceros-horn'],['숲의 켄타우로스','centaur'],['가시 용','spiked-dragon-head'],['대지의 여사제','fairy']],
 [['태고의 맘모스','mammoth'],['세계수의 파수꾼','beech'],['숲을 삼키는 벌레','earth-worm'],['야수왕 베헤모스','gorilla'],['고대 숲의 신','stag-head']]]
};
// 마법·아이템: 속성마다 소울 1~6
const M={ // [이름, 아이콘, 대상, 효과, 설명]  대상: eunit=적 캐릭터, aunit=내 캐릭터
fire:[['불씨 던지기','flame','eunit',[['dmg',2]],'적 캐릭터 하나에게 피해 2'],
 ['화염 창','fire-spell-cast','eunit',[['dmg',4]],'적 캐릭터 하나에게 피해 4'],
 ['폭염','heat-haze',null,[['dmgAll',2]],'모든 적 캐릭터에게 피해 2'],
 ['화형식','burning-skull','eunit',[['dmg',8]],'적 캐릭터 하나에게 피해 8'],
 ['불바다','fire-wave',null,[['dmgAll',4]],'모든 적 캐릭터에게 피해 4'],
 ['종말의 유성','meteor-impact',null,[['dmgAll',6],['face',3]],'모든 적 캐릭터에게 피해 6, 상대 라이프 -3']],
water:[['물안개','fog','eunit',[['freeze'],['draw',1]],'적 하나를 빙결, 카드 1장 뽑기'],
 ['되돌리는 조류','splashy-stream','eunit',[['bounce']],'적 캐릭터 하나를 상대 손으로 돌려보내기'],
 ['심해의 지혜','open-book',null,[['draw',3]],'카드 3장 뽑기'],
 ['얼음 감옥','frozen-block',null,[['freezeAll'],['draw',1]],'모든 적 빙결, 카드 1장 뽑기'],
 ['해일','wave-crest',null,[['bounceAll',4]],'소울 4 이하의 적을 모두 손으로 돌려보내기'],
 ['대홍수','waves',null,[['bounceAll',9],['draw',2]],'모든 적을 손으로 돌려보내고 2장 뽑기']],
light:[['작은 기도','candle-light',null,[['heal',3]],'내 라이프 +3'],
 ['성스러운 방패','shield-reflect','aunit',[['buff',0,2,3]],'내 캐릭터 하나 방어 +2, 체력 +3'],
 ['심판의 빛','sunbeams','eunit',[['dmg',5]],'적 캐릭터 하나에게 피해 5'],
 ['축복','holy-grail',null,[['buffAll',1,1,2]],'내 캐릭터 모두 공격 +1, 방어 +1, 체력 +2'],
 ['정화','holy-water','eunit',[['destroy']],'적 캐릭터 하나 즉시 파괴'],
 ['천벌','lightning-trio',null,[['destroyAll'],['heal',5]],'모든 적 캐릭터 파괴, 내 라이프 +5']],
nature:[['가시 덩굴','thorny-vine','aunit',[['buff',1,0,2]],'내 캐릭터 하나 공격 +1, 체력 +2'],
 ['대지의 싹','sprout',null,[['ramp'],['draw',1]],'덱의 지형 1장을 바로 깔고 1장 뽑기'],
 ['야수의 분노','claw-slashes','aunit',[['buff',2,0,2]],'내 캐릭터 하나 공격 +2, 체력 +2'],
 ['숲의 치유','herbs-bundle',null,[['heal',5],['draw',2]],'내 라이프 +5, 카드 2장 뽑기'],
 ['되살아나는 숲','tree-roots',null,[['revive',2]],'내 무덤에서 가장 강한 캐릭터 2명 부활'],
 ['고대의 각성','oak-leaf',null,[['buffAll',2,0,3]],'내 캐릭터 모두 공격 +2, 체력 +3']]
};
const I={ // [이름, 아이콘, 공, 방, 체, 능력]
fire:[['그을린 단검','plain-dagger',2,0,0],['화염 도끼','war-axe',3,0,0],['용암 망치','warhammer',3,0,2],['지옥불 대검','flaming-claw',4,0,2,'rush'],['재앙의 낫','scythe',5,1,2,'pierce'],['마왕의 검','shard-sword',7,1,3,'rush']],
water:[['조개 방패','spiral-shell',0,1,1],['산호 창','stone-spear',1,1,1],['서리 송곳','icicles-aura',2,1,1,'freeze'],['심해의 갑옷','scale-mail',1,2,4],['빙룡의 비늘','dragon-shield',2,2,5,'freeze'],['해왕의 삼지창','harpoon-trident',5,2,5,'freeze']],
light:[['낡은 성표','cross-mark',0,0,3],['은 철퇴','flanged-mace',1,1,1],['수호자의 방패','checked-shield',0,2,3,'guard'],['성기사 갑주','breastplate',1,2,5,'guard'],['여명의 성검','relic-blade',4,2,4,'drain'],['천사의 날개','feathered-wing',5,3,6,'first']],
nature:[['짐승 송곳니','fangs',1,0,1],['가죽 갑옷','leather-vest',1,0,3],['가시 곤봉','spiked-bat',2,0,3],['고목의 방패','wooden-crate',0,1,6,'guard'],['맹수의 발톱','crossed-claws',4,0,3,'pierce'],['세계수의 가지','wood-stick',4,1,6,'drain']]
};

const EKW={fire:'rush',water:'freeze',light:'guard',nature:'pierce'};
const CARDS={},add=c=>(CARDS[c.id]=c);
for(const el in EL){
  add({id:el+'_land',type:'land',el,cost:0,name:EL[el].land[0],icon:EL[el].land[1],text:`${EL[el].name} 지형. 소울을 1 늘려 줘요`});
  U[el].forEach((row,i)=>{const c=i+1,half=Math.ceil(c/2);
    row.forEach(([name,icon],k)=>{
      const s=[[c+2,Math.floor((c-1)/3),c+1],[c,Math.ceil(c/3),c+3],[c+1,Math.floor(c/3),c+2],[c,Math.floor(c/4),c+1],[c+1,Math.floor((c+1)/3),c+1]][k];
      const kw=k===3?(el==='nature'&&c<3?[]:[EKW[el]]):k===1&&c>=3?['guard']:k===0&&c>=5?['first']:[];
      if(el==='light'&&(k===1||k===3))s[0]++; // 빛의 방패형·수호형은 조금 더 세요
      if(el==='fire'&&(k===0||k===3))s[2]++; // 불의 돌격형·돌진형은 덜 약하게
      let enter=null,et='';
      if(k===4){
        if(el==='fire'){enter=['ping',half];et=`등장: 적 캐릭터 하나에게 피해 ${half}`}
        if(el==='water'){enter=['draw',c>=5?2:1];et=`등장: 카드 ${c>=5?2:1}장 뽑기`}
        if(el==='light'){enter=['heal',half+1];et=`등장: 내 라이프 +${half+1}`}
        if(el==='nature'){const a=c>=4?1:0;enter=['buffOthers',a,0,half];et=`등장: 다른 내 캐릭터 ${a?'공격 +1, ':''}체력 +${half}`}
      }
      add({id:`${el}_u${c}_${k}`,type:'unit',el,cost:c,name,icon,atk:s[0],def:s[1],hp:s[2],kw,enter,
        text:[...kw.map(w=>`${KW[w][0]}: ${KW[w][1]}`),et].filter(Boolean).join(' · ')});
    });
  });
  M[el].forEach(([name,icon,target,fx,text],i)=>add({id:`${el}_m${i+1}`,type:'magic',el,cost:i+1,name,icon,target,fx,text}));
  I[el].forEach(([name,icon,atk,def,hp,k],i)=>add({id:`${el}_i${i+1}`,type:'item',el,cost:i+1,name,icon,atk,def,hp,kw:k?[k]:[],target:'aunit',
    text:`내 캐릭터에 장착: 공격 +${atk}, 방어 +${def}, 체력 +${hp}${k?` · ${KW[k][0]}`:''}`}));
}
g.EL=EL;g.KW=KW;g.CARDS=CARDS;
})(typeof window!=='undefined'?window:globalThis);
