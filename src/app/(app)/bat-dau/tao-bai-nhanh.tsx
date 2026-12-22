"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleAlert, CircleCheck, Loader2, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { moTaDoanhNghiep } from "@/domain/projects/mo-ta-doanh-nghiep";
import { taoVaChoJob } from "@/lib/modules/chay-job.client";
import { cn } from "@/lib/utils";

/**
 * TẠO BÀI NHANH: một ô nhập, hệ thống chạy cả chuỗi.
 *
 * Gọi lần lượt từng bước qua đúng đường API mà trang Quy trình dùng. KHÔNG tự
 * viết một đường chạy riêng, vì hai chỗ cùng chạy module sẽ lệch nhau ngay lần
 * sửa đầu tiên.
 *
 * Hai điều phải giữ:
 *   - Mỗi bước gửi kèm `upstreamJobIds` là các bước đã xong CỦA CHÍNH LƯỢT NÀY.
 *     Thiếu nó, engine lấy bản ghim hoặc bản mới nhất của dự án, và bài ra là
 *     một bài lai hai chủ đề mà không có lỗi nào báo (xem `upstream.ts`).
 *   - Hỏng ở bước nào thì chạy tiếp từ bước ĐÓ. Mỗi bước là tiền thật trong tài
 *     khoản AI của người dùng, nên không bắt họ trả lại các bước đã xong.
 */
interface Buoc {
  ma: string;
  ten: string;
}

/**
 * Trùng với `CHUOI_VIET_BAI` bên `ngon-ngu-nguoi-dung.ts` nhưng khai lại kèm tên
 * hiển thị: đây là thành phần chạy trên trình duyệt, không kéo theo cả tầng định
 * nghĩa module vào gói tải về.
 */
const CAC_BUOC: Buoc[] = [
  { ma: "RIS_CONTENT_HEADLINE", ten: "Đặt tiêu đề" },
  { ma: "RIS_CONTENT_INTRO", ten: "Viết mở đầu" },
  { ma: "RIS_CONTENT_SECTIONS", ten: "Viết thân bài" },
  { ma: "RIS_GEO_SCHEMA", ten: "Viết hỏi đáp" },
];
const BUOC_THAN_BAI = 2;

/** Một lượt viết: chủ đề và dự án chốt lúc bấm, để ô nhập đổi sau đó không lẫn vào. */
interface Luot {
  chuDe: string;
  duAnId: string;
  daXong: string[];
  loi?: string;
}

export function TaoBaiNhanh({
  duAn,
  moHinh,
}: {
  duAn: {
    id: string;
    ten: string;
    diaDiem: string | null;
    ngonNgu: string;
    giongVan: string;
    nganh: string | null;
    website: string;
  }[];
  /** Nhà cung cấp AI đã có khoá của chính người dùng này. */
  moHinh: { ma: string; model: string };
}) {
  const [duAnId, setDuAnId] = useState(duAn[0]?.id ?? "");
  const [chuDe, setChuDe] = useState("");
  const [dangChay, setDangChay] = useState(false);
  const [luot, setLuot] = useState<Luot | null>(null);
  const huyRef = useRef(false);

  const xong = luot !== null && luot.daXong.length === CAC_BUOC.length;

  async function chay(batDauTu: Luot): Promise<void> {
    huyRef.current = false;
    setDangChay(true);
    let l: Luot = { ...batDauTu, loi: undefined };
    setLuot(l);
    const d = duAn.find((x) => x.id === l.duAnId);
    try {
      for (const buoc of CAC_BUOC.slice(l.daXong.length)) {
        const job = await taoVaChoJob(
          buoc.ma,
          {
            projectId: l.duAnId,
            // Khoá CHỐNG CHẠY TRÙNG: mỗi bước một khoá, dùng chung thì bước hai
            // nhận lại kết quả của bước một.
            idempotencyKey: crypto.randomUUID(),
            ai: { provider: moHinh.ma, model: moHinh.model },
            // Bốn trường module bắt buộc phải có. Cùng giá trị dự phòng với
            // trang Quy trình để hai lối vào cho ra kết quả giống nhau.
            location: d?.diaDiem?.trim() || "Việt Nam",
            language: d?.ngonNgu?.trim() || "Tiếng Việt",
            tone: d?.giongVan?.trim() || "Chuyên nghiệp",
            audienceBrief: moTaDoanhNghiep(d),
            primaryKeyword: l.chuDe,
            ...(l.daXong.length > 0 ? { upstreamJobIds: l.daXong } : {}),
          },
          { tenBuoc: buoc.ten, daHuy: () => huyRef.current },
        );
        if (job.status !== "succeeded") {
          throw new Error(job.errorMessage ?? "Bước này không hoàn thành. Thường do hết lượt dùng AI hoặc mạng chập chờn.");
        }
        l = { ...l, daXong: [...l.daXong, job.id] };
        setLuot(l);
        if (huyRef.current && l.daXong.length < CAC_BUOC.length) throw new Error("Đã dừng theo yêu cầu.");
      }
    } catch (bat) {
      setLuot({ ...l, loi: bat instanceof Error ? bat.message : "Có lỗi xảy ra." });
    } finally {
      setDangChay(false);
    }
  }

  const chuaDu = chuDe.trim().length < 3;

  return (
    <section id="viet-bai" className="scroll-mt-20 rounded-[14px] border border-border bg-card p-5 md:p-6" aria-labelledby="tieu-de-viet-bai">
      <h2 id="tieu-de-viet-bai" className="text-lg font-semibold text-foreground">
        Viết một bài mới
      </h2>

      <form
        className="mt-4 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!chuaDu && !dangChay) void chay({ chuDe: chuDe.trim(), duAnId, daXong: [] });
        }}
      >
        <div>
          <label htmlFor="chu-de-bai" className="block text-sm font-medium text-foreground">
            Bài này viết về gì?
          </label>
          <textarea
            id="chu-de-bai"
            value={chuDe}
            onChange={(e) => setChuDe(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            maxLength={240}
            rows={2}
            disabled={dangChay}
            placeholder="Ví dụ: niềng răng cho trẻ 8 tuổi có sớm quá không"
            className="mt-1.5 w-full resize-none rounded-lg border border-border bg-input px-3.5 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground disabled:opacity-60"
          />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          {duAn.length > 1 ? (
            <div className="w-full sm:w-64">
              <label htmlFor="du-an-bai" className="block text-sm font-medium text-foreground">
                Cho website nào?
              </label>
              <select
                id="du-an-bai"
                value={duAnId}
                onChange={(e) => setDuAnId(e.target.value)}
                disabled={dangChay}
                className="mt-1.5 h-11 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground disabled:opacity-60"
              >
                {duAn.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.ten}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Viết cho <strong className="font-medium text-foreground">{duAn[0]?.ten}</strong>, mất khoảng 2 đến 4 phút.
            </p>
          )}
          <Button type="submit" size="lg" disabled={dangChay || chuaDu} className="w-full sm:w-auto">
            {dangChay ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Đang viết
              </>
            ) : (
              "Viết bài"
            )}
          </Button>
        </div>
      </form>

      {luot ? (
        <div className="mt-6 border-t border-border pt-5">
          <p className="text-sm text-muted-foreground">
            Bài: <strong className="font-medium text-foreground">{luot.chuDe}</strong>
          </p>
          <ol className="mt-3 grid gap-2 sm:grid-cols-4" aria-label="Các bước viết bài">
            {CAC_BUOC.map((b, i) => {
              const trangThai =
                i < luot.daXong.length ? "xong" : i > luot.daXong.length ? "cho" : dangChay ? "chay" : luot.loi ? "loi" : "cho";
              return (
                <li
                  key={b.ma}
                  aria-current={trangThai === "chay" ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-2 border-t-2 pt-2 text-sm",
                    trangThai === "xong" && "border-success text-foreground",
                    trangThai === "chay" && "border-primary font-medium text-foreground",
                    trangThai === "loi" && "border-destructive text-foreground",
                    trangThai === "cho" && "border-border text-muted-foreground",
                  )}
                >
                  {trangThai === "xong" ? <CircleCheck className="h-4 w-4 shrink-0 text-success" aria-label="Xong" /> : null}
                  {trangThai === "chay" ? <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" aria-label="Đang chạy" /> : null}
                  {trangThai === "loi" ? <CircleAlert className="h-4 w-4 shrink-0 text-destructive" aria-label="Chưa xong" /> : null}
                  {b.ten}
                </li>
              );
            })}
          </ol>

          {dangChay ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">Giữ trang này mở tới khi viết xong.</p>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  huyRef.current = true;
                }}
              >
                Dừng lại
              </Button>
            </div>
          ) : null}

          {luot.loi ? (
            <div className="mt-4 flex flex-col items-start gap-3">
              <p role="alert" className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                {luot.loi}
              </p>
              <Button type="button" variant="outline" size="lg" onClick={() => void chay(luot)}>
                <RotateCcw className="h-4 w-4" aria-hidden />
                {luot.daXong.length > 0 ? `Viết tiếp từ bước ${luot.daXong.length + 1}` : "Thử lại"}
              </Button>
              {luot.daXong.length > 0 ? (
                <p className="text-sm text-muted-foreground">Các bước đã xong được giữ lại, không tốn thêm lượt gọi AI.</p>
              ) : null}
            </div>
          ) : null}

          {xong ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-success/10 p-4">
              <p className="text-sm text-foreground">
                <strong className="font-semibold">Bài đã viết xong.</strong> Đọc lại số liệu trước khi đăng.
              </p>
              <Link href={`/outputs/${luot.daXong[BUOC_THAN_BAI]}`} className={buttonVariants({ size: "lg" })}>
                Đọc và đăng bài <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
