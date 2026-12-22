"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import {
  dangMo,
  MUC_CAI_DAT,
  MUC_CHINH,
  MUC_NANG_CAO,
} from "@/components/layout/dieu-huong";
import { cn } from "@/lib/utils";
import type { CheDo } from "@/lib/che-do-don-gian";

/** Menu đầy đủ trên điện thoại: các mục không vừa thanh dưới. */
export function MobileNavigation({ cheDo }: { cheDo: CheDo }) {
  const pathname = usePathname();
  const hop = useRef<HTMLDetailsElement>(null);
  const muc = [...MUC_CHINH, ...(cheDo === "nang-cao" ? MUC_NANG_CAO : []), MUC_CAI_DAT];

  // `<details>` không tự đóng khi chuyển trang trong ứng dụng.
  useEffect(() => {
    if (hop.current) hop.current.open = false;
  }, [pathname]);

  return (
    <details ref={hop} className="group relative">
      <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground">
        <Menu className="h-5 w-5" aria-hidden />
        <span className="sr-only">Mở điều hướng</span>
      </summary>
      <nav
        aria-label="Tất cả các mục"
        className="absolute left-0 top-12 z-50 flex max-h-[75dvh] w-64 flex-col overflow-y-auto rounded-xl border border-border bg-popover p-2 shadow-lg"
      >
        {muc.map((m) => {
          const active = dangMo(pathname, m, cheDo);
          const Icon = m.icon;
          return (
            <Link
              key={m.href}
              href={m.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm",
                active ? "bg-primary/10 font-semibold text-primary" : "text-foreground hover:bg-accent",
              )}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden />
              {m.label}
            </Link>
          );
        })}
      </nav>
    </details>
  );
}

/** Thanh dưới trên điện thoại: năm mục chính, một chạm, trong tầm ngón cái. */
export function ThanhDuoi({ cheDo }: { cheDo: CheDo }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mục chính"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {MUC_CHINH.map((m) => {
        const active = dangMo(pathname, m, cheDo);
        const Icon = m.icon;
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-14 flex-col items-center justify-center gap-1 text-[13px]",
              active ? "font-semibold text-primary" : "text-muted-foreground",
            )}
          >
            <Icon className="h-5 w-5" aria-hidden />
            {m.label}
          </Link>
        );
      })}
    </nav>
  );
}
