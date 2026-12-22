"use client";

import { Search } from "lucide-react";

/** Ô tìm và ô chọn website, dùng chung cho hai danh sách ở trang Bài viết. */
export function OLoc({
  tim,
  doiTim,
  goiY,
  duAn,
  duAnId,
  doiDuAn,
}: {
  tim: string;
  doiTim: (v: string) => void;
  goiY: string;
  duAn: { id: string; ten: string }[];
  duAnId: string;
  doiDuAn: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <label className="relative flex-1">
        <span className="sr-only">{goiY}</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={tim}
          onChange={(e) => doiTim(e.target.value)}
          placeholder={goiY}
          className="h-11 w-full rounded-lg border border-border bg-input pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground"
        />
      </label>
      {duAn.length > 1 ? (
        <label>
          <span className="sr-only">Lọc theo website</span>
          <select
            value={duAnId}
            onChange={(e) => doiDuAn(e.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground sm:w-56"
          >
            <option value="">Tất cả website</option>
            {duAn.map((d) => (
              <option key={d.id} value={d.id}>
                {d.ten}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </div>
  );
}
