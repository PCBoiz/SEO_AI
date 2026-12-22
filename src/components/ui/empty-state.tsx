import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

// Màn hình trống dùng chung: thay khoảng trắng vô nghĩa bằng lời giải thích
// "đang thiếu gì" + đúng một hành động tiếp theo. Đây là chỗ người mới hay lạc
// nhất nên luôn phải nói rõ bước kế tiếp thay vì chỉ báo "chưa có dữ liệu".

export interface EmptyStateAction {
  label: string;
  href: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  hint,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
      <Icon className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} aria-hidden />

      <div className="flex max-w-md flex-col gap-1.5">
        <p className="text-base font-semibold text-foreground">{title}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      {(action || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {action && (
            <Link
              href={action.href}
              className={buttonVariants({ size: "lg" })}
            >
              {action.label}
            </Link>
          )}
          {secondaryAction && (
            <Link
              href={secondaryAction.href}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              {secondaryAction.label}
            </Link>
          )}
        </div>
      )}

      {hint && (
        <p className="max-w-md text-[13px] leading-relaxed text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

// Khung xương chờ dữ liệu — dùng khi đang tải danh sách, giữ đúng hình dạng nội
// dung sắp hiện để layout không nhảy.
export function SkeletonRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="h-16 animate-pulse rounded-lg border border-border bg-muted/20"
          style={{ animationDelay: `${index * 120}ms` }}
        />
      ))}
    </div>
  );
}
