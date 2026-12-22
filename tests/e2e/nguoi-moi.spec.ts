import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";
import Database from "better-sqlite3";

/**
 * NGƯỜI VỪA ĐĂNG KÝ đi từ trang trắng tới chỗ bật tự viết, không rời trang Bắt
 * đầu. Tài khoản tạo thẳng trong CSDL e2e vì không đăng nhập Google thật được;
 * đường mở tài khoản có phép thử riêng (`tests/integration/tu-dang-ky.test.ts`).
 * Hai chỗ gọi tới hãng AI được chặn lại: khoá ở đây là khoá giả.
 */
async function taoNguoiMoi(): Promise<{ email: string; password: string }> {
  const nguon = JSON.parse(await readFile(path.resolve(".data", "e2e-credentials.json"), "utf8")) as {
    accounts: { email: string; password: string; role: string }[];
  };
  const chu = nguon.accounts.find((a) => a.role === "owner")!;
  const db = new Database(path.resolve(".data", "e2e.db"));
  try {
    const { password_hash: hash } = db.prepare("select password_hash from users where email = ?").get(chu.email) as { password_hash: string };
    const [u, w] = [randomUUID(), randomUUID()];
    const email = `moi-${u.slice(0, 8)}@example.test`;
    const luc = Date.now();
    db.prepare("insert into users (id, email, display_name, password_hash, status, created_at, updated_at) values (?, ?, 'Người mới', ?, 'active', ?, ?)").run(u, email, hash, luc, luc);
    db.prepare("insert into workspaces (id, name, slug, created_at, updated_at) values (?, 'Không gian của Người mới', ?, ?, ?)").run(w, `kg-${w.slice(0, 12)}`, luc, luc);
    db.prepare("insert into workspace_members (workspace_id, user_id, role, created_at, updated_at) values (?, ?, 'owner', ?, ?)").run(w, u, luc, luc);
    return { email, password: chu.password };
  } finally {
    db.close();
  }
}

test("người mới: hai bước ngay tại trang Bắt đầu rồi bật tự viết mỗi ngày", async ({ page }) => {
  const moi = await taoNguoiMoi();
  await page.route("**/api/v1/ai/keys/verify", (r) => r.fulfill({ json: { verified: true, model: "gemini-3.6-flash" } }));
  let batNhanh = 0;
  await page.route("**/lich-dang/bat-nhanh", (r) => {
    batNhanh += 1;
    return r.fulfill({ json: { soChuDe: 8 } });
  });
  await page.route("**/lich-dang/chay-ngay", (r) => r.fulfill({ json: { trangThai: "da-tao", buoc: 0 } }));

  await page.goto("/login");
  await page.getByLabel("Email").fill(moi.email);
  await page.getByLabel("Mật khẩu").fill(moi.password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/bat-dau$/);
  await expect(page.getByRole("heading", { name: "Hai bước là dùng được" })).toBeVisible();
  if (process.env.ANH_DIR) await page.screenshot({ path: `${process.env.ANH_DIR}/1-moi-vao.png`, fullPage: true });

  // Không thấy dự án của ai khác.
  await expect(page.getByText("Hôm nay máy đã làm gì")).toHaveCount(0);

  await page.getByLabel("Tên doanh nghiệp").fill("Nha khoa An Bình");
  await page.getByLabel("Địa chỉ website").fill("nhakhoaanbinh.example");
  await page.getByLabel("Bạn làm nghề gì, ở đâu?").fill("phòng khám nha khoa tại Hạ Long");
  await page.getByRole("button", { name: "Lưu website" }).click();
  await expect(page.getByText("Hôm nay máy đã làm gì")).toBeVisible();
  // Chưa có khoá thì chưa mời bật lịch.
  await expect(page.getByRole("button", { name: "Bật tự viết mỗi ngày" })).toHaveCount(0);

  await page.getByLabel("Dán khoá vào đây").fill("sk-khoa-khong-ro-hang-nao");
  await expect(page.getByLabel("Khoá này của hãng nào?")).toBeVisible();
  await page.getByLabel("Dán khoá vào đây").fill("AIzaKhoaGiaChoPhepThu");
  await page.getByRole("button", { name: /Lưu khoá .*Gemini/ }).click();
  await expect(page.getByRole("heading", { name: "Hai bước là dùng được" })).toHaveCount(0);
  if (process.env.ANH_DIR) await page.screenshot({ path: `${process.env.ANH_DIR}/2-san-sang.png`, fullPage: true });

  await page.getByRole("button", { name: "Bật tự viết mỗi ngày" }).click();
  await expect.poll(() => batNhanh).toBe(1);

  // Danh sách dự án chỉ có đúng dự án của mình.
  const duAn = (await (await page.request.get("/api/v1/projects")).json()) as { projects: { name: string }[] };
  expect(duAn.projects.map((p) => p.name)).toEqual(["Nha khoa An Bình"]);
});
