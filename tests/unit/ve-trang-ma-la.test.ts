import { expect, it } from "vitest";
import { dungCayTep } from "@/domain/dung-web/dung-cay-tep";
import { heThietKeSchema } from "@/domain/dung-web/he-thiet-ke";
import { kienTrucSchema } from "@/domain/dung-web/kien-truc";
import { MAU_KHOI } from "@/domain/dung-web/khoi/mau-khoi";
import { veTrangTinh } from "@/lib/dung-web/ve-trang-tinh";

/**
 * Bản xem thử CHẠY mã sinh ra ngay trên máy chủ (`new Function`), và người dùng
 * sửa được kết quả từng bước. Chữ của họ mà lọt ra khỏi chuỗi là chạy mã tuỳ ý
 * cạnh khoá của mọi người. Nhét chữ phá chuỗi vào MỌI ô của MỌI khuôn khối.
 */
const PHA = [
  `"+(globalThis.__lot=1)+"`,
  `\${globalThis.__lot=1}`,
  `\`+(globalThis.__lot=1)+\``,
  `{globalThis.__lot=1}`,
  `</p>{globalThis.__lot=1}<p>`,
  `*/globalThis.__lot=1;/*`,
  `\\"+(globalThis.__lot=1)+"`,
  `\u2028globalThis.__lot=1;//`,
  `'+(globalThis.__lot=1)+'`,
  `$&$\`$'`,
];

it.each(PHA)("chữ %j không bao giờ thành mã, ở mọi khuôn khối", async (x) => {
  const g = globalThis as { __lot?: number };
  delete g.__lot;
  const ma = MAU_KHOI.map((m) => m.ma);
  const kt = kienTrucSchema.parse({
    tenWebsite: x.slice(0, 60),
    nganh: "chung",
    khoiChung: [],
    trang: [{ duong: "/", tieuDe: x, mucDich: x, khoi: [{ ma: ma[0]!, noiDung: x }, { ma: ma[1]!, noiDung: x }] }],
    canVietMoi: [],
    duLieuCan: [x],
  });
  const tk = heThietKeSchema.parse({
    mau: { nen: "#0b1f1a", chu: "#f4f1ea", nhan: "#2fb583", phu: "#9fb5ad" },
    font: { tieuDe: "Fraunces", than: "Be Vietnam Pro" },
    khoangCach: "vua",
    goc: "bo-nhe",
    giong: ["a", "b"],
    lyDo: x,
  });
  const muc = Array.from({ length: 4 }, () => ({ tieuDe: x, than: x }));
  const nd = { tieuDe: x, dan: x, nut: x, moTa: x, diaChi: x, ghiChu: x, gioMo: [x], muc, cot: [x, x] };
  for (const m of ma) {
    const motTrang = { ...kt, trang: [{ ...kt.trang[0]!, khoi: [{ ma: m, noiDung: x }] }] } as typeof kt;
    const { cay } = dungCayTep(motTrang, tk, { dienThoai: "0900 000 000", zalo: x, diaChi: "https://a.example" }, { "/#0": nd } as never, [
      { ten: "a.webp", alt: x, bytes: Buffer.from("khong-phai-anh") },
    ]);
    const kq = await veTrangTinh(cay, "/", { tienTo: "/x", nonce: "n" });
    expect(kq.ok, kq.ok ? "" : `${m}: ${kq.loi}`).toBe(true);
    expect(g.__lot, m).toBeUndefined();
  }
});
