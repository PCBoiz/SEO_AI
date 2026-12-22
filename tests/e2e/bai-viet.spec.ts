import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import Database from "better-sqlite3";
import { expect, test, type Page } from "@playwright/test";

/**
 * Trang Bài viết: bốn job rời (tiêu đề, mở đầu, thân bài, hỏi đáp) phải hiện
 * thành MỘT bài; sửa và đổi tiêu đề xong thì tải lại vẫn còn.
 *
 * Job ghi thẳng vào CSDL e2e vì sinh thật cần khoá AI. Dọn sạch khi xong.
 */

const DU_AN = "project_local_demo";
const NGUOI = "user_local_owner";
const TU_KHOA = "Trám răng e2e";
const TIEU_DE_1 = "Trám răng sâu giữ được bao lâu thì phải làm lại?";
const TIEU_DE_2 = "Trám răng hay bọc sứ: chọn cách nào cho đúng";

function moCsdl(): Database.Database {
  return new Database(path.resolve(".data", "e2e.db"));
}

function ghiBai(): string[] {
  const db = moCsdl();
  try {
    const them = db.prepare(
      `insert into module_jobs
        (id, workspace_id, user_id, project_id, module_key, idempotency_key, status, input_payload, output_payload, created_at, updated_at)
       values (?, 'workspace_local', ?, ?, ?, ?, 'succeeded', ?, ?, ?, ?)`,
    );
    const ma: string[] = [];
    const ghi = (khoa: string, ra: Record<string, string>): void => {
      const id = randomUUID();
      const luc = Date.now() + ma.length;
      const vao = {
        projectId: DU_AN,
        idempotencyKey: id,
        ai: { provider: "deepseek", model: "deepseek-chat" },
        primaryKeyword: TU_KHOA,
        upstreamJobIds: [...ma],
      };
      them.run(id, NGUOI, DU_AN, khoa, id, JSON.stringify(vao), JSON.stringify({ contractVersion: "1.0", ...ra }), luc, luc);
      ma.push(id);
    };
    ghi("RIS_CONTENT_HEADLINE", { headlines: `1. **${TIEU_DE_1}** – tìm hiểu\n2. **${TIEU_DE_2}** – so sánh` });
    ghi("RIS_CONTENT_INTRO", { intro: "Miếng trám tốt thường dùng được nhiều năm nếu giữ vệ sinh đều." });
    ghi("RIS_CONTENT_SECTIONS", { sections: "## Khi nào cần trám lại\nKhi miếng trám nứt, hở viền hoặc ê buốt kéo dài." });
    ghi("RIS_GEO_SCHEMA", { faq: "Hỏi: Trám răng có đau không?\nĐáp: Thường chỉ ê nhẹ trong ngày.", jsonLd: "{}" });
    return ma;
  } finally {
    db.close();
  }
}

function xoaBai(ma: string[]): void {
  const db = moCsdl();
  try {
    const xoa = db.prepare("delete from module_jobs where id = ?");
    for (const id of ma) xoa.run(id);
  } finally {
    db.close();
  }
}

async function dangNhap(page: Page): Promise<void> {
  const nguon = await readFile(path.resolve(".data", "e2e-credentials.json"), "utf8");
  const { accounts } = JSON.parse(nguon) as { accounts: Array<{ email: string; password: string; role: string }> };
  const chu = accounts.find((a) => a.role === "owner");
  if (!chu) throw new Error("Missing owner seed account.");
  await page.goto("/login");
  await page.getByLabel("Email").fill(chu.email);
  await page.getByLabel("Mật khẩu").fill(chu.password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/bat-dau$/);
}

test("bốn kết quả rời hiện thành một bài; đổi tiêu đề và sửa thân bài đều được giữ lại", async ({ page }) => {
  const ma = ghiBai();
  try {
    await dangNhap(page);
    await page.goto("/outputs");
    const dong = page.getByRole("link", { name: new RegExp(TIEU_DE_1.slice(0, 20)) });
    await expect(dong).toHaveCount(1);
    await dong.click();

    await expect(page).toHaveURL(new RegExp(`/outputs/${ma[2]}$`));
    await expect(page.getByRole("heading", { level: 1, name: TIEU_DE_1 })).toBeVisible();
    const bai = page.getByRole("article");
    await expect(bai).toContainText("Miếng trám tốt");
    await expect(bai.getByRole("heading", { name: "Khi nào cần trám lại" })).toBeVisible();
    await expect(bai).toContainText("Trám răng có đau không?");

    await page.getByText("Đổi tiêu đề (2 gợi ý)").click();
    await page.getByRole("button", { name: TIEU_DE_2 }).click();
    await expect(page.getByRole("heading", { level: 1, name: TIEU_DE_2 })).toBeVisible();

    await page.getByRole("button", { name: "Sửa bài" }).click();
    await page.getByLabel(/^Thân bài/).fill("## Khi nào cần trám lại\nCâu này vừa được sửa tay.");
    await page.getByRole("button", { name: "Lưu bài" }).click();
    await expect(page.getByRole("article")).toContainText("Câu này vừa được sửa tay.");

    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: TIEU_DE_2 })).toBeVisible();
    await expect(page.getByRole("article")).toContainText("Câu này vừa được sửa tay.");
  } finally {
    xoaBai(ma);
  }
});

test("số liệu được tô để soát, dấu đã soát giữ lại; đường dẫn từ email vào đúng bài sau khi đăng nhập", async ({ page }) => {
  const ma = ghiBai();
  const db = moCsdl();
  db.prepare("update module_jobs set output_payload = ? where id = ?").run(
    JSON.stringify({ contractVersion: "1.0", sections: "## Chi phí\nGiá từ **2 triệu đồng**, bảo hành 5 năm, xong trong tháng 8/2026." }),
    ma[2],
  );
  db.close();
  try {
    // Chưa đăng nhập, bấm nút trong email.
    await page.goto(`/api/v1/mo?toi=${encodeURIComponent(`/outputs/${ma[2]}`)}`);
    await expect(page).toHaveURL(/\/login$/);
    const nguon = await readFile(path.resolve(".data", "e2e-credentials.json"), "utf8");
    const chu = (JSON.parse(nguon) as { accounts: { email: string; password: string; role: string }[] }).accounts.find((a) => a.role === "owner")!;
    await page.getByLabel("Email").fill(chu.email);
    await page.getByLabel("Mật khẩu").fill(chu.password);
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(page).toHaveURL(new RegExp(`/outputs/${ma[2]}$`));

    const bai = page.getByRole("article");
    await expect(page.getByText("Còn 3 chỗ cần soát")).toBeVisible();
    await page.getByRole("button", { name: "Xem chỗ tiếp theo" }).click();
    await expect(bai.getByRole("button", { name: "2 triệu đồng" })).toBeFocused();
    await bai.getByRole("button", { name: "2 triệu đồng" }).click();
    await expect(page.getByText("Còn 2 chỗ cần soát")).toBeVisible();
    await page.getByRole("button", { name: "Xem chỗ tiếp theo" }).click();
    await expect(bai.getByRole("button", { name: "5 năm" })).toBeFocused();

    await page.reload();
    await expect(page.getByText("Còn 2 chỗ cần soát")).toBeVisible();
    await page.getByRole("button", { name: "Đúng hết rồi" }).click();
    await expect(page.getByText("Đã soát hết 3 chỗ")).toBeVisible();

    await page.goto(`/api/v1/mo?toi=${encodeURIComponent(`/outputs/${ma[2]}?sua=1`)}`);
    await expect(page.getByLabel(/^Thân bài/)).toBeVisible();
    await page.goto(`/api/v1/mo?toi=${encodeURIComponent("https://evil.example")}`);
    await expect(page).toHaveURL(/\/bat-dau$/);
  } finally {
    xoaBai(ma);
  }
});
