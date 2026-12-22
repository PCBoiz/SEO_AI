"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, ExternalLink, Loader2 } from "lucide-react";
import type { AiProviderId } from "@/domain/ai/ai-model-provider";
import { doanNhaCungCap, NOI_LAY_KHOA, themHttps } from "@/domain/ai/doan-nha-cung-cap";

/**
 * HAI BƯỚC cho người vừa đăng nhập lần đầu, làm ngay tại trang Bắt đầu.
 *
 * Trước đây: Bắt đầu → trang Tạo dự án (12 ô) → danh sách dự án → tự tìm về Bắt
 * đầu → bị báo thiếu khoá → trang Khoá AI (4 thẻ, tự chọn model, Lưu rồi còn
 * phải bấm Verify) → tự tìm về lần nữa. Ở đây: 3 ô, 2 nút, không rời trang.
 * Các trang kia vẫn còn nguyên cho người cần chỉnh kỹ.
 */
const O = "mt-1.5 h-11 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground placeholder:text-muted-foreground disabled:opacity-60";
const NUT =
  "inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50";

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
    <section className="mt-8 rounded-xl border border-border bg-card p-6" aria-labelledby="khoi-dong">
      <h2 id="khoi-dong" className="text-lg font-semibold text-foreground">
        Hai bước là dùng được
      </h2>
      <ol className="mt-5 flex flex-col gap-6">
        <Buoc so={1} ten="Website của bạn" xong={coDuAn}>
          <TaoWebsite />
        </Buoc>
        <Buoc so={2} ten="Khoá AI" xong={coKhoa}>
          <DanKhoa hang={hang} />
        </Buoc>
      </ol>
    </section>
  );
}

function Buoc({ so, ten, xong, children }: { so: number; ten: string; xong: boolean; children: React.ReactNode }) {
  return (
    <li>
      <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
        {xong ? (
          <CircleCheck className="h-5 w-5 text-success" aria-label="Đã xong" />
        ) : (
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-border text-xs">{so}</span>
        )}
        {ten}
      </h3>
      {xong ? null : <div className="mt-3 sm:pl-7">{children}</div>}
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
        <span className="mt-1 block text-xs font-normal text-muted-foreground">Chưa có website thì gõ tên miền bạn định dùng.</span>
      </label>
      <label className="text-sm font-medium text-foreground sm:col-span-2">
        Bạn làm nghề gì, ở đâu?
        <input className={O} value={nganh} onChange={(e) => setNganh(e.target.value)} maxLength={100} disabled={dangLam} placeholder="Ví dụ: phòng khám nha khoa tại Hạ Long" />
      </label>
      <div className="sm:col-span-2">
        <button type="submit" className={NUT} disabled={dangLam || !ten.trim() || !dia.trim()}>
          {dangLam ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null} Lưu website
        </button>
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
      <p className="max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
        Máy viết bài bằng tài khoản AI của chính bạn, bạn trả tiền thẳng cho hãng. Mở một trang dưới đây, tạo khoá, rồi
        dán vào ô. Khoá được mã hoá và không hiện lại.
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {hang.map((h) => (
          <li key={h.id}>
            <a href={NOI_LAY_KHOA[h.id]} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border px-4 text-sm text-foreground transition-colors hover:bg-accent">
              Lấy khoá {h.ten} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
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
      <button type="submit" className={`mt-4 ${NUT}`} disabled={dangLam || khoa.trim().length < 8 || !nha}>
        {dangLam ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
        {dangLam ? "Đang kiểm khoá…" : doan && nha ? `Lưu khoá ${nha.ten}` : "Lưu khoá"}
      </button>
      {loi ? <p role="alert" className="mt-3 text-sm text-destructive">{loi}</p> : null}
    </form>
  );
}
