import {
  BarChart3,
  BookOpen,
  FileText,
  Globe,
  House,
  LayoutDashboard,
  LayoutGrid,
  MessagesSquare,
  PanelsTopLeft,
  Settings,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { CheDo } from "@/lib/che-do-don-gian";

export interface MucDieuHuong {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Đường dẫn con không nằm dưới `href` nhưng vẫn thuộc mục này. */
  gom?: string[];
}

/**
 * MỘT danh sách điều hướng cho cả thanh bên, menu điện thoại và thanh dưới.
 *
 * Trước đây thanh bên và menu điện thoại mỗi nơi giữ một bản, đã từng lệch nhau;
 * và bản Đơn giản với bản Đầy đủ gọi cùng một trang bằng hai tên ("Bài đã viết"
 * và "Nội dung đầu ra"). Giờ năm mục chính giống hệt ở cả hai bản, bản Đầy đủ
 * chỉ THÊM một nhóm bên dưới.
 */
export const MUC_CHINH: MucDieuHuong[] = [
  { label: "Trang chủ", href: "/bat-dau", icon: House },
  { label: "Bài viết", href: "/outputs", icon: FileText },
  { label: "Website", href: "/projects", icon: PanelsTopLeft },
  { label: "Trò chuyện", href: "/tro-chuyen", icon: MessagesSquare },
  { label: "Công cụ", href: "/cong-cu", icon: LayoutGrid },
];

export const MUC_CAI_DAT: MucDieuHuong = {
  label: "Cài đặt",
  href: "/settings",
  icon: Settings,
  gom: ["/ai-keys"],
};

export const MUC_NANG_CAO: MucDieuHuong[] = [
  { label: "Tổng quan", href: "/dashboard", icon: LayoutDashboard },
  { label: "Quy trình", href: "/pipelines", icon: Workflow },
  { label: "Tự động hóa", href: "/automations", icon: Zap },
  { label: "WordPress", href: "/wordpress", icon: Globe },
  { label: "Phân tích", href: "/analytics", icon: BarChart3 },
  { label: "Kho tri thức", href: "/knowledge", icon: BookOpen },
];

export function dangMo(pathname: string, muc: MucDieuHuong, cheDo: CheDo): boolean {
  const duong = [muc.href, ...(muc.gom ?? [])];
  // Bản Đơn giản không có mục Tự động hóa/Quy trình: các trang chạy việc mở ra
  // từ Công cụ, nên sáng mục Công cụ để người dùng biết mình đang ở đâu.
  if (muc.href === "/cong-cu" && cheDo === "don-gian") duong.push("/automations", "/pipelines");
  return duong.some((d) => pathname === d || pathname.startsWith(`${d}/`));
}
