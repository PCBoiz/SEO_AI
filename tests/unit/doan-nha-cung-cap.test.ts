import { describe, expect, it } from "vitest";
import { doanNhaCungCap, themHttps } from "@/domain/ai/doan-nha-cung-cap";

describe("dán khoá là biết của hãng nào", () => {
  it.each([
    ["sk-ant-api03-thu", "anthropic"],
    ["AIzaThuNghiem", "gemini"],
    ["  AQ.ThuNghiem ", "gemini"],
    ["sk-proj-thu", "openai"],
    [`sk-${"a1".repeat(16)}`, "deepseek"],
    // `sk-` trần dài khác thường: có thể là OpenAI đời cũ, để người dùng tự chọn.
    ["sk-ThuNghiemKhongRoHang", null],
    ["", null],
  ])("%s", (khoa, hang) => expect(doanNhaCungCap(khoa)).toBe(hang));

  it("thêm https:// khi người dùng chỉ gõ tên miền", () => {
    expect(themHttps(" abc.vn ")).toBe("https://abc.vn");
    expect(themHttps("http://abc.vn")).toBe("http://abc.vn");
    expect(themHttps(" ")).toBe("");
  });
});
