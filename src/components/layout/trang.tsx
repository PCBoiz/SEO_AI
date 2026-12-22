import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/** Khung chung cho mọi trang: cùng bề rộng, cùng lề, cùng kiểu đầu trang. */
export function Trang({
  children,
  hep,
  className,
}: {
  children: React.ReactNode;
  /** Trang chỉ có biểu mẫu hoặc bài đọc: hẹp lại cho dễ đọc. */
  hep?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-10", className)}>
      {/* Hẹp bên TRONG khung chung: lề trái giống mọi trang, đổi trang không bị nhảy ngang. */}
      <div className={cn("flex flex-col gap-6", hep && "max-w-3xl")}>{children}</div>
    </div>
  );
}

export function DauTrang({
  ten,
  moTa,
  veDau,
  children,
}: {
  ten: React.ReactNode;
  moTa?: React.ReactNode;
  veDau?: { href: string; ten: string };
  /** Nút việc chính của trang, nằm bên phải. */
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        {veDau ? (
          <Link
            href={veDau.href}
            className="-ml-1 mb-1 inline-flex min-h-9 items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden /> {veDau.ten}
          </Link>
        ) : null}
        <h1 className="display-balance break-words text-2xl font-semibold text-foreground md:text-[28px] md:leading-9">{ten}</h1>
        {moTa ? <p className="mt-1.5 max-w-[68ch] text-[15px] leading-relaxed text-muted-foreground">{moTa}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </header>
  );
}
