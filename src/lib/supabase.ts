import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase 브라우저 클라이언트 (로그인 세션은 쿠키에 둔다).
 * 키는 .env.local의 NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (Vercel 환경 변수에도 같은 이름으로).
 * 키가 없으면 null: 로그인 없이 화면만 동작하고 설정은 저장되지 않는다.
 * 구글 로그인(OAuth PKCE)에서 돌아오면 주소의 ?code=를 이 클라이언트가 알아서 세션으로 바꾼다.
 */
let client: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && key && typeof window !== "undefined" ? createBrowserClient(url, key) : null;
  return client;
}
