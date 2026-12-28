"use client";

import { useState } from "react";
import { Copy, ExternalLink } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import type { HeMay } from "@/domain/auth/trinh-duyet-nhung";
import { cn } from "@/lib/utils";

/**
 * Nút đưa trang ra khỏi Zalo, Facebook… sang Chrome hoặc Safari.
 *
 * Không phải ứng dụng nào cũng cho nút này chạy, và khi nó không chạy thì không
 * có báo lỗi gì để bắt. Nên cách bấm tay luôn nằm sẵn ngay dưới.
 */
export function MoTrinhDuyet({ he, diaChi, link }: { he: HeMay; diaChi: string; link: string }) {
  const [daChep, setDaChep] = useState<"chua" | "roi" | "khong-duoc">("chua");
  const ten = he === "ios" ? "Safari" : "Chrome";

  async function chep() {
    try {
      await navigator.clipboard.writeText(link);
      setDaChep("roi");
    } catch {
      setDaChep("khong-duoc");
    }
  }

  return (
    <div>
      <a href={diaChi} className={cn(buttonVariants({ size: "lg" }), "h-14 w-full text-lg")}>
        <ExternalLink className="h-5 w-5" aria-hidden /> Mở bằng {ten}
      </a>
      <p className="mt-5 font-medium">Chạm mà không thấy gì?</p>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 leading-relaxed text-muted-foreground">
        <li>
          Chạm dấu <strong className="text-foreground">ba chấm</strong> ở góc trên bên phải.
        </li>
        <li>
          Chọn dòng có chữ <strong className="text-foreground">trình duyệt</strong> hoặc {ten}.
        </li>
      </ol>
      <Button type="button" variant="outline" size="lg" className="mt-4 w-full text-base" onClick={() => void chep()}>
        <Copy className="h-4 w-4" aria-hidden /> Chép địa chỉ trang
      </Button>
      <p className="mt-2 break-words text-sm leading-relaxed text-muted-foreground" aria-live="polite">
        {daChep === "roi"
          ? `Đã chép. Mở ${ten}, nhấn giữ vào ô địa chỉ rồi chọn Dán.`
          : daChep === "khong-duoc"
            ? `Không chép được. Mở ${ten} rồi gõ: ${link}`
            : null}
      </p>
    </div>
  );
}
