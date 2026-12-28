import { expect, test } from "@playwright/test";

/**
 * Người mở link từ Zalo trên điện thoại (28/12/2026, một người dùng thật bị kẹt ở
 * màn Google). Cần GOOGLE_OAUTH_CLIENT_ID/SECRET, giá trị giả cũng được: không có
 * thì trang không hiện nút Google, và phép thử này không có gì để đo.
 */
const ZALO =
  "Mozilla/5.0 (Linux; Android 14; SM-X115; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36 Zalo android/24110669 ZaloTheme/light ZaloLanguage/vi";

test.beforeEach(async ({ request }) => {
  const trang = await (await request.get("/login?o-lai=1")).text();
  test.skip(!trang.includes("Vào bằng Gmail"), "Chưa cấu hình đăng nhập Google.");
});

test.describe("trong Zalo", () => {
  test.use({ userAgent: ZALO, viewport: { width: 360, height: 800 } });

  test("nút chính đưa sang Chrome, vẫn còn đường đăng nhập tại chỗ", async ({ page }) => {
    await page.goto("/login");
    const nut = page.getByRole("link", { name: "Mở bằng Chrome" });
    await expect(nut).toHaveAttribute("href", /^intent:\/\/127\.0\.0\.1:\d+\/login#Intent;scheme=https;package=com\.android\.chrome;/);
    await expect(page.getByRole("link", { name: "Vẫn đăng nhập ở đây" })).toBeVisible();

    await page.goto("/login?o-lai=1");
    await expect(page.getByRole("link", { name: "Vào bằng Gmail" })).toBeVisible();
    await expect(nut).toHaveCount(0);
  });
});

test("đi sang Google rồi quay lại thì phần gỡ rối tự mở", async ({ page }) => {
  await page.route("**/api/v1/oauth/google/start**", (tuyen) =>
    tuyen.fulfill({ contentType: "text/html", body: "<h1>Google</h1>" }),
  );
  await page.goto("/login");
  const giup = page.getByText("“Không tìm thấy tài khoản này”");
  await expect(giup).toBeHidden();
  await page.getByRole("link", { name: "Vào bằng Gmail" }).click();
  await expect(page.getByRole("heading", { name: "Google" })).toBeVisible();
  await page.goBack();
  await expect(giup).toBeVisible();
});
