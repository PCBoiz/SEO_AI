import { AppError } from "@/domain/shared/app-error";
import { errorResponse } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth/dal";
import { guiThuMau } from "@/lib/lich-dang/thu-sang.server";
import { getProjectService } from "@/lib/projects/project-service.server";
import { laKhongGianGoc } from "@/lib/workspaces/khong-gian-goc.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Gửi thư mẫu cho chính người bấm. Chỉ không gian của chủ dự án: hộp thư gửi là
 * của chủ dự án và chỉ có vài trăm lượt mỗi ngày.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ projectId: string }> }): Promise<Response> {
  try {
    const identity = await requirePermission("integration.manage");
    const { projectId } = await params;
    await getProjectService().get(identity, projectId);
    if (!(await laKhongGianGoc(identity.workspaceId))) {
      throw new AppError("GUI_THU_MAU_KHONG_DUOC", "Chỉ chủ hệ thống gửi được thư mẫu.", { status: 403 });
    }
    const kq = await guiThuMau(identity.userId, projectId);
    if (!kq.ok) throw new AppError("GUI_THU_MAU_HONG", kq.lyDo, { status: 502 });
    return Response.json({ toi: kq.toi }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}
