# Shellin 프로젝트 정의서

Nov 28, 2026 · @황민규

## 1. 제품 개요

Shellin은 떠오른 일정을 한곳에 쏟아내고, 오늘 할 일로 옮기고, 시간에 배치하는 과정을 화면 전환 없이 끝내는 웹 일정 관리 서비스입니다. 이 문서는 리디자인 화면을 Claude Code로 직접 구현해 2주 안에 배포하기 위한 기준 문서입니다.

**해결하는 문제**

- 플래너 사용자 84명 조사에서 78.6%가 일정 관리 수단을 두 개 이상 썼고, 가장 많은 조합은 구글캘린더와 메모앱이었습니다(66명 중 48명).
- 수단을 2개 쓰는 사용자는 48%가 불편하다고 답해, 1개만 쓰는 사용자(23%)의 약 2배였습니다.
- 원인은 두 가지입니다. 캘린더는 확정된 일정만 기록할 수 있고, 일정을 수정할 때 전체 일정이 가려집니다.

**핵심 가치 세 가지**

1. **쏟아내기**: 미확정 일정과 떠오른 생각을 인박스에 채팅하듯 빠르게 적습니다.
2. **드래그로 조정**: 인박스, 투데이, 타임블록을 한 화면에서 보며 드래그로 날짜와 시간을 정합니다.
3. **일정 피드백**: 진행중 상태, 마감기한, 컨트롤 탭의 현황 메뉴로 누락을 줄입니다.

기존 MVP 테스트에서 메모장 병행 횟수는 참여자 A가 11번에서 3번(72% 감소), 참여자 B가 9번에서 4번(56% 감소)으로 줄었습니다.

## 2. 범위

2주 MVP는 홈 화면 하나에서 쏟아내기, 날짜 지정, 시간 배치가 실제로 동작하고 데이터가 저장되는 것까지입니다.

| 구분 | 기능 | 비고 |
| --- | --- | --- |
| 포함 | 홈 화면 3패널 (사이드바, 투데이, 타임블록 7일 뷰) | 데스크톱 웹, 다크 테마 |
| 포함 | 인박스 빠른 입력 | "제목/설명" 형식 자동 분리, Tab 키로 컨트롤과 인박스 전환 |
| 포함 | Task Input에서 마감기한 정하기, 이미지·파일 첨부 | 시계 아이콘 = 마감기한, `+` 아이콘 = 첨부. 첨부는 Task Detail에도 보인다. 저장 방식은 5장 "구현 전에 정할 것" (2026-12-09 범위에 추가) |
| 포함 | 일정 상태 3종과 중요 표시 | 미완료, 진행중, 완료 |
| 포함 | 카테고리 | 기본 4종(업무, 학업, 개인, 루틴)과 추가 |
| 포함 | 드래그로 일정 이동 | 인박스 → 투데이 → 타임블록, 양방향 |
| 포함 | 컨트롤 탭 | 미니 캘린더, 현황 메뉴, 상태·카테고리 필터 |
| 포함 | 마감기한 D-day 표시 | 진행 기간과 별도로 등록 |
| 포함 | 로그인과 데이터 저장 | Supabase |
| 포함 | 진행중 일정의 다음 날 자동 이월 | 완료 전까지 유지, 시간은 비움 (2026-12-02 범위에 추가) |
| 포함 | 타임블록 길이 조절 | 블록 아래 끝을 끌어 15분 단위로 늘이고 줄임. 최소 15분 (2026-12-02 범위에 추가) |
| 포함 | 설정 화면 | `/settings`. 설정값은 Supabase 로그인 사용자의 user_metadata에 저장하고 앱 동작에 연결 (2026-12-03). GNB 설정 아이콘으로 들어가고 캘린더 아이콘으로 홈에 돌아온다 (2026-12-03 범위에 추가) |
| 포함 | 랜딩 페이지 | 로그인하지 않고 홈 주소(`/`)로 오면 보이는 소개 화면. 실제 홈 화면으로 사용 흐름을 시연하고 구글 로그인으로 시작한다 (2026-12-10 범위에 추가. 디자인 탐색 중이라 별도 브랜치에서 다듬은 뒤 넣는다) |
| 포함 | 첫 사용 안내 (온보딩) | 처음 로그인한 사용자가 홈에서 일정 하나를 직접 적고 → 투두로 → 시간표로 → 체크까지 해 보게 한다. 랜딩을 보지 않은 사용자도 핵심 흐름을 알게 하는 것이 목적 (2026-12-14 코드 먼저, 2026-12-15 흐름을 다시 정해 범위에 추가. 5장 "첫 사용 안내") |
| 여유 있으면 | 일정 검색 | 사이드바 검색창 |
| 제외 | 반복 일정 자동 생성 | 루틴은 카테고리로만 구분 |
| 포함 | 타임블록 3일·5일·7일·월 뷰 | 헤더의 캘린더 버튼(Period Picker)으로 바꾼다 (헤더의 보기 Select는 2026-12-10에 뺐다). 설정 > 화면 > 기본 캘린더 뷰와 연결 (2026-12-04 범위에 추가) |
| 포함 | 일정 수정·삭제, 일정 상세 팝업 | 우클릭 Task Menu(수정·삭제), 클릭 Task Detail(메모·마감 등 모든 값), 더블클릭 제목 바로 고치기 (2026-12-04 범위에 추가) |
| 제외 | 매트릭스 뷰 | 3·5·7일과 월 뷰만 구현 (2026-12-04) |
| 제외 | 구글캘린더 연동, 모바일 대응 | 2주 이후 |

범위를 늘리고 싶어지면 이 표의 "제외"를 먼저 확인합니다. 일정이 밀리면 드래그와 컨트롤 탭 순서로 줄입니다.

## 3. 화면 구조

홈 화면은 1594×960 기준으로 왼쪽부터 GNB, 투데이 패널, 타임 테이블 세 영역이 8px 간격으로 나란히 놓입니다. 페이지 이동은 없고 모든 조작이 이 한 화면에서 일어납니다.

| 영역 | Figma 컴포넌트 | 너비 | 역할 |
| --- | --- | --- | --- |
| GNB | GNB | 368px | 아이콘 메뉴와 사이드 패널. 패널은 인박스와 컨트롤 두 탭으로 전환 |
| 투데이 | Today Panel | 342px | 선택한 날짜의 할 일을 카테고리별로 표시 |
| 타임블록 | Timeblock Panel | 852px | 헤더 아래에 3일·5일·주 시간표(Time Table) 또는 월 뷰(Month Grid)를 보여 준다. 시간이 정해진 일정을 블록으로 표시 (2026-12-09: 영역 전체의 이름을 Time Table에서 Timeblock Panel로, Time Table은 그 안의 시간표) |

투데이와 타임블록은 Figma에서 `Workspace` 프레임으로 묶여 있습니다.

**패널 너비 조절 (2026-12-04)**: GNB(인박스 탭일 때만)와 투두리스트는 오른쪽 끝 간격(Resize Handle)을 끌어 넓힌다. 위 너비(368, 342)가 최소다. 넓히면 옆 패널이 아니라 타임블록이 줄어들고, 타임블록은 600(`--layout-timetable-min-width`)보다 좁아지지 않는다. GNB가 컨트롤 탭이거나 접히면 고정 너비(281)이고, 인박스로 돌아오면 넓혀 둔 너비로 돌아간다. 손잡이를 더블클릭하면 기본 너비. 너비는 설정(user_metadata `inboxWidth`, `todayWidth`)에 저장된다.

```
Home
├─ GNB
│  ├─ Menu (아이콘 버튼)
│  ├─ Inbox 탭: Search panel, Inbox List > Inbox Row > Task Item, Task Input
│  └─ Control 탭: Calender, Menu(현황), Status Filter, Category Filter
└─ Workspace
   ├─ Today Panel
   │  ├─ Header (날짜, 이전/다음/오늘)
   │  └─ Task List > Category Group > Today Row > Task Item
   └─ Timeblock Panel
      ├─ Header (월, Navigation, View Control)
      ├─ Time Table (3일·5일·주)
      │  ├─ Day Header > Day Label, All day > Time Cell
      │  ├─ Grid: Time Axis, Day Columns > Day Column > Time Cell
      │  ├─ Timeblocks > Task Item
      │  └─ Now (현재 시각 선)
      └─ Month Grid (월)
```

## 4. 데이터 구조

저장하는 데이터는 일정(`tasks`)과 카테고리(`categories`) 두 가지뿐입니다. 인박스, 투데이, 타임블록은 별도 데이터가 아니라 같은 일정이 어떤 값을 가졌는지에 따라 결정됩니다.

**어느 영역에 보이는가**

| 영역 | 조건 | Task Item의 Type |
| --- | --- | --- |
| 인박스 | `date`가 비어 있음 | Inbox |
| 투데이 | `date`가 있음 (시간은 있어도 없어도 됨) | Today |
| 타임블록 | `date`, `start_time`, `end_time`이 모두 있음 | Timeblock |

드래그는 이 값을 채우거나 비우는 동작입니다. 인박스에서 투데이로 끌면 `date`가 채워지고, 타임블록에 놓으면 시작·종료 시간이 채워집니다.

**tasks**

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `id` | uuid | 고유 값 |
| `user_id` | uuid | 소유자 |
| `title` | text | 제목. 필수 |
| `description` | text | 설명. 선택 |
| `category_id` | uuid | 카테고리. 인박스에서는 비어 있을 수 있음 |
| `status` | `not_started` \| `in_progress` \| `completed` | Figma의 Status=Not Started / In Progress / Completed |
| `is_starred` | boolean | 중요 표시 |
| `date` | date | 할 날짜. 비어 있으면 인박스 |
| `start_time`, `end_time` | time | 타임블록 시간. 15분 단위 |
| `due_date` | date | 마감기한. D-day 계산에 사용 |
| `memo` | text | 메모. 선택. 설명(목록에 보이는 한 줄)과 달리 상세 팝업에서만 보이는 긴 글 (2026-12-04 추가, `supabase/schema.sql`) |
| `sort_order` | number | 목록 안 순서 |
| `created_at` | timestamp | 생성 시각 |

**categories**

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `id` | uuid | 고유 값 |
| `user_id` | uuid | 소유자 |
| `name` | text | 업무, 학업, 개인, 루틴 |
| `color` | text | 디자인 시스템 컬러 토큰 이름 |
| `sort_order` | number | 표시 순서 |

**저장 (2026-12-03)**: 테이블과 보안 규칙은 `supabase/schema.sql`(Supabase SQL Editor에서 실행). Row Level Security로 본인 행만 읽고 쓴다. 처음 로그인하면 기본 카테고리 4종을 만든다. 일정은 만들지 않는다(이전의 인박스 환영 일정 "쉘린에 오신 것을 환영합니다."는 첫 사용 안내가 대신해 2026-12-15에 뺐다). 로그인하지 않으면 모든 화면이 로그인 페이지(`/login`, Figma Login 402:101862. 배경 → 3D 그림(살짝 회전) → 로고 → 버튼 순서로 나타난다)로 간다. 홈 주소(`/`)만 예외로, 로그인하지 않고 오면 그 자리에서 랜딩 페이지를 보여 준다 (2026-12-10). 로그인 페이지에서 로그인하면 홈으로 간다. 로그아웃하면 로그인 페이지가 아니라 홈 주소(`/`)로 가서 랜딩 페이지를 보여 준다 (2026-12-14). Supabase 키가 없는 로컬 개발에서만 Figma 더미 데이터(오늘 2026-10-22)로 로그인 없이 동작한다. 로그인하면 오늘은 실제 날짜, 현재 시각 선은 실제 시각. 화면의 변경은 0.3초 뒤 바뀐 일정만 저장한다(`src/lib/db.ts`). 실패하면 Toast로 알린다. 로그인 화면은 화면 크기에 맞춘다(2026-12-10): 스크롤 없이 그림·로고가 화면 가운데에서 화면에 맞춰 줄고 커지고(최대 1.5배), 버튼은 자리가 따라가며 큰 화면에서만 같이 커진다. 위쪽 양옆 빛은 화면 맨 위에 붙어 화면 가로에 비례하고, Figma보다 더 퍼지고 옅다(흐림 150 → 230, 투명도 88% → 60%). 쌓는 순서는 그림 → 어두운 타원 → 빛 → 로고·"SHALL WE" → 버튼(빛이 타원에 가려 둥글게 끊기지 않게 빛을 타원 위로, 2026-12-10).

컨트롤 탭의 숫자는 저장하지 않고 일정에서 계산합니다. 중요 일정은 `is_starred`, 마감기한 임박은 `due_date`, 미시작은 `status`로 셉니다.

## 5. 화면별 동작 명세

모든 동작은 홈 화면 안에서 일어나며, 일정을 바꾸면 세 영역에 즉시 반영됩니다.

### GNB: 인박스 탭

- **Task Input**: 입력 후 Enter로 일정을 추가합니다. `제목/설명` 형식이면 첫 `/`를 기준으로 제목과 설명을 나눕니다. 추가 후에도 입력창에 포커스가 남아 연속으로 적을 수 있습니다.
  - **시계 아이콘 (2026-12-09 결정)**: 마감기한을 정합니다. 누르면 Calendar_Small이 뜨고, 날짜를 고르면 입력창에 마감기한이 태그로 보입니다. 그대로 Enter 하면 `due_date`가 채워진 일정이 추가됩니다.
  - **`+` 아이콘 (2026-12-09 결정)**: 이미지나 파일을 첨부합니다. 첨부한 것은 Task Detail에도 보입니다.
- **Inbox List**: 날짜가 없는 일정을 보여주고, 새로 추가한 일정이 맨 위에 옵니다.
  - **빈 상태 (2026-12-10)**: 인박스에 일정이 하나도 없으면 목록 가운데에 "일정이 없어요"와 "떠오른 일을 아래 입력창에 적어 보세요. 날짜는 나중에 정해도 괜찮아요."를 보여 준다. 검색·중요 필터로 거른 결과가 없을 때는 "찾는 일정이 없어요".
- **Inbox Row**: 별 아이콘으로 중요 표시를 켜고 끕니다. 행을 끌어 투데이나 타임블록에 놓을 수 있습니다.
- **Tab 키**: 컨트롤과 인박스 탭을 전환합니다. 인박스로 오면 입력창이 바로 활성화됩니다.

### GNB: 컨트롤 탭

- **Calender**: 날짜를 누르면 투데이의 날짜와 타임블록의 주가 그 날짜로 이동합니다.
- **현황 메뉴**: 중요 일정, 마감기한 임박 일정, 미시작 일정의 개수를 보여줍니다. 누르면 컨트롤 패널 안이 그 목록 페이지(Status List)로 바뀝니다: 위에 뒤로가기 버튼·제목·개수, 아래 일정 행(Task Item Today, 보조 문구 = 날짜 · 시간, 마감기한 임박은 D-day 먼저, 인박스 일정은 "인박스"). 행을 누르면 Task Detail, 체크박스·별도 그대로 동작. 뒤로가기나 Esc로 현황 메뉴로 돌아옵니다. 순서는 날짜·시작 시각 순(마감기한 임박은 마감 순), 날짜 없는 일정은 맨 뒤. (2026-12-04 결정)
  - **목록 페이지 (2026-12-10)**: 열려 있는 동안 GNB가 투두리스트 너비로 넓어지고 뒤로 가면 컨트롤 탭 너비로 돌아온다. 뒤로가기는 Icon Button Tertiary. 제목 아래 필터(Segmented Control: 전체 · 인박스 · 투데이)로 날짜 없는 일정과 날짜를 정한 일정을 나눠 본다(미시작 일정은 날짜를 정한 일정만 세므로 필터 없음). 중요 일정은 제목 옆에 별 아이콘을 두고 행의 별은 뺀다. 마감기한 임박의 D-day는 status/negative(빨간 글자). 목록이 넘치면 인박스 목록과 같은 위 페이드·빛·Scroll Bar.
- **Status Filter**: 미완료한 일정, 진행중인 일정, 완료한 일정을 체크해 투데이와 타임블록에 보일 일정을 거릅니다.
- **Category Filter**: 카테고리별로 보이기를 켜고 끄며, 제목 옆 "관리"(Text Button Assistive)를 누르면 설정 > 카테고리(`/settings/category`)로 갑니다 (2026-12-10, 이전에는 "카테고리 추가" +).

### Today Panel

- **Header**: 선택한 날짜를 보여주고, 이전·다음 버튼과 "오늘" 버튼으로 날짜를 옮깁니다. 이때 타임블록이 보는 주는 바뀌지 않습니다. (2026-12-02 결정)
- **Category Group**: 카테고리 이름 옆 `+`로 그 카테고리에 일정을 바로 추가합니다.
- **빈 상태 (2026-12-10)**: 그 날짜에 일정이 하나도 없으면 카테고리 그룹 아래에 "일정이 없어요"와 "인박스의 일정을 끌어오거나 카테고리 옆 +로 추가해 보세요."를 보여 준다. 그룹(이름 옆 +, 끌어 놓을 자리)은 그대로 둔다.
- **기본**: 카테고리가 없는 일정(인박스에서 타임블록으로 바로 옮긴 일정 등)은 목록 맨 위 "기본" 그룹에 모입니다. 비어 있어도 늘 보이고(인박스 일정을 끌어 놓을 수 있음), 다른 그룹처럼 이름 옆에 `+`가 있습니다. (2026-12-02 결정)
- **진행중 일정 이월**: 날짜가 지났는데 진행중인 일정은 오늘로 옮기고 `start_time`, `end_time`을 비웁니다. 완료할 때까지 매일 이어집니다. 완료 일정 바로 위에 둡니다. (2026-12-02 결정)
- **순서**: 카테고리 안 순서는 자유롭게 정합니다(행을 끌어 순서와 카테고리를 바꿈). 완료한 일정만 맨 아래로 내려갑니다. (2026-12-02 결정)
- **Today Row**: 제목 아래에 `시간 · 설명`을 보여주고, 마감기한이 있으면 `D-2` 같은 배지를 붙입니다. 완료한 일정은 취소선으로 표시합니다.
- **체크박스**: 상태는 미완료, 진행중, 완료 세 가지입니다.

### Time Table

- **Grid**: 06:00부터 다음 날 02:00까지, 1시간이 50px이고 Time Cell 하나가 15분 단위 Quarter Slot 4개로 나뉩니다.
- **칸을 눌러 일정 추가 (2026-12-10)**: 한 시간 칸을 누르면 그 날짜·그 시각부터 기본 일정 길이(설정)만큼의 일정을 만드는 Task Detail(Mode=Create)이 칸 옆에 뜬다. 떠 있는 동안 그 자리는 놓을 자리와 같은 진한 테두리로 보인다. 추가하면 투두리스트에도 바로 보인다.
- **종일 줄 (2026-12-10)**: `allDay`로 켜고 끈다. 종일 일정의 조건이 정해지기 전이라 기본은 꺼짐(제품은 숨김).
- **Timeblocks**: 시간이 정해진 일정을 시작 시각과 길이에 맞춰 배치합니다. 색은 카테고리 색을 따르고, 완료한 일정은 흐리게 하고 제목에 취소선을 긋습니다.
- **길이 조절**: 블록 아래 끝을 끌어 `end_time`을 15분 단위로 바꿉니다(한 시간 칸의 25%가 최소 단위). 최소 15분, 시간표 끝(03:00)을 넘지 않습니다.
- **Day Header**: 오늘 날짜의 Day Label을 Active 상태로 강조합니다.
- **Now**: 현재 시각 위치에 선을 그리고 1분마다 갱신합니다.
- **Navigation**: 이전·다음 버튼으로 한 주씩 이동하고 "오늘"로 돌아옵니다.

### 설정 화면 (2026-12-03 추가)

홈과 같은 틀이다. 왼쪽 GNB의 아이콘 메뉴는 설정이 Active이고, **컨트롤 탭에는 Divider → 설정 항목(대제목) 메뉴**가 나온다(홈의 컨트롤 탭은 미니 캘린더·현황·필터). 항목을 누르면 오른쪽 패널에 그 항목의 설정 페이지가 열린다. 항목마다 주소가 따로 있다: `/settings/account`(계정), `display`(화면), `category`(카테고리), `rules`(일정). 시간표 메뉴는 설정을 모두 화면으로 옮겨 뺐다 (2026-12-03). `/settings`는 계정으로 보낸다. 설정이 늘면 항목을 더한다.

- 오른쪽 패널은 타임 테이블 패널과 같은 틀(모서리 테두리 빛, 아래 페이드, 안쪽 흰 그림자)이고, 내용은 패널 너비를 꽉 채운다. 제목은 고른 항목 이름.
- GNB 아이콘 메뉴로 오간다: 홈에서 설정 아이콘 → `/settings/account`, 설정에서 캘린더 아이콘 → 홈. 뒤로가기 버튼은 두지 않고, 항목 안에 두 단계 화면이 생기면 그때 넣는다.
- 전환: 홈 → 설정은 GNB가 직전 탭 너비에서 컨트롤 탭 너비로 부드럽게 바뀌고, 설정 → 홈은 직전 탭을 그대로 이어받는다. 설정 안에서 항목을 바꾸면 선택 배경이 미끄러지고 내용이 살짝 떠오르며 나타난다. 홈 ↔ 설정은 GNB 아이콘 선택이 누른 즉시 옮겨 가고, 새 화면의 패널과 컨트롤 탭 내용이 살짝 떠오르며 나타난다.
- GNB 인박스는 홈과 같은 일정 데이터를 쓴다(설정 화면에서 적은 일정이 홈에도 보인다). 설정 화면에서는 패널 접기 버튼이 Disable이다.
- 테마(다크/라이트)는 다크 MVP라 이번에는 넣지 않는다.
- 저장 (2026-12-03 결정): Supabase 로그인 사용자의 `user_metadata`에 둔다(`settings`, `display_name`). 테이블은 `tasks`·`categories` 두 개 그대로. 로그인은 구글(OAuth). 로그인하지 않았으면 기본값으로 동작하고 바꾼 값은 새로고침 전까지만 남는다. 코드: `src/lib/settings-store.tsx`, `src/lib/supabase.ts`
- 동작 연결 (2026-12-03): 처음 표시할 탭, 시간 표기 방식(12시간은 `2:30 PM`, 시간표 라벨 `2 PM`), 기본 일정 길이, 타임블록 표시 시간 범위(첫 라벨 위·마지막 라벨 아래 한 칸씩 더), 진행중 이월, 완료 일정 맨 아래로, 마감 임박 기준, Option(Alt) 복사. 기본값은 지금 동작과 같다(처음 탭은 인박스).
- 아직 연결하지 않음: 한 주의 시작 요일(미니 캘린더 CalendarSmall.tsx 수정 필요), 계정 삭제(서버 키가 필요). 기본 캘린더 뷰와 카테고리 설정은 2026-12-04 연결.

| 메뉴 | 항목 | 컴포넌트 |
| --- | --- | --- |
| 계정 | 프로필(Avatar XXL + 연필 배지), 닉네임, 이메일(읽기 전용) / Divider / 로그아웃·계정 삭제(각각 확인 창, Figma 385:93500). Figma Setting/Account 379:89661 | Avatar, List Section, List Cell, TextField(40px), Text Button, Toast, Solid Button (Assistive, 계정 삭제 글자 status/negative), Alert (Negative=True) |
| 화면 | 처음 표시할 탭(인박스/컨트롤), 시간 표기 방식(12/24시간), 한 주의 시작 요일(일/월), 기본 캘린더 뷰(3일/5일/주/월, 2026-12-04 연결), 기본 일정 길이(Select, 15분~2시간, 기본 1시간), 타임블록 표시 시간 범위(Select). Figma Setting/Display 377:80955 | List Cell, Segmented Control, Select |
| 카테고리 | 목록과 색(Color Picker), 카테고리 추가, 더보기(이름 바꾸기·삭제), 삭제 확인. 이름 바꾸기는 그 자리 TextField. 삭제는 확인 창 뒤, 그 카테고리에 일정이 있으면 한 번 더 묻는다(Alert Vertical): '기본'으로 옮기기 / 일정도 모두 삭제. Esc·바깥 클릭은 삭제 취소 (2026-12-04 동작 연결, categories 저장) | List Cell, Status Toggle, Color Picker, TextField, Text Button, Menu (Normal), Alert (Negative=True) |
| 일정 | 진행중 일정 다음 날 이월, 완료 일정 맨 아래로, 마감 임박 기준(Select 1·2·3·5·7일, 기본 3일), Option(Alt) 드래그로 복사, 옮긴 인박스 일정 인박스에 남기기. 스위치 줄은 줄 전체를 눌러 켜고 끈다. Figma Setting/Rules 377:81950 | List Cell(Interaction), Switch, Select |

#### 닉네임 (계정, 2026-12-03)

Figma: Setting/Name 382:93150 (보기 / 고치기 / 오류). 검사 로직은 `src/lib/display-name.ts`로 분리해 백엔드에서도 같은 규칙을 쓴다. 저장 필드는 `display_name`.

- 표시 이름일 뿐 고유 아이디가 아니다. 구글 계정 이름과 따로 관리하고, 바꿔도 구글 계정에는 영향이 없다. 최초 기본값은 구글 프로필 이름(같은 검사 적용).
- 길이: 앞뒤 공백을 지운 뒤 1~20자. 글자 수는 화면에 한 글자로 보이는 단위로 센다.
- 허용: 한글·영문·숫자와 기타 언어의 문자, 이모지, 중간 공백, `-` `_` `.`. 줄바꿈·제어 문자와 그 밖의 특수문자는 안 됨. 중복 허용, 변경 횟수 제한 없음.
- 문구(그대로 쓴다): 레이블 `닉네임`, 플레이스홀더 `닉네임을 입력해 주세요`, 안내 `20자 이내로 입력해 주세요.`, 글자 수 `0/20`, 저장 버튼 `저장`(저장 중 `저장 중…`), 보기 상태 버튼 `변경`(Figma 문구).
- 오류(하나만, 우선순위 순): `닉네임을 입력해 주세요.` → `닉네임은 최대 20자까지 입력할 수 있어요.` → `사용할 수 없는 문자가 포함되어 있어요.` 입력란 아래 왼쪽에 안내/오류, 오른쪽에 글자 수. 오류면 테두리·문구(20자 초과면 글자 수도) status/negative.
- 검사 시점: 포커스가 빠질 때. 20자 초과는 입력 즉시(한글 등 조합이 끝난 뒤). 오류가 풀리면 바로 기본 상태. 입력을 임의로 자르지 않는다.
- 저장 버튼: 유효하고, 저장된 값과 다르고, 저장 중이 아닐 때만 켜진다. 저장 중에는 막는다. Enter 저장.
- 취소: 취소 버튼은 두지 않는다. 입력란 바깥을 누르거나 Esc. 저장하지 않고 마지막 저장값으로 되돌리며 오류를 지운다 (저장 중에는 취소되지 않는다) (2026-12-03 결정).
- 결과(토스트): 성공 `닉네임이 변경되었어요.`, 실패 `닉네임을 저장하지 못했어요. 다시 시도해 주세요.` 실패하면 저장값은 그대로, 입력값도 그대로.
- 4단계(Supabase): 사용자 프로필 `display_name`에 저장, 본인만 수정. 지금은 화면 안에서만 저장된다.

- Color Picker(카테고리 색): Figma에 아직 없어 디자인 시스템 컬러로 만들었다 (2026-12-04). 고를 수 있는 색은 categories.color에 저장하는 시맨틱 토큰 8개. 마감 임박 일수는 Select로 정했다 (2026-12-03).
- "저장됨" 알림(Toast)은 Storybook에서만 보여 준다.

**스크롤 바 (2026-12-08)**: 모든 스크롤 목록(GNB 인박스, 투두리스트, 타임블록, Task Input, Menu)의 스크롤 바는 사용자가 스크롤할 때만 보이고 멈추면 사라진다. 막대 길이는 보이는 높이/전체 높이, 위치는 스크롤 위치로 계산한다(Figma Percent·Position 값을 쓰지 않는다). 막대에 마우스를 올리면 보이고 1px 넓어지며 인터랙션 레이어 Hover/Pressed가 나타나고, 막대를 끌어 스크롤한다.

### 일정 수정·삭제와 상세 (2026-12-04 추가)

- **클릭**: 투두리스트·타임블록·인박스·월 뷰의 일정을 누르면 그 옆에 **Task Detail** 팝업이 뜬다. 제목, 설명, 중요, 상태, 카테고리, 날짜·마감기한(Date Picker: 디자인 시스템 Calendar_Small), 시작·종료 시간(15분 단위), 메모를 고치고 `저장`한다. 중요(별)는 제목 위 한 줄에 따로, 상태는 Select(드롭다운), 마감은 값이 없으면 `+`만 보이고 눌러야 Date Picker가 열리며, 옆 X로 마감을 지운다. 메모는 늘 열려 있다 (2026-12-05). `삭제`는 확인 창(Alert Negative)을 거친다. 바깥 클릭·Esc는 저장하지 않고 닫는다. 구성(2026-12-10 저녁): Divider 없이 제목·설명 → 상태·카테고리·날짜·시간·마감 줄 → 메모. 제목·설명·메모는 TextField의 리소스 Text(글자만)를 바로 놓고, 평소에는 상자 없이 글자만 보이다 포커스했을 때만 상자(fill/alternative + line/neutral)가 나타난다. 상태 Select는 Leading Content로 체크박스(Status Toggle Read Only), 카테고리 Select는 Color Swatch를 값 왼쪽과 목록 항목 왼쪽에 보여 준다.
- **첨부 (2026-12-09 결정)**: Task Input의 `+`로 넣은 이미지·파일은 Task Detail에도 보인다. 보이는 자리와 모양은 시안에서 정한다.
- **우클릭**: **Task Menu**(Menu Normal: 수정, 삭제). 수정은 Task Detail을 연다.
- Task Detail·Task Menu가 떠 있는 동안 그 일정(투두리스트 행, 인박스 행, 타임블록, 월 뷰 일정)은 Focused로 보인다. Task Item Interaction=Focused, Inbox Row Variant=Focused, 월 뷰는 fill/alternative 배경 (2026-12-04)
- **더블클릭**: 투두리스트·인박스 행이 그 자리에서 TextField(Variant=Underline, Text Display=Wrap, Size=32px, Figma 21:47547)가 되고 `제목/설명`이 함께 나온다(설명이 없으면 제목만). 첫 `/`로 나눠 둘 다 고친다. 글이 길면 줄바꿈되어 늘고 세 줄을 넘으면 칸 안에서 스크롤. Enter·바깥 클릭 저장, Esc 취소. 타임블록은 더블클릭해도 Task Detail. (2026-12-04)
- **카테고리 그룹 +**: Task Detail이 만들기 모드(Mode=Create)로 뜬다. 날짜는 투데이 날짜, 카테고리는 그 그룹. `추가`로 만든다.
- 시간을 정하거나 바꿔 같은 날 다른 일정과 겹치면 저장하지 않고 드래그와 같은 Toast를 띄운다.
- **알림 Toast (2026-12-06)**: Task Detail에서 저장해 값이 바뀌면 "일정을 수정했어요.", 삭제 확인 창에서 삭제하면 "일정을 삭제했어요."를 띄우고 오른쪽에 "취소" 버튼(Toast Trailing Content)을 둔다. 누르면 지운 일정이 원래 자리로 돌아온다. 버튼이 있는 Toast는 5초, 없는 Toast는 3초 보인다. 바뀐 값이 없으면 저장해도 띄우지 않는다. (더블클릭 제목 고치기, 드래그는 띄우지 않는다)
- 날짜를 비우면 인박스로, 날짜만 있으면 투두리스트, 시간까지 있으면 타임블록에 보인다 (4장 규칙 그대로).

### 타임블록 보기 (2026-12-04 추가)

- 보기는 3일, 5일, 주(7일), 월. 헤더의 캘린더 버튼(Period Picker)에서 바꾼다 (헤더의 보기 Select는 같은 일을 하는 버튼이 둘이라 2026-12-10에 뺐다). 처음 보기는 설정 > 화면 > 기본 캘린더 뷰.
- 3일·5일은 투데이 날짜부터, 주는 그 날짜가 든 주의 월요일부터, 월은 그 달 전체(**Month Grid**). 이전·다음은 보기 길이만큼(월은 한 달) 옮긴다.
- **캘린더 버튼**: **Period Picker** 팝업(미니 Calendar_Small + 보기 Segmented Control). 날짜를 누르면 투데이 날짜와 타임블록 기간이 그 날짜로 옮겨진다. 회색 배경이 지금 보이는 기간이다.
- 월 뷰: 날짜 칸마다 일정(카테고리 색 점 + 시간 + 제목)을 보여 주고 넘치면 `+n`. 날짜를 누르면 투데이가 그 날짜로. 일정을 끌어 다른 날짜 칸에 놓으면 날짜만 바뀐다(시간 유지).

### 랜딩 페이지 (2026-12-10 추가, 디자인 탐색 중)

로그인하지 않은 방문자가 홈 주소(`/`)로 오면 홈 대신 보는 화면이다. 로그인했으면 보이지 않는다(홈이 보인다). `/landing`은 로그인 여부와 상관없이 늘 랜딩을 보여 준다(디자인 확인용, Supabase 키 없이 개발할 때도 여기서 본다). 다크 테마. Figma 시안: [479:213110](https://www.figma.com/design/NqfmBtdHshBRkSvvi82YRn/Shellin-Redesign?node-id=479-213110) (2026-12-11부터 이 시안이 기준이다. 아래 와이어프레임 결정은 시안과 다를 때 시안을 따른다).

- **목적**: "이렇게 쓰는 거구나, 이럴 때 쓰겠구나"를 가볍게 알게 한다. 기능 설명 글은 늘리지 않는다.
- **최종본 (2026-12-10 결정)**: Claude Design 와이어프레임 "최종본 · 랜딩 페이지" 보드를 따른다. 보조 제목(구간 이름, "이 단계일 때" 같은 표시)은 붙이지 않는다.
- **구성**: 위쪽 막대(높이 60, 왼쪽 로고, 오른쪽 작은 `시작하기` = Solid Button Primary, 높이 32. 시안보다 작게, 2026-12-11. 늘 위에 붙어 있고 로고를 누르면 맨 위로. 맨 위에서는 선·그림자 없이 투명하고, 스크롤하면 아래 경계선·그림자가 서서히 나타난다, 2026-12-11) / 첫 화면 → 사용 흐름 → 장점 세 가지 → 마무리(시작하기 버튼) → 아래 줄(시안에는 없지만 개인정보처리방침 링크 때문에 둔다. `© 2026 Shellin` · `개인정보처리방침` 링크, 링크는 굵게). 시작하기 버튼 아래 안내 문구는 두지 않는다 (2026-12-11 결정. 개인정보처리방침은 홈페이지에 계속 게재하고 다른 글과 구별되면 되고, 이용약관 페이지가 아직 없어서 "이용약관에 동의" 문구를 뺐다. 약관을 만들면 아래 줄에 링크를 더한다).
- **첫 화면** (2026-12-10 결정): 로그인 화면(Figma Login 402:101862)의 그림을 쓴다(빛, 3D 그림, 버튼, 안내 문구). 등장은 3D 그림이 먼저 빙글 돌며 빠르게 들어오고 → 위쪽 빛 → 캐치프레이즈 → 버튼 순서이고, 그 뒤 3D 그림은 천천히 계속 돈다(이 화면만, 2026-12-11). "SHALL WE"는 뺀다. 로고 자리에는 브랜드보다 캐치프레이즈를 먼저 보이도록 `한 곳에서 빠르게 / 끝내는 일정 관리`를 두고, 로고는 위쪽 막대로 옮긴다 (2026-12-11 결정). 버튼 문구는 `Google로 시작하기`. 시작하기 버튼은 Solid Button Primary · Large(파란 바탕, 아이콘 없음, 2026-12-11). 그 아래에 실제 홈 화면(GNB 인박스 탭 · Today Panel · Time Table, 움직임 없음)이 걸쳐 있고(아래에서 위로 떠오르며 나타남), 아래 끝은 화면 자체가 옅어지고 구간 바탕도 다음 구간 바탕(background/alternative)으로 이어진다. 아래로 내릴수록 홈 화면이 커지고(최대 1.22배, 무대 비율 1594:900이라 창에 꼭 맞음) 둘레(빛·3D 그림·문구)는 어두워진다. 첫 화면과 사용 흐름 사이는 길게 띄워 바탕이 천천히 어두워지며 넘어간다 (2026-12-11). `↓`는 사용자 화면 아래에서 늘 같은 간격으로 떠 있고, 사용 흐름에 닿을 때까지 계속 보이며 스크롤을 이끈다(누르면 사용 흐름으로). 위쪽 빛은 화면 가운데를 비춘다 (Figma 479:213110, 2026-12-11). 로그인 화면(`/login`) 자체는 그대로다.
- **시작하기**: `Google로 시작하기` = 구글 로그인. 로그인하면 홈으로 간다. 버튼은 로그인 화면과 같은 파란 버튼이지만 앞 Google 아이콘은 없다(2026-12-11). 버튼 아래 안내 문구는 없다(아래 줄로 옮김, 2026-12-11). 로그인 화면(`/login`)의 안내 문구는 그대로다.
- **사용 흐름** (2026-12-11 결정): 왼쪽에 화면 창(재생 막대는 창 안 바닥에 꽉 차게 붙고, 화면 창에 마우스를 올리면 조금 두꺼워진다), 그 아래 이전·다음 버튼(Icon Button Secondary, 한 단계씩 옮김. 1단계의 이전·4단계의 다음은 Disable), 오른쪽에 단계 제목(두 줄) · 한 줄 문구 · 그 아래 번호 단계 목록(지금 단계만 진하게). 첫 화면에서 내려오다 사용 흐름이 화면 반쯤 들어오면 다음 스크롤에 구간이 화면에 딱 붙고(도착), 그때 세로선이 위에서 아래로 그어지고 → 제목·문구와 단계 목록이 나타나고 → 화면 창이 아래에서 천천히 떠오르고, 2초 동안 장면의 처음 모습을 보여 준 뒤 시연이 시작된다(도착 전에는 글·단계 목록·화면 창을 숨기고 시연하지 않음). 세로선은 도착할 때마다 한 번 그리고, 단계를 넘길 때는 그리지 않는다. 그다음 스크롤(휠) 한 번에 한 단계씩 딱 넘어가고(1 → 4, 2026-12-11), 4단계에 도착한 직후의 관성 스크롤로는 구간이 풀리지 않고, 4단계에서 한 번 더 내려야 다음 구간으로 간다. 4단계 시연까지 다 끝나면 첫 화면처럼 아래에 `↓`가 떠서 스크롤을 이끈다(누르면 장점 세 가지로, 구간을 지나면 사라짐). 단계가 바뀌면 제목 두 줄과 문구가 차례로 흐릿함에서 또렷해지며 올라온다(1단계에서 올리면 첫 화면으로도 같음, 2026-12-11). 단계 안 장면은 저절로 재생하고, 한 단계의 시연이 끝나면 화면 창 오른쪽 아래에 `3초 뒤 다음 스텝이 재생됩니다`(초는 3 → 2 → 1로 줄어듦. 감싸는 배경 없이 글자만)를 띄우고 3초 뒤 다음 단계로 넘어간다(구간이 붙어 있으면 그 단계 자리로 스크롤도 옮김. 4단계 다음은 없고, 좁은 화면은 4단계 다음 1단계로 되풀이). 멈추거나 단계를 옮기면 센 것을 버린다 (2026-12-11). 화면 창이 안 보이면 멈추고, 다시 보이면 지금 장면을 처음부터 이어 간다. 시연 화면에는 헷갈리지 않게 시연에 쓰는 일정만 둔다(인박스는 비어 있다가 적은 일정만 쌓인다). 재생 막대는 하얀 선이 옆으로 채워지며 지금 단계 안에서 어디쯤인지 보여 주고, 단계가 바뀌면 처음(왼쪽)부터 다시 채운다(멈추면 같이 멈춤). 막대를 누르거나 끌면 그 위치로 옮겨 보여 준다(앞부분은 빠르게 건너뜀, 2026-12-11). 번호 단계를 누르면 그 단계 처음부터 이어 간다. 사용 흐름과 장점 세 가지는 한 바탕(background/alternative) 위에 있고, 글 위 세로선은 도착할 때 한 번 위에서 아래로 그어져 제목으로 시선을 모은 뒤 사라진다. 좁은 화면은 화면 창 위·글 아래로 쌓는다. 화면 창은 실제 홈 화면 컴포넌트(GNB · Today Panel · Time Table)를 그대로 그리고(둘레 여백 없이 패널이 창 끝까지 닿아 모서리에 틈이 없다. 패널 모서리는 둥글고, 창 왼쪽·오른쪽 끝에 닿는 바깥 모서리만 창이 둥글린다), 화면 전체가 아니라 그 동작이 일어나는 곳을 확대해 보여 준다(장면마다 화면이 옮겨 가며 확대·축소. 화면 이동은 1.3초 동안 천천히 출발해 천천히 멈추고, 한 장면에서 한 번만 옮겨 간다. 쓸데없는 움직임 없이 보기 편하게 천천히, 2026-12-11). 커서가 자동으로 시연한다. 화면 창을 누르면 시연이 멈추고(화면이 살짝 어두워지고 가운데 재생 아이콘 play-circle) 다시 누르면 이어 간다. 재생 중에 마우스를 올리면 멈춤 아이콘(pause-circle)이 옅게 보인다. 아이콘은 Figma icon 페이지 Icon Resource > Media & devices에서 가져왔다. 새로 도착하거나 단계를 옮기면 다시 재생한다 (2026-12-11).
  1. 일단 적기 — `머릿속이 복잡할 땐, / 일단 쏟아내기`, `떠오르는 대로 적고 Enter`. 장면: 전체 화면(인박스만 밝게, 바로 이어서) → 입력창 확대, 자막을 읽을 틈을 두고 천천히 적고 Enter → 화면이 목록 위로 올라간 뒤(인박스~투데이가 창 너비에 꽉 차게) 방금 적은 일정이 맨 위로 미끄러져 들어오고, 네 건을 조금 빠르게 더 적어 다섯 건이 차례로 쌓이는 모습(`제목/설명` 나눔 포함. 행마다 끊김 없이 들어옴)
  2. 하루의 시작 — `오늘 뭐 하지? / 골라서 쏙 옮기기`, `오늘 투두에 끌어다 놔 하루를 완성해요`. 장면: 인박스 일정을 투데이 카테고리 그룹에 끌어다 놓기(`회의 자료 준비는 오늘 하자`) (1단계 끝 화면 그대로, 옮기거나 확대·축소하지 않음. 옮기는 일정은 기울지 않고 똑바로. 투데이에 들어서면 실제 화면처럼 그룹 끝에 놓을 자리 Today Row Empty가 펼쳐지고 거기에 놓는다. 놓으면 어둡던 둘레가 풀린다) → 전체 화면으로 돌아오며 투데이 패널 테두리가 하얗게 빛나고 빛줄기가 한 번 지나간다(`오늘 할 일 완성!`, 오늘 할 일이 이 패널이라는 표시)
  3. 시간 정하기 — `언제 하지? / 빈 시간에 툭 놓기`, `언제 할지도 한눈에 보며 조정해요`. 장면: GNB 없이 투데이~시간표만 크게 보이는 화면에서 투데이 일정을 시간표에 놓고 아래 끝을 당겨 1시간 반으로 늘이기(`됐다! 1시간 반 동안 하자`) → 타임블록을 다른 날·시간으로 옮기기(길이 그대로, 오늘 목록에서 빠짐)
  4. 체크 — `진행중인 일정까지 / 팔로우업`, `못 끝낸 일은 내일로 따라와요`. 장면: 체크박스로 진행중 → 완료(투데이와 시간표가 같이 바뀜) → 검은 화면에 `다음 날`을 잠깐 띄우는 동안 날짜가 넘어가고, 진행중이던 일정이 시간이 비워진 채 오늘 목록(완료 바로 위)으로 따라옴
  - 지금 장면과 상관없는 패널은 어둡게 한다. 어느 단계·장면으로 가든 그 처음부터 보여 준다.
  - 사용자가 할 법한 말은 화면 창 안 아래 가운데에 자막처럼 작게 띄운다(예: "오후 2시 비네, 그때 하자", "오늘 할 일 완성!"). 두 개인 장면은 차례로 바뀐다.
  - 시연은 실제 앱 규칙을 지킨다(시간 겹침 없음, 15분 단위, 이월하면 시간 비움).
- **장점 세 가지** (Figma 479:202207, 2026-12-11): 구간 제목 없이 상자 세 개를 위에서 아래로 쌓은 아코디언. 펼친 상자는 가운데 큰 제목 + 그 아래 화면(실제 컴포넌트, 아래 끝은 상자에 잘림), 접힌 상자는 번호 · 제목 한 줄만 어둡게. 구간이 화면에 붙어 있는 동안 스크롤한 만큼 1 → 2 → 3이 하나씩 펼쳐지고, 접힌 상자를 누르면 그 위치로 스크롤한다. 펼친 상자의 화면만 처음부터 움직인다.
  1. 모든 일정을 한눈에 조정해요: 실제 홈 화면(GNB 인박스 탭 · Today Panel · Time Table)
  2. 쉬운 일정 조정: 끌어다 놓으면 날짜·시간이 정해지고, 아래 끝을 당기면 15분씩 늘어남
  3. 확실한 일정 팔로우업: 미완료 → 진행중 → 완료, 진행중이면 다음 날 목록에 따라옴
- **마무리** (Figma 479:210467): 첫 화면과 같은 배치(3D 그림 + 빛 번짐 + 큰 문구 + 시작하기)로 `머릿속에 있는 일정 / 지금 바로 꺼내 보세요`. 뒤에 바깥으로 갈수록 옅은 동심원 다섯 개가 천천히 숨 쉬듯 움직인다(2026-12-11).
- 움직임을 줄이는 설정이면 시연 없이 각 장면의 끝 모습만 보여 준다.
- 좁은 화면은 화면 창을 정사각형에 가깝게 두고, 장면마다 보여 줄 곳을 가운데에 맞춘다 (앱 자체의 모바일 대응은 2장 제외 그대로).
- **디자인 규칙 (이 화면만)**: 색은 시맨틱 토큰, 글꼴은 Pretendard를 지킨다. 글자 크기·간격·빛 번짐·모션은 기존 텍스트 스타일을 따르지 않고 `src/styles/landing.css`에 이 화면 전용 값으로 둔다. 그림은 로그인 화면의 것(위쪽 빛, 로고, 3D 그림)을 쓴다.
- 코드: `src/app/landing/`(`Landing.tsx`, `LandingDemo.tsx`, `LandingScenes.tsx`, `page.tsx`), `src/app/page.tsx`(로그인 여부로 랜딩/홈을 고름), `src/app/Home.tsx`(홈 화면)

### 드래그 규칙

| 어디서 | 어디로 | 바뀌는 값 |
| --- | --- | --- |
| 인박스 | 투데이 | `date` = 투데이의 날짜, `category_id` = 놓은 그룹 |
| 인박스, 투데이 | 타임블록 | `date` = 놓은 열의 날짜, `start_time` = 놓은 위치(15분 단위), `end_time` = 시작 + 1시간 |
| 타임블록 | 타임블록 | `date`, `start_time`, `end_time` 이동 (길이는 유지) |
| 타임블록 | 투데이 | `date` = 투데이의 날짜, `category_id` = 놓은 그룹. `start_time`, `end_time`은 그대로 (카테고리가 바뀌면 블록 색도 바뀐다, 2026-12-03 결정) |
| 투데이 | 투데이 | 놓은 자리로 순서 이동, `category_id` = 놓은 그룹 |
| 투데이, 타임블록 | 인박스 | `date`, `start_time`, `end_time` 비움 |

끄는 동안 원래 일정(투두리스트 행, 타임블록)은 숨기지 않고 제자리에 Focused로 남는다(타임블록은 투명도 52%, 2026-12-03). 놓으면 값이 바뀐 대로 보인다: 같은 날 타임블록에 놓으면 투두리스트에도 그대로 있고, 인박스나 다른 날짜로 옮기면 원래 자리에서 사라진다. (2026-12-03 결정)

**시간 겹침 (2026-12-04 결정)**: 드래그로 놓을 때, 블록 길이를 늘일 때, Task Detail에서 시간을 저장할 때 모두 같다. 시간이 정해지거나 바뀐 일정이 같은 날 다른 일정(완료한 일정 포함, 2026-12-04)과 시간이 겹치면 놓지 않고 Toast "이미 진행 중이거나 진행 예정인 일정이 있습니다."를 띄운다. 끝과 시작이 맞닿는 것은 겹침이 아니다. 원래부터 겹쳐 있던 일정끼리는 따지지 않는다.

**인박스 일정 남기기 (2026-12-04 추가)**: 설정 > 일정 > "옮긴 인박스 일정 인박스에 남기기"를 켜면 인박스 일정을 투두리스트·타임블록에 놓아도 인박스에 그대로 남는다(복사). 기본은 꺼짐(옮기면 인박스에서 빠짐).

투두리스트·타임블록 일정을 Windows는 Alt, Mac은 Option을 누른 채 끌어 놓으면 옮기지 않고 복사합니다. 원래 일정은 그대로 두고 같은 내용의 새 일정을 놓은 자리(타임블록이면 그 날짜·시각)에 만듭니다. (2026-12-02 결정)

### 첫 사용 안내 (Onboarding, 2026-12-15 흐름 다시 정함, 같은 날 자동 시연 · 시간 조정 단계 · 끝 카드 뺌)

처음 로그인한 사용자는 랜딩을 보지 않았다고 본다. 홈에서 **일정 하나("주인공 일정")를 끝까지 따라가며** 쏟아내기 → 오늘로 옮기기 → 시간에 놓기 → 시간 조정 → 체크를 본다. 한 번에 한 동작만 Guide Popover 카드로 알려 준다. 1~3단계는 `다음`을 누르면 그 동작을 저절로 보여 주고(자동 시연, 2026-12-15), 사용자가 직접 해도 넘어간다. 5단계(체크)는 들어오면 체크박스가 저절로 진행중이 된다. 순서는 랜딩 사용 흐름(적기 · 하루의 시작 · 시간 정하기 · 체크)과 같다.

- **언제 뜨나**: 로그인한 사용자가 아직 끝내지 않았을 때(user_metadata `onboardingDone` = false) 홈에 들어오면 시작 카드부터. 마지막 단계의 `시작하기`를 누르거나 시작 카드의 `건너뛰기`를 누르면 `onboardingDone` = true로 남기고 다시 뜨지 않는다. GNB 아래쪽 도움말(`?`)을 누르면 언제든 시작 카드부터 다시 본다. 로그인하지 않은 데모 모드에서는 저절로 뜨지 않는다(`?`로는 볼 수 있다).

| 순서 | 단계 (코드 id) | 카드 문구 (제목 / 설명) | 밝게 보이는 곳 | 넘어가는 조건 |
| --- | --- | --- | --- | --- |
| 0 | 시작 카드 (`start`) | (위) Shellin 로고 / 환영합니다 / 간단한 사용법을 알려드릴게요 (아래) `건너뛰기`(Text Button Assistive) 그 아래 `시작하기`(Solid Button Primary · Medium, 카드 너비). 모두 가운데 정렬. Figma 522:80754 (Guide Popover Variant=Welcome, 2026-12-15) | 없음 (화면 가운데, 화살표 없음) | `시작하기` |
| 1 | 적기 (`write`) | 떠오른 일을 적고 Enter / 날짜는 나중에 정해도 돼요. | 인박스 입력창의 입력칸(Task Input Field)만. GNB가 컨트롤 탭이거나 접혀 있으면 인박스 탭을 저절로 연다 | 인박스에 새 일정이 생김 → 그 일정이 주인공. `다음`: 입력칸에 `회의 자료 준비/오후 2시 전까지`를 한 글자씩 적고 보내기 버튼이 눌려 인박스 맨 위로 올라간다 |
| 2 | 오늘로 (`today`) | 오늘 할 거면 투두로 끌어 놓기 / '/' 표시로 제목과 설명을 나눌 수 있어요. | 인박스의 주인공 행 + 투두리스트 패널(놓을 자리) | 주인공에 `date`가 생김. `다음`: 주인공 행을 끌어 투두리스트 `기본` 그룹 끝에 놓는 움직임을 보여 주고 그대로 옮긴다 |
| 3 | 시간에 (`time`) | 언제 할지 시간표에 툭 / 진행하고 싶은 날짜에 할 일을 툭 놓아 일정을 짜요. | 투두리스트의 주인공 행 + 시간표(놓을 자리) | 주인공에 `start_time`이 생김. `다음`: 주인공 행을 끌어 시간표의 주인공 날짜 13:00 칸에 놓는 움직임을 보여 주고 그대로 놓은 뒤, 아래 끝을 15분씩 당겨 1시간 반으로 늘인다(13:00~14:30). 13:00에 1시간 반이 비어 있지 않으면 09:00부터 한 시간씩 1시간 반이 비어 있는 첫 시각, 그것도 없으면 놓을 수만 있는 첫 시각 |
| 4 | 시간 조정 (`adjust`) | 일정을 언제 할지 구체적으로 시간까지 정해 봐요 / 블록을 옮기거나 아래 끝을 당겨 길이를 바꿔요. | 시간표 (말풍선은 주인공 타임블록 오른쪽) | `다음` |
| 5 | 체크 (`check`) | 시작했으면 체크 한 번 / 진행중이면 끝낼 때까지 다음 날에도 따라와요. 버튼 `시작하기`(Solid Button Primary) | 투두리스트의 주인공 행 (말풍선은 체크박스를 가리킨다) | 들어오면 잠깐 뒤 체크박스가 저절로 진행중이 된다. `시작하기`를 누르면 첫 사용 안내가 끝난다 |

- **단계 번호**: 동작 단계 1~5만 카드(Guide Popover)의 번호 줄(Page Indicator, 오른쪽 끝)에 `1 2 3 4 5`를 둔다. 모양은 Resource/Number(지금 단계 primary/normal, 나머지 fill/normal)이고 누를 수 있다(2026-12-15). 앞 단계 숫자를 누르면 그 단계에 들어올 때의 모습으로 돌아가고, 뒤 단계 숫자를 누르면 그 사이 단계의 결과(적기·투두로·시간표로)를 움직임 없이 한 번에 채우고 건너간다. 시작 카드에는 번호가 없다.
- **단계 카드 (2026-12-15, Guide Popover Figma 525:228284 그대로)**: 대상 옆 Guide Popover. 아래 버튼 줄 왼쪽 `이전`(Sub Action), 오른쪽 `다음`(Main Action, status/positive 글자). 5단계의 다음은 `시작하기`. 오른쪽 위 닫기(x) = 건너뛰기(온보딩을 끝내고 `?` 안내). 1단계의 이전은 시작 카드로 간다. 이전은 앞 단계에 들어올 때의 모습(일정·주인공·투두 날짜)으로 되돌린다. 대상 둘레에는 Highlight(primary/normal 테두리, 대상 모서리)를 그린다. (이전에는 Coach Mark 카드에 Solid Button 이전·다음이었다)
- **끝 카드는 뺐다 (2026-12-15)**: 5단계의 `시작하기`가 끝이다. 끝 카드의 팁 중 길이 조절은 4단계(시간 조정)가 보여 주고, 상세 열기·Tab 전환 팁은 지금은 없다.
- **자동 시연 (2026-12-15)**: 1~3단계에서 `다음`을 누르면(5단계는 들어오면) 그 단계의 동작을 실제 화면에서 저절로 하고, 끝나면 주인공의 값이 바뀌어 다음 단계로 넘어간다. 시연하는 동안 사용자는 아무것도 누를 수 없다(화면 전체를 덮는 투명한 막이 포인터를 받고 키보드도 막는다). 끄는 시연은 실제 드래그와 같은 모양(Task Item Pressed)이 원래 행에서 놓을 자리로 움직이고, 놓을 자리가 화면 밖이면 먼저 그 자리로 스크롤한다. 놓을 자리를 못 찾으면 움직임 없이 값만 바꾼다. 인박스 일정 남기기 설정과 상관없이 옮긴다(시연이 다음 단계로 이어지게). 움직임을 줄이는 설정이면 움직임 없이 값만 바꾼다.
  - 무엇이 움직이나: 적기는 입력칸 글자(한 글자씩)와 보내기 버튼의 눌림, 끄는 시연은 손에 든 일정(Task Item Pressed), 시간에는 놓은 뒤 블록 아래 끝(15분씩), 체크는 체크박스 상태. 마우스 커서는 길이 늘이기에만 그린다: 랜딩과 같은 화살표 커서가 블록 아래 끝 가운데에 나타나 잠깐 멈춘 뒤 끝을 잡고 부드럽게 내려가고, 블록은 커서를 따라 15분씩 늘어난다. 다 늘이면 커서가 사라진다 (2026-12-15)
  - 말풍선: 시연하는 동안 숨기고, 시연이 끝나고 1초 뒤에 다음 단계 말풍선을 띄운다(시연과 말풍선이 겹치지 않게, 2026-12-15). `이전`·숫자로 옮길 때는 시연이 없어 바로 띄운다
  - 놓을 자리: 오늘로는 `기본` 그룹 끝, 시간에는 그 시각의 한 시간 칸
  - 원래 자리: 인박스 행·투두 행은 움직이는 동안 제자리에 그대로 있고, 놓는 순간 값이 바뀌어 옮겨진다
- **주인공 일정**: 단계 2~5는 늘 주인공만 가리키고 주인공의 값만 본다. 조건은 순서대로 보고 이미 맞는 단계는 건너뛴다(예: 2단계에서 인박스 일정을 바로 시간표에 놓으면 `date`·`start_time`이 함께 채워져 4단계로. 시간 조정은 `다음`을 눌러야 넘어간다). 주인공이 지워지거나 인박스로 돌아가면(`date` 비움) 그에 맞는 단계(지워지면 1, 인박스로 돌아가면 2)로 돌아간다.
- **뒤 화면 막기 (2026-12-15)**: 온보딩 동안(시작 카드~5단계) 화면 전체를 투명한 막(Blocker)이 덮어 뒤 화면을 누르거나 끌 수 없고 키보드도 막는다. 카드(Guide Popover) 버튼만 누를 수 있다. 자동 시연 중에는 카드도 막는다. 그래서 단계는 `다음`·`이전`·숫자로만 오간다. 건너뛴 뒤 `?` 안내에는 막이 없다.
- **시간표가 안 보일 때**: 화면이 좁아 타임블록 패널이 숨어 있으면 3·4단계를 건너뛴다.
- **다른 날짜에 놓았을 때**: 주인공을 시간표의 다른 날 칸에 놓으면 투두리스트 날짜만 그 날짜로 옮겨, 다음 단계가 가리킬 행이 보이게 한다 (타임블록이 보는 기간은 그대로).
- **어둡게 (Dim)**: 동작 단계 동안 화면 전체를 어두운 막으로 덮고 "밝게 보이는 곳"만 구멍처럼 뚫어 둔다. 시작 카드에서는 화면 전체를 덮는다. 색은 overlay/dimmer, 세기는 만들 때 보고 정한다.
  - 무엇이 커서를 따라가나: 없다. 끄는 일정은 지금 드래그 그대로 움직이고 막 위에 보인다.
  - 놓을 자리 표시: 2·3단계의 놓을 패널(투두리스트, 시간표)도 밝게 둔다. 그 안의 놓을 자리 표시(Today Row Drop Target, 시간표 진한 테두리)는 지금 드래그 그대로.
  - 스냅 단위: 드래그 규칙 그대로(시간표 15분).
  - 기준점: 밝은 구멍은 대상 요소의 테두리(radius 포함)를 따라가고(행처럼 모서리가 없는 요소는 안을 채운 Task Item의 모서리 radius/md, 2026-12-15), 스크롤·목록 변화·창 크기 변화에 같이 움직인다.
  - 원래 자리: 어두운 막 자체는 포인터를 받지 않고, 누르기는 그 위의 Blocker가 막는다(위 "뒤 화면 막기").
- **체크 단계 강조 (2026-12-15)**: Highlight는 체크박스 상자(16, radius/sm) 테두리와 꼭 맞고, 그 바깥으로 primary/normal 빛(Glow)이 번져 체크박스가 뒤에서 빛나 보인다.
- **카드 자리**: 끄는 단계(2·3)의 카드는 놓을 패널을 가리지 않는 쪽에 둔다(2단계: 인박스 행 아래, 3단계: 투두리스트 행 아래 또는 위). 4단계는 주인공 타임블록 오른쪽, 5단계는 체크박스 왼쪽.
- **건너뛴 뒤**: 시작 카드의 `건너뛰기`를 누르면 GNB의 `?` 옆에 Coach Mark(넛지, 꼬리는 `?` 쪽) "여기서 다시 볼 수 있어요"를 3초 띄운다(막 없음).
- 움직임을 줄이는 설정이어도 흐름은 같고, 막과 카드가 나타나는 움직임만 뺀다.
- 코드: `src/components/Onboarding.tsx`(단계 정의·표시·막), `src/components/ui/CoachMark.tsx`(말풍선), `src/app/Home.tsx`(주인공 기억과 단계 판정, 자동 시연), `src/components/Gnb.tsx`(`autoDraft`). 스토리북 `Screens/Home`의 Onboarding 컨트롤로 처음부터 본다.

### 구현 전에 정할 것

- [x] 체크박스를 눌렀을 때 상태가 바뀌는 순서 → 누를 때마다 미완료 → 진행중 → 완료 → 미완료 (2026-12-01)
- [x] Task Input의 `+`, 시계 아이콘이 하는 일 → 시계 = 마감기한(Calendar_Small에서 고르면 입력창에 태그로 표시), `+` = 이미지·파일 첨부(Task Detail에도 표시) (2026-12-09)
- [ ] 첨부 저장 방식: 테이블은 `tasks`·`categories` 두 개뿐이라 파일을 어디에 두고 일정과 어떻게 잇는지, 파일 종류·크기·개수 제한
- [ ] Task Input의 마감기한 태그와 첨부 표시의 모양·컴포넌트 이름 (6장 이름 사전에 아직 없음)
- [x] 현황 메뉴를 눌렀을 때 목록을 어디에 보여줄지 → GNB 컨트롤 패널 안 목록 페이지(Status List) + 뒤로가기 (2026-12-04)
- [x] "마감기한 임박"의 기준 일수 → 마감이 오늘부터 3일 이내(D-3~D-day), 완료하지 않은 일정. 지난 마감은 세지 않음 (2026-12-01)
- [ ] 종일(All day) 행에 표시할 일정의 조건

## 6. 컴포넌트·레이어 이름 사전

Figma 컴포넌트 이름에서 공백을 뺀 것이 코드 컴포넌트 이름이고, Figma의 variant 속성이 코드의 props입니다. 아래 이름은 2026-11-28에 Figma 원본 컴포넌트에 반영했습니다.

**제품 컴포넌트**

| Figma 이름 | 코드 이름 | 이전 Figma 이름 | 역할 |
| --- | --- | --- | --- |
| GNB | `Gnb` | (변경 없음) | 아이콘 메뉴와 인박스·컨트롤 패널 |
| Toggle | `Toggle` | Toggle Button (2026-12-08), GNB Menu, GNB_Menu | 켜고 끄는 아이콘 버튼 하나. GNB 왼쪽 아이콘 메뉴에서 쓴다 (26×26 radius/md 틀 안에 Icon Button Tertiary, 그 위에 선택 배경. 인터랙션 32px 원이 틀에 잘린다. Figma 이름은 아직 GNB Menu). 공용 `ui/Toggle` |
| Calendar_Small | `CalendarSmall` | Calendar (2026-12-08) | GNB 컨트롤 탭의 미니 캘린더. Period Picker·Date Picker도 같은 컴포넌트. 날짜 칸은 Number Button |
| Task Item | `TaskItem` | Checklist | 일정 한 건. 인박스·투데이·타임블록·월 뷰에서 같은 컴포넌트를 Type만 바꿔 사용 |
| Inbox Row | `InboxRow` | CheckBox | 인박스 목록의 한 행 (Task Item + 중요 버튼) |
| Today Row | `TodayRow` | CheckBox | 투데이 목록의 한 행 |
| Task Input | `TaskInput` | Textfield | 인박스 하단 빠른 입력창 |
| Today Panel | `TodayPanel` | Checklist | 투데이 영역 전체 |
| Task List | `TaskList` | Task Box | 투데이의 카테고리별 일정 목록 |
| Timeblock Panel | `TimeblockPanel` | Time Table (2026-12-09, Figma는 아직 Time Table → 코드 먼저) | 타임블록 영역 전체. 헤더(월, Navigation, View Control) 아래에 Time Table 또는 Month Grid를 품는다 |
| Time Table | `TimeTable` | (2026-12-09: 영역 전체 → 그 안의 시간표) | 3일·5일·주 시간표 (Day Header, All day, Grid, Timeblocks, Now). 리소스: Day Label, Time Cell |
| Time Cell | `TimeCell` | Component 1 | 시간표의 1시간 칸 |
| Day Label | `DayLabel` | Component 24 | 요일 헤더의 날짜·요일 표시 |
| Timeblocks | `Timeblocks` | Checkboxes | 시간표 위에 놓이는 일정 블록 묶음 |

**일정 수정·보기 컴포넌트 (2026-12-04 추가, Figma에는 아직 없음 → 코드 먼저, Figma에 옮길 때 같은 이름)**

| Figma 이름 | 코드 이름 | variant 속성 → props | 역할 |
| --- | --- | --- | --- |
| Task Detail | `TaskDetail` | Mode(Edit, Create) → `mode` | 일정 상세 팝업. Popover 안에 TextField·Select·Date Picker·Icon Button(+)·Favorite Toggle·Resource/Action Area |
| Task Menu | `TaskMenu` | (없음) | 일정 우클릭 메뉴. Popover 안 Menu(Normal): 수정, 삭제(Negative). 스토리북에서는 Task Item의 리소스 (2026-12-09) |
| Period Picker | `PeriodPicker` | (없음) | 타임블록 캘린더 버튼 팝업. Calendar_Small + Segmented Control(3일·5일·주·월). Timeblock Panel에서만 쓰여 그 리소스다 (스토리북 `Compositions/Timeblock Panel/Resource/Period Picker`, 2026-12-10) |
| Month Grid | `MonthGrid` | (없음) | 타임블록 월 뷰. 날짜 칸마다 일정. Timeblock Panel이 View=Month일 때 품는다. 칸 묶음의 바깥 모서리 radius/lg. 날짜 숫자는 Number Button(오늘 Active, 투데이 날짜 Selected, 다른 달 Disable. 미니 캘린더와 같은 규칙) (2026-12-09) |
| Month Grid/Month Cell (2026-12-09, Figma에 아직 없음 → 코드 먼저) | `MonthCell` | Variant(Default, Drop Target) → `variant`, Active(오늘) → `active`, Selected(투데이 날짜) → `selected`, Disable(다른 달) → `disable`, Label(날짜 숫자) → `label`. 코드 전용: `onSelect`(날짜 숫자·빈 곳을 눌렀을 때), 슬롯(children)에 Task Item(Type=Month) | Month Grid의 리소스. 월 뷰의 날짜 한 칸: Number Button + 그 날 일정. 칸 사이 선은 Month Grid가 그린다 |
| Resize Handle | `ResizeHandle` | Disable → `disable` | 공용: 패널 사이 간격에 놓는 세로 손잡이. 끌어서 왼쪽 패널 너비를 바꾼다. 호버·끄는 중 line/strong 세로선 |
| Date Picker | `DatePicker` | (없음) | 날짜 하나 고르기. Select(Small) 모양 버튼 + Popover 안 Calendar_Small(미니 캘린더와 같은 컴포넌트), 지우기·오늘. Task Detail의 날짜·마감 |
| Popover | `Popover` | (없음) | 공용: 위치를 받아 떠 있는 판(background/elevated, radius/lg, Shadow/Large). 바깥 클릭·Esc로 닫힘 |
| Color Picker | `ColorPicker` | Size(Large, Small) → `size` (2026-12-09: 이전 Small(20)을 Large로, 새 12를 Small로. 제품은 Large) | 공용: 카테고리 색 견본(Color Swatch) 8개 중 하나를 고른다 |
| Color Swatch (2026-12-09, Figma에 아직 없음 → 코드 먼저) | `ColorSwatch` | Size(Large, Small) → `size`, Color → `color`(시맨틱 컬러 변수) | 공용: 색 한 칸(누를 수 없는 표시). Large 20 · radius/md(8) = Color Picker의 견본, Small 12 · radius/sm(4) = 월 뷰 일정 줄(Task Item Type=Month)의 카테고리 색 |
| TextField (2026-12-10 다시 나눔, Figma는 아직 Variant = Truncate·Wrap·Underline → 코드 먼저) | `TextField` | Variant(Box, Underline, Box Large) → `variant`(코드 값 `box`·`underline`·`box-large`), Text Display(Truncate, Wrap) → `textDisplay`, Size(32px, 40px) → `size`. Truncate = 한 줄 말줄임, Wrap = 말줄임 없이 아래로 늘며 다 보여 주고 `maxLines`(기본 3) 줄을 넘으면 안에서 스크롤. Box Large = 여러 줄을 미리 열어 둔 큰 상자(`rows`), Size·Text Display 없음. Figma Truncate = Box + Truncate, Figma Wrap = Box + Wrap, 이전 코드의 Variant=Wrap(큰 상자) = Box Large | Box 32px 홈 검색, Box 40px 닉네임·Task Detail 제목, Box Large 메모 |
| TextField (추가) | `TextField` | Variant=Plain(2026-12-10, Figma에 아직 없음 → 코드 먼저. 코드 값 `plain`): 상자·밑줄 없이 글자만, 좌우·위아래 space/3xs. 다른 상자 안에 넣어 쓴다 | Task Detail 설명(제목 Underline 아래) |
| TextField (추가) | `TextField` | Variant=Underline: 밑줄만(굵기 1.5px: space/1 + 반 헤어라인. 2px는 Active일 때 굵어 보여 2026-12-10에 줄임). Error=True면 밑줄·커서 status/negative(Figma 21:47561). Leading Icon이 있으면 왼쪽 여백 space/3xs, 아이콘–글자 space/xs (2026-12-10, Figma와 다르게). Size=40px는 Figma에서 아직 빈 시안(값만 가져옴) | 더블클릭 제목/설명 고치기(`variant="underline" textDisplay="wrap"`) |
| Timeblock Panel (추가) | `TimeblockPanel` | View(3 Days, 5 Days, Week, Month) → `view`, All day(시간표의 종일 줄, 기본 꺼짐. 2026-12-10) → `allDay` | 보기 |
| Time Table (추가) | `TimeTable` | View(3 Days, 5 Days, Week) → `view`, All day → `allDay`(종일 줄, 기본 꺼짐. 2026-12-10). 코드 전용: `headSlot`(Day Header·종일 줄을 그릴 자리. Timeblock Panel이 자기 헤더 안의 자리를 넘긴다), `onScrollFxChange`(스크롤하는 동안 헤더 그림자·빛의 세기) (2026-12-09) | 시간표 |

**첫 사용 안내 컴포넌트 (2026-12-14 코드 먼저, 2026-12-15 이름 사전에 올림. Figma에는 아직 없음 → Figma에 옮길 때 같은 이름)**

| Figma 이름 | 코드 이름 | variant 속성 → props | 역할 |
| --- | --- | --- | --- |
| Onboarding | `Onboarding` | Step(Start, Write, Today, Time, Adjust, Check) → `step`(코드 값 `start`·`write`·`today`·`time`·`adjust`·`check`, 없으면 `null` = 그리지 않음. 건너뛴 뒤의 `?` 안내는 `help`. Finish는 2026-12-15에 뺐다). 코드 전용: `taskId`(주인공 일정 id. 단계 2~5가 이 일정을 가리킨다), `onSkip`(건너뛰기), `onNext`(시작하기·다음) | 홈 화면 첫 사용 안내 한 단계: Dim + Highlight + Guide Popover(건너뛴 뒤는 Coach Mark 넛지). 어느 단계인지와 넘기기 판정은 바깥(홈)이 한다. 코드 전용 `playing`(자동 시연 중: Blocker가 카드까지 막는다. 아니면 Blocker는 카드 아래에서 뒤 화면만 막는다, 2026-12-15), `onPrev`(이전), `onSelectStep`(숫자로 단계 고르기, 2026-12-15). 스토리북 `Compositions/Onboarding` |
| Guide Popover (Figma 525:228284, 2026-12-15) | `GuidePopover` | 단계별 안내 카드(이전 이름: 2026-12-14 코드 먼저 만든 Coach Mark 카드). Title(Single Line, Multi Line) → `title`, Title 글자 → `heading`, Description → `description`, Step → `step`·`total`(Page Indicator, Resource/Number), Placement(Top, Bottom, Left, Right) → `placement`(판이 대상의 어느 쪽, 꼬리는 반대쪽), 닫기 → `onClose`, Sub Action·Main Action → `subAction`·`mainAction`(+ `onSubAction`·`onMainAction`), 코드 전용 `anchor`. 코드 먼저(2026-12-15, Figma에 아직 없음): Variant(Default, Welcome) → `variant`(Welcome = 온보딩 시작 카드, Figma 522:80754: 로고 · Title 1/Bold heading · Label 2/Regular label/neutral description · subAction(Text Button Assistive) 아래 mainAction(Solid Button Primary · Medium, 판 너비). 너비 280, 여백 space/xl, 묶음 사이 space/2xl, 판은 Guide Popover 그대로 radius/sm · Shadow/Large), 코드 전용 `onSelectStep`(번호를 눌러 그 단계로. 모양은 Resource/Number 그대로) | 온보딩 시작 카드와 동작 단계 카드. 스토리북 `Components/Guide Popover` |
| Coach Mark (Figma Components Library 40182:9383, 2026-12-15) | `CoachMark` | Color(Neutral, Blue) → `color`, Tail Side(Bottom, Top, Left, Right) → `tailSide`, Tail Direction(Start, Center, End) → `tailDirection`, Label → `label`, 코드 전용 `anchor` | 공용: 대상에 붙는 말풍선형 넛지. 온보딩 건너뛴 뒤 `?` 옆 "여기서 다시 볼 수 있어요". 스토리북 `Components/Coach Mark` |

**디자인 시스템 공용 컴포넌트 (설정 화면, 2026-12-03 추가)**

| Figma 이름 | 코드 이름 | variant 속성 → props |
| --- | --- | --- |
| Solid Button | `SolidButton` | Variant(Assistive, Tertiary, Secondary, Primary) → `variant`(Primary = Figma 7:14246·7:14260·7:14274: primary/normal 위에 Gradient 레이어(#066d4f 0→47%, 오른쪽 아래로)와 안쪽 그림자(흰색 20%), 글자 static/white, 인터랙션 레이어 static/white, Disable은 fill/disable + 글자 label/assistive. 2026-12-15 Figma에 맞춤), Size(Small, Medium, Large) → `size`(Medium = 높이 40 `--size-control-lg`, 좌우 space/lg, 글자 Label 2. 온보딩 시작 카드의 시작하기, 2026-12-15), Disable → `disable`, Leading Icon (IconName 또는 Icon/Color 요소) → `leadingIcon` (2026-12-07). Secondary(글자 primary/normal, Alert의 Main Action), Negative(Figma에 아직 없음 → 코드 먼저, 글자 status/negative) → `negative`, 코드 전용 `flush`(판에 붙여 쓰는 버튼: 모서리 없음, 글자 Label 2/Bold. Alert 아래 버튼 줄) (2026-12-09) |
| Icon Button (추가) | `IconButton` | Disable → `disable` (2026-12-09. Floated는 버튼 전체 opacity/43, 2026-12-10), 코드 전용 `opacity`(61·52·28, 2026-12-09) |
| Text Button (추가) | `TextButton` | Disable → `disable`, Negative(Figma에 아직 없음 → 코드 먼저, 글자 status/negative) → `negative` (2026-12-09), 코드 전용 `opacity`(74, 2026-12-09) |
| Switch | `Switch` | Size(Medium, Small) → `size`, Active → `active`, Disable → `disable` |
| Select | `Select` | Size(Large, Medium, Small, Tiny) → `size`, Active(값 있음) → `value`, Focus → `focus`, Disable → `disable`, Overflow → `overflow` |
| Menu | `Menu` | Variant(Normal) → `variant`, Cell Padding(8px, 12px. 12px는 2026-12-09 추가) → `cellPadding`, Search Tab·Action Area → `searchTab`·`actionArea`. Scroll Bar는 prop이 아니다: 목록이 넘치면 알아서 나온다(2026-12-09, 이전 `scrollBar`). 코드 전용(2026-12-09): `width`(Default 320, Min 140. 짧은 메뉴는 Min: Task Menu·Avatar 메뉴·설정 카테고리 더보기), `flush`(바깥 위아래 여백 없음. Popover가 위치를 잡는 Task Menu·Avatar 메뉴). Search Tab이 있으면 목록 상자 최소 높이 200(검색 결과가 없어도 줄어들지 않는다, 2026-12-09) |
| Resource/Content | `ResourceContent` | Variant(Normal) → `variant`, Vertical Padding(12px, 8px) → `verticalPadding`, Active → `active`, Caption → `caption`, Disable → `disable`, Fill Width(List Cell의 Fill Width 그대로, 2026-12-09) → `fillWidth`, Focus → `focus`, Negative(Figma에 아직 없음 → 코드 먼저, 삭제 항목의 빨간 글자) → `negative` (2026-12-09). 안에 List Cell(Selected·Disable을 그대로 쓴다). Menu의 리소스: Menu의 항목 한 칸 (스토리북 `Components/Menu/Resource/Content`, 2026-12-09) |
| Resource/Action Area | `ResourceActionArea` | Variant(Default) → `variant`, Leading·Trailing Content → `leadingContent`·`trailingContent`. Menu의 리소스(스토리북 `Components/Menu/Resource/Action Area`, 2026-12-10. Task Detail·Date Picker도 쓴다). 슬롯 두 개: Leading은 왼쪽 끝, Trailing은 오른쪽 끝, 사이 간격은 남는 너비로 벌어진다. 각각 켜고 끄며 버튼 말고 다른 것도 넣는다. Menu에서는 상자 안 맨 아래에 놓인다 (2026-12-10) |
| Resource/Outline | `ResourceOutline` | Focus → `focus`. Select의 리소스(스토리북 `Components/Select/Resource/Outline`, 2026-12-10. 같은 모양인 Date Picker 버튼도 쓴다) |
| Status Toggle (이전 Resource/Check box, 2026-12-08) | `StatusToggle` | 진행중이 있는 체크박스(일정 상태). Size(Small, Medium) → `size`, State(Unchecked, Checked, In Progress) → `state`, Tight → `tight`, Disable → `disable`, 채움 색 → `color`. Task Item·List Cell Leading Content에서 쓴다. Figma 이름은 아직 Resource/Check box |
| Segment (이전 Resource/Button, 2026-12-08) | `Segment` | Segmented Control 안의 탭 하나(Segmented Control 리소스). Figma 이름은 아직 Resource/Button. Label → `label`, Leading Icon → `leadingIcon`(Label 왼쪽. Segment마다 따로 정한다, 2026-12-08), Divider → `divider`, Active → `active`(Segmented Control 안에서는 선택값으로 정해짐), Variant(Solid) → `variant`, Size(Small) → `size`. 넣은 Segment 수가 곧 Segment 수(Figma Segment 3~6 토글 없음). 스토리북 `Segmented Control/Resource/Segment` |
| Favorite Toggle (이전 Favorite Button, 2026-12-08) | `FavoriteToggle` | 중요(별) 켜고 끄기. Active → `active`, Size(Small) → `size`, Disable → `disable`(2026-12-10, Task Input Disable에서 쓴다. Icon Button Disable 그대로). 안에 Icon Button(Assistive) > Icon(star / star-fill). 코드 전용: `ariaLabel`(스크린리더 이름), `onActiveChange` (2026-12-09) |
| Checkbox Item (이전 Checkbox, 2026-12-08) | `CheckboxItem` | 글자 있는 체크박스 = 리소스 Checkbox + Label. Size(Small, Medium) → `size`, Variant(Checked) → `checked`, Tight → `tight`(상자–글자 간격 True space/xs, False space/10), Bold → `bold`(굵기만), Disable → `disable`, Label → `label`(줄바꿈 문자로 두 줄, 두 줄이면 상자는 첫 줄에) |
| Checkbox Item/Checkbox (이전 Check Box, 2026-12-08, Figma에 아직 없음 → 코드 먼저) | `Checkbox` | Checkbox Item의 리소스. GNB 상태·카테고리 필터, 설정 카테고리 목록도 이걸 쓴다(2026-12-08). 완료·미완료만 있는 체크박스 = Status Toggle에서 State=In Progress만 뺀 것(모양·코드 같음, Status Toggle을 그린다). Size(Small, Medium) → `size`, State(Unchecked, Checked) → `state`, Disable → `disable`. Tight는 없다(글자가 있는 Checkbox Item의 Tight가 상자–글자 간격을 정한다: True space/xs, False space/10). 진행중이 있는 체크박스(Task Item 등)는 Status Toggle. 스토리북 `Checkbox Item/Resource/Checkbox` |
| Alert | `Alert` | Variant(Single Action, Double Action) → `variant`(코드 값은 `single-action`, `double-action`, 2026-12-09), Negative → `negative`, Vertical → `vertical`. 너비는 내용에 맞추되 최소 320 · 최대 480, 글자는 가운데 (2026-12-09). 코드 전용 `modal`: 뒤를 overlay/dimmer로 덮고 가운데에 띄운다. 버튼은 Solid Button(Large, flush): Sub Action = Tertiary, Main Action = Secondary (2026-12-09) |
| Toast | `Toast` | Variant(Toast) → `variant`, Line(Single, Multi) → `line`, Trailing Content(2026-12-06, Figma에 아직 없음 → 코드 먼저) → `trailingContent` (버튼은 `ToastAction`) |
| List Cell | `ListCell` | Vertical Padding(None, 4px, 8px, 12px, 16px) → `verticalPadding`(기본 4px), Vertical Align(Top, Center) → `verticalAlign`, Fill Width → `fillWidth`(True = 좌우 space/sm, 인터랙션 레이어도 space/sm 안쪽), Text Ellipsis → `textEllipsis`(제목·보조 문구 한 줄 말줄임), Selected → `selected`(제목 primary/normal + 오른쪽 체크 24), Disable → `disable`(내용 opacity/43, 제목 label/alternative, 인터랙션 꺼짐). None에는 인터랙션 레이어가 없다. Leading·Trailing Content → `leadingContent`·`trailingContent`, ┗ Chevron → `chevron`. Fill Width=False의 좌우는 기존 화면 그대로 space/xs (Figma는 인터랙션이 글자 밖 12) (2026-12-08) |
| List Section | `ListSection` | Title → `title` (주면 보임). 안은 슬롯(children)에 List Cell. 슬롯은 안쪽 여백 0, 넣은 것은 모두 Fill, 바깥을 잘라 인터랙션이 튀어나오지 않는다. Divider는 자동으로 넣지 않고, List Cell 사이에 쓰는 곳에서 Divider(가로)를 넣는다 (2026-12-08) |
| Number Button (이전 Calendar_Small/Number Button, 그 전 Number Badge) | `NumberButton` | 이전 Calendar Day 디자인을 이어받았다(Calendar Day는 2026-12-08 지움, 날짜 칸은 Number Button)(글자 Label 1/Tabular 14px). Active → `active` (True = fill/strong 칸, Medium, 캘린더의 오늘), Selected → `selected` (True = 파란 칸 + 빛 번짐, 흰 글자 Medium, 캘린더의 선택한 날짜. Active와 상관없이 같은 모양. 넘기지 않으면 누를 때마다 토글), Disable → `disable` (True = 글자 label/alternative, 다른 달 날짜. Selected면 칸·빛 번짐·글자를 통째로 opacity/52). Figma에 아직 없음 → 코드 먼저. 모두 24×24, radius/md, 인터랙션 레이어. Calendar_Small·Day Label·Month Grid 세 곳에서 써서 스토리북은 `Components/Number Button` (2026-12-09, 이전에는 Calendar_Small의 리소스) |
| Number (2026-12-09, 처음 이름 Number Badge → 같은 날 Number로. Figma에 아직 없음 → 코드 먼저) | `Number` | (없음). 코드 이름이 JavaScript 내장 `Number`와 같아, 이 컴포넌트를 import한 파일에서는 숫자 변환에 `Number(…)`를 쓰지 않는다. 누를 수 없는 개수 표시: GNB 컨트롤 탭의 현황 메뉴 숫자, 현황 목록 제목 옆 숫자, 카테고리 필터 숫자. 24×24, 글자 Label 1/Tabular - Regular, label/alternative, 칸·인터랙션 레이어 없음. 이전에는 Number Button을 Selected=False, Disable=True로 꺼서 썼다. 누르는 숫자(날짜)는 Number Button |
| Avatar (추가) | `Avatar` | Size에 XXL → `size="xxl"`, Icon Badge → `iconBadge` (XXL에서만). 코드 전용(2026-12-08): `menu`(불린, 누르면 Popover + Menu Normal 드롭다운), `menuItems`(항목은 쓰는 곳마다), `onMenuSelect` |
| TextField (추가) | `TextField` | Size에 40px → `size="40px"`, Error → `error`(모든 Variant·Size. Box·Box Large는 배경 status/negative 5% + 테두리·커서 status/negative, Underline은 밑줄·커서. Box 32px Error는 2026-12-10 추가), Disable → `disable`(2026-12-10, 모든 Variant·Size. Select의 Disable과 같은 규칙: 글자·아이콘 label/disable, 상자 fill/alternative + line/alternative, 밑줄 line/alternative, 인터랙션 없음. Figma를 기준으로 삼지 않고 만듦), Trailing Content → `trailingContent`(슬롯: Text Button뿐 아니라 무엇이든, 모든 Variant. 2026-12-10). Active → `active`(2026-12-10: 입력하려고 활성화했을 때의 모양. 실제 포커스로 저절로 켜지고, 주면 그 모양으로 고정. Box 32px 배경 fill/alternative + 테두리 line/strong, Box 40px·Box Large 테두리 label/alternative, Underline 밑줄 line/neutral → label/normal), Title → `heading`(Select의 Heading과 같은 이름), Plain Text ┗ Supporting Text → `supportingText`, ┗ Error Message → `errorMessage`(Error=True일 때 보조 문구 자리에), Character Number → `characterLimit`(아래 오른쪽 "글자 수/제한", 넘으면 status/negative. Figma TextField는 위 오른쪽, 코드는 설정 닉네임 화면처럼 아래 오른쪽). 코드 전용 `outlined`는 2026-12-10에 뺐다(Menu의 Search Tab 검색칸은 Menu가 직접 그린다) |
| TextField/Character Number (2026-12-10, TextField에서 따로 뺌) | `CharacterNumber` | Count(적은 글자 수) → `count`, Limit(넣을 수 있는 글자 수) → `limit`, Disable → `disable`. TextField의 리소스: 글자 수 표시 "2/20". Caption 1(Count Bold), label/alternative, Count가 Limit을 넘으면 status/negative. TextField는 `characterLimit`을 받으면 적은 글자 수를 화면에 보이는 글자 단위로 직접 세어 넘긴다. 스토리북 `Components/TextField/Resource/Character Number` |
| Scroll Bar | `ScrollBar` | Size(Small) → `size`. Percent·Position은 props가 아니다: 스크롤 요소 `target`(ref)을 받아 막대 길이(clientHeight/scrollHeight)·위치(scrollTop)를 계산한다 (2026-12-08) |

- Menu·Resource/Content의 Variant=Radio, Checkbox는 Figma에서 아직 빈 시안이라 코드에 만들지 않았다.
- Divider Vertical=True 색은 line/alternative (2026-12-08 결정, Figma 원본은 line/normal → Figma도 바꿀 예정).
- Divider 코드 전용 `opacity`(28, 35, 52, 2026-12-09): Figma 인스턴스에서 선의 투명도만 낮춘 곳. 28 = GNB·설정, 35 = GNB 인박스 검색창 아래, 52 = 시간표의 요일 줄 아래(2026-12-10, 28이 너무 옅어 진하게. Figma와 다름). 시간표 칸 선은 Figma #272c2d에서 한 단계 낮춘 #202325(2026-12-10).

**variant 속성 (코드의 props)**

| 컴포넌트 | 속성 | 값 | 이전 표기 |
| --- | --- | --- | --- |
| Task Item | Type | Inbox, Today, Timeblock, Month (Month = 월 뷰 날짜 칸 안의 한 줄: 카테고리 색(Color Swatch Small) + 시작 시각 + 제목, 라운드·인터랙션 레이어 radius/md. 처음에는 리소스 Month Chip으로 뺐다가 같은 날 Task Item에 합쳤다. 2026-12-09, Figma에 아직 없음 → 코드 먼저) | Form = Inbox, Checkbox, Timeblock |
| Task Item | Status | Not Started, In Progress, Completed (Type=Today, Timeblock만. Type=Inbox에는 Status가 없다, 2026-12-08) | Variant |
| Task Item | Interaction | Default, Hover, Pressed, Focused | Defualt 오타 수정 |
| Task Item | Show Favorite (2026-12-10, Figma에 아직 없음 → 코드 먼저) | True, False → `showFavorite` (Type=Today) | False면 별 버튼을 뺀다. GNB 현황 목록 "중요 일정"의 행(목록 전체가 중요 일정) |
| Inbox Row | Variant | Default, Focused, Empty, Drop Target | Defualt 오타 수정 |
| Today Row | Variant | Default, Empty, Drop Target | Focused → Drop Target (2026-12-08. + 아이콘이 있는 놓을 자리라 Inbox Row와 이름을 맞춤. Task Item의 Interaction=Focused와 뜻이 달라 헷갈리던 이름. Figma는 아직 Focused → 코드 먼저) |
| Task Input | State | Expanded, Collapsed | Active = 기본, 베리언트2 |
| Task Input | Disable (2026-12-10, Figma에 아직 없음 → 코드 먼저) | True, False → `disable` | 입력을 막아야 할 때: 글을 적을 수 없고 안의 버튼(+, 시계, 별, 보내기)이 모두 Disable |
| Time Cell | State | Default, Highlighted, Guide | 속성 1 = Frame 2147224576, 베리언트3, Frame 2147224577 |
| Time Cell (코드 전용) | onClick, ariaLabel | 콜백, 글자 | 칸을 눌렀을 때(시간표에서 그 시각에 일정 추가). 주면 버튼처럼 Enter·Space로도 누른다 (2026-12-10) |
| Day Label | State | Default, Active | 속성 1 = Defualt, Active |
| Toggle | Active | True, False | (GNB Menu → Toggle Button → Toggle, 이름만 변경, 2026-12-08) |
| GNB (코드 전용) | activeMenu, onMenuSelect | `calendar`, `view`, `setting` | 어느 아이콘 메뉴가 Active인지와 눌렀을 때 동작. Figma variant가 아니라 화면 상태라 코드에만 둔다 (2026-12-03) |
| GNB (코드 전용) | controlPanel | 내용 | 컨트롤 탭에 control 대신 보여 줄 내용. 설정 화면은 설정 항목 메뉴 (2026-12-03) |
| GNB (코드 전용) | statusList, onStatusListChange | `starred`, `dueSoon`, `notStarted`, null | 컨트롤 탭에 열어 둘 현황 목록 페이지(Status List). 주지 않으면 GNB가 스스로 기억하고(현황 메뉴를 누르면 열림), 주면 바깥에서 정한다. 스토리북에서 골라 본다 (2026-12-10) |
| GNB (코드 전용) | statusListFilter, onStatusListFilterChange | `all`, `inbox`, `today` | 현황 목록 페이지의 필터(전체 · 인박스 · 투데이). 주지 않으면 GNB가 스스로 기억하고(페이지를 열 때마다 전체), 주면 바깥에서 정한다 (2026-12-10) |
| GNB (코드 전용) | control.onManageCategories | 콜백 | Category Filter 제목 옆 "관리"를 눌렀을 때. 홈은 설정 > 카테고리로 간다 (2026-12-10, 이전 `onAddCategory`) |
| GNB (코드 전용) | autoDraft | 글자, null | 첫 사용 안내 적기 단계의 자동 시연: 주면 인박스 입력칸에 한 글자씩 적고 보내기 버튼을 눌러 일정을 추가한다 (2026-12-15) |
| GNB (코드 전용) | onPanelChange | `inbox`, `control`, `collapsed` | 패널 상태가 바뀔 때 알린다. 홈이 인박스일 때만 너비 손잡이를 켠다 (2026-12-04) |
| GNB (코드 전용) | drawerDisable | true, false | 패널 접기 버튼을 Icon Button Disable=True로. 설정 화면은 true (2026-12-03) |
| GNB (코드 전용) | enterTab | `control`, `inbox` | 화면에 들어오면 바꿀 탭. 직전 페이지의 탭에서 시작해 너비가 부드럽게 바뀐다. 설정 화면은 `control` (2026-12-03) |
| Calendar_Small | Variant | Default | 속성 1 = 기본 (이전 이름 Calendar) |

**주요 내부 레이어**

| 위치 | 레이어 이름 | 이전 이름 |
| --- | --- | --- |
| Home 화면 | Workspace | Frame 2147224628 |
| GNB (인박스) | Inbox, Inbox List, Input Area | Control, Checkboxes, Input field |
| GNB (컨트롤) | Status Filter, Category Filter | Filter 1, Filter 2 |
| GNB (컨트롤) | Status List (현황 목록 페이지: Header > Back · Title · Count, List) | (새 레이어, 2026-12-04) |
| Today Panel | Header | header |
| Task List | Category Group, Header | wrapper, wrapper |
| Time Table | Grid, Time Axis, Time Labels, Day Columns, Day Column | Time boxes, week, Time table, Time Table, week |
| Time Table | Day Header | Date |
| Timeblock Panel | Navigation, View Control | Icon. Button, Frame 2147224588 |
| Time Table > Now | Time, Line | 17:36, Group 1 |
| Time Cell | Quarter Slot, Weekend | Frame 2085669064\~67, weekend |
| Day Label | Date, Weekday | 12, 화 |
| Onboarding | Dim (화면을 덮는 어두운 막, 대상 자리는 뚫림), Blocker (자동 시연 중 조작을 막는 투명한 막), Highlight (대상 둘레 primary/normal 테두리, 대상 모서리를 따름. 2026-12-15 Coach Mark에서 옮김), Glow (체크 단계에서 Highlight 바깥으로 번지는 primary/normal 빛, 2026-12-15) | (새 레이어, 2026-12-15) |
| Guide Popover | Popover > wrapper(Title · description · 닫기 Icon Button) · Page Indicator(Resource/Number × total) · BTN(Sub Action · Divider · Main Action) · tail | (2026-12-15, Figma 525:228284. 이전 Coach Mark 카드의 Arrow·Actions를 대신함) |

**prop 이름 규칙 (2026-12-09, 스토리북 정리에서 통일. `npm run check:ds`가 점검한다)**

- 끄기는 `disable`, 키보드 포커스 모양은 `focus`, 빨간(삭제) 글자는 `negative`.
- Figma 인스턴스에서 투명도만 낮춘 모양은 `opacity` (Divider, Icon Button, Text Button). 값은 scale 토큰 `opacity/*`의 숫자(28, 35, 52, 61, 74)이고 쓰는 곳에서 `className`으로 투명도를 주지 않는다 (`src/lib/opacity.ts`).
- 보이는 글자는 `label`, 보이지 않는 스크린리더 이름은 `ariaLabel` (Icon Button, Status Toggle, Switch, Toggle, Resize Handle, TextField, Favorite Toggle).
- 날짜를 고르는 컴포넌트는 `selectedDate`·`onSelectDate` (Calendar_Small, Period Picker, Month Grid, Time Table). 불린 `selected`는 Number Button·List Cell처럼 "선택됨" 모양에만 쓴다.
- 값 X를 바꾸는 콜백은 `onXChange` (예: Task Item `favorite` ↔ `onFavoriteChange`, Favorite Toggle `active` ↔ `onActiveChange`).
- 여러 단어로 된 값은 소문자 kebab-case (`drop-target`, `in-progress`, `single-action`).
- 제품 코드에서 넘기지 않는 prop은 두지 않는다 (2026-12-09에 뺀 것: 여러 컴포넌트의 `className`, Color Picker `colors`, Favorite Toggle `defaultActive`, Date Picker `clearable`, Task List `onAddClick`). Figma variant라서 남긴 것은 `scripts/check-ds.allow.json`에 이유와 함께 적는다.

**이름 규칙**

- 컴포넌트와 레이어는 역할을 영문 단어로 적고, 단어 사이는 띄웁니다(기존 디자인 시스템 컴포넌트 표기와 동일).
- 텍스트 레이어는 내용이 아니라 역할로 이름 짓습니다: Title, Label, Time, Date, Weekday.
- 간격만 잡는 프레임은 `wrapper`로 둡니다.
- 버튼, 리스트 셀, 아이콘 같은 디자인 시스템 공용 컴포넌트의 이름과 내부는 바꾸지 않았습니다.

**확정한 이름과 그대로 둔 것**

- Time Cell의 State 값(Default, Highlighted, Guide)과 Task Input의 State 값(Expanded, Collapsed)은 현재 이름으로 확정했습니다.
- Inbox Row에 두 개였던 `Variant=Focused` 중, 사용처가 없고 `+` 아이콘만 있는 빈 행을 `Variant=Drop Target`으로 바꿨습니다. 드래그 중 놓을 자리를 표시하는 행입니다. Today Row의 `Variant=Focused`도 같은 모양이라 2026-12-08에 `Variant=Drop Target`으로 바꿨습니다(코드 먼저, Figma는 나중에).
- 홈 화면 프레임 이름은 `Home`으로 확정했습니다.
- GNB의 `Variant=Variant4`, `Variant5`(인박스 그리드형 1차 시안), Time Table의 `Variants=Variants5`, 슬롯 이름 `Checkboxes`는 그대로 둡니다.

## 7. 구현 순서

14일을 여섯 단계로 나누고, 각 단계가 끝날 때마다 배포된 주소에서 동작을 확인합니다. 4단계까지만 끝나도 쏟아내고 오늘 할 일로 정리하는 핵심 흐름은 쓸 수 있습니다.

1. **토큰과 공용 컴포넌트 (1\~2일차)**
   - 프로젝트 생성, 첫 배포
   - 디자인 시스템 토큰(Primary, Label, Background, Line, Status 등)을 CSS 변수로 옮기기
   - Icon Button, Solid Button, Text Button, Check box, List Cell, Segmented Control, Divider
2. **정적 화면 (3\~4일차)**
   - Task Item, Inbox Row, Today Row, Task Input, Time Cell, Day Label
   - GNB, Today Panel, Time Table을 가짜 데이터로 조립해 Figma와 대조
3. **인박스와 투데이 동작 (5\~7일차)**
   - 빠른 입력과 제목/설명 분리, Tab 전환
   - 상태 변경, 중요 표시, 카테고리 그룹, 날짜 이동
4. **저장과 로그인 (8\~9일차)**
   - Supabase 테이블 생성, 로그인, 일정·카테고리 읽기와 쓰기
   - 로딩, 빈 상태, 에러 표시
5. **타임블록과 드래그 (10\~12일차)**
   - 시간에 맞춰 블록 배치, 현재 시각 선, 주 이동
   - 인박스, 투데이, 타임블록 사이 드래그
6. **컨트롤 탭과 마무리 (13\~14일차)**
   - 미니 캘린더, 현황 메뉴, 필터, D-day
   - 지인 2\~3명 사용 테스트, 수정, README 정리

## 8. 기술 스택과 Claude Code 작업 규칙

스택은 자료가 많고 Claude Code가 잘 다루는 조합으로 고정합니다. 이 문서를 Markdown으로 내려받아 프로젝트 폴더에 넣어두면 Claude Code가 작업할 때마다 참고합니다.

| 용도 | 선택 |
| --- | --- |
| 화면 | Next.js (App Router), React, TypeScript |
| 스타일 | Tailwind CSS, 토큰은 CSS 변수 |
| 데이터와 로그인 | Supabase |
| 드래그 | dnd-kit |
| 배포 | GitHub + Vercel |

**디자인 원본**

- 홈 화면: [Shellin-Redesign 홈 화면](https://www.figma.com/design/NqfmBtdHshBRkSvvi82YRn/Shellin-Redesign?node-id=126-82378)
- 기획안 장표: [02. 일정 관리 서비스](https://www.figma.com/design/NqfmBtdHshBRkSvvi82YRn/Shellin-Redesign?node-id=171-89726)

**작업 규칙**

- 컴포넌트 이름과 props는 6장 이름 사전을 그대로 따릅니다. 새 이름이 필요하면 Figma와 이 문서를 먼저 고칩니다.
- 색, 글자, 간격은 토큰만 씁니다. 코드에 색상 값이나 px 값을 직접 적지 않습니다.
- 한 번에 컴포넌트 하나, 기능 하나만 요청합니다. 화면은 Figma 링크를 함께 줍니다.
- 동작을 확인할 때마다 커밋합니다.
- 2장의 "제외" 항목은 만들지 않습니다.
- API 키 같은 비밀 값은 `.env.local`에만 두고 커밋하지 않습니다.
