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

- 저장하는 테이블은 `tasks`, `categories` 두 개뿐이다. 인박스·투데이·타임블록 테이블이나 상태를 따로 만들지 않는다.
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
- **색, 글자, 간격은 토큰만 쓴다.** 코드에 hex·rgb 색상 값이나 px 값을 직접 적지 않는다. Tailwind 임의값(`bg-[#...]`, `w-[368px]`)도 쓰지 않는다. 패널 너비(368/342/852px), 시간표 1시간 높이(50px) 같은 레이아웃 수치도 CSS 변수로 정의해 쓴다.
- 화면 작업은 Figma 링크를 기준으로 한다. 링크가 없으면 요청자에게 받는다.
  - 홈 화면: https://www.figma.com/design/NqfmBtdHshBRkSvvi82YRn/Shellin-Redesign?node-id=126-82378
- 동작을 확인할 때마다 커밋한다.
- API 키 같은 비밀 값은 `.env.local`에만 두고 커밋하지 않는다. `.env.local`은 `.gitignore`에 넣는다.

## 범위 (PRD 2장)

- PRD 2장의 **"제외" 항목은 만들지 않는다.** 타임블록 길이 리사이즈, 반복 일정 자동 생성, 5일·3일·매트릭스 뷰, 구글캘린더 연동, 모바일 대응, 설정 화면.
- "여유 있으면" 항목(진행중 일정 자동 이월, 일정 검색)은 요청받았을 때만 만든다.
- 범위를 넓히자는 판단이 들면 구현하지 말고 먼저 묻는다.

## 아직 정하지 않은 것

PRD 5장 "구현 전에 정할 것"에 남은 항목은 추측해서 구현하지 않는다. 해당 기능을 만들 차례가 되면 먼저 묻는다.

- 체크박스를 눌렀을 때 상태가 바뀌는 순서
- Task Input의 `+`, 시계 아이콘이 하는 일
- 현황 메뉴를 눌렀을 때 목록을 보여줄 위치
- "마감기한 임박"의 기준 일수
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

- `npm run dev`: 개발 서버 (http://localhost:3000, 공용 컴포넌트 확인은 `/ui`)
- `npm run build`: 프로덕션 빌드와 타입 검사
- `npm run lint`: ESLint

## 파일 위치

- `src/styles/tokens.css`: 디자인 토큰. Figma 변수 이름의 `/`를 `-`로 바꾼 CSS 변수. 색·px 값은 이 파일에만 적는다.
- `src/app/globals.css`: 토큰을 Tailwind 유틸리티로 연결(`@theme inline`), 텍스트 스타일(`typo-*`), 인터랙션 레이어(`interaction`)
- `src/components/ui/`: 디자인 시스템 공용 컴포넌트 (IconButton, SolidButton, TextButton, Checkbox, ListCell, SegmentedControl, Divider, Icon)
- `public/icons/`: Figma에서 내려받은 SVG 아이콘

## 토큰 쓰는 법

- 색: `text-label-normal`, `bg-background-elevated`, `border-line-neutral`
- 간격: `p-xs`, `gap-2xs`, `px-sm` (Figma `space/*`)
- 라운드: `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-full`
- 글자: `typo-label1 font-medium`처럼 텍스트 스타일과 굵기를 함께 쓴다 (Figma "Label 1/Medium")
- 크기: `size-icon-sm`, `size-control-md`, `w-today` 등. 필요한 크기가 없으면 `tokens.css`에 추가하고 `globals.css`에 연결한다.
- 클릭할 수 있는 요소에는 `interaction` 클래스를 붙인다 (hover 5%, focus 8%, pressed 12%).
