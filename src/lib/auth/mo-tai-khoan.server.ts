import "server-only";

import { randomBytes, randomUUID } from "node:crypto";
import { count, eq, gte } from "drizzle-orm";
import { HAN_MUC, MOT_NGAY_MS } from "@/domain/auth/han-muc";
import { AppError } from "@/domain/shared/app-error";
import { hashPassword } from "@/infrastructure/auth/password";
import { databaseAdapter } from "@/lib/db";
import { pgAuthAccounts, pgUsers, pgWorkspaceMembers, pgWorkspaces } from "@/lib/db/postgres-schema";
import { authAccounts, users, workspaceMembers, workspaces } from "@/lib/db/schema";

/**
 * MỞ TÀI KHOẢN CHO NGƯỜI ĐĂNG NHẬP GOOGLE LẦN ĐẦU (22/12/2026, chủ dự án chốt
 * "ai cũng đăng nhập được").
 *
 * Mỗi người một KHÔNG GIAN RIÊNG, và là chủ của đúng không gian đó. Không bao
 * giờ gắn người mới vào không gian đang có: ở đó có khoá API, token mạng xã
 * hội và quyền đăng bài lên trang thương mại đang chạy thật. Muốn mời ai vào
 * làm chung thì vẫn dùng `scripts/nguoi-dung.ts them`.
 *
 * Đóng đăng ký mới mà không phải sửa mã: đặt `DANG_KY_MOI=dong` rồi triển khai
 * lại. Người đã có tài khoản vẫn vào bình thường.
 *
 * Email tới đây đã được Google xác minh (`verifyIdentityToken`).
 */
export async function moTaiKhoanGoogle(hoSo: {
  subject: string;
  email: string;
  displayName?: string;
}): Promise<{ accountId: string; userId: string }> {
  if (process.env.DANG_KY_MOI?.trim().toLowerCase() === "dong") {
    throw new AppError("DANG_KY_DONG", "Hiện chưa nhận tài khoản mới.", { status: 403 });
  }

  const now = new Date();
  if ((await demTaiKhoanMoi(new Date(now.getTime() - MOT_NGAY_MS))) >= HAN_MUC.taiKhoanMoiMoiNgay) {
    throw new AppError("DANG_KY_QUA_TAI", "Hôm nay có quá nhiều tài khoản mới. Vui lòng thử lại ngày mai.", { status: 429 });
  }

  const ten = (hoSo.displayName?.trim() || hoSo.email.split("@")[0]!).slice(0, 80);
  const ma = randomUUID();
  const userId = `user_${ma}`;
  const workspaceId = `workspace_${ma}`;
  const accountId = randomUUID();
  const moc = { createdAt: now, updatedAt: now };

  const nguoi = {
    id: userId,
    email: hoSo.email,
    displayName: ten,
    // Mật khẩu ngẫu nhiên không ai biết: cột không cho rỗng, còn người này chỉ
    // vào bằng Google.
    passwordHash: await hashPassword(`${randomBytes(48).toString("base64url")}!Aa1`),
    status: "active" as const,
    ...moc,
  };
  const khongGian = {
    id: workspaceId,
    name: `Không gian của ${ten}`,
    slug: `khong-gian-${ma}`,
    ...moc,
  };
  const thanhVien = { workspaceId, userId, role: "owner" as const, ...moc };
  const lienKet = {
    id: accountId,
    userId,
    provider: "google" as const,
    providerSubject: hoSo.subject,
    providerEmail: hoSo.email,
    ...moc,
  };

  // Cả bốn dòng cùng vào hoặc cùng không: người dùng thiếu không gian thì đăng
  // nhập được mà bị đẩy về /login mãi, trông y hệt lỗi. Hai cú bấm gần nhau thì
  // khoá duy nhất trên email làm cú sau hỏng trọn — bên gọi tra lại là thấy.
  if (databaseAdapter.kind === "neon") {
    const db = databaseAdapter.db;
    await db.batch([
      db.insert(pgUsers).values(nguoi),
      db.insert(pgWorkspaces).values(khongGian),
      db.insert(pgWorkspaceMembers).values(thanhVien),
      db.insert(pgAuthAccounts).values(lienKet),
    ]);
  } else {
    databaseAdapter.db.transaction((tx) => {
      tx.insert(users).values(nguoi).run();
      tx.insert(workspaces).values(khongGian).run();
      tx.insert(workspaceMembers).values(thanhVien).run();
      tx.insert(authAccounts).values(lienKet).run();
    });
  }
  return { accountId, userId };
}

async function demTaiKhoanMoi(tu: Date): Promise<number> {
  const [dong] =
    databaseAdapter.kind === "neon"
      ? await databaseAdapter.db.select({ so: count() }).from(pgUsers).where(gte(pgUsers.createdAt, tu))
      : await databaseAdapter.db.select({ so: count() }).from(users).where(gte(users.createdAt, tu));
  return dong?.so ?? 0;
}

/** Người dùng theo email — kể cả đang bị khoá, để không mở tài khoản thứ hai cho họ. */
export async function timNguoiTheoEmail(email: string): Promise<{ id: string; status: "active" | "disabled" } | undefined> {
  const [nguoi] =
    databaseAdapter.kind === "neon"
      ? await databaseAdapter.db
          .select({ id: pgUsers.id, status: pgUsers.status })
          .from(pgUsers)
          .where(eq(pgUsers.email, email))
          .limit(1)
      : await databaseAdapter.db
          .select({ id: users.id, status: users.status })
          .from(users)
          .where(eq(users.email, email))
          .limit(1);
  return nguoi;
}
