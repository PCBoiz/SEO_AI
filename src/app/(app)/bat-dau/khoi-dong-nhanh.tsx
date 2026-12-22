"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, ExternalLink, Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import type { AiProviderId } from "@/domain/ai/ai-model-provider";
import { doanNhaCungCap, NOI_LAY_KHOA, themHttps } from "@/domain/ai/doan-nha-cung-cap";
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

/** Hãng gợi ý cho người chưa có khoá: rẻ nhất trong danh mục đang hỗ trợ. */
const HANG_GOI_Y: AiProviderId = "deepseek";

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
            <Buoc so={1} ten="Website của bạn" xong={coDuAn} mo={!coDuAn}>
              <TaoWebsite />
            </Buoc>
            <Buoc so={2} ten="Khoá AI" xong={coKhoa} mo={coDuAn && !coKhoa}>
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
        website: themHttps(dia),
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
      <label className="text-sm font-medium text-foreground">
        Địa chỉ website
        <input className={O} value={dia} onChange={(e) => setDia(e.target.value)} required disabled={dangLam} inputMode="url" autoCapitalize="none" placeholder="nhakhoaanbinh.vn" />
        <span className="mt-1 block text-[13px] font-normal text-muted-foreground">Chưa có website thì gõ tên miền bạn định dùng.</span>
      </label>
      <label className="text-sm font-medium text-foreground sm:col-span-2">
        Bạn làm nghề gì, ở đâu?
        <input className={O} value={nganh} onChange={(e) => setNganh(e.target.value)} maxLength={100} disabled={dangLam} placeholder="Ví dụ: phòng khám nha khoa tại Hạ Long" />
      </label>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={dangLam || !ten.trim() || !dia.trim()}>
          {dangLam ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null} Lưu website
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
  const goiY = hang.find((h) => h.id === HANG_GOI_Y) ?? hang[0];
  const phaiChon = khoa.trim().length >= 8 && !doan;

  async function luu(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    if (!nha) return;
    setDangLam(true);
    setLoi(undefined);
    try {
      await gui("/api/v1/ai/keys", { provider: nha.id, apiKey: khoa.trim(), model: nha.model });
      const kq = await gui("/api/v1/ai/keys/verify", { provider: nha.id, model: nha.model });
      if (kq.verified !== true) {
        throw new Error(`${typeof kq.message === "string" ? kq.message : "Khoá chưa dùng được."} Kiểm lại rồi dán khoá khác.`);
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
      <p className="max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
        Khoá AI là mã để máy viết bằng tài khoản AI của chính bạn. Bạn trả tiền thẳng cho hãng, khoá được mã hoá và
        không hiện lại.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        {goiY ? (
          <a href={NOI_LAY_KHOA[goiY.id]} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "lg" })}>
            Lấy khoá {goiY.ten} <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        ) : null}
        <span className="text-sm text-muted-foreground">Rẻ nhất trong {hang.length} hãng đang hỗ trợ.</span>
      </div>
      <details className="mt-1 text-sm">
        <summary className="mo-them flex min-h-11 w-fit cursor-pointer items-center text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Dùng hãng khác
        </summary>
        <ul className="flex flex-wrap gap-x-5">
          {hang
            .filter((h) => h.id !== goiY?.id)
            .map((h) => (
              <li key={h.id}>
                <a href={NOI_LAY_KHOA[h.id]} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-primary underline-offset-4 hover:underline">
                  Lấy khoá {h.ten} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </li>
            ))}
        </ul>
      </details>
      <label className="mt-4 block text-sm font-medium text-foreground">
        Dán khoá vào đây
        <input className={O} type="password" autoComplete="off" value={khoa} onChange={(e) => setKhoa(e.target.value)} disabled={dangLam} />
      </label>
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
      {loi ? <p role="alert" className="mt-3 text-sm text-destructive">{loi}</p> : null}
    </form>
  );
}
