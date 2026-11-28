import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * 아토믹 컬러 견본 페이지
 * src/styles/tokens/atomic.css를 빌드할 때 직접 읽어서 그린다. 견본 목록을 따로 관리하지 않는다.
 */

type Swatch = { name: string; hex: string; step: number };

function readAtomicColors(): Map<string, Swatch[]> {
  const css = readFileSync(path.join(process.cwd(), "src/styles/tokens/atomic.css"), "utf8");
  const groups = new Map<string, Swatch[]>();
  for (const match of css.matchAll(/--([a-z]+)-(\d+):\s*(#[0-9a-f]{6});/g)) {
    const [, group, step, hex] = match;
    const list = groups.get(group) ?? [];
    list.push({ name: `--${group}-${step}`, hex, step: Number(step) });
    groups.set(group, list);
  }
  return groups;
}

export const metadata = { title: "Atomic Color · Shellin" };

export default function TokensPage() {
  const groups = readAtomicColors();
  const total = [...groups.values()].reduce((sum, list) => sum + list.length, 0);

  return (
    <main className="mx-auto flex max-w-timetable flex-col gap-2xl p-2xl">
      <header className="flex flex-col gap-2xs">
        <h1 className="typo-headline font-medium text-label-strong">Atomic Color</h1>
        <p className="typo-label2 text-label-alternative">
          Figma 변수 컬렉션 &quot;Atomic Color&quot; · {groups.size}개 그룹 · {total}개 변수
        </p>
      </header>

      {[...groups].map(([group, swatches]) => (
        <section key={group} className="flex flex-col gap-sm">
          <h2 className="typo-label1 font-semibold text-label-neutral">
            {group} <span className="font-normal text-label-assistive">{swatches.length}</span>
          </h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(calc(var(--layout-hour-height)*2),1fr))] gap-xs">
            {swatches.map((swatch) => (
              <li key={swatch.name} className="flex min-w-0 flex-col gap-2xs">
                <span
                  className="h-control-xl w-full rounded-md border border-line-alternative"
                  style={{ background: `var(${swatch.name})` }}
                />
                <span className="truncate typo-caption2 text-label-neutral">{swatch.name}</span>
                <span className="typo-caption2 text-label-assistive uppercase">{swatch.hex}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
