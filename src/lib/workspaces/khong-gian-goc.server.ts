import "server-only";

import { asc } from "drizzle-orm";
import { databaseAdapter } from "@/lib/db";
import { pgWorkspaces } from "@/lib/db/postgres-schema";
import { workspaces } from "@/lib/db/schema";

/**
 * Không gian GỐC — của chủ dự án, tức không gian được tạo ĐẦU TIÊN.
 *
 * Từ khi ai có Gmail cũng đăng nhập được, mỗi người một không gian riêng. Vài
 * thứ trên máy chủ chỉ có MỘT bản cho cả hệ thống (khoá đăng bài sang
 * halongxanh360 trong `VINHOMES_INGEST_TOKEN`) và thuộc về chủ dự án — chỉ
 * không gian gốc được dùng.
 *
 * Suy ra từ dữ liệu chứ không thêm biến môi trường: thiếu biến thì hoặc mọi
 * người đều qua, hoặc chính chủ dự án bị chặn, và không có gì báo.
 */
export async function laKhongGianGoc(workspaceId: string): Promise<boolean> {
  const [dau] =
    databaseAdapter.kind === "neon"
      ? await databaseAdapter.db
          .select({ id: pgWorkspaces.id })
          .from(pgWorkspaces)
          .orderBy(asc(pgWorkspaces.createdAt), asc(pgWorkspaces.id))
          .limit(1)
      : await databaseAdapter.db
          .select({ id: workspaces.id })
          .from(workspaces)
          .orderBy(asc(workspaces.createdAt), asc(workspaces.id))
          .limit(1);
  return dau?.id === workspaceId;
}
