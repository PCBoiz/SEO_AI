"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Bật lịch tự viết mỗi ngày: một nút, máy tự điền chủ đề và viết luôn bài đầu. */
export function BatLichNhanh({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [dangLam, setDangLam] = useState(false);
  const [loi, setLoi] = useState<string>();

  async function bat(): Promise<void> {
    setDangLam(true);
    setLoi(undefined);
    try {
      const r = await fetch(`/api/v1/projects/${projectId}/lich-dang/bat-nhanh`, { method: "POST" });
      if (!r.ok) {
        const d = (await r.json().catch(() => ({}))) as { error?: { message?: string } };
        throw new Error(d.error?.message ?? "Không bật được lịch.");
      }
      // Lịch đã bật; bài đầu không mở được thì lịch vẫn chạy vào nhịp sau.
      await fetch(`/api/v1/projects/${projectId}/lich-dang/chay-ngay`, { method: "POST" }).catch(() => null);
      router.refresh();
    } catch (e) {
      setLoi(e instanceof Error ? e.message : "Không bật được lịch.");
      setDangLam(false);
    }
  }

  return (
    <div className="mt-3">
      <Button
        type="button"
        onClick={() => void bat()}
        disabled={dangLam}
        variant="outline"
        size="lg"
      >
        {dangLam ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <CalendarClock className="h-4 w-4" aria-hidden />}
        {dangLam ? "Đang chọn chủ đề…" : "Bật tự viết mỗi ngày"}
      </Button>
      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
        Máy tự chọn chủ đề, viết bài đầu ngay bây giờ rồi mỗi ngày một bài. Mỗi bài tốn khoảng 8 lượt gọi AI bằng khoá
        của bạn. Tắt lúc nào cũng được.
      </p>
      {loi ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {loi}
        </p>
      ) : null}
    </div>
  );
}
