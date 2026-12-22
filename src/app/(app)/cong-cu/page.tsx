import "@/domain/modules/registry";
import { DauTrang, Trang } from "@/components/layout/trang";
import { danhSachViec, tenHienThi } from "@/domain/modules/ngon-ngu-nguoi-dung";
import { requirePageIdentity } from "@/lib/auth/dal";
import { DanhSachCongCu } from "./danh-sach-cong-cu";

export const metadata = { title: "Công cụ" };

/** Mọi việc lẻ, gọi theo ngôn ngữ người dùng. Viết cả bài thì có ở Trang chủ. */
export default async function TrangCongCu() {
  await requirePageIdentity();
  return (
    <Trang>
      <DauTrang
        ten="Công cụ"
        moTa="Mỗi công cụ làm một việc. Muốn có cả bài hoàn chỉnh thì viết ở Trang chủ cho nhanh."
      />
      <DanhSachCongCu
        viec={danhSachViec().map((v) => ({
          ma: v.maModule,
          ten: v.ten,
          dungKhiNao: v.dungKhiNao,
          nhom: v.nhom,
          canTruoc: v.canTruoc.map(tenHienThi),
        }))}
      />
    </Trang>
  );
}
