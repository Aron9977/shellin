# 밤샘 작업 보고: 스토리북 디자인 시스템 정리

2026-12-09 · 브랜치 `chore/storybook-ds-cleanup` (출발점 `feature/popup-proposals` d0a286c) · 커밋 14개 · push·merge·PR·배포 없음

## 1. 먼저 볼 것

- **화면은 그대로다.** 스토리 스크린샷 142장을 처음 상태와 비교했고, 달라진 것은 내가 의도한 스토리 2장(칸 추가)과 새 스토리 2장뿐이다. Home·Settings 스토리 5장은 처음과 같다.
- **점검 명령 네 개가 모두 통과한다.** `npm run check:ds`, `npx tsc --noEmit`, `npx eslint src scripts`, `npx vitest run`(63파일 142테스트).
- **기준을 다 채우지 못한 곳이 세 군데 있다.** 숨기지 않고 예외 목록과 이 보고서에 적었다.
  1. Tailwind `%` 임의값 15개가 남았다. 새 `component-values` 값이 있어야 바꿀 수 있어 질문으로 남겼다.
  2. 화면에서 `className`으로 모양을 바꾸는 곳이 아직 있다. prop 이름을 새로 지어야 하거나 픽셀이 달라져 제안으로 남겼다.
  3. 겹치는 컴포넌트 통합은 1건만 했다. 나머지는 화면이 달라져 제안으로 남겼다.
- **확인 못 한 것**: 로그인한 실제 앱(localhost:3000), `next build`. 이유는 2장 표에 있다.
- **아침에 할 일**: Storybook을 껐다 켠다(사이드바 섹션 제목이 그래야 보인다) → 사이드바와 이 보고서의 질문 목록(7장)을 본다 → 받아들일지 정한다. 커밋은 단위별로 나뉘어 있어 하나씩 되돌릴 수 있다(6장).

사이드바 최종 모습: [docs/overnight/sidebar-after.png](overnight/sidebar-after.png)

## 2. 완료 기준별 결과

| 기준 | 결과 | 근거 |
| --- | --- | --- |
| 1(a) 안 쓰는 prop 제거 | 통과 (남긴 것 56개는 이유 있음) | 19개 제거. `check:ds` [props] 통과. 남긴 56개는 `scripts/check-ds.allow.json`에 이유: Figma에서 읽은 variant·불린·텍스트 속성 41개, 접근성 이름·값의 짝·placeholder 4개, 질문 목록 11개 |
| 1(b) className·래퍼로 만든 모양을 prop으로 | **일부만** | 5건 올림(3장). 남은 곳은 4장 "제안". 이 항목은 자동 점검이 없다 |
| 1(c) 같은 뜻의 prop은 이름·값이 같다 | 통과 | `check:ds` [이름] 통과. 규칙: 끄기 = `disable`, 스크린리더 이름 = `ariaLabel`, 키보드 포커스 = `focus`, 날짜 = `selectedDate`·`onSelectDate`, 값 X의 짝 = `onXChange`, 여러 단어 값 = kebab-case |
| 1(d) 제품에서 쓰는 값이 All Variants·Controls에 있다 | 통과 (범위 제한 있음) | `check:ds` [값] 통과. 값이 정해진 prop(유니언)과 불린 prop만 본다. 아이콘 이름·글자·색처럼 자유로운 값은 보지 않는다 |
| 2 통합과 네스티드 | **일부만** | 품게 고친 것 1건(Resource/Content → List Cell). 나머지 18건은 제안(4장) |
| 3 사이드바 네 묶음 | 통과 | `check:ds` [사이드바] 통과, [sidebar-after.png](overnight/sidebar-after.png). `CLAUDE.md` 스토리 규칙과 Guide 문서 표도 고침 |
| 4 스토리 규칙 (모든 컴포넌트에 Default·All Variants 두 개) | 통과 | `check:ds` [스토리] 통과. 컴포넌트 46개, 스토리 파일 63개. 스토리가 없던 `Icon`에 추가 |
| 4 색상 값·px 값·임의값 없음 | **실패 (15개 남김)** | 색상 값 0건, px 값 0건. Tailwind `%` 임의값 15개(Task Input 13, Task Item 1, GNB 1)는 예외 목록에 넣어 점검은 통과시켰다. 7장 질문 2 |
| 확인 장치: 스크린샷 전후 비교 | 통과 | `node scripts/story-shots.mjs compare original after` → 같음 137, 미세 1(1픽셀, 색 차이 1/255, 글꼴 흔들림), 다름 2(의도), 새로 생김 2(Icon). 그림은 `.story-shots/original`, `.story-shots/after`, 차이는 `.story-shots/diff-original-after` |
| 확인 장치: Home·Settings 전후 같음 | 통과 | `Screens.stories.tsx--home`, `Settings.stories.tsx--account·display·category·rules` 5장 모두 "같음". 되돌린 커밋 없음 |
| 확인 장치: 자동 점검 명령 | 통과 | `npm run check:ds` → "점검 통과 (컴포넌트 46개, 스토리 파일 63개)". 예외 수도 같이 출력한다 |
| tsc · eslint · vitest | 통과 | tsc 오류 0, eslint(`src`, `scripts`, `.storybook`) 오류·경고 0, vitest 63파일 142테스트 통과 |
| 바꾼 prop이 걸린 동작 | 통과 (스토리에서) | Home·Settings 스토리를 Playwright로 눌러 봄: 별 끄기, 우클릭 메뉴 삭제(빨간 글자) → 확인 창, 더블클릭 고치기 입력칸 이름, 미니 캘린더 날짜 선택 → 투데이 날짜, 설정의 패널 접기 Disable, 닉네임 저장 Disable ↔ 켜짐, 카테고리 메뉴 삭제, Color Picker 견본 8개. 콘솔 오류 없음 |
| 로그인한 실제 앱 | **확인 못 함** | Aside 브라우저 "Minkyu Hwang (황민규)" 프로필로 localhost:3000을 열었더니 로그인이 안 돼 있어 `/login`으로 갔다. 다른 프로필 2개에는 Shellin 탭이 없었고 3개는 응답하지 않았다. 구글 로그인 버튼은 누르지 않았다. 로그인 페이지가 뜨는 것까지만 확인 |
| `next build` | **확인 못 함** | 개발 서버가 켜져 있어 돌리지 않았다. 타입은 tsc로만 확인 |

Figma 근거는 하위 에이전트가 `get_metadata`·`get_design_context`로 읽은 것이다(쓰기 없음). 못 읽은 것: Today Panel의 불린·텍스트 속성, Select의 Placeholder 텍스트 속성, GNB Control·Inbox variant에만 있을 수 있는 속성.

## 3. 컴포넌트별 prop 변경

### 이름을 바꾼 것

| 컴포넌트 | 전 | 후 | 이유 |
| --- | --- | --- | --- |
| Icon Button, Status Toggle, Switch, Toggle, Resize Handle, TextField | `label` | `ariaLabel` | 보이지 않는 스크린리더 이름인데 `label`이었다. `label`은 보이는 글자에만 쓴다 (Checkbox Item, Segment 등) |
| `useInlineTitleEdit`가 돌려주는 값 | `label` | `ariaLabel` | TextField에 펼쳐 넘기는 값이라 같이 바꿈 |
| Resource/Content | `focused` | `focus` | Select·Resource/Outline의 `focus`와 같은 뜻 |
| Alert | `variant="single action"`, `"double action"` | `"single-action"`, `"double-action"` | 다른 컴포넌트의 여러 단어 값(`drop-target`, `in-progress`)과 같은 표기 |
| Calendar_Small, Period Picker | `selected`, `onSelect` | `selectedDate`, `onSelectDate` | Month Grid·GNB control과 같은 이름. Number Button의 `selected`(불린)와 헷갈리지 않게 |
| Task Item | `onFavoriteToggle()` | `onFavoriteChange(favorite)` | 값 `favorite`의 짝. Favorite Toggle의 `onActiveChange`를 그대로 잇는다 |

### 더한 것

| 컴포넌트 | prop | 이유 |
| --- | --- | --- |
| Icon Button | `disable` | 화면이 HTML `disabled`를 직접 넘기고 있었다. Figma에 Disable variant 있음 |
| Text Button | `disable` | 위와 같음. Figma에 Disable variant 있음 |
| Text Button | `negative` | Task Detail의 "삭제"가 `className`으로 빨간 글자를 만들고 있었다. Figma에는 없음(코드 먼저) |
| Resource/Content, Menu 항목 | `negative` | Task Menu와 설정 카테고리 메뉴가 `label`에 빨간 글자 span을 직접 넣고 있었다. Figma에는 없음(코드 먼저) |

### 뺀 것 (19개)

| 컴포넌트 | prop | 이유 |
| --- | --- | --- |
| Calendar_Small, Date Picker, Day Label, Inbox Row, Month Grid, Time Cell, Today Row, Alert, Avatar, Checkbox Item, List Section, Popover, Resize Handle, Resource/Outline, Select, Toast | `className` | 제품 코드 어디에서도 넘기지 않는다. Figma 속성도 아니다 |
| Color Picker | `colors` | 늘 기본 8색만 쓴다 |
| Favorite Toggle | `defaultActive` | 어디에서도 넘기지 않는다 |
| Date Picker | `clearable` | 늘 기본값(true)으로만 쓴다 |

Color Picker의 `className`은 설정 화면이 쓰고 있어 남겼다. 시안 파일(`PopupProposals.tsx`)은 Alert의 `className`을 받고 있어 시안 쪽 타입에만 남겼다.

### 남긴 것

`scripts/check-ds.allow.json`에 prop마다 이유가 있다. Figma에 variant·불린·텍스트 속성으로 있는 것 41개(근거 노드 번호 포함), 접근성 이름(`ariaLabel`, `alt`)·값의 짝(`onCheckedChange`)·Select `placeholder` 4개, 애매해서 질문으로 남긴 것 11개(7장 질문 3).

## 4. 통합과 네스티드

### 바꾼 것

- **Resource/Content가 List Cell의 Selected·Disable을 그대로 쓴다.** 전에는 List Cell을 품고도 선택 색, 오른쪽 체크, 흐림을 직접 다시 그렸다. 스크린샷 같음.
- 화면의 래퍼를 prop으로 올린 4건은 3장 "더한 것".

### 제안으로 남긴 것

화면이 달라지거나 새 이름·새 값이 필요해서 손대지 않았다.

**겹치는 컴포넌트**

| 무엇 | 왜 안 했나 |
| --- | --- |
| Today Row와 Inbox Row의 Empty·Drop Target이 `overflow-clip` 하나만 다르다 | 합치려면 새 컴포넌트 이름이 필요하다 |
| Date Picker의 버튼이 Select(Small)과 거의 같다 | 아이콘과 간격이 달라 품으면 픽셀이 바뀐다 |
| Alert의 버튼을 Solid Button으로 | 라운드·글자·색이 다르다. Alert 주석의 "Solid Button에 Assistive/Small만 있어"는 낡은 설명이다 |
| Alert의 구분선을 Divider로 | 색이 다르다 (line/neutral) |
| Toast의 버튼(`ToastAction`)을 Text Button으로 | 모양이 다르다 |
| Menu의 판과 Popover의 판이 같다 | 지금은 Menu가 `Popover surface={false}` 위에 자기 판을 그린다 |
| Month Grid의 날짜 숫자를 Number Button으로 | 원형이고 빛 번짐이 없어 모양이 다르다 |
| Time Table·Month Grid가 Time Cell의 테두리·15분선 클래스를 복제한다 | 그리는 방식이 달라 품으면 구조를 바꿔야 한다 |
| 패널 틀(둥근 배경 + 모서리 빛 + 안쪽 그림자 + 아래 페이드 + 제목)이 Today Panel·Time Table·설정 패널에 세 벌 | 새 컴포넌트 이름이 필요하다 |
| 이전·다음·오늘 묶음이 Today Panel과 Time Table에 두 벌 | 새 컴포넌트 이름이 필요하다 |
| 카테고리 색 점이 Task Detail과 Month Grid에 두 벌 | Figma에 "Color Chip" 페이지가 있다. 이름을 정하면 뽑을 수 있다 |
| GNB 필터 줄이 Checkbox Item이 아니라 List Cell + Checkbox다 | 그래서 Checkbox Item은 제품에서 한 번도 안 쓰인다. 바꾸면 간격이 달라진다 |
| GNB 필터 제목이 List Section 제목과 비슷하다 | 글자 스타일이 다르다 |
| 설정 메뉴의 미끄러지는 선택 배경이 Segmented Control과 같은 방식이다 | 모양이 달라 공용으로 뽑으려면 새 이름이 필요하다 |
| Toggle·Favorite Toggle·Number Button이 "스스로 기억 / 바깥에서 정함"을 각자 구현한다 | 동작 코드라 화면과 무관하지만 공용 훅 이름이 필요하다 |

**아직 `className`·래퍼로 만드는 모양** (prop 이름을 정해야 올릴 수 있다)

| 어디 | 무엇 |
| --- | --- |
| Divider | 투명도 28%를 `className`으로 (8곳), 35% 1곳, 반 헤어라인 1곳 |
| Icon Button | 투명도 61%(4곳)·52%·28%, 아이콘 색 덮어쓰기 |
| Number Button | `selected={false} disable`로 개수 표시를 만든다 (GNB 현황 3곳). Figma에 "Number Badge" 페이지가 따로 있다 |
| Menu | 너비와 위아래 여백을 `!w-…`, `!py-0`으로 덮어쓴다 (Task Menu, Avatar, 설정, Select) |
| Solid Button | 글자를 굵게·빨갛게 만드는 span을 children에 넣는다 (설정 > 계정). Figma의 Variant=Negative와 뜻이 달라 `negative`로 올리지 않았다 |
| Text Button | 74% 래퍼(설정), 아이콘 52%(Task List) |
| List Cell | 래퍼에서 인터랙션 영역 변수를 덮어쓴다 (설정 2곳) |
| Resource/Action Area | 둥근 아래 모서리와 위 여백을 `className`으로 |
| Color Picker | 설정 화면이 `p-sm`을 넘긴다 |
| Calendar_Small | 요일 줄을 74% 래퍼로 감싼다 |
| 설정 카테고리 목록 | Checkbox를 색 견본처럼 쓰고, 색 견본 버튼을 직접 그린다 |
| GNB, Time Table | `!transition-none`, `!min-w-…` 덮어쓰기 |

## 5. 사이드바

위에서부터 네 묶음이고, 묶음 이름은 섹션 제목으로 보인다.

| 묶음 | 들어 있는 것 (순서대로) |
| --- | --- |
| Components | Solid Button, Icon Button, Text Button, Scroll Bar, Divider, Switch, Checkbox Item(안에 Resource/Checkbox), Avatar, Toggle, Favorite Toggle, Status Toggle, Calendar_Small(안에 Resource/Number Button), Segmented Control(안에 Resource/Segment), List Cell, List Section, Task Item, Today Row, Inbox Row, 그 뒤 이름순: Alert, Color Picker, Date Picker, Day Label, Icon, Menu, Popover, Resize Handle, Resource(Action Area, Content, Outline), Select, Task Input, TextField, Time Cell, Toast |
| Compositions | GNB, Today Panel, Task List, Time Table, Month Grid, Task Detail, Task Menu, Period Picker |
| Screens | Home, Settings, Proposals(Category Settings, Alert, Task Detail) |
| Foundations | Color, Scale, Typography, Shadow, Icons, Guides, Code |

**나눈 기준**

- Components와 Compositions: 일정·카테고리 데이터나 화면 상태를 받아야 그려지는 영역·팝업이면 Compositions, 그것 없이 그려지면 Components다. Task Item·Today Row·Inbox Row·Calendar_Small·Date Picker는 값만 받으므로 Components에 뒀다.
- Proposals는 Screens 안에 뒀다. 컴포넌트가 아니라 화면 위에 놓고 비교하는 시안이고, 맨 위 묶음을 네 개로 지키기 위해서다.
- Guides와 Code는 Foundations 안에 뒀다. 컴포넌트가 아닌 읽을거리라 토큰과 함께 맨 아래에 모았다.
- Components 안의 앞 18개는 전에 정해 둔 순서를 그대로 뒀다. 나머지는 파일 순서 대신 이름순으로 바꿨다.

**주소가 바뀐 스토리**: Foundations(Color·Scale·Typography·Shadow·Icons)를 뺀 전부다. 규칙은 아래와 같다.

| 전 | 후 | 예 |
| --- | --- | --- |
| `<컴포넌트>--…` | `components-<컴포넌트>--…` | `icon-button--default` → `components-icon-button--default` |
| GNB, Today Panel, Task List, Time Table, Month Grid, Task Detail, Task Menu, Period Picker | `compositions-…` | `gnb--all-variants` → `compositions-gnb--all-variants` |
| `home--home`, `settings--…` | `screens-home--home`, `screens-settings--…` | `settings--account` → `screens-settings--account` |
| `proposals-…` | `screens-proposals-…` | `proposals-alert-a--…` → `screens-proposals-alert-a--…` |
| `guides-…`, `code-…` | `foundations-guides-…`, `foundations-code-…` | 문서 두 개 |

리소스 규칙(`<컴포넌트>/Resource/<이름>`)은 그대로이고 앞에 `Components/`만 붙었다.

## 6. 커밋 목록

아래가 최신이다. 모두 `chore/storybook-ds-cleanup`에만 있다.

| 커밋 | 내용 |
| --- | --- |
| 35c4cb7 | 확인 장치: 스토리 스크린샷 찍고 비교하기 (`scripts/story-shots.mjs`, `npm run shots`) |
| db5ed1c | 확인 장치: 디자인 시스템 점검 명령 (`scripts/check-ds.mjs`, `npm run check:ds`) |
| b25a240 | 스크린리더용 이름을 `ariaLabel`로 통일 |
| 0de7e7e | Icon Button·Text Button에 `disable`, Text Button에 `negative` |
| 9f5edd4 | Resource/Content가 List Cell의 Selected·Disable을 품음, `focused` → `focus` |
| 7af8913 | Alert `variant` 값을 kebab-case로 |
| 1ca56cf | 날짜는 `selectedDate`·`onSelectDate`, 별은 `onFavoriteChange` |
| e79f998 | 안 쓰는 prop 19개 제거 |
| 6a38887 | Icon 스토리 추가, GNB Enter Tab 컨트롤 켜기 |
| 1e56de7 | 예외 목록에 이유 적기, 점검이 예외 수를 출력 |
| 367a6f5 | 사이드바 네 묶음, `CLAUDE.md` 스토리 규칙·Guide 문서 표 |
| 7d14e45 | Menu·Resource/Content `negative` |
| ced6cc4 | Menu Auto Focus 컨트롤, 점검이 불린 prop의 Controls도 봄 |
| (이 보고서) | `docs/overnight-report.md`, `docs/overnight/sidebar-after.png` |

하나만 되돌리려면 `git revert <커밋>`. 전부 버리려면 브랜치를 지우면 된다. `.claude/settings.json`은 건드리지 않았고 커밋에도 없다.

## 7. 질문 목록

추천안을 먼저 적었다.

1. **Components 안 순서.** 지금은 전에 정한 18개 순서 + 나머지 이름순이다. 추천: 그대로 둔다. 전부 이름순이나 성격별로 바꾸려면 `.storybook/preview.tsx`의 `order` 한 줄만 고치면 된다.
2. **Tailwind `%` 임의값 15개.** Task Input의 빛 번짐 위치·크기 13개, Task Item 타임블록 빛 번짐 1개(`inset-[-256.67%]`), GNB 그라디언트 크기 1개(`bg-[length:100%_100%]`). 추천: `component-values.css`에 이름 붙여 넣는다. 새 값을 만들지 말라는 선 때문에 하지 않았다.
3. **애매해서 남긴 prop 11개.** 추천은 괄호 안.
   - Avatar `menu`·`menuItems`·`onMenuSelect`: 12월 8일에 넣었지만 제품에서 아직 켜지 않았다. (쓸 계획이면 유지, 아니면 제거)
   - Task Input `onAddClick`·`onTimeClick`: 첨부·마감기한 기능의 연결 자리다. (유지)
   - Task List `date`: 스토리만 넘긴다. (유지) / `onAddClick`: 아무도 안 넘긴다. (제거)
   - TextField `maxLines`: 제품은 기본값 3만 쓴다. (유지)
   - Checkbox Item `color`: Figma에 없고, Checkbox Item 자체를 제품이 안 쓴다. (GNB 필터를 Checkbox Item으로 바꿀지와 함께 결정)
   - Color Picker `size`: 값이 Small 하나뿐이고 Figma에 컴포넌트가 없다. (Figma에 만들 때까지 유지)
   - Segment `divider`: Figma에서는 속성이 아니라 레이어다. (Figma에 맞춰 제거하거나 Figma에 속성 추가)
4. **`className`으로 만드는 모양을 prop으로 올릴지** (4장 두 번째 표). 추천: Divider 투명도와 Number Button 개수 표시부터. 이름을 정해 주면 올린다.
5. **PRD 6장에 반영할 이름.** PRD는 고치지 않았다. 3장 "이름을 바꾼 것"·"더한 것"·"뺀 것"과 Alert 값 표기가 PRD와 달라졌다. 받아들이면 PRD를 맞춰야 한다.
6. **Guide 문서.** 사이드바 표와 Today Row 값(Drop Target)만 고쳤다. "둘과 이 페이지가 다르면 PRD가 맞습니다" 같은 문구와 나머지 낡은 내용은 그대로다.
7. **`Icon`의 자리.** 컴포넌트라서 Components에 스토리를 만들었다. 아이콘 전체 목록은 Foundations/Icons에 그대로 있다. 추천: 그대로.
8. **실제 앱 확인.** localhost:3000에 로그인된 브라우저가 없어 못 봤다. 아침에 한 번 열어 보면 된다.

## 8. Figma에서 고쳐야 할 이름

코드가 먼저 바뀌었거나 Figma가 옛 이름인 것이다. Figma는 읽기만 했다.

| Figma 지금 | 바꿀 이름 | 노드 |
| --- | --- | --- |
| Checkbox | Checkbox Item | 7:24980 |
| Favorite Button | Favorite Toggle | 42:77505 |
| Resource/Button | Segment | 21:48539 |
| Resource/Check box | Status Toggle | 7:25112 |
| Calendar (날짜 칸 "Calendar Day", 요일 칸 "Component 26~32") | Calendar_Small (날짜 칸 Number Button) | 57:95669 |
| GNB Menu | Toggle | 271:89724 |
| Today Row `Variant=Focused` | `Variant=Drop Target` | 42:79644 |
| Segmented Control의 5·6번째 레이어 "Segment 4" | Segment 5, Segment 6 | 21:48484 |

**코드에 먼저 생겨 Figma에 없는 속성**: Text Button `Negative`, Resource/Content `Negative`·`Focus`, Toast `Trailing Content`, Status Toggle 채움 색, Avatar 메뉴. 컴포넌트째 없는 것은 Checkbox(리소스), Number Button, Color Picker, Date Picker, Popover, Resize Handle, Task Detail, Task Menu, Period Picker, Month Grid다.

**Figma와 코드가 다른 것**

- Segment의 Leading Icon: Figma에서는 Label 오른쪽에 그려지고, 코드는 왼쪽이다.
- Segment의 Divider: Figma에서는 속성이 아니라 레이어다.
- GNB: Figma에 `Scrolled=True` variant가 없다. 접힌 모양은 `Variant=GNB`이고 코드는 `defaultCollapsed`다.

Figma에는 있고 코드에 없는 variant(Solid Button Primary·Secondary·Negative·Medium·Loading, Icon Button Badge, Text Button Primary·Secondary·Underlined, Divider Thick, Avatar Small·Large·XL 등)는 "Home에서 쓰는 variant만 만든다"는 규칙대로라 고칠 것이 아니다.

## 9. 불가능 목록

같은 문제에 세 번 실패한 것은 없어 `docs/impossible.md`는 만들지 않았다. 선 때문에 하지 않은 것은 7장 질문 2(새 값), 4(새 이름)이고, 확인 못 한 것은 2장 표의 두 줄이다.

## 10. 참고

- 스크린샷 비교는 `npm run shots -- capture <이름>` → `npm run shots -- compare <전> <후>`. Storybook이 켜져 있어야 한다. 결과는 `.story-shots/`(git에 안 올라감).
- 글꼴 로딩 때문에 같은 화면도 1~6장이 흔들려서, 기준을 세 벌 찍고 다른 것만 다시 찍어 판단한다.
- 사이드바 섹션 제목을 확인하려고 Storybook을 6007 포트에 잠깐 띄웠다가 껐다. 켜 둔 6006은 건드리지 않았다.
- Aside 브라우저의 "Minkyu Hwang (황민규)" 프로필에 localhost:3000 탭을 하나 열었다가 닫았다. Aside CLI 업데이트 안내가 떴지만 설치하지 않았다.
