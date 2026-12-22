"use client";

import { useState } from "react";
import { CircleCheck, Loader2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KET_QUA_NOI_WP, type KetQuaNoiWp } from "@/lib/integrations/ket-qua-noi-wp";

/** Câu báo sau khi quay về từ màn chấp thuận của WordPress (`?noi=…`). */
export function BaoKetQuaNoi({ ma }: { ma: string | undefined }) {
  if (!ma || !Object.hasOwn(KET_QUA_NOI_WP, ma)) return null;
  const xong = ma === "xong";
  const Hinh = xong ? CircleCheck : TriangleAlert;
  return (
    <p
      role={xong ? "status" : "alert"}
      className={`flex items-start gap-2.5 rounded-[14px] border bg-card p-4 text-sm leading-relaxed text-foreground ${xong ? "border-success/40" : "border-warning/50"}`}
    >
      <Hinh className={`mt-0.5 h-4 w-4 shrink-0 ${xong ? "text-success" : "text-warning"}`} aria-hidden />
      {KET_QUA_NOI_WP[ma as KetQuaNoiWp]}
    </p>
  );
}

/**
 * Nối WordPress bằng một nút. Người dùng chỉ cần nhớ mật khẩu vào website của
 * mình; mật khẩu ứng dụng do WordPress tự tạo và gửi về.
 */
export function NoiWordpress({ projectId, website, ve }: { projectId: string; website: string; ve?: string }) {
  const [dia, setDia] = useState(website);
  const [dangMo, setDangMo] = useState(false);

  function noi(e: React.FormEvent): void {
    e.preventDefault();
    setDangMo(true);
    const q = new URLSearchParams({ projectId, dia: dia.trim(), ...(ve ? { ve } : {}) });
    // Đi bằng địa chỉ chứ không gửi biểu mẫu: chính sách bảo mật của trang chặn
    // biểu mẫu chuyển tiếp sang tên miền khác.
    window.location.assign(`/api/v1/integrations/wordpress/start?${q.toString()}`);
  }

  return (
    <form onSubmit={noi} className="flex flex-col gap-3">
      <label className="text-sm font-medium text-foreground">
        Địa chỉ website WordPress
        <input
          className="mt-1.5 h-11 w-full rounded-lg border border-border bg-input px-3 text-sm font-normal text-foreground placeholder:text-muted-foreground disabled:opacity-60"
          value={dia}
          onChange={(e) => setDia(e.target.value)}
          inputMode="url"
          autoCapitalize="none"
          placeholder="nhakhoaanbinh.vn"
          required
          disabled={dangMo}
        />
      </label>
      <Button type="submit" size="lg" disabled={dangMo || !dia.trim()}>
        {dangMo ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
        {dangMo ? "Đang mở website" : "Nối website"}
      </Button>
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        Website của bạn sẽ mở ra. Đăng nhập như mọi khi, bấm nút đồng ý màu xanh (“Yes, I approve of this connection”),
        rồi máy tự quay lại đây. Antigravity không thấy mật khẩu đăng nhập của bạn.
      </p>
    </form>
  );
}
