"use client";

import { useSyncExternalStore } from "react";
import { Smartphone } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

/** Sự kiện Chrome gửi khi trang cài được ra màn hình; chưa có trong kiểu của TypeScript. */
interface SuKienCaiDat extends Event {
  prompt(): Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    /** Script trong `app/layout.tsx` giữ lại sự kiện, vì nó hay đến trước React. */
    __caiDat?: SuKienCaiDat | null;
  }
}

const DOI = "cai-dat-doi";
const KHOA_DE_SAU = "antigravity-khoi-hoi-cai-dat";

function theoDoi(goi: () => void): () => void {
  window.addEventListener(DOI, goi);
  window.addEventListener("appinstalled", goi);
  return () => {
    window.removeEventListener(DOI, goi);
    window.removeEventListener("appinstalled", goi);
  };
}

function daDeSau(): boolean {
  try {
    return localStorage.getItem(KHOA_DE_SAU) !== null;
  } catch {
    return false;
  }
}

/** Chỉ mời trên điện thoại: máy bàn đã có dấu trang và cửa sổ rộng. */
function docTrangThai(): "an" | "cai-duoc" | "moi-duoc" {
  if (daDeSau()) return "an";
  if (!window.matchMedia("(pointer: coarse)").matches) return "an";
  return window.__caiDat ? "cai-duoc" : "moi-duoc";
}

/**
 * "Đưa ra ngoài màn hình": lần sau chạm một biểu tượng là vào, khỏi lục lại link
 * trong Zalo. Đang ở trong Zalo thì phải sang Chrome trước, vì chỉ trình duyệt
 * thật mới đặt được biểu tượng.
 */
export function DuaRaManHinh({ moNgoai, trongApp }: { moNgoai: string | null; trongApp: string | null }) {
  const trangThai = useSyncExternalStore(theoDoi, docTrangThai, () => "an" as const);
  if (trangThai === "an" || (trangThai === "moi-duoc" && !moNgoai)) return null;

  const deSau = () => {
    try {
      localStorage.setItem(KHOA_DE_SAU, "1");
    } catch {
      // Không nhớ được thì lần sau hỏi lại.
    }
    window.dispatchEvent(new Event(DOI));
  };

  const cai = async () => {
    const suKien = window.__caiDat;
    if (!suKien) return;
    await suKien.prompt();
    // Mỗi sự kiện chỉ hỏi được một lần.
    window.__caiDat = null;
    window.dispatchEvent(new Event(DOI));
  };

  return (
    <section
      aria-labelledby="dua-ra-man-hinh"
      className="rounded-[14px] border border-border bg-card p-5"
    >
      <h2 id="dua-ra-man-hinh" className="flex items-center gap-2 text-base font-semibold text-foreground">
        <Smartphone className="h-5 w-5 shrink-0 text-primary" aria-hidden />
        {moNgoai ? "Mở bằng Chrome cho tiện" : "Đưa Antigravity ra màn hình"}
      </h2>
      <p className="mt-1.5 leading-relaxed text-muted-foreground">
        {moNgoai
          ? `Bạn đang xem trong ${trongApp}. Sang Chrome, đăng nhập một lần, rồi đưa được biểu tượng ra màn hình điện thoại.`
          : "Lần sau chạm biểu tượng là vào, khỏi tìm lại đường link."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {moNgoai ? (
          <a href={moNgoai} className={buttonVariants({ size: "lg" })}>
            Mở bằng Chrome
          </a>
        ) : (
          <Button type="button" size="lg" onClick={() => void cai()}>
            Đưa ra màn hình
          </Button>
        )}
        <Button type="button" size="lg" variant="ghost" onClick={deSau}>
          Để sau
        </Button>
      </div>
    </section>
  );
}
