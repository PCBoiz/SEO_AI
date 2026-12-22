"use client";

import { useMemo, useSyncExternalStore, type ReactNode } from "react";
import { CircleCheck, SearchCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { choSoatCuaBai, choSoatTrong, soNguoiDungDaNhap, type PhanBai } from "@/domain/bai-viet/so-lieu";

export interface SoatSoLieu {
  tong: number;
  conLai: number;
  daNhap: ReadonlySet<string>;
  daSoat: ReadonlySet<string>;
  /** Bấm vào một chỗ: đánh dấu đã soát, bấm lại thì bỏ dấu. */
  doi: (khoa: string) => void;
  soatHet: () => void;
  xemTiep: () => void;
}

/* Dấu "đã soát" nhớ trên máy của người đọc: là việc đọc của riêng họ, không phải
   nội dung bài. Trình duyệt chặn lưu trữ thì dấu vẫn giữ tới khi đóng trang. */
const nguoiNghe = new Set<() => void>();
const trongMay = new Map<string, string>();
const tenKho = (id: string) => `antigravity:soat:${id}`;

function doc(id: string): string {
  const nho = trongMay.get(id);
  if (nho !== undefined) return nho;
  let v = "[]";
  try {
    v = localStorage.getItem(tenKho(id)) ?? "[]";
  } catch {
    // không có localStorage
  }
  trongMay.set(id, v);
  return v;
}

function ghi(id: string, khoa: readonly string[]): void {
  const v = JSON.stringify(khoa);
  trongMay.set(id, v);
  try {
    localStorage.setItem(tenKho(id), v);
  } catch {
    // vẫn còn bản trong bộ nhớ
  }
  nguoiNghe.forEach((f) => f());
}

function nghe(f: () => void): () => void {
  nguoiNghe.add(f);
  return () => nguoiNghe.delete(f);
}

function tachDanhSach(v: string): string[] {
  try {
    const d: unknown = JSON.parse(v);
    return Array.isArray(d) ? d.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function danhDauDangXem(cho: HTMLElement): void {
  document.querySelectorAll<HTMLElement>("[data-dang-xem]").forEach((e) => delete e.dataset.dangXem);
  cho.dataset.dangXem = "1";
}

export function useSoatSoLieu(bai: PhanBai & { id: string }, nguonSo: readonly string[]): SoatSoLieu {
  const { id, tieuDe, moDau, thanBai, hoiDap } = bai;
  const luu = useSyncExternalStore(nghe, () => doc(id), () => "[]");
  const daNhap = useMemo(() => soNguoiDungDaNhap(nguonSo), [nguonSo]);
  const cho = useMemo(
    () => choSoatCuaBai({ tieuDe, moDau, thanBai, hoiDap }, daNhap).map((c) => c.khoa),
    [tieuDe, moDau, thanBai, hoiDap, daNhap],
  );
  const daSoat = useMemo(() => new Set(tachDanhSach(luu)), [luu]);

  return {
    tong: cho.length,
    conLai: cho.filter((k) => !daSoat.has(k)).length,
    daNhap,
    daSoat,
    doi: (khoa) => ghi(id, daSoat.has(khoa) ? [...daSoat].filter((k) => k !== khoa) : [...daSoat, khoa]),
    soatHet: () => ghi(id, cho),
    xemTiep: () => {
      const tatCa = [...document.querySelectorAll<HTMLElement>("[data-cho-soat]")];
      const chua = (e: HTMLElement) => e.dataset.choSoat === "chua";
      // Đi tới chỗ chưa soát kế sau chỗ vừa xem; hết bài thì vòng lại từ đầu.
      const dang = tatCa.findIndex((e) => e.dataset.dangXem === "1");
      const dich = tatCa.slice(dang + 1).find(chua) ?? tatCa.find(chua);
      if (!dich) return;
      danhDauDangXem(dich);
      const itDong = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      dich.scrollIntoView({ block: "center", behavior: itDong ? "auto" : "smooth" });
      dich.focus({ preventScroll: true });
    },
  };
}

/** Vẽ một mảnh chữ, biến mỗi giá, ngày, con số thành chỗ bấm được. */
export function veChoSoat(chu: string, soat: SoatSoLieu): ReactNode {
  const cho = choSoatTrong(chu, soat.daNhap);
  if (cho.length === 0) return chu;
  const ra: ReactNode[] = [];
  let tu = 0;
  for (const c of cho) {
    const xong = soat.daSoat.has(c.khoa);
    ra.push(
      chu.slice(tu, c.tu),
      <button
        key={c.tu}
        type="button"
        data-cho-soat={xong ? "xong" : "chua"}
        aria-pressed={xong}
        title={xong ? "Đã soát. Bấm để bỏ dấu." : "Đúng rồi thì bấm vào đây."}
        onClick={(e) => {
          danhDauDangXem(e.currentTarget);
          soat.doi(c.khoa);
        }}
        className={`inline min-h-0! scroll-mt-24 rounded-[3px] px-1 py-0.5 text-left font-[inherit] text-foreground underline decoration-2 underline-offset-4 transition-colors data-[dang-xem='1']:outline-2 data-[dang-xem='1']:outline-offset-2 data-[dang-xem='1']:outline-primary ${
          xong ? "decoration-success" : "bg-warning/25 decoration-warning hover:bg-warning/40"
        }`}
      >
        {c.chu}
      </button>,
    );
    tu = c.den;
  }
  ra.push(chu.slice(tu));
  return ra;
}

/** Hộp trên đầu bài: còn bao nhiêu chỗ phải nhìn, và nút đi tới từng chỗ. */
export function HopSoat({ soat, tieuDe }: { soat: SoatSoLieu; tieuDe: string }) {
  if (soat.tong === 0) return null;
  if (soat.conLai === 0) {
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-foreground">
        <CircleCheck className="h-4 w-4 shrink-0 text-success" aria-hidden />
        Đã soát hết {soat.tong} chỗ có giá, ngày, con số.
      </p>
    );
  }
  const trongTieuDe = choSoatTrong(tieuDe, soat.daNhap).length > 0;
  return (
    <section
      aria-label="Soát số liệu"
      className="sticky top-16 z-10 flex flex-col gap-3 rounded-[14px] border border-warning/50 bg-card p-4 shadow-sm md:top-4"
    >
      <div>
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <SearchCheck className="h-4 w-4 shrink-0 text-warning" aria-hidden />
          <span aria-live="polite">Còn {soat.conLai} chỗ cần soát</span>
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          Giá, ngày, con số do AI viết có thể sai. Đúng thì bấm vào chỗ tô vàng, sai thì bấm Sửa bài.
        </p>
      </div>
      {trongTieuDe ? <p className="text-sm text-foreground">Tiêu đề: {veChoSoat(tieuDe, soat)}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={soat.xemTiep}>
          Xem chỗ tiếp theo
        </Button>
        <Button type="button" variant="ghost" onClick={soat.soatHet}>
          Đúng hết rồi
        </Button>
      </div>
    </section>
  );
}
