-- Shellin 디자인 확인용 더미 데이터 (Figma Home 더미를 2026-12-04 기준으로 43일 옮김)
-- Supabase SQL Editor에서 실행. 가장 최근에 로그인한 계정에 넣는다 (결과에 그 이메일이 나온다).
-- 그 계정에 일정이 이미 있으면 아무것도 넣지 않는다. 다시 넣으려면 맨 아래 주석의 삭제문을 먼저 실행.
with target as (
  select id, email from auth.users order by last_sign_in_at desc nulls last limit 1
),
seed_categories as (
  insert into public.categories (user_id, name, color, sort_order)
  select target.id, c.name, c.color, c.sort_order from target,
  (values ('업무', 'denotives-violet', 0), ('학업', 'status-negative', 1), ('개인', 'denotives-skyblue', 2), ('루틴', 'denotives-yellow', 3)) as c(name, color, sort_order)
  on conflict (user_id, name) do nothing
  returning id, name, user_id
),
cats as (
  select id, name from seed_categories
  union
  select c.id, c.name from public.categories c join target on c.user_id = target.id
),
inserted as (
  insert into public.tasks (user_id, title, description, category_id, status, is_starred, date, start_time, end_time, due_date, sort_order)
  select target.id, v.title, v.description, cats.id, v.status, v.is_starred, v.date::date, v.start_time::time, v.end_time::time, v.due_date::date, v.sort_order
  from target
  cross join (values
  ('DS 2차 기획안 제출', '프론트팀 민성님', null, 'not_started', false, null, null, null, null, 0),
  ('케이크 예약', null, null, 'not_started', false, null, null, null, null, 1),
  ('주간 회의 자료 준비', null, null, 'not_started', false, null, null, null, null, 2),
  ('디자인 시스템 컴포넌트 정리', null, null, 'not_started', false, null, null, null, null, 3),
  ('거래소 API 연결 플로우 검토', null, null, 'not_started', false, null, null, null, null, 4),
  ('포트폴리오 화면 UI 수정', null, null, 'not_started', false, null, null, null, null, 5),
  ('사용자 인터뷰 질문지 작성', null, null, 'not_started', false, null, null, null, null, 6),
  ('경쟁 서비스 UX 리서치', null, null, 'not_started', false, null, null, null, null, 7),
  ('랜딩 페이지 카피 수정', null, null, 'not_started', true, null, null, null, null, 8),
  ('개발팀 피드백 반영하기', null, null, 'not_started', false, null, null, null, null, 9),
  ('프로젝트 일정 업데이트', null, null, 'not_started', false, null, null, null, null, 10),
  ('디자인 QA 체크리스트 작성', null, null, 'not_started', false, null, null, null, null, 11),
  ('신규 기능 요구사항 정리', null, null, 'not_started', false, null, null, null, null, 12),
  ('대시보드 레이아웃 개선', null, null, 'not_started', true, null, null, null, null, 13),
  ('레퍼런스 이미지 수집', null, null, 'not_started', false, null, null, null, null, 14),
  ('이메일 답변 보내기', null, null, 'not_started', false, null, null, null, null, 15),
  ('오늘의 우선순위 정리', null, null, 'not_started', false, null, null, null, null, 16),
  ('운동 예약하기', null, null, 'not_started', false, null, null, null, null, 17),
  ('점심 약속 잡기', null, null, 'not_started', true, null, null, null, null, 18),
  ('엄마 한식집', null, null, 'not_started', true, null, null, null, null, 19),
  ('장보기 목록 작성', null, null, 'not_started', false, null, null, null, null, 20),
  ('영어 회화 30분 연습', null, null, 'not_started', false, null, null, null, null, 21),
  ('책 읽기 20페이지', null, null, 'not_started', false, null, null, null, null, 22),
  ('병원 예약 확인', null, null, 'not_started', false, null, null, null, null, 23),
  ('팀 주간 디자인 리뷰 준비', null, '업무', 'not_started', false, '2026-12-04', null, null, null, 24),
  ('서비스 홈 화면 시안 정리', '홈 시안 2종 정리', '업무', 'not_started', true, '2026-12-04', '09:30', '11:00', null, 25),
  ('클라이언트 피드백 반영', '수정 요청 3건 반영', '업무', 'completed', false, '2026-12-04', '11:15', '12:30', null, 26),
  ('사용자 인터뷰 질문지 작성', '핵심 질문 8개 작성', '학업', 'in_progress', false, '2026-12-04', '13:15', '14:00', null, 27),
  ('인터랙션 과제 발표 준비', '발표 자료와 시연 준비', '학업', 'not_started', false, '2026-12-04', '15:15', '16:30', '2026-12-06', 28),
  ('전공 수업 읽기 자료 정리', null, '학업', 'completed', false, '2026-12-04', null, null, null, 29),
  ('이번 달 지출 내역 정리', null, '개인', 'not_started', false, '2026-12-04', null, null, null, 30),
  ('포트폴리오 소개글 다듬기', '빠르게 끝내기', '개인', 'not_started', true, '2026-12-04', null, null, null, 31),
  ('잠들기 전 독서 삼십 분', '읽던 책 이어 읽기', '루틴', 'not_started', false, '2026-12-04', '22:00', '22:30', null, 32),
  ('오늘 배운 내용 짧게 기록', null, '루틴', 'not_started', false, '2026-12-04', null, null, null, 33),
  ('아침 산책하며 생각 정리', '동네 한 바퀴 걷기', '루틴', 'completed', false, '2026-12-04', '07:30', '08:00', null, 34),
  ('디자인 시스템 토큰 점검', '컬러·간격 변수 정리', '업무', 'not_started', false, '2026-12-04', null, null, null, 35),
  ('기획안 피드백 메일 회신', null, '업무', 'in_progress', false, '2026-12-04', null, null, null, 36),
  ('주간 회고 문서 작성', '잘한 점·아쉬운 점 3개씩', '업무', 'not_started', false, '2026-12-04', null, null, null, 37),
  ('스터디 발제 자료 읽기', '2장까지', '학업', 'not_started', false, '2026-12-04', null, null, null, 38),
  ('영어 단어 30개 외우기', null, '학업', 'completed', false, '2026-12-04', null, null, null, 39),
  ('세탁소 옷 찾기', null, '개인', 'not_started', false, '2026-12-04', null, null, null, 40),
  ('부모님께 안부 전화', '저녁 먹고', '개인', 'not_started', true, '2026-12-04', null, null, null, 41),
  ('택배 반품 접수', null, '개인', 'not_started', false, '2026-12-04', null, null, null, 42),
  ('스트레칭 15분', null, '루틴', 'not_started', false, '2026-12-04', null, null, null, 43),
  ('물 2리터 마시기', null, '루틴', 'in_progress', false, '2026-12-04', null, null, null, 44),
  ('홈화면 개발 세션', null, '업무', 'not_started', false, '2026-12-05', '16:00', '18:00', null, 45),
  ('시안 작업', null, '업무', 'completed', false, '2026-12-03', '15:00', '16:30', null, 46),
  ('시안 작업', null, '업무', 'completed', false, '2026-12-02', '15:00', '16:30', null, 47),
  ('😎희수랑 점심', null, '개인', 'completed', false, '2026-12-03', '12:00', '14:00', null, 48),
  ('😎희수랑 점심', null, '개인', 'not_started', false, '2026-12-07', '12:00', '16:00', null, 49),
  ('서순라길 애들 모임', null, '개인', 'not_started', false, '2026-12-06', '20:00', '01:00', null, 50),
  ('😎희수랑 점심', null, '개인', 'completed', false, '2026-12-01', '12:00', '14:00', null, 51),
  ('Shellin 정기회의', null, '학업', 'completed', false, '2026-12-02', '21:00', '00:00', null, 52),
  ('인터뷰 최종 테스트', null, '학업', 'not_started', false, '2026-12-05', '09:30', '12:30', '2026-12-05', 53),
  ('아침 산책하며 생각 정리', null, '루틴', 'completed', false, '2026-12-01', '07:30', '08:00', null, 54),
  ('아침 산책하며 생각 정리', null, '루틴', 'not_started', false, '2026-12-02', '07:30', '08:00', null, 55),
  ('아침 산책하며 생각 정리', null, '루틴', 'completed', false, '2026-12-03', '07:30', '08:00', null, 56),
  ('아침 산책하며 생각 정리', null, '루틴', 'not_started', false, '2026-12-05', '07:30', '08:00', null, 57),
  ('헬스', null, '루틴', 'not_started', false, '2026-12-03', '19:00', '20:00', null, 58),
  ('헬스', null, '루틴', 'not_started', false, '2026-12-05', '19:00', '20:00', null, 59),
  ('헬스', null, '루틴', 'completed', false, '2026-12-01', '19:00', '20:00', null, 60)
  ) as v(title, description, category_name, status, is_starred, date, start_time, end_time, due_date, sort_order)
  left join cats on cats.name = v.category_name
  where not exists (select 1 from public.tasks t where t.user_id = target.id)
  returning id
)
select (select email from target) as account, (select count(*) from inserted) as inserted_tasks;

-- 더미를 지우고 다시 넣으려면 (그 계정의 일정 전부 삭제):
-- delete from public.tasks where user_id = (select id from auth.users order by last_sign_in_at desc nulls last limit 1);
