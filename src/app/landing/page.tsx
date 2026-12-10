import { Landing } from "./Landing";

/**
 * /landing: 로그인 여부와 상관없이 늘 랜딩 페이지를 보여 준다 (디자인 확인용. Supabase 키 없이 개발할 때도 여기서 본다).
 * 방문자가 실제로 보는 곳은 홈 주소(/)다: 로그인하지 않았으면 랜딩, 했으면 홈 (app/page.tsx)
 */
export default function LandingPage() {
  return <Landing />;
}
