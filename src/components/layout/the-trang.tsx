import Link from "next/link";
import { cn } from "@/lib/utils";

/** Dãy thẻ dẫn tới các trang con cùng một mục. */
export function TheTrang({ nhan, the }: { nhan: string; the: { ten: string; href: string; mo: boolean; so?: number }[] }) {
  return (
    <nav aria-label={nhan} className="flex gap-6 overflow-x-auto border-b border-border">
      {the.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.mo ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 text-sm transition-colors",
            t.mo ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {t.ten}
          {t.so === undefined ? null : <span className="tabular font-normal text-muted-foreground">{t.so}</span>}
        </Link>
      ))}
    </nav>
  );
}
