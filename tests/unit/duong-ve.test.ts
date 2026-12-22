import { describe, expect, it } from "vitest";
import { duongVe } from "@/domain/auth/duong-ve";
import { soanThuSang } from "@/domain/lich-dang/thu-sang";

describe("nơi quay về sau đăng nhập", () => {
  it("chỉ nhận trang của chính app", () => {
    expect(duongVe("/outputs/0a71696b-0efa?sua=1")).toBe("/outputs/0a71696b-0efa?sua=1");
    expect(duongVe("/projects/p1")).toBe("/projects/p1");
    for (const x of ["//evil.test", "https://evil.test", "/outputs/../api/v1/x", "/outputs/a?sua=1&x=2", "/outputs/a\n", "/settings", "", null]) {
      expect(duongVe(x)).toBeNull();
    }
  });
});

describe("thư buổi sáng", () => {
  it("chữ do AI viết không chèn được mã vào thư; số liệu dài thì rút gọn", () => {
    const thu = soanThuSang(
      [
        {
          loai: "co-bai",
          tenDuAn: "A & B",
          tieuDe: "<img src=x onerror=1>",
          moDau: "**Đậm** <b>x</b>",
          soLieu: ["1", "1", "2", "3", "4", "5", "6", "7"],
          docUrl: "https://a.test/?x=1&y=2",
          suaUrl: "https://a.test/s",
        },
      ],
      "https://a.test/n",
    );
    expect(thu.html).not.toContain("<img");
    expect(thu.html).not.toContain("<b>");
    expect(thu.chu).toContain("8 chỗ có giá, ngày, con số: 1; 2; 3; 4; 5…");
  });
});
