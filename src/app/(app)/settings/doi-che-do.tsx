"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { TEN_COOKIE, type CheDo } from "@/lib/che-do-don-gian";
import { cn } from "@/lib/utils";

const LUA_CHON: { ma: CheDo; ten: string; moTa: string }[] = [
  { ma: "don-gian", ten: "Đơn giản", moTa: "Chỉ những mục dùng hằng ngày. Hợp với hầu hết mọi người." },
  { ma: "nang-cao", ten: "Đầy đủ", moTa: "Thêm quy trình nhiều bước, phân tích Google, kho tri thức." },
];

function ghiCheDo(moi: CheDo): void {
  // `max-age` một năm; `SameSite=Lax` để không gửi kèm khi trang khác nhúng.
  document.cookie = `${TEN_COOKIE}=${moi}; path=/; max-age=31536000; SameSite=Lax`;
}

/**
 * Chọn bản Đơn giản hay Đầy đủ.
 *
 * Ghi thẳng cookie ở trình duyệt rồi làm mới dữ liệu máy chủ: đây là lựa chọn
 * hiển thị, không phải dữ liệu cần bảo vệ. Bày CẢ HAI lựa chọn thay vì một nút
 * bật tắt, vì nút chỉ ghi "Nâng cao" thì không đoán được đó là chỗ đang đứng
 * hay chỗ sắp tới.
 */
export function DoiCheDo({ cheDo }: { cheDo: CheDo }) {
  const router = useRouter();
  const [dangChuyen, batDauChuyen] = useTransition();

  function chon(moi: CheDo) {
    ghiCheDo(moi);
    batDauChuyen(() => router.refresh());
  }

  return (
    <fieldset disabled={dangChuyen} className="rounded-[14px] border border-border bg-card p-5">
      <legend className="float-left mb-3 w-full text-[15px] font-semibold text-foreground">Menu hiện những gì</legend>
      <div className="clear-left grid gap-3 sm:grid-cols-2">
        {LUA_CHON.map((l) => (
          <label
            key={l.ma}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors",
              cheDo === l.ma ? "border-primary bg-primary/5" : "border-border hover:bg-accent",
            )}
          >
            <input
              type="radio"
              name="che-do"
              value={l.ma}
              checked={cheDo === l.ma}
              onChange={() => chon(l.ma)}
              className="mt-1 h-4 w-4 shrink-0 accent-primary"
            />
            <span>
              <span className="block text-sm font-medium text-foreground">{l.ten}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{l.moTa}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
