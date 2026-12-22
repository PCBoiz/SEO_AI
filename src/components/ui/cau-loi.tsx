import { tachCauLoi } from "@/lib/ai/tach-cau-loi";
import { cn } from "@/lib/utils";

/** Báo lỗi: câu dễ hiểu ở ngoài, mã lỗi gốc gấp lại bên trong. */
export function CauLoi({ loi, className }: { loi: string; className?: string }) {
  const { cau, chiTiet } = tachCauLoi(loi);
  return (
    <div role="alert" className={cn("text-sm leading-relaxed text-destructive", className)}>
      <p className="whitespace-pre-line break-words">{cau}</p>
      {chiTiet ? (
        <details className="text-[13px] text-muted-foreground">
          <summary className="mo-them flex min-h-11 w-fit cursor-pointer items-center">Chi tiết kỹ thuật</summary>
          <p className="break-words">{chiTiet}</p>
        </details>
      ) : null}
    </div>
  );
}
