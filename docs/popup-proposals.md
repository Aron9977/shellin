# Popup 디자인 개선 시안 (2026-12-06)

- 대상: Storybook에 "Popup"이라는 이름은 없다. 확인을 묻는 팝업은 **Alert**(`src/components/ui/Alert.tsx`, Figma Alert 360:80945)다. 레퍼런스(HIG Alert, M3 Dialog)도 같은 종류라 Alert를 Popup으로 보고 작업했다.
- 시안 코드: `src/stories/popup/PopupProposals.tsx` (스토리 전용, 실제 Alert·기존 스토리는 그대로)
- 스토리: `Popup/Proposal A`, `Popup/Proposal B`, `Popup/Proposal C` (전체 조합, 실제 사용, Variant 6개), `Popup/Compare` (지금 Alert와 나란히, overlay/dimmer 위)
- props: Alert와 똑같다 (`ComponentProps<typeof Alert>`). 토큰만 썼고 새 토큰은 만들지 않았다.

## 1. 우리 디자인 결 (1순위 기준)

컴포넌트 소스의 클래스 사용 횟수와 스크린샷(Alert, Menu, Popover, Task Detail, Toast, 설정 화면)으로 정리했다.

| 항목 | 우리 값 | 근거 |
| --- | --- | --- |
| 간격 단위 | 4의 배수. 가장 많이 쓰는 값은 space/xs 8 (101회), space/2xs 4 (75), space/sm 12 (33), space/md 16 (31), space/xl 24 (20) | `p-`·`gap-` 사용 횟수 |
| 떠 있는 판 radius | radius/lg 12 (Menu, Popover, Task Detail, Select 목록). 작은 칸은 radius/md 8 (42회, 가장 많음) | 지금 Alert만 radius/md 8이라 다른 판과 어긋남 |
| 그림자 | 떠 있는 판 Shadow/Large, 화면을 덮는 창 Shadow/Xlarge (11회) | Popover·Menu는 Large, Alert는 Xlarge |
| 판 색 | background/elevated, 안쪽 칸 fill/alternative·fill/normal, 선 line/alternative·line/neutral | |
| 타이포 위계 | 글자가 작고 촘촘하다. 패널 제목 Headline/Medium 18, 팝업 제목 Body 2/Bold 15, 본문 Label 1/Regular 14, 보조 Caption 12·11 | 가장 많이 쓰는 스타일: Caption 1 Tabular, Caption 2, Label 1 Regular |
| 버튼 | 데스크톱이라 낮고 조용하다. Solid Button = 높이 32, radius/lg, 테두리 line/neutral, 채움 없음. Text Button = 테두리 없음. 채운 primary 면은 GNB 떠 있는 버튼·선택한 날짜에만 | 48 높이는 Alert 버튼 줄(Figma Solid Button Large)뿐 |
| 위험 동작 | 빨간 **글자**(status/negative). 빨간 면 버튼은 없다 | Alert 삭제, Task Detail 삭제, Task Menu 삭제 |
| 여백 밀도 | 높음(촘촘함). 판 안쪽 12~20, 줄 사이 8 | Task Detail p-md 16·gap-xs 8, Action Area p-sm 12 |
| 정렬 | 목록·폼은 왼쪽 정렬. 확인 창(Alert)만 가운데 정렬 | |

지금 Alert에서 찾은 문제
- 판 너비 320 안에 글 영역이 270 고정이라, 글이 판 가운데가 아니라 왼쪽으로 25px 치우친다.
- 제목-본문 간격이 4라 붙어 보이고, 버튼 줄 배경(fill/normal)이 판보다 밝아 버튼이 제목보다 먼저 눈에 들어온다.
- radius/md 8이라 Menu·Popover·Task Detail(12)과 모서리가 다르다.

## 2. 레퍼런스 비교 (2순위 기준)

V = 공개 소스에서 확인, ≈ = 근사치(문서에 숫자 없음). 토스는 숫자를 공개하지 않고, 카카오뱅크는 공개 자료가 없어 Ant Design으로 대신했다.

| 시스템 | 안쪽 여백 | radius | 제목→본문 | 본문→버튼 | 버튼 높이 | 버튼 배치 | 너비 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Apple iOS Alert | ≈16 좌우, ≈20 위 | ≈14 | ≈2~4 | ≈20 + 구분선 | ≈44 | 2개 가로(구분선), 3개 이상 세로 | ≈270 고정 |
| Material 3 Dialog | 24 (V) | 28 (V) | 16 (V) | 24 (V) | ≈40 | 글자 버튼, 오른쪽 정렬, 사이 8 (V) | 280~560 (V) |
| 토스 TDS ConfirmDialog | 비공개 | 비공개 | 비공개 | 비공개 | ≈48~56 (large) | 가로 2개, 길면 세로 (V) | 비공개 |
| 당근 SEED AlertDialog | 20 (V) | 20 (V) | 6 (V) | 16 (V) | ≈52 | 가로 2개 또는 세로, 사이 8 | 최대 272 (V) |
| Fluent 2 Dialog | 24 (V) | 8 | 8 (V) | 8 (V) | ≈32 | 오른쪽 정렬, 사이 8 (V) | 최대 600 (V) |
| Ant Design Modal.confirm | 20×24 (V) | 8 | 8 (V) | 12 (V) | ≈32 | 오른쪽 정렬, 사이 8 (V) | ≈416 |

업계 공통값과 우리 시안의 차이
- 여백 20~24: 시안도 20~24 (space/lg·xl). 일치.
- 제목→본문 6~8: 시안 8 (space/xs). 일치. M3의 16은 큰 제목(24) 기준이라 따르지 않았다.
- radius: 업계는 8~28로 갈린다. 우리 떠 있는 판 결(12)을 따랐다.
- 위험 동작: 토스·SEED는 빨간 면 버튼이 흔하지만, 우리 서비스는 빨간 글자만 쓴다 → 시안 B도 빨간 글자로 바꿨다 (3라운드).
- 버튼 높이: 모바일(44~56)과 데스크톱(32~40)이 갈린다. 기준이 "누르는 영역 44 이상"이라 A·B는 48 버튼(--size-control-xl, Figma Alert 버튼과 같은 높이), C는 보이는 모양 32(우리 Solid Button) + 누르는 영역 48로 맞췄다.
- 너비: 모바일 270, 데스크톱 400~600. 우리는 지금 Alert의 최대 너비 320(--size-alert-max-w)을 그대로 썼다. 확인 문구가 짧은 한국어 한두 줄이라 충분하다.

출처: material-web `dialog/internal/_dialog.scss`, material-components-android `dialog/res/values/dimens.xml`, tossmini-docs TDS Dialog, daangn/seed-design `alert-dialog.mjs`, microsoft/fluentui `react-dialog`, ant-design `components/modal/style`. Apple HIG Alerts 페이지에는 숫자가 없어 근사치다.

## 3. 시안

| | A · 정돈 | B · 카드 버튼 | C · 데스크톱 다이얼로그 |
| --- | --- | --- | --- |
| 방향 | 지금 Alert 구조(가운데 정렬 + 아래 꽉 찬 버튼 줄) 유지, 수치만 결에 맞춤 | 왼쪽 정렬 글 + 둥근 버튼 두 개 (토스·당근) | Task Detail·Resource/Action Area와 같은 구조 (M3·Fluent·Ant) |
| 판 | elevated, radius/lg, Shadow/Xlarge, 320 | 같음, 안쪽 space/lg | 같음 |
| 여백 | 위·좌우 space/xl 24, 아래 space/lg 20 | space/lg 20 사방, 본문→버튼 space/xl 24 | space/lg 20, 버튼 줄 좌우 space/sm 12 |
| 제목 / 본문 | Body 1/Bold label/strong / Label 1/Regular label/alternative, 사이 space/xs | 같음 | 같음 |
| 버튼 | 48, 배경 없음, 위 hairline. Sub Label 1/Medium label/neutral, Main Label 1/Bold primary(위험은 빨강) | 48, radius/lg, 사이 8. Sub fill/normal Medium, Main primary 면 Bold(위험은 fill/normal + 빨간 글자) | 누르는 영역 48 / 모양 32. Sub 글자만, Main Solid Button 모양(테두리 + fill/normal) Bold |
| Vertical | 위 Main, 아래 Sub | 같음 | 같음 (꽉 찬 너비) |

## 4. 자체 검수 (라운드 기록)

| 라운드 | 고친 것 | 이유 |
| --- | --- | --- |
| 1 | 첫 시안 3개 | Compare 스토리에서 Tailwind가 새 파일 클래스를 아직 못 읽어 레이아웃이 깨져 globals.css를 다시 읽혔다(코드 변경 없음) |
| 2 | B Vertical 버튼이 20px로 눌림 → 세로일 때 `flex-1` 대신 `w-full` | 버튼 영역 44 미만(버튼 점수 5) |
| 2 | A Vertical을 위 Main·아래 Sub로, 가운데 글 `text-balance`, 모든 시안 한국어 단어 단위 줄바꿈 `break-keep` | "주세/요." 같은 끊김, 취소를 아래에 두는 확인 창 관례 |
| 2 | C Main에 fill/normal 배경 | 테두리만으로는 Main이 Sub보다 약해 위계 7 |
| 2 | Compare를 overlay/dimmer 위에 | 라이트 모드에서 흰 판이 흰 바탕에 묻혀 실제 모습과 달랐다 |
| 3 | B 위험 동작을 빨간 면 → fill/normal + 빨간 글자 | 우리 서비스에 빨간 면 버튼이 없다. 결 일치 8 → 9 |
| 3 | 시안 스토리 "실제 사용"이 hook 오류로 안 뜸 → React useState로 | 컴포넌트 안에서 Storybook hook을 써서 생긴 오류 |
| 4 | B Sub를 Medium, Main을 Bold | 3라운드 뒤 위험 동작에서 두 버튼이 색만 달라 구분이 약했다 |

최종 채점 (4라운드, 다크·라이트 모두 확인. 모든 버튼 높이 48 측정, 모달 Esc·포커스 동작 확인)

| 항목 | A | B | C |
| --- | --- | --- | --- |
| 1) 결 일치 (9 이상) | 9 | 9 | 9 |
| 2) 간격 리듬 | 9 | 8 | 8 |
| 3) 위계 | 8 | 8 | 8 |
| 4) 버튼 (주/보조, 44 이상) | 9 | 8 | 8 |
| 5) 레퍼런스 대비 | 9 | 8 | 9 |
| 6) 모드 대응 | 9 | 9 | 9 |
| 평균 | 8.8 | 8.3 | 8.5 |

점수 근거
- A 결 9: Figma Alert 구조 그대로라 같은 서비스로 보인다. 위계 8: Main과 Sub가 굵기·색으로만 갈린다.
- B 결 9: 3라운드 뒤 빨간 면이 없어 조용해졌지만, primary 면 버튼(로그아웃·확인)은 여전히 앱에서 가장 센 요소. 간격 8: 판 안쪽 20, 버튼 사이 8로 촘촘함은 맞지만 버튼 덩어리가 커 보인다. 레퍼런스 8: 위험 동작을 빨간 면으로 칠하는 업계 관례와 다르다(이유는 위 결 표).
- C 결 9: Task Detail 아래 버튼 줄과 똑같다. 버튼 8: 누르는 영역은 48이지만 보이는 버튼은 32라 작아 보인다. 간격 8: 글은 20, 버튼 줄은 12 안쪽이라 오른쪽 끝이 8 어긋난다(Action Area 규칙을 따랐다).

## 5. 추천: 시안 A

1. 결 일치가 가장 높다: Figma Alert 구조를 지키면서 radius·여백·제목 크기만 Menu·Popover·Task Detail과 맞췄다. 실제 Alert에 옮길 때 바뀌는 범위도 가장 작다.
2. 지금 Alert의 문제를 바로 고친다: 글이 왼쪽으로 치우치는 것, 제목-본문이 붙는 것, 버튼 줄이 제목보다 튀는 것.
3. 버튼이 48 높이로 누르기 쉽고, 위험 동작은 빨간 글자, 주 버튼은 굵은 primary라 우리 규칙을 그대로 따른다.

실제 Alert 반영은 고른 뒤에 한다 (이번에는 하지 않음).
