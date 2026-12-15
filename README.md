# 마음패

손으로 돌려보는 3D 감사패. 주는 사람이 마음을 적으면 AI가 문구와 디자인을 다듬고, 함께한 사람들의 한마디를 상패 뒷면에 새겨 링크로 전한다.

- `index.html` 소개 + 만들기 (4단계)
- `p.html` 감사패 보기 · 한마디 남기기 · 관리 (`?id=` / `&w=` 작성 링크 / `&a=` 관리 링크)
- `js/plaque3d.js` 3D 엔진 (재질·명판·글꼴·장식·모양·배경)
- `js/api.js` Supabase RPC(`maeum_*`)와 AI 함수(`maeum-ai`) 연결

## 패 분류 더하기
묶음(상황)과 패 종류는 `js/kinds.js` 한 곳에 있어요. 묶음은 `groups`에, 패 종류는 각 종류의 `types`에 한 줄 더하면
만들기 화면·받는 분 화면·카톡 미리보기에 같이 나와요. 저장은 지금처럼 새길 제목으로 구분해서 DB는 바꾸지 않아도 돼요.

## 찾는 패 의견
만들기 1단계 묶음 아래 '찾는 패가 없나요?' 칸에 적은 내용은 Supabase `maeum_feedback` 표에 쌓여요(RPC `maeum_feedback`, 쓰기만 되고 밖에서는 읽을 수 없음). 모아 볼 때는 Supabase SQL 편집기에서 `select * from maeum_feedback order by created_at desc;`
