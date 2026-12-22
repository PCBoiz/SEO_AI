import { LogOut } from "lucide-react";
import { logout } from "@/app/(app)/actions";
import { Button } from "@/components/ui/button";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ThuongHieu } from "@/components/layout/thuong-hieu";
import type { CheDo } from "@/lib/che-do-don-gian";

/**
 * Thanh trên — CHỈ trên điện thoại. Ở máy bàn, thanh bên đã có tên không gian,
 * đổi sáng/tối và đăng xuất; giữ thêm một dải 56px chỉ để lặp lại tên trang là
 * lấy mất chỗ của nội dung.
 */
export function Topbar({ cheDo }: { cheDo: CheDo }) {
  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-3 md:hidden">
      <div className="flex min-w-0 items-center gap-1">
        <MobileNavigation cheDo={cheDo} />
        <ThuongHieu />
      </div>
      <div className="flex items-center">
        <ThemeToggle />
        <form action={logout}>
          <Button type="submit" variant="ghost" size="icon" title="Đăng xuất">
            <LogOut className="h-4 w-4" aria-hidden />
            <span className="sr-only">Đăng xuất</span>
          </Button>
        </form>
      </div>
    </header>
  );
}
