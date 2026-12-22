"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { OLoc } from "./o-loc";

interface Dong {
  id: string;
  projectId: string;
  tenDuAn: string;
  tieuDe: string;
  tuKhoa: string;
  luc: string;
  daGui: boolean;
}

export function DanhSachBai({ bai, duAn }: { bai: Dong[]; duAn: { id: string; ten: string }[] }) {
  const [tim, setTim] = useState("");
  const [duAnId, setDuAnId] = useState("");
  const can = tim.trim().toLowerCase();
  const loc = bai.filter(
    (b) => (!duAnId || b.projectId === duAnId) && (!can || `${b.tieuDe} ${b.tuKhoa}`.toLowerCase().includes(can)),
  );

  return (
    <div className="flex flex-col gap-4">
      <OLoc tim={tim} doiTim={setTim} goiY="Tìm theo tiêu đề hoặc chủ đề" duAn={duAn} duAnId={duAnId} doiDuAn={setDuAnId} />
      {loc.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Không có bài nào khớp.</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-card">
          {loc.map((b) => (
            <li key={b.id}>
              <Link href={`/outputs/${b.id}`} className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-accent md:px-5">
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-[15px] font-medium leading-snug text-foreground">{b.tieuDe}</span>
                  <span className="mt-1 block truncate text-sm text-muted-foreground">
                    {b.tenDuAn}, {b.luc}
                  </span>
                </span>
                <Badge variant={b.daGui ? "success" : "outline"} className="shrink-0">
                  {b.daGui ? "Đã gửi" : "Chưa đăng"}
                </Badge>
                <ChevronRight className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
