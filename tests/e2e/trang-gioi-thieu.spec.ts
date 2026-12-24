import { expect, test } from "@playwright/test";

test("người lạ mở địa chỉ gốc xem được ngay, không bị đẩy sang đăng nhập", async ({
  page,
  request,
}) => {
  const phanHoi = await page.goto("/");
  expect(phanHoi?.status()).toBe(200);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Gõ chủ đề, có bài viết cho website",
  );

  // Ảnh xem trước khi dán link vào Zalo, Facebook phải tải được mà không cần đăng nhập.
  const anh = await page.locator('meta[property="og:image"]').getAttribute("content");
  const { pathname, search } = new URL(anh!);
  const tep = await request.get(pathname + search);
  expect(tep.headers()["content-type"]).toBe("image/png");

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /$");
  expect(robots).toContain("Disallow: /");

  await page.getByRole("link", { name: "Viết bài đầu tiên" }).click();
  await expect(page).toHaveURL(/\/login$/);
});
