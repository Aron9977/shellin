# Shellin

떠오른 일정을 인박스에 쏟아내고, 투데이로 옮기고, 타임블록에 배치하는 과정을 홈 화면 하나에서 끝내는 웹 일정 관리 서비스. 2주 MVP(데스크톱 웹, 다크 테마)를 만든다.

**기준 문서는 [docs/PRD.md](docs/PRD.md)다.** 이 파일과 PRD가 다르면 PRD가 맞다. 작업 전에 해당 장을 확인한다.

@docs/PRD.md

## 스택 (고정, 바꾸지 않음)

- Next.js (App Router) + React + TypeScript
- Tailwind CSS, 디자인 토큰은 CSS 변수
- Supabase (로그인, `tasks`·`categories` 저장)
- dnd-kit (드래그)
- GitHub + Vercel 배포

새 라이브러리가 필요하면 추가하기 전에 먼저 묻는다.

## 이름 규칙: PRD 6장을 그대로 따른다

- 코드 컴포넌트 이름 = Figma 컴포넌트 이름에서 공백을 뺀 것. 예: Task Item → `TaskItem`, Today Panel → `TodayPanel`, Time Cell → `TimeCell`.
- Figma variant 속성 = 코드 props. 예: Task Item의 `Type`, `Status`, `Interaction` → `type`, `status`, `interaction`.
- PRD 6장 "이름 사전"에 없는 컴포넌트·props 이름을 지어내지 않는다. 새 이름이 필요하면 작업을 멈추고 알린다. Figma와 PRD를 먼저 고친 뒤에 코드에 쓴다.
- "이전 Figma 이름"(Checklist, CheckBox, Textfield, Component 1 등)은 코드에 쓰지 않는다.
- 일정 상태 값은 DB 값 `not_started` | `in_progress` | `completed`를 그대로 쓴다.
- 디자인 시스템 공용 컴포넌트(Icon Button, Solid Button, Text Button, Check box, List Cell, Segmented Control, Divider)는 디자인 시스템의 이름과 구조를 유지한다.

## 데이터 규칙 (PRD 4장)

- 일정 데이터를 저장하는 테이블은 `tasks`, `categories` 두 개뿐이다. 인박스·투데이·타임블록 테이블이나 상태를 따로 만들지 않는다. 그 밖에는 개발자에게 보내는 메시지 `feedback`만 있다 (2026-12-16, PRD 4장).
- 어느 영역에 보일지는 일정의 값으로 정한다.
  - 인박스: `date` 없음
  - 투데이: `date` 있음
  - 타임블록: `date`, `start_time`, `end_time` 모두 있음
- 드래그는 이 값을 채우거나 비우는 동작이다. 규칙은 PRD 5장 "드래그 규칙" 표를 따른다.
- 시간은 15분 단위다. 새 타임블록의 길이는 1시간이다.
- 컨트롤 탭의 숫자(중요, 마감기한 임박, 미시작)는 저장하지 않고 일정에서 계산한다.
- 일정을 바꾸면 인박스, 투데이, 타임블록에 즉시 반영돼야 한다.

## 작업 규칙 (PRD 8장)

- **한 번에 컴포넌트 하나, 기능 하나만** 작업한다. 요청 범위를 넘는 수정은 하지 않는다.
- **컴포넌트를 만들 때마다 스토리도 같이 만든다.** 컴포넌트 옆에 `이름.stories.tsx`를 둔다.
  - 제품 코드에서 쓰는 prop 값(사이즈·상태·색·Disable 등)은 모두 스토리에 보여야 한다. 코드에서 새 값을 쓰기 시작하면 그 스토리에도 넣는다.
  - 사이드바는 위에서부터 다섯 묶음이다 (2026-12-09, Plan은 2026-12-10): `Components`(기본 컴포넌트) → `Compositions`(화면 단위 컴포넌트) → `Screens`(화면) → `Foundations`(토큰·문서) → `Plan`(기획 문서, 맨 아래). 스토리 제목(`title`)은 `<묶음>/<Figma 컴포넌트 이름>`으로 쓴다. 예: `Components/Icon Button`, `Components/List Cell`, `Compositions/GNB`, `Screens/Home`
    - `Components`: 컴포넌트 하나 (Icon Button, List Cell, Task Item, Today Row, Calendar_Small, Date Picker, Time Table, Month Grid 등). Time Table·Month Grid처럼 일정 데이터를 받아도, 화면의 한 영역에 품기는 부품이면 Components다 (2026-12-09)
    - `Compositions`: 컴포넌트가 섞여 화면의 한 영역이나 팝업이 되는 것 (GNB, Today Panel, Timeblock Panel, Task Detail). Timeblock Panel은 Time Table과 Month Grid를 품고, Period Picker는 Timeblock Panel에서만 쓰여 그 리소스다 (2026-12-10)
    - `Screens`: 화면 (Login, Home, Settings)과 시안 (`Screens/Proposals/…`)
    - `Foundations`: Color·Scale·Typography·Shadow·Icons, 그 뒤에 문서 (`Foundations/Guides/…`, `Foundations/Code/…`)
    - `Plan`: 기획 문서 (PRD, 작업 규칙, 시안 정리, 작업 보고). `src/docs/plan/*.mdx`가 `docs/`의 Markdown 파일을 그대로 읽어 보여 준다. 문서를 고칠 때는 원본을 고친다
    - 묶음 안 순서는 `.storybook/preview.tsx` storySort의 `order`에 적은 순서, 적지 않은 것은 그 뒤에 이름순. 묶음 이름은 섹션 제목으로 보인다 (`.storybook/manager.ts` showRoots true)
  - 한 컴포넌트 안에서만 쓰는 리소스 컴포넌트("○○를 △△의 리소스로 넣어줘")는 사이드바에서 그 컴포넌트 폴더 안에 넣는다: `title: "Components/<컴포넌트>/Resource/<이름>"` (예: `Components/Time Table/Resource/Day Label`, `Compositions/Today Panel/Resource/Task List`). Components에 있는 것이 Compositions 하나에서만 쓰여도 리소스로 옮기지 않는다(Task Input, Inbox Row, Toggle은 Components 그대로). 여러 곳에서 쓰여도 주인 컴포넌트가 분명하면 그 컴포넌트의 리소스다: Resource/Action Area → Menu(Task Detail·Date Picker도 씀), Resource/Outline → Select(Date Picker도 씀) (2026-12-10). 부모가 직접 그리지 않는 리소스(Task Item의 Task Menu)는 `scripts/check-ds.allow.json`의 `resources`에 이유를 적는다 (2026-12-09). 리소스는 그 컴포넌트의 Docs·Default·All Variants 아래 맨 밑에 온다(`preview.tsx` storySort) (2026-12-08, 묶음은 2026-12-09)
  - 컨트롤 이름과 값은 Figma variant 속성과 같게 보이게 한다. 예: 컨트롤 `Variant`, 값 `Assistive` (`argTypes`의 `name`과 `control.labels`)
  - 컴포넌트 스토리는 두 개만 둔다 — `Default`(Controls로 값을 바꿔 본다)와 `All Variants`(모양이 바뀌는 prop 조합을 한 화면에 격자로 펼친다, 칸마다 `Variant=…, Size=…` 라벨). 동작 데모 스토리는 만들지 않는다. 화면(Home, Settings), Foundations, 시안(Proposals) 스토리는 예외.
    - All Variants는 공용 헬퍼 `src/stories/VariantGrid.tsx`(`VariantGrid`, `VariantCell`, 조합이 많으면 `VariantSection`, Popover 위 컴포넌트는 `AnchoredCell`)로 만들고 `parameters: ALL_VARIANTS_PARAMETERS`로 컨트롤을 끈다. 조합이 많으면 줄과 칸에 prop을 하나씩 나누고 Figma에 없는 조합은 뺀다.
- **토큰 규칙** (자세한 내용은 아래 "토큰" 장)
  - 토큰은 atomic → scale → semantic 3개 파일로 관리한다. 글자는 typography 파일, 그림자는 shadow 파일 하나로 관리한다.
  - 컴포넌트는 시맨틱 컬러와 scale 토큰만 쓴다. 아토믹과 색상 값, px 값을 직접 쓰지 않는다. Tailwind 임의값(`bg-[#...]`, `w-[368px]`)도 쓰지 않는다.
  - 글자 스타일은 typography 클래스만 쓴다.
- **스크롤 바 규칙** (2026-12-08)
  - 스크롤 바는 `ScrollBar`만 쓰고, 스크롤하는 요소를 `target`(ref)으로 넘긴다. 쓰는 곳에서 막대 길이·위치·보이기를 따로 계산하지 않는다.
  - 막대 길이는 스크롤 깊이(보이는 높이 / 전체 높이), 위치는 스크롤 위치로 `ScrollBar`가 계산한다. 내용이 넘치지 않으면 그리지 않는다.
  - 사용자가 스크롤할 때만 보이고(61%), 멈추면 잠시 뒤 사라진다. 코드가 옮긴 스크롤이나 내용 크기 변화로는 보이지 않는다.
  - 막대에 호버하면 보이고 1px 넓어지며(`w-scrollbar-thumb-hover`) 인터랙션 레이어가 Hover, 누르고 끄는 동안 Pressed다. 막대를 위아래로 끌어 스크롤한다.
  - Scroll Bar의 Figma `Percent`·`Position`은 Figma 시안용이라 코드 props로 두지 않는다 (Figma variant = props 이름 규칙의 예외).
- **아이콘 규칙**
  - 아이콘은 src/icons에 등록된 것만 쓴다. 이름은 Figma의 Icon/Normal 이름을 kebab-case로 바꾼 것이다.
  - 필요한 아이콘이 없으면 Figma에서 가져와 등록한다. SVG를 컴포넌트에 직접 붙여넣지 않는다.
  - 토큰은 Figma 변수가 기준이고, 필요한 토큰이 없으면 임의로 만들지 말고 먼저 물어본다.
- 화면 작업은 Figma 링크를 기준으로 한다. 링크가 없으면 요청자에게 받는다.
  - 홈 화면: https://www.figma.com/design/NqfmBtdHshBRkSvvi82YRn/Shellin-Redesign?node-id=126-82378
- 동작을 확인할 때마다 커밋한다.
- API 키 같은 비밀 값은 `.env.local`에만 두고 커밋하지 않는다. `.env.local`은 `.gitignore`에 넣는다.

## 작업 순서 (지난 실패에서, 2026-12-10)

2주치 작업에서 다시 고친 사례 약 90건을 묶어 정한 순서다. 사례와 이유는 Obsidian 볼트 `wiki/ai-작업-실패-패턴.md`(유형별 페이지로 이어짐). 큰 작업을 맡길 때는 `/delegate` 스킬이 이 순서를 처음부터 끝까지 돈다.

- **언어**: 사용자에게 보이는 모든 문장(진행 메시지 포함)은 한국어로 쓴다. 대화가 길어져 요약된 뒤 영어·프랑스어로 흐른 적이 있다.
- **경로**: 이 저장소는 소문자 경로 `/Users/minkyuhwang/shellin`으로 쓴다. `Shellin`으로 쓰면 워크트리 훅이 막는다.

### 시작 전
- `npm run preflight -- <고칠 파일…>`로 환경을 본다: 잠긴 파일(`.claude/settings.json` deny·ask), 워크트리인지, 3000·6006 서버가 어느 폴더에서 몇 개 도는지, 메인 폴더에 다른 세션의 커밋 안 된 변경이 있는지.
- 잠긴 파일이 있으면 고치기 전에 한 번에 알린다. 규칙 원문(`deny`인지 `ask`인지)을 인용한다. 세션은 시작할 때 권한을 읽으므로, 사용자가 풀어도 이 세션에는 적용되지 않는다는 것도 같이 말한다.
- 워크트리 세션이 메인 폴더(사용자가 보는 서버) 일을 받으면 시작할 때 바로 말한다.
- Figma를 쓰는 작업이면 연결부터 확인한다. 끊겼으면 시작 전에 `/mcp` 재로그인을 부탁한다.
- 미리보기 창이 숨어 있으면 스크린샷·애니메이션·드래그 확인이 조용히 실패한다. 창을 보이게 하거나 처음부터 헤드리스 Playwright로 확인한다.
- 지시가 둘 이상으로 읽히면 만들기 전에 한 줄로 묻고, 해석마다 부작용을 한 줄씩 적는다(예: "항목마다 다시 켜면 깜박임"). 특히 이럴 때 묻는다.
  - 어느 화면인지 빠졌을 때: Storybook 사이드바 / `/components` / 앱 / 라이브
  - 글 없이 요소나 이미지만 왔을 때
  - Figma와 다르게 바꾸는 해석일 때
- 지시한 이름이 코드에 없으면 바로 전까지 하던 작업을 1순위 후보로 두고 묻는다.
- 인터랙션(드래그, 스크롤 효과, 전환)은 만들기 전에 다섯 가지를 한 문단으로 보여 주고 확인받는다: 무엇이 커서를 따라가는지, 놓을 자리 표시, 스냅 단위, 기준점, 원래 자리.

### 만드는 중
- Figma는 작업할 때마다 새로 읽는다. 레이어 트리를 적고 레이어마다 "만듦 / 뺌(이유)"을 표로 남긴다. 장식이라고 스스로 판단해 빼지 않는다. 빼거나 다르게 하려면 먼저 묻는다.
- 링크받은 노드는 조상 경로, 회전·뒤집힘, 화면에 놓인 인스턴스의 덮어쓰기, 안쪽 Wrapper 여백까지 읽는다. 아이콘은 이름이 같아도 벡터가 같은지 본다.
- 공용 컴포넌트가 이미 있는지 먼저 찾는다(브라우저 기본 `type="date"`·`<select>` 금지). 화면에 필요한 모양이 없으면 그 자리에서 그리지 않고 컴포넌트에 variant를 더한다.
- 컴포넌트를 만들거나 고칠 때 그 종류의 표준 상태와 대조한다. 입력란이면 Default, Active, Error, Disable, 보조 문구, 앞뒤 슬롯이다. Figma에 없다는 이유로 빼지 않는다.
- 다른 컴포넌트와의 관계를 문서에 적기 전에 import를 grep해 실제로 쓰는지 확인한다.
- `cn`은 클래스 충돌을 정리하지 않는다. 쓰는 곳에서 `className`으로 덮어쓰지 말고 prop으로 바꾼다.
- 공용 컴포넌트를 바꾸면 쓰는 곳의 모양을 지키는 것이 기본이다. 쓰는 곳이 바뀌면 커밋 전에 전후 스크린샷을 보여 주고 묻는다.
- 요청에 없는 파일(규칙 문서, 설정, 다른 컴포넌트)을 고치게 되면 먼저 묻는다. "느낌" 지시에는 최소한만 바꾸고, 더할 효과는 제안만 한다.
- 일괄 이름 바꾸기 전에는 grep 목록을 보고 "이전 이름" 기록 줄은 뺀다.
- 검색·파싱 로직은 고치기 전에 "되어야 할 것 / 안 되어야 할 것" 표를 만들고, 고친 뒤 표 전체를 다시 돌린다.
- 요소·태그를 바꾸면 그 이름을 조건으로 쓰는 이벤트 코드를 찾아 본다. 입력창은 선택·복사·붙여넣기·한글 조합을 다시 확인한다.
- 권한에 막히면 멈추고 "어느 파일, 어느 규칙"만 말한 뒤 막히지 않은 일을 계속한다. 사본·스크립트·다른 도구로 돌아가지 않는다. 같은 명령을 다른 도구로 다시 시도하지 않는다.
- 세기·각도·타이밍 같은 취향 값은 처음부터 "파일:줄, 지금 값, 쓸 수 있는 범위"를 알려 준다. 사용자가 직접 조절한다. 다른 요소의 값을 재사용하면 그 사실을 말한다.
- JSON 파일은 sed로 고치지 않는다. 고친 뒤 파싱되는지 확인한다. grep 패턴은 따옴표로 감싼다(zsh가 `*`를 펼친다).
- 커밋 전에 `git diff`로 다른 세션의 변경이 섞였는지 본다.

### "됐다"고 말하기 전
- 사용자가 보는 곳에서 확인한다. 워크트리 포트가 아니라 사용자가 보는 6006·3000에서 확인하고, 사용자가 라이브 주소의 요소를 보냈으면 라이브를 기준으로 본다.
- 실제 입력으로 확인한다. 키보드 조합과 드래그는 Playwright 마우스·키보드로 하고, 가짜 이벤트를 쓰지 않는다.
- 이렇게 잰다.
  - 스타일: `getComputedStyle` 값
  - 애니메이션: 중간 시점 값이 시작값과 끝값 사이인지
  - 드래그: 잡기 · 끌기 · 놓기 · 놓은 뒤를 각각
- Figma 작업은 Figma 스크린샷과 같은 크기로 나란히 본다. 잰 값은 Figma 값과 표로 보고한다.
- Provider·layout·전역 설정을 바꾸면 Storybook 몇 개가 오류 없이 뜨는지 본다. 공용 컴포넌트를 바꾸면 `npm run shots`로 쓰는 곳까지 전후를 비교한다.
- 압축에 약한 것(CSS 시간 값을 JS에서 읽기 등)은 배포 전에 `npm run build && npm start`로 한 번 본다. 개발 서버가 켜져 있으면 끄자고 먼저 말한다.
- "이미 그렇게 동작한다"는 재현한 결과가 있을 때만 말한다.
- 보고 첫 줄에 두 가지를 쓴다.
  - 확인한 곳별 결과: 앱 / Storybook / 라이브마다 됨·안 됨·못 봄
  - 요청보다 넓게 고친 것
- 못 본 것은 이유와 함께 맨 앞에 쓴다.

### 끝날 때: 실패 기록 (모든 작업)
`/delegate`를 쓰지 않은 작업도 끝날 때 기록한다. 기록 대상은 이 작업에서 생긴 다음 일들이다.
- 사용자가 다시 지시하거나 고쳐 달라고 한 일
- 권한·환경에 막힌 일
- "못 봄"으로 남긴 일
- 사용자에게 지적받은 일(언어 등)

기록하는 곳은 Obsidian 볼트(`/Users/minkyuhwang/Library/Mobile Documents/iCloud~md~obsidian/Documents`)다. 하나도 없었으면 적지 않는다.
- 쓰기 전에 볼트 루트 `CLAUDE.md`를 읽는다. `raw/`는 고치지 않는다.
- 사례마다 맞는 유형 페이지의 "사례"에 한 줄을 더하고 `updated`를 고친다. 유형 페이지는 `wiki/권한-환경-막힘.md`, `확인-없는-완료-보고.md`, `모호한-지시-추측.md`, `기준-대조-누락.md`, `요청보다-넓게-고침.md`, `외부-화면-안내-실패.md`, `결정-권한-없어-멈춤.md`다.
  - 형식: `**날짜 시각:** 무슨 일. 몇 번 만에 풀렸나.`
- 맞는 유형이 없으면 `wiki/ai-작업-실패-패턴.md`에 적고 사용자에게 새 유형으로 만들지 묻는다.
- `wiki/log.md` 맨 아래에 `## [날짜] 자료 넣기 | <작업> 실패 기록`을 덧붙인다.
- 같은 실패가 세 번째로 나오면 이 장에 막는 규칙을 더하자고 사용자에게 제안한다. 직접 고치지 않는다.
- 보고 마지막 줄에 "옵시디언에 실패 N건 기록" 또는 "기록할 실패 없음"을 쓴다.
- 볼트 접근이 macOS 권한 창에서 멈추면 우회하지 않고 알린다.

### 사용자에게 부탁할 때
- 외부 콘솔(GitHub, Supabase, Vercel, Google Cloud)은 "지금 화면 스크린샷을 보내 주세요"로 시작한다. 바로 가는 URL과 클릭 단위 단계를 주고, 저장한 뒤 할 일(재배포 등)과 끝났는지 확인할 방법("나온 URL을 붙여 주세요")을 같은 안내에 넣는다.
- 사용자는 터미널을 쓰지 않는다. 명령은 `!`를 먼저 입력한 뒤 붙여 넣게 안내한다. 앱에 없는 버튼을 안내하지 않는다. 한 번 실패한 안내 방법은 반복하지 않는다.
- 클립보드에 넣은 것은 `pbpaste`로 다시 읽어 검증한 뒤 "넣었다"고 말한다.

### 사용자 취향 (여러 번 고친 것)
- 움직임은 부드럽게 한다. 깜박임·튐·날아옴이 없어야 하고, 바뀌지 않는 항목은 다시 그리지 않는다.
- 간격은 좁게, 제목 위계는 낮게, 입력칸은 가볍게 한다(언더라인, 포커스 때만 줄).
- 새 컴포넌트·이름 바꾼 컴포넌트는 사이드바의 맞는 자리(`preview.tsx` storySort)에 바로 넣는다.
- 슬롯 컴포넌트는 들어가는 내용(예: List Cell 사이 Divider)을 강제하지 않는다.
- 너비는 기본으로 내용에 맞추고, 지정하면 고정한다.
- 어느 컴포넌트가 어느 컴포넌트를 품는지 사용자가 묻기 전에 보고에 적는다(`npm run check:ds -- --nesting`).
- 공용 컴포넌트에서 화면마다 달라질 수 있는 것(메뉴 항목 등)은 하나로 정해 달라고 묻지 말고 prop과 스토리 예시로 연다.

## 범위 (PRD 2장)

- PRD 2장의 **"제외" 항목은 만들지 않는다.** 반복 일정 자동 생성, 매트릭스 뷰, 구글캘린더 연동, 모바일 대응. (3일·5일·월 뷰는 2026-12-04 범위에 넣었다)
- 설정 화면(`/settings`)은 2026-12-03에 범위에 넣었다. 설정값은 Supabase user_metadata에 저장하고 앱 동작에 연결한다 (PRD 5장 "설정 화면").
- 랜딩 페이지는 2026-12-10에 범위에 넣었다. 로그인하지 않고 홈 주소(`/`)로 오면 보인다. 디자인 탐색 중이고, 이 화면만 글자 크기·간격·모션을 `src/styles/landing.css`의 전용 값으로 쓴다 (색은 시맨틱 토큰, 글꼴은 Pretendard. PRD 5장 "랜딩 페이지").
- "여유 있으면" 항목(일정 검색)은 요청받았을 때만 만든다.
- 범위를 넓히자는 판단이 들면 구현하지 말고 먼저 묻는다.

## 아직 정하지 않은 것

PRD 5장 "구현 전에 정할 것"에 남은 항목은 추측해서 구현하지 않는다. 해당 기능을 만들 차례가 되면 먼저 묻는다.

- 첨부 저장 방식 (파일을 어디에 두고 일정과 어떻게 잇는지, 종류·크기·개수 제한). Task Input의 `+` = 이미지·파일 첨부, 시계 = 마감기한은 2026-12-09에 정했다 (PRD 5장)
- Task Input의 마감기한 태그와 첨부 표시의 모양·컴포넌트 이름
- 종일(All day) 행에 표시할 일정의 조건

결정되면 PRD를 먼저 고치고, 이 목록에서 지운다.

## 구현 순서 (PRD 7장)

1. 토큰과 공용 컴포넌트
2. 정적 화면 (가짜 데이터로 조립, Figma와 대조)
3. 인박스와 투데이 동작
4. 저장과 로그인 (Supabase)
5. 타임블록과 드래그
6. 컨트롤 탭과 마무리

각 단계가 끝나면 배포된 주소에서 동작을 확인한다. 일정이 밀리면 드래그, 컨트롤 탭 순서로 줄인다.

## 명령어

- `npm run dev`: 개발 서버 (http://localhost:3000). 확인 페이지: `/components` 공용 컴포넌트, `/ui/product` 제품 컴포넌트, `/tokens` 토큰 견본, `/landing` 랜딩 페이지
- `npm run build`: 프로덕션 빌드와 타입 검사. 개발 서버가 켜진 채로 돌리면 개발 서버의 `.next`가 깨지니 개발 서버를 끄고 돌린다.
- `npm run lint`: ESLint
- `npm run icons`: `src/icons/*.svg`로 아이콘 레지스트리(`src/icons/index.ts`)를 다시 만든다. 아이콘을 추가·변경한 뒤 실행한다.
- `npm run chromatic -- --project-token=<토큰>`: Storybook을 Chromatic에 올린다. 토큰은 커밋하지 않는다.
- `npm run check:ds`: 디자인 시스템 규칙 점검 (스토리 두 개, 사이드바 묶음, 토큰만 쓰기, 안 쓰는 prop, prop 이름·값, 제품에서 쓰는 값이 All Variants에 있는지, 리소스를 그 컴포넌트가 import해 쓰는지). `-- --nesting`을 붙이면 컴포넌트마다 품는 컴포넌트 목록을 보여 준다. 남겨 둔 예외는 `scripts/check-ds.allow.json`에 이유와 함께 적는다.
- `npm run shots -- capture <이름>` / `compare <전> <후>`: 모든 스토리 스크린샷을 찍고 비교한다 (`.story-shots/`, Storybook이 켜져 있어야 한다). 컴포넌트를 정리할 때 화면이 그대로인지 확인한다.
- `npm run preflight -- <고칠 파일…>`: 작업 시작 전 환경 점검 (잠긴 파일, 워크트리, 3000·6006 서버 폴더와 개수, 메인 폴더의 커밋 안 된 변경). 문제가 있으면 끝 코드가 1이다. 파일을 안 주면 잠긴 파일 수만 보여 준다.
- `/delegate`: 큰 작업을 맡길 때 쓰는 스킬 (`.claude/skills/delegate/SKILL.md`). 지시에 빠진 것을 묻고, preflight를 돌리고, 끝나면 정해진 형식으로 보고하고 새 실패를 Obsidian 위키에 적는다.
- `npm run storybook`: Storybook (http://localhost:6006). 앱과 같은 토큰 CSS를 쓴다. 툴바 Theme에서 Dark(기본)와 Light를 바꾼다. 사이드바 맨 아래 Foundations에서 컬러·스케일·타이포 토큰을 본다(토큰 파일을 그대로 읽어 그린다).

## 파일 위치

- `src/styles/tokens/`: 디자인 토큰 3개 파일과 typography, shadow (아래 "토큰" 장)
- `src/styles/component-values.css`: Figma 변수·스타일이 아닌 값 (컴포넌트에 직접 넣은 그림자, 컴포넌트 고정 크기, 레이아웃 치수). 새 값을 넣기 전에 먼저 묻는다.
- `src/app/globals.css`: 토큰을 Tailwind 유틸리티로 연결(`@theme inline`), 텍스트 스타일(`typo-*`), 인터랙션 레이어(`interaction`)
- `src/components/ui/`: 디자인 시스템 공용 컴포넌트 (IconButton, SolidButton, TextButton, CheckboxItem(글자 있는 체크박스), Checkbox(Checkbox Item 리소스, 완료·미완료만), StatusToggle(진행중 있는 체크박스), ListCell, SegmentedControl, Segment(Segmented Control 리소스, 이전 ResourceButton), Divider, Avatar, TextField, ScrollBar, NumberButton, Number(누를 수 없는 개수 표시, 이전 이름 NumberBadge), FavoriteToggle, Icon, 설정 화면용 Switch, Select, Menu, ResourceContent, ResourceActionArea, ResourceOutline, Alert, Toast, ListSection, Popover, ColorPicker, ColorSwatch(색 한 칸), ResizeHandle, Toggle). Figma Home에서 쓰는 variant만 만든다.
- `src/app/page.tsx`: 홈 주소(`/`). 로그인하지 않았으면 랜딩 페이지, 했으면 홈을 보여 준다. 홈 화면 자체는 `src/app/Home.tsx`
- `src/app/landing/`: 랜딩 페이지. `Landing.tsx`(페이지. Figma 479:213110. 위쪽 막대 + 첫 화면 3D 그림·캐치프레이즈·홈 미리보기 + 사용 흐름 + 마무리), `LandingDemo.tsx`(실제 홈 화면 컴포넌트로 사용 흐름을 자동으로 시연하는 화면 창. 시연 없이 홈 미리보기로도 쓴다), `LandingScenes.tsx`(장점 세 가지 아코디언), `page.tsx`(`/landing`, 늘 랜딩을 보여 주는 확인용 주소). 값은 `src/styles/landing.css`, 스토리는 `src/stories/Landing.stories.tsx`
- `src/app/login/page.tsx`: 로그인 페이지 (Figma Login 402:101862, 그림은 `public/assets/login`). 로그인하지 않으면 홈 주소(`/`)를 뺀 모든 화면이 여기로 온다 (`settings-store`의 `SettingsProvider`).
- `src/app/privacy/page.tsx`: 개인정보처리방침 (임시, 구글 앱 게시용). 로그인 없이 볼 수 있다.
- `src/app/settings/`: 설정 화면. `SettingsShell.tsx`(GNB + 컨트롤 탭 설정 메뉴 + 오른쪽 패널), `layout.tsx`(주소와 연결), `sections.ts`(설정 항목 목록), `SettingsSections.tsx`(항목별 내용), `[section]/page.tsx`. 스토리는 `src/stories/Settings.stories.tsx`
- `src/components/`: 제품 컴포넌트 (TaskItem, InboxRow, TodayRow, TaskInput, TimeTable(리소스 TimeCell, DayLabel), MonthGrid(리소스 MonthCell. 칸 안의 일정 줄은 TaskItem type="month"))와 화면 패널 (Gnb, TodayPanel(리소스 TaskList), TimeblockPanel = 헤더 + TimeTable 또는 MonthGrid)
- 일정 수정·보기 (2026-12-04): `TaskDetail`(상세 팝업), `TaskMenu`(우클릭), `PeriodPicker`(타임블록 기간), `MonthGrid`(월 뷰), 공용 `ui/Popover`·`ui/ColorPicker`. 연결은 `src/lib/task-actions.tsx`(`TaskActionsProvider`, `useTaskPointer`, `useInlineTitleEdit`)
- `src/data/sample.ts`: 가짜 데이터 (Figma Home·더미데이터 변수에서 옮김). 로그인하지 않았을 때(데모)만 쓴다.
- `supabase/schema.sql`: tasks·categories 테이블과 보안 규칙(RLS). Supabase SQL Editor에서 실행한다.
- `src/lib/supabase.ts`(클라이언트), `src/lib/settings-store.tsx`(로그인·설정·닉네임, user_metadata), `src/lib/task-store.tsx`(일정·카테고리, 데모/사용자 모드), `src/lib/db.ts`(DB 읽기·저장)
- `src/lib/display-name.ts`: 설정 > 계정 Display name 검사 규칙 (화면과 분리, 백엔드와 같은 규칙)
- `src/lib/schedule.ts`: 시간·날짜 계산 (타임블록 위치, "시간 · 설명" 문구)
- `src/icons/`: 아이콘 SVG (Figma icon 페이지 `Icon/Normal/…`, 16×16, 색은 `currentColor`). `index.ts`는 `npm run icons`로 생성하는 레지스트리다. 손으로 고치지 않는다.
- `public/assets/`: 아이콘이 아닌 이미지 (아바타 기본 모양, 타임블록 빛 번짐)

## 토큰

토큰은 atomic → scale → semantic 3개 파일로 관리한다. 셋 다 Figma 변수 컬렉션과 1:1이고, Figma에서 다시 읽어 생성한다. 손으로 고치지 않는다.

| 파일 | Figma 컬렉션 | 내용 | 예 |
| --- | --- | --- | --- |
| `tokens/atomic.css` | Atomic Color (125) | 색 원본 값 | `coolneutral/20` → `--coolneutral-20: #2b2f32` |
| `tokens/scale.css` | Scale (37) | space(px), radius(px), opacity(%) | `space/md` → `--space-md: 16px`, `opacity/88` → `--opacity-88: 88%` |
| `tokens/semantic.css` | Semantic Color (32 × Light/Dark) | 아토믹을 `var()`로 참조. 아토믹 + opacity는 `color-mix`로 조합 | `--label-neutral: color-mix(in srgb, var(--coolneutral-90) var(--opacity-88), transparent)` |
| `tokens/typography.css` | 텍스트 스타일 (40) | 스타일 하나 = 클래스 하나 (크기·줄 높이·자간·굵기·글꼴) | `Label 1/Medium` → `.typo-label-1-medium` |
| `tokens/shadow.css` | 효과 스타일 (5) | 스타일 하나 = 변수 하나 = 클래스 하나. Drop shadow X·Y·Blur·Spread·색을 box-shadow로 | `Shadow/Xlarge` → `--shadow-xlarge`, `.shadow-xlarge` |

- 이름은 Figma 이름의 `/`와 공백을 `-`로 바꾼다. 예: `denotives/light brown` → `--denotives-light-brown`
- 텍스트 스타일의 글꼴이 Figma API에서 mixed로 나오면 Figma 읽기 문제다. 스타일을 임시 텍스트 노드에 적용한 뒤 `getStyledTextSegments(['fontName', 'fontWeight'])`로 읽고, 임시 노드는 바로 지운다. 글꼴을 추정해서 채우지 않는다.
- 앱 기본은 Dark다. `<html data-theme="light">`이면 Light 값을 쓴다. 한 영역만 바꾸려면 그 요소에 `data-theme`을 붙인다.
- semantic.css에는 hex·rgba 값을 적지 않는다. 모든 값은 아토믹과 scale을 참조한다.
- 컴포넌트는 시맨틱 컬러와 scale 토큰만 쓴다. 아토믹(`--coolneutral-50` 등)과 색상 값, px 값을 직접 쓰지 않는다.
- 토큰은 Figma 변수가 기준이고, 필요한 토큰이 없으면 임의로 만들지 말고 먼저 물어본다.

### 쓰는 법

- 색: `text-label-normal`, `bg-background-elevated`, `border-line-neutral` (시맨틱 32개 모두 Tailwind 색으로 연결돼 있다)
- 간격: `p-xs`, `gap-2xs`, `px-sm` (`space/*`)
- 라운드: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-full` (`radius/*`)
- 그림자: Figma 효과 스타일은 `shadow-xsmall`, `shadow-small`, `shadow-medium`, `shadow-large`, `shadow-xlarge`만 쓴다. Figma 인스턴스에 스타일 없이 직접 넣은 그림자(안쪽 그림자 포함)는 component-values.css에 이름을 붙여 둔다. `shadow-[...]` 임의값은 쓰지 않는다.
- 투명도: `opacity-[var(--opacity-52)]` (`opacity/*`, 값이 퍼센트라 그대로 쓴다)
- 글자: 글자 스타일은 typography 클래스만 쓴다. Figma 스타일 이름 그대로 `typo-label-1-medium` ("Label 1/Medium"), `typo-caption-1-tabular-regular` ("Caption 1/Tabular - Regular"). `font-medium`, `text-[13px]` 같은 굵기·크기 유틸리티를 따로 쓰지 않는다.
- 크기: `size-icon-sm`, `size-control-md`, `w-today` 등 (`component-values.css`). 필요한 크기가 없으면 먼저 묻는다.
- 아이콘: `<Icon name="star-fill" size={16} />`. name은 등록된 이름만, size는 12·14·16·18·20·24만 받는다. 색은 부모 글자색(`text-*`)을 따른다. 컴포넌트에는 `icon="star-fill"`처럼 이름을 넘긴다.
  - 등록 순서: Figma icon 페이지에서 SVG를 받아 `src/icons/<이름>.svg`로 저장하고, 색을 `currentColor`로 바꾼 뒤 `npm run icons`
- Divider·Icon Button·Text Button의 투명도는 `opacity` prop으로 준다 (`<Divider opacity={28} />`). `className`으로 투명도를 주지 않는다 (2026-12-09).
- 클릭할 수 있는 요소에는 `interaction` 클래스를 붙인다 (hover `opacity/5`, focus `opacity/8`, pressed `opacity/12`).
