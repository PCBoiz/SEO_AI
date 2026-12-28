import { CircleUserRound, LogOut } from "lucide-react";
import { logout } from "@/app/(app)/actions";
import { Button } from "@/components/ui/button";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ThuongHieu } from "@/components/layout/thuong-hieu";
import type { AuthenticatedIdentity } from "@/lib/auth/dal";
import type { CheDo } from "@/lib/che-do-don-gian";

/**
 * Thanh trên — CHỈ trên điện thoại. Ở máy bàn, thanh bên đã có tên không gian,
 * đổi sáng/tối và đăng xuất; giữ thêm một dải 56px chỉ để lặp lại tên trang là
 * lấy mất chỗ của nội dung.
 *
 * Nút thoát nằm trong ô "Tài khoản" có chữ, không còn là biểu tượng trần: người
 * không rành không đoán được mũi tên nghĩa là gì, mà lỡ chạm thì phải đăng nhập lại.
 */
export function Topbar({ cheDo, ten }: { cheDo: CheDo; ten: AuthenticatedIdentity["displayName"] }) {
  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-3 md:hidden">
      <div className="flex min-w-0 items-center gap-1">
        <MobileNavigation cheDo={cheDo} />
        <ThuongHieu />
      </div>
      <div className="flex items-center">
        <ThemeToggle />
        <details className="relative">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg px-2 text-sm text-foreground hover:bg-accent">
            <CircleUserRound className="h-5 w-5" aria-hidden /> Tài khoản
          </summary>
          <div className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-border bg-popover p-4 shadow-lg">
            <p className="text-sm text-muted-foreground">Đang dùng tài khoản</p>
            <p className="mt-0.5 break-words font-medium">{ten}</p>
            <form action={logout} className="mt-4">
              <Button type="submit" variant="outline" size="lg" className="w-full text-base">
                <LogOut className="h-4 w-4" aria-hidden /> Đăng xuất
              </Button>
            </form>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Muốn dùng Gmail khác thì đăng xuất rồi vào lại. Bài viết của bạn vẫn còn.
            </p>
          </div>
        </details>
      </div>
    </header>
  );
}
