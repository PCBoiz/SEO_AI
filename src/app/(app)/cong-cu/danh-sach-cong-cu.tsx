"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";

interface Viec {
  ma: string;
  ten: string;
  dungKhiNao: string;
  nhom: string;
  /** Tên các việc phải làm trước. Ghi ngay trên dòng để không ai bấm vào rồi mới biết. */
  canTruoc: string[];
}

export function DanhSachCongCu({ viec }: { viec: Viec[] }) {
  const [tim, setTim] = useState("");
  const can = tim.trim().toLowerCase();
  const loc = viec.filter((v) => !can || `${v.ten} ${v.dungKhiNao} ${v.nhom}`.toLowerCase().includes(can));
  // `viec` đã xếp theo thứ tự nhóm, nên giữ nguyên thứ tự gặp lần đầu.
  const nhom = [...new Set(loc.map((v) => v.nhom))];

  return (
    <div className="flex flex-col gap-8">
      <label className="relative max-w-xl">
        <span className="sr-only">Tìm công cụ</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={tim}
          onChange={(e) => setTim(e.target.value)}
          placeholder="Bạn cần làm gì? Ví dụ: từ khoá, Facebook, video"
          className="h-11 w-full rounded-lg border border-border bg-input pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground"
        />
      </label>

      {nhom.length === 0 ? <p className="text-sm text-muted-foreground">Không có công cụ nào khớp.</p> : null}

      {nhom.map((n) => (
        <section key={n} aria-label={n} className="grid gap-3 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-8">
          <h2 className="text-base font-semibold text-foreground lg:pt-3.5">{n}</h2>
          <ul className="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-card">
            {loc
              .filter((v) => v.nhom === n)
              .map((v) => (
                <li key={v.ma}>
                  <Link href={`/automations/run/${v.ma}`} className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-accent md:px-5">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-medium text-foreground">{v.ten}</span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{v.dungKhiNao}</span>
                      {v.canTruoc.length > 0 ? (
                        <span className="mt-1 block text-[13px] text-muted-foreground">Làm trước: {v.canTruoc.join(", ")}</span>
                      ) : null}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
