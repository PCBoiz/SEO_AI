"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, ClipboardPaste, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AiProviderId } from "@/domain/ai/ai-model-provider";
import { LayKhoaGoogle } from "@/components/ai/lay-khoa-google";
import { CauLoi } from "@/components/ui/cau-loi";
import { doanNhaCungCap, MODEL_GOOGLE_MIEN_PHI, NOI_LAY_KHOA, themHttps } from "@/domain/ai/doan-nha-cung-cap";
import { CHUA_CO_WEBSITE } from "@/domain/projects/chua-co-website";
import { cn } from "@/lib/utils";

/**
 * HAI BƯỚC cho người vừa đăng nhập lần đầu, làm ngay tại Trang chủ.
 *
 * Mỗi lúc chỉ mở MỘT bước. Bày cả hai biểu mẫu cùng lúc thì người mới thấy bảy
 * ô và bốn nút trước khi hiểu mình đang làm gì; bước hai chỉ có nghĩa khi bước
 * một đã xong.
 */
const O =
  "mt-1.5 h-11 w-full rounded-lg border border-border bg-input px-3 text-sm font-normal text-foreground placeholder:text-muted-foreground disabled:opacity-60";

async function gui(url: string, than: unknown): Promise<Record<string, unknown>> {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(than),
  });
  const d = (await r.json().catch(() => ({}))) as Record<string, unknown> & {
    error?: { message?: string; details?: { issues?: { message?: string }[] } };
  };
  if (!r.ok) throw new Error(d.error?.details?.issues?.[0]?.message ?? d.error?.message ?? "Không gửi được yêu cầu.");
  return d;
}

export function KhoiDongNhanh({
  coKhoa,
  coDuAn,
  hang,
}: {
  coKhoa: boolean;
  coDuAn: boolean;
  hang: { id: AiProviderId; ten: string; model: string }[];
}) {
  return (
    <section id="viet-bai" className="scroll-mt-20" aria-labelledby="khoi-dong">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="rounded-[14px] border border-border bg-card p-5 md:p-7">
          <h2 id="khoi-dong" className="text-xl font-semibold text-foreground">
            Hai bước là dùng được
          </h2>
          <ol className="mt-5 flex flex-col divide-y divide-border">
            <Buoc so={1} ten="Việc kinh doanh của bạn" xong={coDuAn} mo={!coDuAn}>
              <TaoWebsite />
            </Buoc>
            <Buoc so={2} ten="Lấy khoá AI miễn phí" xong={coKhoa} mo={coDuAn && !coKhoa}>
              <DanKhoa hang={hang} />
            </Buoc>
          </ol>
        </div>
        <aside className="lg:pt-7">
          <h3 className="text-sm font-semibold text-foreground">Xong hai bước, bạn có thể</h3>
          <ul className="mt-3 flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
            <li>Gõ một chủ đề, vài phút sau có bài hoàn chỉnh để đọc lại và đăng.</li>
            <li>Bật tự viết: mỗi ngày một bài, máy tự chọn chủ đề.</li>
            <li>Kể bằng lời để máy dựng một website mới, xem thử ngay tại chỗ.</li>
          </ul>
        </aside>
      </div>
    </section>
  );
}

function Buoc({
  so,
  ten,
  xong,
  mo,
  children,
}: {
  so: number;
  ten: string;
  xong: boolean;
  mo: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className="py-5 first:pt-0 last:pb-0" aria-current={mo ? "step" : undefined}>
      <h3 className="flex items-center gap-3 text-base font-medium text-foreground">
        {xong ? (
          <CircleCheck className="h-7 w-7 shrink-0 text-success" strokeWidth={1.75} aria-label="Đã xong" />
        ) : (
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
              mo ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground",
            )}
          >
            {so}
          </span>
        )}
        <span className={mo || xong ? "" : "text-muted-foreground"}>{ten}</span>
        {!mo && !xong ? <span className="text-sm font-normal text-muted-foreground">Tiếp theo</span> : null}
      </h3>
      {mo ? <div className="mt-4 sm:pl-10">{children}</div> : null}
    </li>
  );
}

function TaoWebsite() {
  const router = useRouter();
  const [ten, setTen] = useState("");
  const [dia, setDia] = useState("");
  const [chuaCo, setChuaCo] = useState(false);
  const [nganh, setNganh] = useState("");
  const [dangLam, setDangLam] = useState(false);
  const [loi, setLoi] = useState<string>();

  async function tao(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setDangLam(true);
    setLoi(undefined);
    try {
      await gui("/api/v1/projects", {
        name: ten.trim(),
        website: chuaCo ? CHUA_CO_WEBSITE : themHttps(dia),
        industry: nganh.trim() || undefined,
        language: "Tiếng Việt",
        tone: "Chuyên nghiệp",
      });
      router.refresh();
    } catch (bat) {
      setLoi(bat instanceof Error ? bat.message : "Không tạo được.");
      setDangLam(false);
    }
  }

  return (
    <form onSubmit={(e) => void tao(e)} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-foreground">
        Tên doanh nghiệp
        <input className={O} value={ten} onChange={(e) => setTen(e.target.value)} maxLength={100} required disabled={dangLam} placeholder="Ví dụ: Nha khoa An Bình" />
      </label>
      <div>
        <label className="text-sm font-medium text-foreground">
          Địa chỉ website
          <input className={O} value={chuaCo ? "" : dia} onChange={(e) => setDia(e.target.value)} required={!chuaCo} disabled={dangLam || chuaCo} inputMode="url" autoCapitalize="none" placeholder={chuaCo ? "Bổ sung sau cũng được" : "nhakhoaanbinh.vn"} />
        </label>
        <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-foreground">
          <input type="checkbox" className="h-4 w-4" checked={chuaCo} onChange={(e) => setChuaCo(e.target.checked)} disabled={dangLam} />
          Tôi chưa có website
        </label>
      </div>
      <label className="text-sm font-medium text-foreground sm:col-span-2">
        Bạn làm nghề gì, ở đâu?
        <input className={O} value={nganh} onChange={(e) => setNganh(e.target.value)} maxLength={100} disabled={dangLam} placeholder="Ví dụ: phòng khám nha khoa tại Hạ Long" />
      </label>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={dangLam || !ten.trim() || (!chuaCo && !dia.trim())}>
          {dangLam ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null} Tiếp tục
        </Button>
        {loi ? <p role="alert" className="mt-3 text-sm text-destructive">{loi}</p> : null}
      </div>
    </form>
  );
}

function DanKhoa({ hang }: { hang: { id: AiProviderId; ten: string; model: string }[] }) {
  const router = useRouter();
  const [khoa, setKhoa] = useState("");
  const [chon, setChon] = useState<AiProviderId | "">("");
  const [dangLam, setDangLam] = useState(false);
  const [loi, setLoi] = useState<string>();

  const doan = doanNhaCungCap(khoa);
  const nha = hang.find((h) => h.id === (doan ?? chon));
  const model = nha?.id === "gemini" ? MODEL_GOOGLE_MIEN_PHI : nha?.model;
  const phaiChon = khoa.trim().length >= 8 && !doan;

  /** Điện thoại và vài trình duyệt không cho đọc bộ nhớ tạm: khi đó chỉ cách dán tay. */
  async function dan(): Promise<void> {
    setLoi(undefined);
    try {
      const chu = (await navigator.clipboard.readText()).trim();
      if (!doanNhaCungCap(chu)) {
        setLoi("Đoạn vừa chép không giống khoá AI. Khoá của Google bắt đầu bằng AIza hoặc AQ. Chép lại rồi bấm Dán.");
        return;
      }
      setKhoa(chu);
    } catch {
      setLoi("Trình duyệt không cho dán tự động. Bấm giữ vào ô bên cạnh rồi chọn Dán (trên máy tính: Ctrl+V).");
    }
  }

  async function luu(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    if (!nha) return;
    setDangLam(true);
    setLoi(undefined);
    try {
      await gui("/api/v1/ai/keys", { provider: nha.id, apiKey: khoa.trim(), model });
      const kq = await gui("/api/v1/ai/keys/verify", { provider: nha.id, model });
      if (kq.verified !== true) {
        throw new Error(typeof kq.message === "string" ? kq.message : "Khoá chưa dùng được. Chép lại rồi dán lần nữa.");
      }
      setKhoa("");
      router.refresh();
    } catch (bat) {
      setLoi(bat instanceof Error ? bat.message : "Không lưu được khoá.");
      setDangLam(false);
    }
  }

  return (
    <form onSubmit={(e) => void luu(e)}>
      <LayKhoaGoogle />
      <div className="mt-3 flex max-w-[60ch] items-end gap-2">
        <label className="min-w-0 flex-1 text-sm font-medium text-foreground">
          Dán khoá vào đây
          <input className={O} type="password" autoComplete="off" value={khoa} onChange={(e) => setKhoa(e.target.value)} disabled={dangLam} />
        </label>
        <Button type="button" variant="outline" size="lg" onClick={() => void dan()} disabled={dangLam}>
          <ClipboardPaste className="h-4 w-4" aria-hidden /> Dán
        </Button>
      </div>
      {phaiChon ? (
        <label className="mt-3 block text-sm font-medium text-foreground">
          Khoá này của hãng nào?
          <select className={O} value={chon} onChange={(e) => setChon(e.target.value as AiProviderId)} disabled={dangLam}>
            <option value="">Chọn hãng</option>
            {hang.map((h) => (
              <option key={h.id} value={h.id}>{h.ten}</option>
            ))}
          </select>
        </label>
      ) : null}
      <Button type="submit" size="lg" className="mt-4" disabled={dangLam || khoa.trim().length < 8 || !nha}>
        {dangLam ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
        {dangLam ? "Đang kiểm khoá…" : doan && nha ? `Lưu khoá ${nha.ten}` : "Lưu khoá"}
      </Button>
      {loi ? <CauLoi loi={loi} className="mt-3" /> : null}
      <details className="mt-2 text-sm">
        <summary className="mo-them flex min-h-11 w-fit cursor-pointer items-center text-muted-foreground hover:text-foreground">
          Tôi đã có khoá của hãng khác
        </summary>
        <p className="leading-relaxed text-muted-foreground">Dán thẳng vào ô trên, máy tự nhận ra hãng. Các hãng này tính tiền theo lượt dùng.</p>
        <ul className="flex flex-wrap gap-x-5">
          {hang
            .filter((h) => h.id !== "gemini")
            .map((h) => (
              <li key={h.id}>
                <a href={NOI_LAY_KHOA[h.id]} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-primary underline-offset-4 hover:underline">
                  {h.ten} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </li>
            ))}
        </ul>
      </details>
    </form>
  );
}
