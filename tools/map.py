# 카드마다: (이름, 그림) — 속성마다 소울 1~6 × [돌격, 방패, 균형, 능력, 정예]
U={}
def rows(t): return [[tuple(x.strip().split('=')) for x in line.split(',')] for line in t.strip().split('\n')]
U['fire']=rows("""
화염 개미=monsters/ant-fire,잿불 파수꾼=monsters/ant-firebane,약탈 고블린=goblins/pillager,핏빛 박쥐=monsters/bat-red,불씨 마녀=humans/mage-red+female
고블린 선동꾼=goblins/rouser,바위 전갈=monsters/scorpion-rock,화전민 도적=humans/bandit,불꼬리 맹수=monsters/redtail-cat,폭탄 개미=monsters/ant-firebomb
오크 투사=orcs/grunt,용비늘 총병=dwarves/dragonguard,늑대 기수=goblins/direwolver,광전사=dwarves/ulfserker,룬 대장장이=dwarves/runemaster
오크 학살자=orcs/slayer,드레이크 감시자=drakes/warden,화염 쇠뇌수=orcs/slurbow,악몽마=monsters/nightmare,불개미 여왕=monsters/ant-fire-queen
드레이크 검객=drakes/blademaster,드레이크 집행관=drakes/enforcer,화염 정령=monsters/fire_guardian,드레이크 소각자=drakes/burner,해골 깃발의 대군주=orcs/sovereign
재앙의 화룡=monsters/fire-dragon,화염의 심장=drakes/flameheart,오크 폭군=orcs/ruler,타오르는 망령=monsters/fire_wraith_A,지옥불 드레이크=drakes/inferno
""")
U['water']=rows("""
이빨 물고기=monsters/caribe,얼음등 새끼=monsters/small-icemonax,인어 사냥꾼=merfolk/hunter,늪 해마=monsters/seahorse,인어 견습사제=merfolk/initiate
인어 투사=merfolk/brawler,산호 갑옷병=merfolk/hoplite,늪 악어=monsters/crocodile,익사한 망자=undead/zombie-swimmer,심해 포식어=monsters/caribe-hunter
나가 검사=nagas/fighter,나가 철퇴병=nagas/naga-mace_warrior1,인어 창병=merfolk/spearman,서리 망령=undead/wraith,인어 요술사=merfolk/initiate-2
나가 쌍검사=nagas/dirkfang,빙각수=monsters/big-icemonax,심해 오징어=monsters/cuttlefish,설원의 거인=monsters/yeti,나가 고리술사=nagas/naga-ringcaster
삼지창 용사=merfolk/triton,나가 근위병=nagas/myrmidon,푸른 물뱀=monsters/water-serpent,안개 유령=undead/ghost,인어 여사제=merfolk/priestess
심해의 크라켄=monsters/kraken,해구의 촉수=monsters/deep-tentacle,바다의 재앙=monsters/sea-serpent,수확의 망령=undead/spectre,조류의 마녀=merfolk/enchantress
""")
U['light']=rows("""
시골 민병=humans/peasant,성문 창병=humans/spearman,성당 궁수=humans/bowman,드워프 수문병=dwarves/guard,떠도는 약초상=dunefolk/herbalist
결투가=humans/duelist,방패 검병=humans/swordsman,매 사냥꾼=dunefolk/falconer,파수 방패병=dwarves/sentinel,백의의 치유사=humans/mage-white+female
기마병=humans/cavalryman,중장 보병=humans/heavy-infantry,장창 기병=humans/lancer,드워프 전사=dwarves/fighter,백색 마도사=humans/mage-white
도끼창 기사=humans/halberdier,철갑 망치병=humans/iron-mauler,순례 기병=humans/horseman,성기사 부관=humans/lieutenant,빛의 여사제=humans/mage-light+female
대검 용사=humans/swordsman-3,왕실 근위대=humans/royal-guard,그리핀=monsters/gryphon,드워프 왕=dwarves/lord,대주교=humans/mage-light
백마의 성기사=humans/paladin,황금 왕실전사=humans/royal-warrior,대기사=humans/grand-knight,왕국 원수=humans/marshal,대마도사=humans/mage-arch+female
""")
U['nature']=rows("""
붉은 늑대=wolves/wolf-red,진흙 괴물=monsters/mudcrawler,엘프 궁수=elves/archer,잠자리 요괴=monsters/dragonfly,숲의 주술사=elves/shaman
검은 늑대=wolves/wolf-dark,새끼 트롤=trolls/whelp,엘프 검사=elves/fighter,숲 멧돼지=monsters/woodland_boar,장미의 드루이드=elves/druid
거대 늑대=wolves/wolf-great,큰곰=monsters/bear,엘프 척후병=elves/scout,독거미=monsters/giant-spider,엘프 대장=elves/captain
명사수=elves/marksman+female,트롤=trolls/troll,덩굴꼬리 사자=monsters/tritail-cat,녹색 비룡=monsters/wyvern,나비날개 요정=elves/shyde
숲의 검호=elves/hero,트롤 전사=trolls/troll-warrior,그림자 괴수=monsters/jumpcat,엘프 추적자=elves/ranger,숲의 여마법사=elves/sorceress
살아있는 고목=woses/wose,태고의 나무정령=woses/ancient-wose,트롤 영웅=trolls/troll-hero,엘프 대군주=elves/high-lord,숲의 요정여왕=elves/sylph
""")
# 마법: (이름, 그림)  "p:" 인물, "s:" 풍경
M={'fire':[('불씨 던지기','s:blacksmith'),('화염 창','p:humans/mage-red'),('폭염','s:landscape-desert'),('화형식','s:burning-wp'),('불바다','s:landscape-lava'),('종말의 유성','s:landscape-battlefield_nohumans')],
'water':[('물안개','s:fog-wp'),('되돌리는 조류','s:landscape-coast'),('심해의 지혜','p:humans/mage-silver+female'),('얼음 감옥','s:landscape-mountains-01'),('해일','s:landscape-beach'),('대홍수','s:river-wp')],
'light':[('작은 기도','s:httt_story8'),('성스러운 방패','s:knight-wp'),('심판의 빛','s:horse'),('축복','s:httt_story4'),('정화','s:httt_story5'),('천벌','s:httt_story2')],
'nature':[('가시 덩굴','s:swamp-02'),('대지의 싹','s:swamp-01'),('야수의 분노','p:wolves/wolf-chewing'),('숲의 치유','s:wesmere'),('되살아나는 숲','s:graves-wp'),('고대의 각성','s:grim-altar')]}
# 아이템: (이름, 인물, 가로중심, 세로중심, 확대 범위)  — 그림 속 무기/갑옷을 확대
I={'fire':[('그을린 단검','orcs/assassin',.62,.55,.55),('화염 도끼','dwarves/fighter',.74,.45,.55),('용암 망치','dwarves/fighter-2',.72,.40,.55),('지옥불 쇠뇌','orcs/slurbow',.68,.70,.60),('재앙의 낫','undead/death-knight',.35,.30,.60),('마왕의 곡도','orcs/warlord',.62,.40,.65)],
'water':[('청동 방패','merfolk/hoplite',.68,.45,.55),('산호 지팡이','merfolk/enchantress',.20,.28,.55),('서리 검','undead/wraith',.35,.35,.62),('심해의 갑옷','nagas/myrmidon',.52,.50,.60),('빙각 껍질','monsters/big-icemonax',.50,.62,.75),('해왕의 삼지창','merfolk/fighter',.30,.45,.60)],
'light':[('성스러운 지팡이','humans/mage-white',.72,.30,.55),('은 철퇴','humans/royal-warrior',.68,.68,.55),('수호자의 방패','humans/royal-guard',.74,.62,.58),('성기사 갑주','humans/general',.50,.48,.62),('여명의 성검','humans/royal-guard',.36,.64,.62),('천마의 날개','monsters/gryphon',.30,.30,.65)],
'nature':[('짐승 송곳니','wolves/wolf-great',.42,.30,.55),('사냥꾼의 가죽옷','humans/trapper',.50,.55,.60),('가시 곤봉','trolls/troll',.72,.32,.60),('고목의 방패','woses/ancient-wose',.55,.62,.62),('맹수의 발톱','monsters/bear-alt',.50,.72,.60),('세계수의 지팡이','elves/shaman',.80,.45,.65)]}
LAND={'fire':('잿불 화산','landscape-lava'),'water':('가라앉은 늪','swamp-03'),'light':('무너진 성채','landscape-castle'),'nature':('뒤틀린 숲','swamp-01')}
BG={'fire':['landscape-lava','burning-wp','landscape-desert','landscape-mountains-05','bones'],
'water':['swamp-03','landscape-coast','fog-wp','river-wp','landscape-mountains-01'],
'light':['landscape-castle','landscape-bridge_sun','landscape-mountains-04','horse','landscape-hills-01'],
'nature':['swamp-02','wesmere','swamp-01','landscape-hills-02','grim-altar']}
