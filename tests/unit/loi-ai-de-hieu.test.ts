import { describe, expect, it } from "vitest";
import { chuaCoWebsite, CHUA_CO_WEBSITE, tenMienHien, webThat } from "@/domain/projects/chua-co-website";
import { moTaDoanhNghiep } from "@/domain/projects/mo-ta-doanh-nghiep";
import { AiProviderError } from "@/infrastructure/ai/ai-provider-error";
import { sanitizeProviderErrorMessage } from "@/lib/ai/sanitize-provider-error";
import { tachCauLoi } from "@/lib/ai/tach-cau-loi";

const loi = (provider: string, status: number, detail = "") =>
  tachCauLoi(sanitizeProviderErrorMessage(new AiProviderError("AI_PROVIDER_REJECTED", "từ chối", { provider, status, detail })));

describe("lỗi hãng AI nói bằng lời thường", () => {
  it("câu chính không có mã lỗi; mã lỗi nằm ở phần chi tiết", () => {
    const { cau, chiTiet } = loi("gemini", 429, "Quota exceeded");
    expect(cau).toContain("hết lượt");
    expect(cau).not.toMatch(/HTTP|429|Quota/);
    expect(chiTiet).toContain("HTTP 429");
  });

  it("Gemini hết lượt miễn phí có nhắc billing nhưng KHÔNG phải hết tiền", () => {
    expect(loi("gemini", 429, "check your plan and billing details").cau).toContain("hết lượt");
    expect(loi("openai", 429, "insufficient_quota: check your plan and billing").cau).toContain("hết tiền");
    expect(loi("deepseek", 402, "Insufficient Balance").cau).toContain("hết tiền");
  });

  it("khoá sai thì chỉ chỗ lấy lại; khoá không lọt ra ngoài", () => {
    const { cau, chiTiet } = loi("gemini", 400, "API key not valid: AQ.Ab8RN6abcdefghijk");
    expect(cau).toContain("Khoá AI không đúng");
    expect(chiTiet).not.toContain("Ab8RN6");
  });

  it("lỗi thường giữ nguyên câu của nó", () => {
    expect(sanitizeProviderErrorMessage(new Error("Chưa có nội dung"))).toBe("Chưa có nội dung");
  });
});

describe("người chưa có website", () => {
  it("địa chỉ giữ chỗ không bao giờ hiện ra hay vào bài", () => {
    expect(chuaCoWebsite(CHUA_CO_WEBSITE)).toBe(true);
    expect(webThat(CHUA_CO_WEBSITE)).toBe("");
    expect(webThat("https://a.vn/")).toBe("https://a.vn/");
    expect(tenMienHien(CHUA_CO_WEBSITE)).toBe("Chưa có website");
    expect(moTaDoanhNghiep({ ten: "An Bình", website: CHUA_CO_WEBSITE })).not.toContain("example");
  });
});
