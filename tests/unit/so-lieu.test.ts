import { describe, expect, it } from "vitest";
import { choSoatCuaBai, choSoatTrong, soNguoiDungDaNhap, timSoLieu } from "@/domain/bai-viet/so-lieu";
import { LUAT_VIET_BAI } from "@/domain/lich-dang/luat-viet";

const tim = (s: string) => timSoLieu(s).map((x) => `${x.loai}:${x.chu}`);

describe("tìm giá, ngày, con số", () => {
  it.each([
    ["Niềng răng giá từ 25 đến 40 triệu đồng.", ["gia:25 đến 40 triệu đồng"]],
    ["Giá 1.200.000đ/m2 tại đây", ["gia:1.200.000đ/m2"]],
    ["chỉ 500k, tương đương $20", ["gia:500k", "gia:$20"]],
    ["Lên tới 2,5 tỷ.", ["gia:2,5 tỷ"]],
    ["Khai trương ngày 12/09/2026 nhé", ["ngay:ngày 12/09/2026"]],
    ["từ ngày 5 tháng 3 năm 2026", ["ngay:ngày 5 tháng 3 năm 2026"]],
    ["trong tháng 8/2026 và quý III/2026", ["ngay:tháng 8/2026", "ngay:quý III/2026"]],
    ["Từ năm 2019, thị trường 2026 đổi khác.", ["ngay:năm 2019", "ngay:2026"]],
    ["Có 2000 người tham gia", ["so:2000 người"]],
    ["Tỉ lệ thành công 98%, kéo dài 18-24 tháng.", ["so:98%", "so:18-24 tháng"]],
    ["Gọi 0912 345 678 để hỏi", ["so:0912 345 678"]],
    ["Rộng 120 m², cách biển 1,5 km.", ["so:120 m²", "so:1,5 km"]],
  ])("%s", (cau, ra) => expect(tim(cau)).toEqual(ra));

  it("không tô số đếm mục, số thứ tự, mã tên và cách nói quen", () => {
    expect(tim("5 lý do nên khám sớm")).toEqual([]);
    expect(tim("Bước 2: chụp phim")).toEqual([]);
    expect(tim("1. Khám tổng quát")).toEqual([]);
    expect(tim("Hỗ trợ 24/7, sau COVID-19, vitamin B12, khu A5")).toEqual([]);
  });

  it("chuỗi dài không làm treo", () => {
    const dau = performance.now();
    timSoLieu("1.".repeat(20_000));
    timSoLieu("1 ".repeat(20_000));
    timSoLieu(`${"9".repeat(20_000)}x`);
    expect(performance.now() - dau).toBeLessThan(1_500);
  });
});

describe("chỗ cần soát của bài", () => {
  it("bỏ qua số người dùng đã nhập, không lấy nhầm số trong luật viết", () => {
    const daNhap = soNguoiDungDaNhap([`Nha khoa mở từ năm 2015, niềng giá 30 triệu.\n\n${LUAT_VIET_BAI}`, undefined]);
    expect(choSoatTrong("Từ 2015 tới nay, giá 30 triệu đồng, giảm 10%", daNhap).map((x) => x.chu)).toEqual(["10%"]);
    expect(daNhap.has("1")).toBe(false);
  });

  it("đếm cả tiêu đề, bảng, chữ đậm và hỏi đáp; cùng một chỗ chỉ tính một lần", () => {
    const ds = choSoatCuaBai(
      {
        tieuDe: "Bảng giá 2026",
        moDau: "Giá **12 triệu** một ca.",
        thanBai: "## 3 bước\n\n| Gói | Giá |\n|---|---|\n| A | 5 triệu |\n\n- Đợi 7 ngày",
        hoiDap: "Hỏi: Bao lâu?\nĐáp: Khoảng 45 phút.",
      },
      new Set(),
    );
    expect(ds.map((x) => x.chu)).toEqual(["2026", "12 triệu", "5 triệu", "7 ngày", "45 phút"]);
  });
});
