import "server-only";
import { webThat } from "@/domain/projects/chua-co-website";

import { randomUUID } from "node:crypto";
import { assertRolePermission } from "@/domain/auth/permissions";
import { tachDanhSachChuDe } from "@/domain/lich-dang/lich-dang-thuan";
import { moTaDoanhNghiep } from "@/domain/projects/mo-ta-doanh-nghiep";
import { ValidationError } from "@/domain/shared/app-error";
import { getAiKeyService } from "@/lib/ai/ai-key-service.server";
import { listAiProviderStatuses } from "@/lib/ai/ai-provider-registry.server";
import { KHOA_MODULE_VIET_HO } from "@/lib/ai/viet-ho.server";
import type { AuthenticatedIdentity } from "@/lib/auth/dal";
import { luuCauHinhLich, trangThaiLich } from "@/lib/lich-dang/lich-dang.server";
import { runModuleJobAppNative } from "@/lib/modules/module-engine.server";
import { getModuleJobService } from "@/lib/modules/module-service.server";
import { getProjectService } from "@/lib/projects/project-service.server";

/**
 * BẬT TỰ VIẾT MỖI NGÀY BẰNG MỘT NÚT.
 *
 * Thẻ Lịch đăng đòi mười ô; mọi ô trong đó hoặc đã có trong hồ sơ dự án, hoặc
 * AI viết hộ được. Hàm này điền thay: khoá AI người dùng đã có, mô tả ghép từ hồ
 * sơ dự án, danh sách chủ đề do AI đề xuất. Người dùng sửa lại ở thẻ Lịch đăng.
 *
 * Đã từng lập lịch thì CHỈ bật lại, giữ nguyên mọi thứ họ đã điền.
 */
export async function batLichNhanh(
  identity: AuthenticatedIdentity,
  projectId: string,
): Promise<{ soChuDe: number }> {
  assertRolePermission(identity.role, "pipeline.run");
  const duAn = await getProjectService().get(identity, projectId);

  const cu = (await trangThaiLich(identity, projectId)).cauHinh;
  if (cu && (cu.chuDe.length > 0 || cu.dungSearchConsole)) {
    await luu(identity, projectId, { ...cu, bat: true });
    return { soChuDe: cu.chuDe.length };
  }

  const ai = await chonAi(identity.userId);
  const audienceBrief = moTaDoanhNghiep({
    ten: duAn.name,
    nganh: duAn.industry,
    diaDiem: duAn.location,
    website: duAn.website,
  });
  const chung = {
    location: duAn.location?.trim() || "Việt Nam",
    language: duAn.language,
    tone: duAn.tone,
  };

  const dichVu = getModuleJobService();
  const job = await dichVu.create(identity, KHOA_MODULE_VIET_HO, {
    projectId,
    idempotencyKey: randomUUID(),
    ai,
    truong: "chuDe",
    nhan: "Danh sách chủ đề bài viết",
    moTa: "Mỗi dòng một bài; lịch viết mỗi ngày một chủ đề theo thứ tự",
    loai: "danh-sach",
    boiCanh: { siteName: duAn.name, websiteUrl: webThat(duAn.website), industry: duAn.industry ?? "", audienceBrief, ...chung },
    gioiHanKyTu: 160,
    gioiHanMuc: 30,
  });
  await runModuleJobAppNative(identity.workspaceId, identity.userId, job.id);
  const xong = await dichVu.get(identity, job.id);
  const chuDe = tachDanhSachChuDe(String(xong.output?.noiDung ?? "")).filter((c) => c.length >= 3);
  if (xong.status !== "succeeded" || chuDe.length === 0) {
    throw new ValidationError(
      "LICH_NHANH_CHU_DE",
      `AI chưa đề xuất được chủ đề nên lịch chưa bật${xong.errorMessage ? `: ${xong.errorMessage}` : "."} Thử lại sau ít phút.`,
    );
  }

  await luu(identity, projectId, {
    bat: true,
    gioChay: 6,
    ai,
    chuyenMuc: "Thị trường",
    audienceBrief,
    ...chung,
    chuDe,
    dungSearchConsole: true,
  });
  return { soChuDe: chuDe.length };
}

async function luu(identity: AuthenticatedIdentity, projectId: string, cauHinh: unknown): Promise<void> {
  const kq = await luuCauHinhLich(identity, projectId, cauHinh);
  if (kq.trangThai !== "ok") throw new ValidationError("LICH_DANG_INVALID", kq.lyDo);
}

/** Khoá đã xác minh trước, rồi tới khoá chưa kiểm; khoá đang báo lỗi thì bỏ qua. */
async function chonAi(userId: string): Promise<{ provider: string; model: string }> {
  const khoa = (await getAiKeyService().listStatus(userId)).filter((k) => k.configured && k.status !== "error");
  const chon = khoa.find((k) => k.status === "active") ?? khoa[0];
  if (!chon) {
    throw new ValidationError("LICH_NHANH_CHUA_CO_KHOA", "Chưa có khoá AI dùng được. Thêm khoá ở mục Khoá AI rồi bật lại.");
  }
  const model = chon.model ?? listAiProviderStatuses().find((p) => p.id === chon.provider)?.model;
  if (!model) throw new ValidationError("LICH_NHANH_CHUA_CO_KHOA", "Chưa chọn model cho khoá AI.");
  return { provider: chon.provider, model };
}
