import { describe, expect, it } from "vitest";
import { diaChiMoNgoai, noiMo } from "@/domain/auth/trinh-duyet-nhung";

const ANDROID = "Mozilla/5.0 (Linux; Android 14; SM-X115";
const CHROME = "AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";

describe("đang mở trang ở đâu", () => {
  it("nhận ra khung web trong ứng dụng", () => {
    expect(noiMo(`${ANDROID}; wv) ${CHROME} Zalo android/24110669 ZaloTheme/light ZaloLanguage/vi`)).toEqual({ he: "android", trongApp: "Zalo" });
    expect(noiMo(`${ANDROID}; wv) ${CHROME} [FB_IAB/FB4A;FBAV/480.0.0;]`).trongApp).toBe("Facebook");
    expect(noiMo(`${ANDROID}; wv) ${CHROME}`).trongApp).toBe("ứng dụng này");
    expect(noiMo(`${IPHONE} Mobile/15E148 Zalo iOS/600 ZaloLanguage/vi`)).toEqual({ he: "ios", trongApp: "Zalo" });
  });

  it("không làm phiền trình duyệt thật, máy tính, và biểu tượng ngoài màn hình", () => {
    for (const ua of [
      `${ANDROID}) ${CHROME}`,
      `${ANDROID}) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36`,
      `${IPHONE} Version/18.1 Mobile/15E148 Safari/604.1`,
      `${IPHONE} Mobile/15E148`,
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
      "",
      null,
    ]) {
      expect(noiMo(ua).trongApp).toBeNull();
    }
  });
});

describe("địa chỉ mở ra ngoài", () => {
  it("gọi thẳng Chrome trên Android, có đường lùi khi máy không có Chrome", () => {
    expect(diaChiMoNgoai("android", "a.test", "/login")).toBe(
      "intent://a.test/login#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=https%3A%2F%2Fa.test%2Flogin%3Fo-lai%3D1;end",
    );
    expect(diaChiMoNgoai("ios", "a.test", "/login")).toBe("x-safari-https://a.test/login");
  });

  it("không ghép tên máy chủ hay đường dẫn lạ vào địa chỉ intent", () => {
    expect(diaChiMoNgoai("android", "a.test#Intent;package=xau", "/login")).toBeNull();
    expect(diaChiMoNgoai("android", "a.test", "//xau.test;end")).toBeNull();
    expect(diaChiMoNgoai("android", null, "/login")).toBeNull();
    expect(diaChiMoNgoai("khac", "a.test", "/login")).toBeNull();
  });
});
