import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase 브라우저 클라이언트 (로그인 세션은 쿠키에 둔다).
 * 키는 .env.local의 NEXT_PUBLIC_SUPABASE_URL과 공개 키 (Vercel 환경 변수에도 같은 이름으로).
 * 공개 키 이름은 Supabase 대시보드 Connect 창이 주는 그대로 붙여 넣어도 되게 셋 다 받는다:
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY (예전 anon key), NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 * 키가 없으면 null: 로그인 없이 화면만 동작하고 설정은 저장되지 않는다.
 * 구글 로그인(OAuth PKCE)에서 돌아오면 주소의 ?code=를 이 클라이언트가 알아서 세션으로 바꾼다.
 */
let client: SupabaseClient | null | undefined;

/** 키가 있는지. 빌드 때 값이 들어가 서버·브라우저가 같은 답을 한다 (첫 화면이 어긋나지 않게) */
export function supabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ??
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
  );
}

export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Next.js는 process.env.이름 을 그대로 적어야 브라우저 코드에 값을 넣어 준다 (동적으로 읽으면 비어 있다)
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  client = url && key && typeof window !== "undefined" ? createBrowserClient(url, key) : null;
  return client;
}
