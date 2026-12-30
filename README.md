# 🃏 네 개의 봉인 (베타)

불·물·빛·자연 네 속성의 어두운 판타지 카드 대전 게임입니다.

▶️ 플레이: https://kimminho21.github.io

- 덱 30~50장, 라이프 20, 시작 손패는 한 번만 다시 섞기
- 라운드마다 손패를 5장까지 채움 (라운드마다 한 번 셔플: 무작위 1장 버리고 손패 전체 교체)
- 필드 6칸. 마법도 필드에 올려 두고 공격/방어 순서가 오면 발동
- 휴대폰·PC 모두 끌어다 놓아 카드 사용, 내 유닛 순서 바꾸기
- 지형을 깔아 소울을 늘리고, 캐릭터·마법·아이템을 사용
- 라운드제: 둘이 동시에 30초 준비 → 전투. 공격턴/방어턴이 번갈아 오고, 공격턴 유닛이 왼쪽부터 모두 상대 맨 왼쪽을 공격
- 라이프를 때리면 그 캐릭터의 소울만큼 감소
- 현재는 컴퓨터 대전 (사람 대 사람은 나중에)

파일: `cards.js` 카드, `engine.js` 규칙·컴퓨터, `ui.js` 화면, `img/` 카드 그림

## 출처
배경음악: Wesnoth의 main_menu (Aleksi Aubry-Carlson), battle-epic (Doug Kaufman), GPL v2+

카드 그림: [The Battle for Wesnoth](https://github.com/wesnoth/wesnoth)의 일러스트를 합성 (GPL v2+ / CC BY-SA 4.0). 자세한 내용은 [img/CREDITS.md](img/CREDITS.md)
- 아이디·비밀번호 로그인, 랭킹(Firebase): 승리 +내 남은 라이프, 패배 −상대 남은 라이프
- 지형 속성별 3종, 전장 배경 3종
