import { DauTrang, Trang } from "@/components/layout/trang";
import { TheTrang } from "@/components/layout/the-trang";

const MUC = [
  { ma: "chung", ten: "Chung", href: "/settings" },
  { ma: "khoa-ai", ten: "Khoá AI", href: "/ai-keys" },
  { ma: "ket-noi", ten: "Kết nối", href: "/settings/ket-noi" },
] as const;

/** Ba trang cài đặt chung một đầu trang và một dãy thẻ. */
export function KhungCaiDat({ mo, children }: { mo: (typeof MUC)[number]["ma"]; children: React.ReactNode }) {
  return (
    <Trang hep>
      <DauTrang ten="Cài đặt" />
      <TheTrang nhan="Các mục cài đặt" the={MUC.map((m) => ({ ten: m.ten, href: m.href, mo: m.ma === mo }))} />
      {children}
    </Trang>
  );
}
