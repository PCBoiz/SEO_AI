import "server-only";

import { and, count, eq, gte } from "drizzle-orm";
import { HAN_MUC, MOT_NGAY_MS, kiemHanMuc } from "@/domain/auth/han-muc";
import { databaseAdapter } from "@/lib/db";
import { pgModuleJobs, pgProjects, pgTinNhanTroChuyen, pgTroChuyen } from "@/lib/db/postgres-schema";
import { moduleJobs, projects, tinNhanTroChuyen, troChuyen } from "@/lib/db/schema";
import { laKhongGianGoc } from "@/lib/workspaces/khong-gian-goc.server";

/**
 * Đếm trong CƠ SỞ DỮ LIỆU, không đếm trong bộ nhớ: trên Vercel mỗi yêu cầu có
 * thể rơi vào một máy khác, sổ đếm trong bộ nhớ gần như vô tác dụng (xem ghi
 * chú ở `chan-do-mat-khau.ts`).
 */
const motNgayTruoc = () => new Date(Date.now() - MOT_NGAY_MS);

export async function kiemHanMucBuoc(workspaceId: string): Promise<void> {
  if (await laKhongGianGoc(workspaceId)) return;
  const tu = motNgayTruoc();
  const [dong] =
    databaseAdapter.kind === "neon"
      ? await databaseAdapter.db
          .select({ so: count() })
          .from(pgModuleJobs)
          .where(and(eq(pgModuleJobs.workspaceId, workspaceId), gte(pgModuleJobs.createdAt, tu)))
      : await databaseAdapter.db
          .select({ so: count() })
          .from(moduleJobs)
          .where(and(eq(moduleJobs.workspaceId, workspaceId), gte(moduleJobs.createdAt, tu)));
  kiemHanMuc(
    dong?.so ?? 0,
    HAN_MUC.buocMoiNgay,
    `Bạn đã chạy ${HAN_MUC.buocMoiNgay} bước trong 24 giờ qua — mức tối đa của một tài khoản. Vui lòng quay lại sau.`,
  );
}

export async function kiemHanMucTinNhan(workspaceId: string): Promise<void> {
  if (await laKhongGianGoc(workspaceId)) return;
  const tu = motNgayTruoc();
  const [dong] =
    databaseAdapter.kind === "neon"
      ? await databaseAdapter.db
          .select({ so: count() })
          .from(pgTinNhanTroChuyen)
          .innerJoin(pgTroChuyen, eq(pgTroChuyen.id, pgTinNhanTroChuyen.troChuyenId))
          .where(and(eq(pgTroChuyen.workspaceId, workspaceId), gte(pgTinNhanTroChuyen.createdAt, tu)))
      : await databaseAdapter.db
          .select({ so: count() })
          .from(tinNhanTroChuyen)
          .innerJoin(troChuyen, eq(troChuyen.id, tinNhanTroChuyen.troChuyenId))
          .where(and(eq(troChuyen.workspaceId, workspaceId), gte(tinNhanTroChuyen.createdAt, tu)));
  // Bảng giữ cả câu hỏi lẫn câu trả lời.
  kiemHanMuc(
    Math.floor((dong?.so ?? 0) / 2),
    HAN_MUC.tinNhanMoiNgay,
    `Bạn đã gửi ${HAN_MUC.tinNhanMoiNgay} tin trong 24 giờ qua — mức tối đa của một tài khoản. Vui lòng quay lại sau.`,
  );
}

export async function kiemHanMucDuAn(workspaceId: string): Promise<void> {
  if (await laKhongGianGoc(workspaceId)) return;
  const [dong] =
    databaseAdapter.kind === "neon"
      ? await databaseAdapter.db.select({ so: count() }).from(pgProjects).where(eq(pgProjects.workspaceId, workspaceId))
      : await databaseAdapter.db.select({ so: count() }).from(projects).where(eq(projects.workspaceId, workspaceId));
  kiemHanMuc(
    dong?.so ?? 0,
    HAN_MUC.duAn,
    `Mỗi tài khoản có tối đa ${HAN_MUC.duAn} dự án. Xoá bớt một dự án cũ rồi tạo lại.`,
  );
}
