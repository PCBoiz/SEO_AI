"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, PenLine } from "lucide-react";
import { logout } from "@/app/(app)/actions";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ThuongHieu } from "@/components/layout/thuong-hieu";
import {
  dangMo,
  MUC_CAI_DAT,
  MUC_CHINH,
  MUC_NANG_CAO,
  type MucDieuHuong,
} from "@/components/layout/dieu-huong";
import { cn } from "@/lib/utils";
import type { AuthenticatedIdentity } from "@/lib/auth/dal";
import type { CheDo } from "@/lib/che-do-don-gian";

export function Sidebar({ identity, cheDo }: { identity: AuthenticatedIdentity; cheDo: CheDo }) {
  const pathname = usePathname();
  const dongMuc = (muc: MucDieuHuong) => {
    const active = dangMo(pathname, muc, cheDo);
    const Icon = muc.icon;
    return (
      <Link
        key={muc.href}
        href={muc.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
          active
            ? "bg-primary/10 font-semibold text-primary"
            : "text-foreground hover:bg-accent",
        )}
      >
        <Icon className={cn("h-[18px] w-[18px] shrink-0", active ? "" : "text-muted-foreground")} aria-hidden />
        {muc.label}
      </Link>
    );
  };

  return (
    <aside className="hidden h-dvh w-60 shrink-0 flex-col border-r border-border bg-card md:flex">
      <div className="px-4 pb-4 pt-5">
        <ThuongHieu phu={identity.workspaceName} />
      </div>

      <div className="px-3 pb-3">
        <Link
          href="/bat-dau#viet-bai"
          className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <PenLine className="h-4 w-4" aria-hidden /> Viết bài mới
        </Link>
      </div>

      <nav aria-label="Điều hướng chính" className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-3">
        {MUC_CHINH.map(dongMuc)}
        {cheDo === "nang-cao" ? (
          <>
            <p className="px-3 pb-1 pt-5 text-[13px] font-medium text-muted-foreground">Nâng cao</p>
            {MUC_NANG_CAO.map(dongMuc)}
          </>
        ) : null}
      </nav>

      <div className="border-t border-border p-3">
        {dongMuc(MUC_CAI_DAT)}
        <div className="mt-2 flex items-center gap-1 pl-3">
          <p className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground" title={identity.displayName}>
            {identity.displayName}
          </p>
          <ThemeToggle />
          <form action={logout}>
            <button
              type="submit"
              title="Đăng xuất"
              className="flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              <span className="sr-only">Đăng xuất</span>
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
