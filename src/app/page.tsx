import Link from "next/link";

// 홈 화면은 2단계(정적 화면)에서 만든다. 지금은 공용 컴포넌트 페이지로 안내만 한다.
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-md">
      <h1 className="typo-headline font-medium text-label-strong">Shellin</h1>
      <Link href="/ui" className="typo-label1 font-medium text-primary-normal">
        공용 컴포넌트 보기
      </Link>
    </main>
  );
}
