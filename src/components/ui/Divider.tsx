import { cn } from "@/lib/cn";

/**
 * Divider (Figma: Divider/Divider, 21:48395)
 * 1px 선, line-alternative 색에 투명도 35%
 */
type DividerProps = {
  orientation?: "horizontal" | "vertical";
  className?: string;
};

export function Divider({ orientation = "horizontal", className }: DividerProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cn(
        "shrink-0 bg-line-alternative opacity-[var(--opacity-35)]",
        orientation === "horizontal" ? "h-hairline w-full" : "w-hairline self-stretch",
        className,
      )}
    />
  );
}
