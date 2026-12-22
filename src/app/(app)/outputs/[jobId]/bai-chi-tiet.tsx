"use client";

import { NoiWordpress } from "@/components/modules/noi-wordpress";
import { CauLoi } from "@/components/ui/cau-loi";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, CircleCheck, Copy, Download, ExternalLink, Loader2, PenLine } from "lucide-react";
import { DocBai } from "@/components/bai-viet/doc-bai";
import { Button, buttonVariants } from "@/components/ui/button";
import { datTieuDe, demTu, docHoiDap, ghepBai } from "@/domain/bai-viet/van-ban-bai";
import { HopSoat, useSoatSoLieu, veChoSoat, type SoatSoLieu } from "./soat-so-lieu";
import { taoVaChoJob } from "@/lib/modules/chay-job.client";

type Kenh = "RIS_VHGG_PUBLISH" | "RIS_WP_PUBLISH";

export interface BaiXem {
  id: string;
  projectId: string;
  tieuDe: string;
  cacTieuDe: string[];
  headlines: string;
  moDau: string;
  thanBai: string;
  hoiDap: string;
  maTieuDe: string | null;
  maMoDau: string | null;
  maHoiDap: string | null;
  dang: { postUrl: string; ketQua: string; luc: string } | null;
}

const CHUYEN_MUC = ["Thị trường", "Tiến độ", "Chính sách", "Sự kiện"] as const;
const O_CHU =
  "mt-1.5 w-full rounded-lg border border-border bg-input px-3.5 py-3 text-[15px] leading-relaxed text-foreground disabled:opacity-60";
const O_CHON = "mt-1.5 h-11 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground disabled:opacity-60";

async function luuDauRa(moduleKey: string, jobId: string, output: Record<string, string>): Promise<void> {
  const r = await fetch(`/api/v1/modules/${moduleKey}/jobs/${jobId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ output }),
  });
  if (r.ok) return;
  const d = (await r.json().catch(() => ({}))) as { error?: { message?: string } };
  throw new Error(d.error?.message ?? "Không lưu được. Thử lại sau ít phút.");
}

export function BaiChiTiet({
  bai,
  ai,
  kenh,
  website,
  duocNoi,
  duocSua,
  nguonSo,
  moSua,
}: {
  bai: BaiXem;
  ai: { provider: string; model: string };
  kenh: Kenh[];
  website: string;
  duocNoi: boolean;
  duocSua: boolean;
  /** Chữ người dùng tự nhập: số nào có ở đây thì không phải soát. */
  nguonSo: string[];
  /** Mở sẵn ô sửa, cho nút "Sửa bài" trong email. */
  moSua: boolean;
}) {
  const [dangSua, setDangSua] = useState(moSua && duocSua);
  const hoiDap = docHoiDap(bai.hoiDap);
  const soat = useSoatSoLieu(bai, nguonSo);
  const veChu = (chu: string): ReactNode => veChoSoat(chu, soat);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
      {dangSua ? (
        <SuaBai bai={bai} dong={() => setDangSua(false)} />
      ) : (
        <div className="flex min-w-0 max-w-[72ch] flex-col gap-4">
        <HopSoat soat={soat} tieuDe={bai.tieuDe} />
        <article className="rounded-[14px] border border-border bg-card p-5 md:p-8">
          {bai.moDau ? <DocBai vanBan={bai.moDau} veChu={veChu} /> : null}
          <div className={bai.moDau ? "mt-8" : ""}>
            <DocBai vanBan={bai.thanBai} veChu={veChu} />
          </div>
          {bai.hoiDap ? (
            <section className="mt-10 border-t border-border pt-6">
              <h2 className="text-xl font-semibold text-foreground">Câu hỏi thường gặp</h2>
              {hoiDap.length > 0 ? (
                <dl className="mt-4 flex flex-col gap-5 text-base leading-[1.75]">
                  {hoiDap.map((q, i) => (
                    <div key={i}>
                      <dt className="font-semibold text-foreground">{veChu(q.hoi)}</dt>
                      <dd className="mt-1 whitespace-pre-line text-foreground">{veChu(q.dap)}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <div className="mt-4">
                  <DocBai vanBan={bai.hoiDap} veChu={veChu} />
                </div>
              )}
            </section>
          ) : null}
        </article>
        </div>
      )}

      <aside className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-6">
        <KhoiDang bai={bai} ai={ai} kenh={kenh} website={website} duocNoi={duocNoi} khoa={dangSua} duocSua={duocSua} soat={soat} />
        {dangSua ? null : <ViecVoiBai bai={bai} duocSua={duocSua} sua={() => setDangSua(true)} />}
        {duocSua && !dangSua && bai.maTieuDe && bai.cacTieuDe.length > 1 ? <ChonTieuDe bai={bai} maTieuDe={bai.maTieuDe} /> : null}
      </aside>
    </div>
  );
}

function ViecVoiBai({ bai, duocSua, sua }: { bai: BaiXem; duocSua: boolean; sua: () => void }) {
  const [daChep, setDaChep] = useState(false);
  const vanBan = ghepBai({ tieuDe: bai.tieuDe, moDau: bai.moDau, thanBai: bai.thanBai, faq: bai.hoiDap });

  async function chep(): Promise<void> {
    try {
      await navigator.clipboard.writeText(vanBan);
      setDaChep(true);
      setTimeout(() => setDaChep(false), 2_000);
    } catch {
      setDaChep(false);
    }
  }

  function tai(): void {
    const url = URL.createObjectURL(new Blob([vanBan], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${bai.tieuDe.replace(/[\\/:*?"<>|]+/g, " ").slice(0, 80).trim()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section aria-label="Việc với bài này" className="flex flex-col gap-1">
      {duocSua ? (
        <Button type="button" variant="ghost" size="lg" className="justify-start text-foreground" onClick={sua}>
          <PenLine className="h-4 w-4" aria-hidden /> Sửa bài
        </Button>
      ) : null}
      <Button type="button" variant="ghost" size="lg" className="justify-start text-foreground" onClick={() => void chep()}>
        {daChep ? <Check className="h-4 w-4 text-success" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
        <span aria-live="polite">{daChep ? "Đã chép" : "Chép cả bài"}</span>
      </Button>
      <Button type="button" variant="ghost" size="lg" className="justify-start text-foreground" onClick={tai}>
        <Download className="h-4 w-4" aria-hidden /> Tải về
      </Button>
      <p className="px-5 text-[13px] text-muted-foreground">
        Khoảng {demTu(bai.moDau, bai.thanBai, bai.hoiDap).toLocaleString("vi-VN")} chữ
      </p>
    </section>
  );
}

function ChonTieuDe({ bai, maTieuDe }: { bai: BaiXem; maTieuDe: string }) {
  const router = useRouter();
  const [dangLuu, setDangLuu] = useState<string>();
  const [loi, setLoi] = useState<string>();

  async function chon(t: string): Promise<void> {
    setDangLuu(t);
    setLoi(undefined);
    try {
      await luuDauRa("RIS_CONTENT_HEADLINE", maTieuDe, { headlines: datTieuDe(bai.headlines, t) });
      router.refresh();
    } catch (e) {
      setLoi(e instanceof Error ? e.message : "Không lưu được.");
      setDangLuu(undefined);
    }
  }

  return (
    <details className="border-t border-border pt-2">
      <summary className="mo-them flex min-h-11 cursor-pointer items-center text-sm font-medium text-foreground">
        Đổi tiêu đề ({bai.cacTieuDe.length} gợi ý)
      </summary>
      <ul className="flex flex-col">
        {bai.cacTieuDe.map((t) => {
          const dangDung = t === bai.tieuDe;
          return (
            <li key={t}>
              <button
                type="button"
                disabled={dangDung || dangLuu !== undefined}
                aria-pressed={dangDung}
                onClick={() => void chon(t)}
                className="-mx-2 flex min-h-11 w-full items-start gap-2 rounded-lg px-2 py-2 text-left text-sm leading-relaxed text-foreground transition-colors enabled:hover:bg-accent"
              >
                <span className="mt-0.5 h-4 w-4 shrink-0">
                  {dangLuu === t ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  ) : dangDung ? (
                    <Check className="h-4 w-4 text-primary" aria-label="Đang dùng" />
                  ) : null}
                </span>
                {t}
              </button>
            </li>
          );
        })}
      </ul>
      {loi ? <p role="alert" className="mt-2 text-sm text-destructive">{loi}</p> : null}
    </details>
  );
}

function SuaBai({ bai, dong }: { bai: BaiXem; dong: () => void }) {
  const router = useRouter();
  const [tieuDe, setTieuDe] = useState(bai.tieuDe);
  const [moDau, setMoDau] = useState(bai.moDau);
  const [thanBai, setThanBai] = useState(bai.thanBai);
  const [hoiDap, setHoiDap] = useState(bai.hoiDap);
  const [dangLuu, setDangLuu] = useState(false);
  const [loi, setLoi] = useState<string>();

  async function luu(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    setDangLuu(true);
    setLoi(undefined);
    try {
      const viec: Promise<void>[] = [];
      if (bai.maTieuDe && tieuDe.trim() !== bai.tieuDe) {
        viec.push(luuDauRa("RIS_CONTENT_HEADLINE", bai.maTieuDe, { headlines: datTieuDe(bai.headlines, tieuDe) }));
      }
      if (bai.maMoDau && moDau !== bai.moDau) viec.push(luuDauRa("RIS_CONTENT_INTRO", bai.maMoDau, { intro: moDau }));
      if (thanBai !== bai.thanBai) viec.push(luuDauRa("RIS_CONTENT_SECTIONS", bai.id, { sections: thanBai }));
      if (bai.maHoiDap && hoiDap !== bai.hoiDap) viec.push(luuDauRa("RIS_GEO_SCHEMA", bai.maHoiDap, { faq: hoiDap }));
      await Promise.all(viec);
      if (viec.length === 0) dong();
      else router.refresh();
    } catch (bat) {
      setLoi(bat instanceof Error ? bat.message : "Không lưu được.");
      setDangLuu(false);
    }
  }

  return (
    <form onSubmit={(e) => void luu(e)} className="flex min-w-0 max-w-[72ch] flex-col gap-5 rounded-[14px] border border-border bg-card p-5 md:p-8">
      {bai.maTieuDe ? (
        <label className="text-sm font-medium text-foreground">
          Tiêu đề
          <input className={O_CHU} value={tieuDe} onChange={(e) => setTieuDe(e.target.value)} minLength={15} maxLength={120} required disabled={dangLuu} />
        </label>
      ) : null}
      {bai.maMoDau ? (
        <label className="text-sm font-medium text-foreground">
          Mở đầu
          <textarea className={O_CHU} rows={6} value={moDau} onChange={(e) => setMoDau(e.target.value)} required disabled={dangLuu} />
        </label>
      ) : null}
      <label className="text-sm font-medium text-foreground">
        Thân bài
        <span className="ml-2 font-normal text-muted-foreground">Dòng bắt đầu bằng ## là tiêu đề mục.</span>
        <textarea className={O_CHU} rows={22} value={thanBai} onChange={(e) => setThanBai(e.target.value)} required disabled={dangLuu} />
      </label>
      {bai.maHoiDap ? (
        <label className="text-sm font-medium text-foreground">
          Câu hỏi thường gặp
          <textarea className={O_CHU} rows={10} value={hoiDap} onChange={(e) => setHoiDap(e.target.value)} required disabled={dangLuu} />
        </label>
      ) : null}
      {loi ? <p role="alert" className="text-sm text-destructive">{loi}</p> : null}
      <div className="sticky bottom-20 flex gap-2 rounded-lg bg-card py-2 md:bottom-0">
        <Button type="submit" size="lg" disabled={dangLuu}>
          {dangLuu ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null} Lưu bài
        </Button>
        <Button type="button" size="lg" variant="ghost" onClick={dong} disabled={dangLuu}>
          Bỏ thay đổi
        </Button>
      </div>
    </form>
  );
}

function KhoiDang({
  bai,
  ai,
  kenh,
  website,
  duocNoi,
  khoa,
  duocSua,
  soat,
}: {
  bai: BaiXem;
  ai: { provider: string; model: string };
  kenh: Kenh[];
  website: string;
  duocNoi: boolean;
  khoa: boolean;
  duocSua: boolean;
  soat: SoatSoLieu;
}) {
  const router = useRouter();
  const [chon, setChon] = useState<Kenh | undefined>(kenh[0]);
  const [chuyenMuc, setChuyenMuc] = useState<string>(CHUYEN_MUC[0]);
  const [cachDang, setCachDang] = useState("draft");
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState<string>();
  const [moLai, setMoLai] = useState(false);
  const [hoiLai, setHoiLai] = useState(false);
  const laNhap = chon === "RIS_WP_PUBLISH" && cachDang === "draft";

  async function dang(vanDang = false): Promise<void> {
    if (!chon) return;
    // Bản nháp chưa ai đọc được nên không cần chặn lại hỏi.
    if (!vanDang && !laNhap && soat.conLai > 0) {
      setHoiLai(true);
      return;
    }
    setHoiLai(false);
    setDangGui(true);
    setLoi(undefined);
    try {
      const job = await taoVaChoJob(
        chon,
        {
          projectId: bai.projectId,
          idempotencyKey: crypto.randomUUID(),
          ai,
          title: bai.tieuDe,
          upstreamJobIds: [bai.maTieuDe, bai.maMoDau, bai.id, bai.maHoiDap].filter((x): x is string => x !== null),
          ...(chon === "RIS_VHGG_PUBLISH" ? { chuyenMuc } : { publishMode: cachDang }),
        },
        { tenBuoc: "Đăng bài" },
      );
      if (job.status !== "succeeded") throw new Error(job.errorMessage ?? "Website không nhận bài.");
      setMoLai(false);
      router.refresh();
    } catch (e) {
      setLoi(e instanceof Error ? e.message : "Không đăng được.");
    } finally {
      setDangGui(false);
    }
  }

  if (bai.dang && !moLai) {
    const dong = bai.dang.ketQua.split("\n").filter(Boolean);
    return (
      <section className="rounded-[14px] border border-border bg-card p-5" aria-label="Tình trạng đăng">
        <p className="flex items-start gap-2 text-sm font-medium leading-relaxed text-foreground">
          <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
          {dong[0] ?? "Đã gửi lên website."}
        </p>
        {bai.dang.postUrl ? (
          <a href={bai.dang.postUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "lg", className: "mt-4 w-full" })}>
            Mở trên website <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        ) : null}
        {dong.length > 1 ? (
          <details className="mt-2 text-sm">
            <summary className="mo-them flex min-h-11 cursor-pointer items-center text-muted-foreground">Chi tiết lần gửi</summary>
            <p className="whitespace-pre-line break-words leading-relaxed text-muted-foreground">{dong.slice(1).join("\n")}</p>
          </details>
        ) : null}
        {kenh.length > 0 ? (
          <Button type="button" variant="ghost" className="mt-1 w-full" onClick={() => setMoLai(true)}>
            Gửi lại bản mới
          </Button>
        ) : null}
      </section>
    );
  }

  if (!duocSua) return null;

  if (!chon) {
    return (
      <section className="rounded-[14px] border border-border bg-card p-5" aria-label="Đăng bài">
        <h2 className="text-base font-semibold text-foreground">Đăng lên website</h2>
        <p className="mb-4 mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Website dùng WordPress thì nối một lần là đăng được từ đây. Không thì bấm Chép cả bài rồi dán vào website.
        </p>
        {duocNoi ? <NoiWordpress projectId={bai.projectId} website={website} ve={`/outputs/${bai.id}`} /> : null}
      </section>
    );
  }

  return (
    <section className="rounded-[14px] border border-border bg-card p-5" aria-label="Đăng bài">
      <h2 className="text-base font-semibold text-foreground">Đăng lên website</h2>
      <div className="mt-3 flex flex-col gap-3">
        {kenh.length > 1 ? (
          <label className="text-sm font-medium text-foreground">
            Gửi tới
            <select className={O_CHON} value={chon} onChange={(e) => setChon(e.target.value as Kenh)} disabled={dangGui}>
              <option value="RIS_VHGG_PUBLISH">Website của bạn</option>
              <option value="RIS_WP_PUBLISH">WordPress</option>
            </select>
          </label>
        ) : null}
        {chon === "RIS_VHGG_PUBLISH" ? (
          <label className="text-sm font-medium text-foreground">
            Chuyên mục
            <select className={O_CHON} value={chuyenMuc} onChange={(e) => setChuyenMuc(e.target.value)} disabled={dangGui}>
              {CHUYEN_MUC.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        ) : (
          <label className="text-sm font-medium text-foreground">
            Cách đăng
            <select className={O_CHON} value={cachDang} onChange={(e) => setCachDang(e.target.value)} disabled={dangGui}>
              <option value="draft">Lưu nháp để duyệt</option>
              <option value="publish">Hiện lên web ngay</option>
            </select>
          </label>
        )}
        {hoiLai && soat.conLai > 0 ? (
          <div role="alert" className="flex flex-col gap-2">
            <p className="text-sm leading-relaxed text-foreground">
              Còn {soat.conLai} chỗ có giá, ngày hoặc con số bạn chưa soát.
            </p>
            <Button type="button" size="lg" onClick={soat.xemTiep}>
              Xem lại
            </Button>
            <Button type="button" size="lg" variant="outline" onClick={() => void dang(true)} disabled={dangGui || khoa}>
              Vẫn đăng
            </Button>
          </div>
        ) : (
          <Button type="button" size="lg" onClick={() => void dang()} disabled={dangGui || khoa}>
            {dangGui ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
            {dangGui ? "Đang gửi" : laNhap ? "Gửi bản nháp" : "Đăng bài"}
          </Button>
        )}
        {khoa ? <p className="text-[13px] text-muted-foreground">Lưu bài trước rồi đăng.</p> : null}
        {loi ? <CauLoi loi={loi} /> : null}
      </div>
    </section>
  );
}
