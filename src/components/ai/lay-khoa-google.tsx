"use client";

import { ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { NOI_LAY_KHOA } from "@/domain/ai/doan-nha-cung-cap";

/**
 * Lấy khoá Google miễn phí, từng nút bấm một.
 *
 * Tên nút để nguyên tiếng Anh vì trang của Google hiện như vậy; dịch ra thì
 * người đọc đi tìm một nút không có. Đối chiếu ngày 22/12/2026: người mới thường
 * được tạo sẵn một khoá, người cũ phải bấm "Create API key".
 */
export function LayKhoaGoogle() {
  return (
    <div>
      <p className="max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
        Khoá AI giống như thẻ thư viện: có nó thì máy mới mượn được AI của Google để viết cho bạn.{" "}
        <strong className="font-medium text-foreground">Miễn phí, không cần thẻ ngân hàng</strong>, chỉ cần Gmail.
      </p>
      <ol className="mt-4 flex max-w-[60ch] list-decimal flex-col gap-3 pl-5 text-sm leading-relaxed text-foreground marker:font-semibold">
        <li className="pl-1">
          <span className="block">Mở trang của Google và đăng nhập Gmail. Google hỏi điều khoản thì đọc rồi đồng ý.</span>
          <a href={NOI_LAY_KHOA.gemini} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "lg", className: "mt-2" })}>
            Mở trang lấy khoá <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        </li>
        <li className="pl-1">
          Thấy sẵn một khoá trong danh sách thì dùng luôn. Chưa có thì bấm <strong className="font-semibold">Create API key</strong>,
          rồi <strong className="font-semibold">Create key</strong>.
        </li>
        <li className="pl-1">
          Bấm biểu tượng chép (<strong className="font-semibold">Copy API key</strong>) ở dòng của khoá, rồi quay lại trang này.
        </li>
      </ol>
      <details className="mt-1 text-sm">
        <summary className="mo-them flex min-h-11 w-fit cursor-pointer items-center text-muted-foreground hover:text-foreground">
          Miễn phí thì có gì cần biết?
        </summary>
        <p className="max-w-[60ch] pb-2 leading-relaxed text-muted-foreground">
          Google giới hạn số lượt mỗi ngày, đủ cho nhu cầu viết vài bài. Với khoá miễn phí, Google có thể dùng nội dung bạn
          gửi để cải thiện sản phẩm của họ, nên đừng đưa thông tin riêng của khách hàng vào. Bạn phải từ 18 tuổi.
        </p>
      </details>
    </div>
  );
}
