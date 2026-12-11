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
| 여유 있으면 | 일정 검색 | 사이드바 검색창 |
| 제외 | 반복 일정 자동 생성 | 루틴은 카테고리로만 구분 |
| 제외 | 5일, 3일, 매트릭스 뷰 | 7일 뷰만 구현 |
| 제외 | 구글캘린더 연동, 모바일 대응 | 2주 이후 |

범위를 늘리고 싶어지면 이 표의 "제외"를 먼저 확인합니다. 일정이 밀리면 드래그와 컨트롤 탭 순서로 줄입니다.

## 3. 화면 구조

홈 화면은 1594×960 기준으로 왼쪽부터 GNB, 투데이 패널, 타임 테이블 세 영역이 8px 간격으로 나란히 놓입니다. 페이지 이동은 없고 모든 조작이 이 한 화면에서 일어납니다.

| 영역 | Figma 컴포넌트 | 너비 | 역할 |
| --- | --- | --- | --- |
| GNB | GNB | 368px | 아이콘 메뉴와 사이드 패널. 패널은 인박스와 컨트롤 두 탭으로 전환 |
| 투데이 | Today Panel | 342px | 선택한 날짜의 할 일을 카테고리별로 표시 |
| 타임블록 | Time Table | 852px | 주간 7일 시간표에 시간이 정해진 일정을 블록으로 표시 |

투데이와 타임블록은 Figma에서 `Workspace` 프레임으로 묶여 있습니다.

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
   └─ Time Table
      ├─ Header (월, Navigation, View Control, Day Header > Day Label, All day)
      ├─ Grid: Time Axis, Day Columns > Day Column > Time Cell
      ├─ Timeblocks > Task Item
      └─ Now (현재 시각 선)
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

**저장 (2026-12-03)**: 테이블과 보안 규칙은 `supabase/schema.sql`(Supabase SQL Editor에서 실행). Row Level Security로 본인 행만 읽고 쓴다. 처음 로그인하면 기본 카테고리 4종을 만든다. 로그인하지 않으면 모든 화면이 로그인 페이지(`/login`, Figma Login 402:101862. 배경 → 3D 그림(살짝 회전) → 로고 → 버튼 순서로 나타난다)로 간다. 홈 주소(`/`)만 예외로, 로그인하지 않고 오면 그 자리에서 랜딩 페이지를 보여 준다 (2026-12-10). 로그인 페이지에서 로그인하면 홈으로 간다. Supabase 키가 없는 로컬 개발에서만 Figma 더미 데이터(오늘 2026-10-22)로 로그인 없이 동작한다. 로그인하면 오늘은 실제 날짜, 현재 시각 선은 실제 시각. 화면의 변경은 0.3초 뒤 바뀐 일정만 저장한다(`src/lib/db.ts`). 실패하면 Toast로 알린다.

컨트롤 탭의 숫자는 저장하지 않고 일정에서 계산합니다. 중요 일정은 `is_starred`, 마감기한 임박은 `due_date`, 미시작은 `status`로 셉니다.

## 5. 화면별 동작 명세

모든 동작은 홈 화면 안에서 일어나며, 일정을 바꾸면 세 영역에 즉시 반영됩니다.

### GNB: 인박스 탭

- **Task Input**: 입력 후 Enter로 일정을 추가합니다. `제목/설명` 형식이면 첫 `/`를 기준으로 제목과 설명을 나눕니다. 추가 후에도 입력창에 포커스가 남아 연속으로 적을 수 있습니다.
- **Inbox List**: 날짜가 없는 일정을 보여주고, 새로 추가한 일정이 맨 위에 옵니다.
- **Inbox Row**: 별 아이콘으로 중요 표시를 켜고 끕니다. 행을 끌어 투데이나 타임블록에 놓을 수 있습니다.
- **Tab 키**: 컨트롤과 인박스 탭을 전환합니다. 인박스로 오면 입력창이 바로 활성화됩니다.

### GNB: 컨트롤 탭

- **Calender**: 날짜를 누르면 투데이의 날짜와 타임블록의 주가 그 날짜로 이동합니다.
- **현황 메뉴**: 중요 일정, 마감기한 임박 일정, 미시작 일정의 개수를 보여줍니다.
- **Status Filter**: 미완료한 일정, 진행중인 일정, 완료한 일정을 체크해 투데이와 타임블록에 보일 일정을 거릅니다.
- **Category Filter**: 카테고리별로 보이기를 켜고 끄며, "카테고리 추가"로 새 카테고리를 만듭니다.

### Today Panel

- **Header**: 선택한 날짜를 보여주고, 이전·다음 버튼과 "오늘" 버튼으로 날짜를 옮깁니다. 이때 타임블록이 보는 주는 바뀌지 않습니다. (2026-12-02 결정)
- **Category Group**: 카테고리 이름 옆 `+`로 그 카테고리에 일정을 바로 추가합니다.
- **기본**: 카테고리가 없는 일정(인박스에서 타임블록으로 바로 옮긴 일정 등)은 목록 맨 위 "기본" 그룹에 모입니다. 비어 있어도 늘 보이고(인박스 일정을 끌어 놓을 수 있음), 다른 그룹처럼 이름 옆에 `+`가 있습니다. (2026-12-02 결정)
- **진행중 일정 이월**: 날짜가 지났는데 진행중인 일정은 오늘로 옮기고 `start_time`, `end_time`을 비웁니다. 완료할 때까지 매일 이어집니다. 완료 일정 바로 위에 둡니다. (2026-12-02 결정)
- **순서**: 카테고리 안 순서는 자유롭게 정합니다(행을 끌어 순서와 카테고리를 바꿈). 완료한 일정만 맨 아래로 내려갑니다. (2026-12-02 결정)
- **Today Row**: 제목 아래에 `시간 · 설명`을 보여주고, 마감기한이 있으면 `D-2` 같은 배지를 붙입니다. 완료한 일정은 취소선으로 표시합니다.
- **체크박스**: 상태는 미완료, 진행중, 완료 세 가지입니다.

### Time Table

- **Grid**: 06:00부터 다음 날 02:00까지, 1시간이 50px이고 Time Cell 하나가 15분 단위 Quarter Slot 4개로 나뉩니다.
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
- 아직 연결하지 않음: 한 주의 시작 요일(미니 캘린더 Calendar.tsx 수정 필요), 기본 캘린더 뷰(5일·월 뷰는 2장 제외라 저장만), 계정 삭제(서버 키가 필요), 카테고리 설정(4단계 categories 저장 뒤).

| 메뉴 | 항목 | 컴포넌트 |
| --- | --- | --- |
| 계정 | 프로필(Avatar XXL + 연필 배지), 닉네임, 이메일(읽기 전용) / Divider / 로그아웃·계정 삭제(각각 확인 창, Figma 385:93500). Figma Setting/Account 379:89661 | Avatar, List Section, List Cell, TextField(40px), Text Button, Toast, Solid Button (Assistive, 계정 삭제 글자 status/negative), Alert (Negative=True) |
| 화면 | 처음 표시할 탭(인박스/컨트롤), 시간 표기 방식(12/24시간), 한 주의 시작 요일(일/월), 기본 캘린더 뷰(5일/주/월), 기본 일정 길이(Select, 15분~2시간, 기본 1시간), 타임블록 표시 시간 범위(Select). Figma Setting/Display 377:80955 | List Cell, Segmented Control, Select |
| 카테고리 | 목록과 색, 카테고리 추가, 더보기(이름 바꾸기·삭제), 삭제 확인. 홈 컨트롤 탭의 카테고리 추가도 그대로 둔다 | List Cell, Resource/Check box, Text Button, Menu (Normal), Alert (Negative=True) |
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

- Figma에 아직 없는 Color Picker(카테고리 색)는 회색 자리 표시로 둔다. 마감 임박 일수는 Select로 정했다 (2026-12-03).
- "저장됨" 알림(Toast)은 Storybook에서만 보여 준다.

### 랜딩 페이지 (2026-12-10 추가, 디자인 탐색 중)

로그인하지 않은 방문자가 홈 주소(`/`)로 오면 홈 대신 보는 화면이다. 로그인했으면 보이지 않는다(홈이 보인다). `/landing`은 로그인 여부와 상관없이 늘 랜딩을 보여 준다(디자인 확인용, Supabase 키 없이 개발할 때도 여기서 본다). 다크 테마. Figma 시안: [479:213110](https://www.figma.com/design/NqfmBtdHshBRkSvvi82YRn/Shellin-Redesign?node-id=479-213110) (2026-12-11부터 이 시안이 기준이다. 아래 와이어프레임 결정은 시안과 다를 때 시안을 따른다).

- **목적**: "이렇게 쓰는 거구나, 이럴 때 쓰겠구나"를 가볍게 알게 한다. 기능 설명 글은 늘리지 않는다.
- **최종본 (2026-12-10 결정)**: Claude Design 와이어프레임 "최종본 · 랜딩 페이지" 보드를 따른다. 보조 제목(구간 이름, "이 단계일 때" 같은 표시)은 붙이지 않는다.
- **구성**: 위쪽 막대(높이 60, 왼쪽 로고, 오른쪽 작은 `시작하기` = Solid Button Primary, 높이 32. 시안보다 작게, 2026-12-11. 늘 위에 붙어 있고 로고를 누르면 맨 위로. 맨 위에서는 선·그림자 없이 투명하고, 스크롤하면 아래 경계선·그림자가 서서히 나타난다, 2026-12-11) / 첫 화면 → 사용 흐름 → 장점 세 가지 → 마무리(시작하기 버튼) → 아래 줄(시안에는 없지만 개인정보처리방침 링크 때문에 둔다. `© 2026 Shellin` · `개인정보처리방침` 링크, 링크는 굵게). 시작하기 버튼 아래 안내 문구는 두지 않는다 (2026-12-11 결정. 개인정보처리방침은 홈페이지에 계속 게재하고 다른 글과 구별되면 되고, 이용약관 페이지가 아직 없어서 "이용약관에 동의" 문구를 뺐다. 약관을 만들면 아래 줄에 링크를 더한다).
- **첫 화면** (2026-12-10 결정): 로그인 화면(Figma Login 402:101862)의 그림을 쓴다(빛, 3D 그림, 버튼, 안내 문구). 등장은 3D 그림이 먼저 빙글 돌며 빠르게 들어오고 → 위쪽 빛 → 캐치프레이즈 → 버튼 순서이고, 그 뒤 3D 그림은 천천히 계속 돈다(이 화면만, 2026-12-11). "SHALL WE"는 뺀다. 로고 자리에는 브랜드보다 캐치프레이즈를 먼저 보이도록 `한 곳에서 빠르게 / 정리하는 일정 관리`를 두고, 로고는 위쪽 막대로 옮긴다 (2026-12-11 결정). 버튼 문구는 `Google로 시작하기`. 시작하기 버튼은 Solid Button Primary · Large(파란 바탕, 아이콘 없음, 2026-12-11). 그 아래에 실제 홈 화면(GNB 인박스 탭 · Today Panel · Time Table, 움직임 없음)이 걸쳐 있고(아래에서 위로 떠오르며 나타남), 아래 끝은 화면 자체가 옅어지고 구간 바탕도 다음 구간 바탕(background/alternative)으로 이어진다. 아래로 내릴수록 홈 화면이 커지고(최대 1.22배, 무대 비율 1594:900이라 창에 꼭 맞음) 둘레(빛·3D 그림·문구)는 어두워진다. 첫 화면과 사용 흐름 사이는 길게 띄워 바탕이 천천히 어두워지며 넘어간다 (2026-12-11). `↓`는 사용자 화면 아래에서 늘 같은 간격으로 떠 있고, 사용 흐름에 닿을 때까지 계속 보이며 스크롤을 이끈다(누르면 사용 흐름으로). 위쪽 빛은 화면 가운데를 비춘다 (Figma 479:213110, 2026-12-11). 로그인 화면(`/login`) 자체는 그대로다.
- **시작하기**: `Google로 시작하기` = 구글 로그인. 로그인하면 홈으로 간다. 버튼은 로그인 화면과 같은 파란 버튼이지만 앞 Google 아이콘은 없다(2026-12-11). 버튼 아래 안내 문구는 없다(아래 줄로 옮김, 2026-12-11). 로그인 화면(`/login`)의 안내 문구는 그대로다.
- **사용 흐름** (2026-12-11 결정): 왼쪽에 화면 창과 그 바로 아래 재생 막대, 그 아래 이전·다음 버튼(Icon Button Secondary, 한 단계씩 옮김), 오른쪽에 단계 제목(두 줄) · 한 줄 문구 · 그 아래 번호 단계 목록(지금 단계만 진하게). 첫 화면에서 내려오다 사용 흐름이 화면 반쯤 들어오면 다음 스크롤에 구간이 화면에 딱 붙고(도착), 그때 세로선이 위에서 아래로 그어지고 → 제목·문구와 단계 목록이 나타나고 → 화면 창이 아래에서 천천히 떠오르고, 2초 동안 장면의 처음 모습을 보여 준 뒤 시연이 시작된다(도착 전에는 글·단계 목록·화면 창을 숨기고 시연하지 않음). 세로선은 도착할 때마다 한 번 그리고, 단계를 넘길 때는 그리지 않는다. 그다음 스크롤(휠) 한 번에 한 단계씩 딱 넘어가고(1 → 4, 2026-12-11), 4단계에서 더 내리면 다음 구간으로, 1단계에서 올리면 첫 화면으로 간다. 단계 안 장면은 저절로 재생하고, 단계 사이는 저절로 넘어가지 않는다(좁은 화면은 구간이 붙지 않아 1 → 4단계를 저절로 되풀이). 화면 창이 안 보이면 멈추고, 다시 보이면 지금 장면을 처음부터 이어 간다. 시연 화면에는 헷갈리지 않게 시연에 쓰는 일정만 둔다(인박스는 비어 있다가 적은 일정만 쌓인다). 재생 막대는 하얀 선이 옆으로 채워지며 지금 단계 안에서 어디쯤인지 보여 주고, 단계가 바뀌면 처음(왼쪽)부터 다시 채운다(멈추면 같이 멈춤). 막대를 누르거나 끌면 그 위치로 옮겨 보여 준다(앞부분은 빠르게 건너뜀, 2026-12-11). 번호 단계를 누르면 그 단계 처음부터 이어 간다. 사용 흐름과 장점 세 가지는 한 바탕(background/alternative) 위에 있고, 글 위 세로선은 도착할 때 한 번 위에서 아래로 그어져 제목으로 시선을 모은 뒤 사라진다. 좁은 화면은 화면 창 위·글 아래로 쌓는다. 화면 창은 실제 홈 화면 컴포넌트(GNB · Today Panel · Time Table)를 그대로 그리고, 화면 전체가 아니라 그 동작이 일어나는 곳을 확대해 보여 준다(장면마다 화면이 옮겨 가며 확대·축소). 커서가 자동으로 시연한다. 화면 창을 누르면 시연이 멈추고(화면이 살짝 어두워지고 가운데 재생 아이콘 play-circle) 다시 누르면 이어 간다. 재생 중에 마우스를 올리면 멈춤 아이콘(pause-circle)이 옅게 보인다. 아이콘은 Figma icon 페이지 Icon Resource > Media & devices에서 가져왔다. 새로 도착하거나 단계를 옮기면 다시 재생한다 (2026-12-11).
  1. 일단 적기 — `머릿속이 복잡할 땐, / 일단 쏟아내기`, `떠오르는 대로 적고 Enter`. 장면: 전체 화면(인박스만 밝게, 바로 이어서) → 입력창 확대, 적고 Enter → 화면이 목록 위로 빠르게 올라간 뒤 방금 적은 일정이 맨 위로 들어오고, 네 건을 더 빠르게 적어 다섯 건이 차례로 쌓이는 모습(`제목/설명` 나눔 포함)
  2. 하루의 시작 — `오늘 뭐 하지? / 골라서 쏙 옮기기`, `끌어다 놓기만 하면 오늘 할 일이 돼요`. 장면: 인박스 일정을 투데이 카테고리 그룹에 끌어다 놓기(`회의 자료 준비는 오늘 하자`) (옮기는 일정은 기울지 않고 똑바로, 화면은 인박스~투데이 오른쪽 끝까지 창에 꽉 차게. 놓으면 어둡던 둘레가 풀린다) → 전체 화면으로 돌아오며 투데이 패널 테두리가 하얗게 빛나고 빛줄기가 한 번 지나간다(`오늘 할 일 완성!`, 오늘 할 일이 이 패널이라는 표시)
  3. 시간 정하기 — `언제 하지? / 빈 시간에 툭 놓기`, `놓으면 계획 끝. 길면 쭉 늘리고, 미루면 옮기면 돼요`. 장면: 투데이 일정을 시간표에 놓고 아래 끝을 당겨 늘이기 → 타임블록을 다른 날·시간으로 옮기기(길이 그대로, 오늘 목록에서 빠짐)
  4. 체크 — `하는 중이면 진행중, / 끝나면 체크!`, `못 끝낸 일은 내일로 따라와요. 놓칠 걱정 없이`. 장면: 체크박스로 진행중 → 완료(투데이와 시간표가 같이 바뀜) → 다음 날, 진행중이던 일정이 시간이 비워진 채 오늘 목록(완료 바로 위)으로 따라옴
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

**시간 겹침 (2026-12-04 결정)**: 놓은 뒤 시간이 정해지거나 바뀐 일정이 같은 날 다른 일정(완료 제외)과 시간이 겹치면 놓지 않고 Toast "이미 진행 중이거나 진행 예정인 일정이 있습니다."를 띄운다. 끝과 시작이 맞닿는 것은 겹침이 아니다. 원래부터 겹쳐 있던 일정끼리는 따지지 않는다.

**인박스 일정 남기기 (2026-12-04 추가)**: 설정 > 일정 > "옮긴 인박스 일정 인박스에 남기기"를 켜면 인박스 일정을 투두리스트·타임블록에 놓아도 인박스에 그대로 남는다(복사). 기본은 꺼짐(옮기면 인박스에서 빠짐).

투두리스트·타임블록 일정을 Windows는 Alt, Mac은 Option을 누른 채 끌어 놓으면 옮기지 않고 복사합니다. 원래 일정은 그대로 두고 같은 내용의 새 일정을 놓은 자리(타임블록이면 그 날짜·시각)에 만듭니다. (2026-12-02 결정)

### 구현 전에 정할 것

- [x] 체크박스를 눌렀을 때 상태가 바뀌는 순서 → 누를 때마다 미완료 → 진행중 → 완료 → 미완료 (2026-12-01)
- [ ] Task Input의 `+`, 시계 아이콘이 하는 일
- [ ] 현황 메뉴를 눌렀을 때 목록을 어디에 보여줄지 (지금은 숫자만 보여 준다)
- [x] "마감기한 임박"의 기준 일수 → 마감이 오늘부터 3일 이내(D-3~D-day), 완료하지 않은 일정. 지난 마감은 세지 않음 (2026-12-01)
- [ ] 종일(All day) 행에 표시할 일정의 조건

## 6. 컴포넌트·레이어 이름 사전

Figma 컴포넌트 이름에서 공백을 뺀 것이 코드 컴포넌트 이름이고, Figma의 variant 속성이 코드의 props입니다. 아래 이름은 2026-11-28에 Figma 원본 컴포넌트에 반영했습니다.

**제품 컴포넌트**

| Figma 이름 | 코드 이름 | 이전 Figma 이름 | 역할 |
| --- | --- | --- | --- |
| GNB | `Gnb` | (변경 없음) | 아이콘 메뉴와 인박스·컨트롤 패널 |
| GNB Menu | `GnbMenu` | GNB_Menu | GNB 왼쪽 아이콘 메뉴의 버튼 하나 (Icon Button Tertiary + 선택 배경) |
| Calendar | `Calendar` | (변경 없음) | GNB 컨트롤 탭의 미니 캘린더 |
| Calendar Day | `CalendarDay` | Component 25 | 미니 캘린더의 날짜 한 칸 |
| Task Item | `TaskItem` | Checklist | 일정 한 건. 세 영역에서 같은 컴포넌트를 Type만 바꿔 사용 |
| Inbox Row | `InboxRow` | CheckBox | 인박스 목록의 한 행 (Task Item + 중요 버튼) |
| Today Row | `TodayRow` | CheckBox | 투데이 목록의 한 행 |
| Task Input | `TaskInput` | Textfield | 인박스 하단 빠른 입력창 |
| Today Panel | `TodayPanel` | Checklist | 투데이 영역 전체 |
| Task List | `TaskList` | Task Box | 투데이의 카테고리별 일정 목록 |
| Time Table | `TimeTable` | (변경 없음) | 타임블록 영역 전체 |
| Time Cell | `TimeCell` | Component 1 | 시간표의 1시간 칸 |
| Day Label | `DayLabel` | Component 24 | 요일 헤더의 날짜·요일 표시 |
| Timeblocks | `Timeblocks` | Checkboxes | 시간표 위에 놓이는 일정 블록 묶음 |

**디자인 시스템 공용 컴포넌트 (설정 화면, 2026-12-03 추가)**

| Figma 이름 | 코드 이름 | variant 속성 → props |
| --- | --- | --- |
| Switch | `Switch` | Size(Medium, Small) → `size`, Active → `active`, Disable → `disable` |
| Select | `Select` | Size(Large, Medium, Small, Tiny) → `size`, Active(값 있음) → `value`, Focus → `focus`, Disable → `disable`, Overflow → `overflow` |
| Menu | `Menu` | Variant(Normal) → `variant`, Cell Padding(8px) → `cellPadding`, Search Tab·Scroll Bar·Action Area → `searchTab`·`scrollBar`·`actionArea` |
| Resource/Content | `ResourceContent` | Variant(Normal) → `variant`, Vertical Padding(12px, 8px) → `verticalPadding`, Active → `active`, Caption → `caption`, Disable → `disable` |
| Resource/Action Area | `ResourceActionArea` | Variant(Default) → `variant`, Leading·Trailing Content → `leadingContent`·`trailingContent` |
| Resource/Outline | `ResourceOutline` | Focus → `focus` |
| Alert | `Alert` | Variant(Single Action, Double Action) → `variant`, Negative → `negative`, Vertical → `vertical` |
| Toast | `Toast` | Variant(Toast) → `variant`, Line(Single, Multi) → `line` |
| List Section | `ListSection` | Title → `title` (주면 보임). 슬롯에 List Cell |
| Avatar (추가) | `Avatar` | Size에 XXL → `size="xxl"`, Icon Badge → `iconBadge` |
| TextField (추가) | `TextField` | Size에 40px → `size="40px"`, Error → `error`, Trailing Content 1 → `trailingContent` |

- Menu·Resource/Content의 Variant=Radio, Checkbox는 Figma에서 아직 빈 시안이라 코드에 만들지 않았다.

**variant 속성 (코드의 props)**

| 컴포넌트 | 속성 | 값 | 이전 표기 |
| --- | --- | --- | --- |
| Task Item | Type | Inbox, Today, Timeblock | Form = Inbox, Checkbox, Timeblock |
| Task Item | Status | Not Started, In Progress, Completed | Variant |
| Task Item | Interaction | Default, Hover, Pressed, Focused | Defualt 오타 수정 |
| Inbox Row, Today Row | Variant | Default, Focused, Empty (Inbox Row는 Drop Target 추가) | Defualt 오타 수정 |
| Task Input | State | Expanded, Collapsed | Active = 기본, 베리언트2 |
| Time Cell | State | Default, Highlighted, Guide | 속성 1 = Frame 2147224576, 베리언트3, Frame 2147224577 |
| Day Label | State | Default, Active | 속성 1 = Defualt, Active |
| GNB Menu | Active | True, False | (변경 없음) |
| GNB (코드 전용) | activeMenu, onMenuSelect | `calendar`, `view`, `setting` | 어느 아이콘 메뉴가 Active인지와 눌렀을 때 동작. Figma variant가 아니라 화면 상태라 코드에만 둔다 (2026-12-03) |
| GNB (코드 전용) | controlPanel | 내용 | 컨트롤 탭에 control 대신 보여 줄 내용. 설정 화면은 설정 항목 메뉴 (2026-12-03) |
| GNB (코드 전용) | drawerDisable | true, false | 패널 접기 버튼을 Icon Button Disable=True로. 설정 화면은 true (2026-12-03) |
| GNB (코드 전용) | enterTab | `control`, `inbox` | 화면에 들어오면 바꿀 탭. 직전 페이지의 탭에서 시작해 너비가 부드럽게 바뀐다. 설정 화면은 `control` (2026-12-03) |
| Calendar | Variant | Default | 속성 1 = 기본 |
| Calendar Day | State | Default, Selected, Disable, Focus(오늘) | variant = Defualt, Selected, Disable |

**주요 내부 레이어**

| 위치 | 레이어 이름 | 이전 이름 |
| --- | --- | --- |
| Home 화면 | Workspace | Frame 2147224628 |
| GNB (인박스) | Inbox, Inbox List, Input Area | Control, Checkboxes, Input field |
| GNB (컨트롤) | Status Filter, Category Filter | Filter 1, Filter 2 |
| Today Panel | Header | header |
| Task List | Category Group, Header | wrapper, wrapper |
| Time Table | Grid, Time Axis, Time Labels, Day Columns, Day Column | Time boxes, week, Time table, Time Table, week |
| Time Table | Day Header, Navigation, View Control | Date, Icon. Button, Frame 2147224588 |
| Time Table > Now | Time, Line | 17:36, Group 1 |
| Time Cell | Quarter Slot, Weekend | Frame 2085669064\~67, weekend |
| Day Label | Date, Weekday | 12, 화 |

**이름 규칙**

- 컴포넌트와 레이어는 역할을 영문 단어로 적고, 단어 사이는 띄웁니다(기존 디자인 시스템 컴포넌트 표기와 동일).
- 텍스트 레이어는 내용이 아니라 역할로 이름 짓습니다: Title, Label, Time, Date, Weekday.
- 간격만 잡는 프레임은 `wrapper`로 둡니다.
- 버튼, 리스트 셀, 아이콘 같은 디자인 시스템 공용 컴포넌트의 이름과 내부는 바꾸지 않았습니다.

**확정한 이름과 그대로 둔 것**

- Time Cell의 State 값(Default, Highlighted, Guide)과 Task Input의 State 값(Expanded, Collapsed)은 현재 이름으로 확정했습니다.
- Inbox Row에 두 개였던 `Variant=Focused` 중, 사용처가 없고 `+` 아이콘만 있는 빈 행을 `Variant=Drop Target`으로 바꿨습니다. 드래그 중 놓을 자리를 표시하는 행입니다.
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
