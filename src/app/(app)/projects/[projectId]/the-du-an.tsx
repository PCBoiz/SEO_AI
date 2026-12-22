"use client";

import { useEffect, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export interface PhanDuAn {
  /** Neo trên địa chỉ, ví dụ `/projects/x#dung-web`. */
  neo: string;
  ten: string;
  noiDung: React.ReactNode;
}

function nghe(bao: () => void): () => void {
  window.addEventListener("hashchange", bao);
  window.addEventListener("popstate", bao);
  return () => {
    window.removeEventListener("hashchange", bao);
    window.removeEventListener("popstate", bao);
  };
}

/**
 * Đổi neo qua `history` thay vì để thẻ `<a>` tự nhảy. Next chỉ theo dõi địa chỉ
 * đi qua `pushState`; neo do trình duyệt tự đổi thì nó không biết, nên lần
 * `router.refresh()` kế tiếp (bấm Lưu) ghi lại địa chỉ cũ và trang nhảy về thẻ đầu.
 */
function moThe(e: React.MouseEvent<HTMLAnchorElement>, neo: string): void {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  window.history.pushState(null, "", `#${neo}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/**
 * Chia trang website thành bốn thẻ theo neo địa chỉ.
 *
 * MỌI phần đều được dựng sẵn, chỉ ẩn đi: thẻ lịch và thẻ dựng web giữ trạng
 * thái đang làm dở, đổi thẻ rồi quay lại không được mất. Neo cũ (`#lich-dang`,
 * `#dung-web`) đã nằm trong nhiều liên kết và giờ mở đúng thẻ.
 */
export function TheDuAn({ phan, macDinh }: { phan: PhanDuAn[]; macDinh?: string }) {
  const neo = useSyncExternalStore(nghe, () => window.location.hash.slice(1), () => "");
  const mo = phan.find((p) => p.neo === neo)?.neo ?? macDinh ?? phan[0].neo;

  // Trình duyệt cuộn tới neo trước khi thẻ hiện ra, nên đứng nhầm chỗ.
  useEffect(() => {
    if (neo) document.querySelector("main")?.scrollTo({ top: 0 });
  }, [neo]);

  return (
    <div>
      <nav aria-label="Các phần của website" className="flex gap-6 overflow-x-auto border-b border-border">
        {phan.map((p) => (
          <a
            key={p.neo}
            href={`#${p.neo}`}
            onClick={(e) => moThe(e, p.neo)}
            aria-current={mo === p.neo ? "true" : undefined}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center border-b-2 text-sm transition-colors",
              mo === p.neo ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {p.ten}
          </a>
        ))}
      </nav>
      {phan.map((p) => (
        <div key={p.neo} hidden={mo !== p.neo} className="pt-6">
          <div className="flex flex-col gap-6">{p.noiDung}</div>
        </div>
      ))}
    </div>
  );
}
