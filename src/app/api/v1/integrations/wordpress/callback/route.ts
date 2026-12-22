import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { chuaCoWebsite } from "@/domain/projects/chua-co-website";
import { logger } from "@/infrastructure/observability/logger";
import { requirePermission } from "@/lib/auth/dal";
import { luuWordpress } from "@/lib/integrations/luu-wordpress.server";
import type { KetQuaNoiWp } from "@/lib/integrations/ket-qua-noi-wp";
import { COOKIE_NOI_WP, docTrangThaiNoiWp, gocNguoiDung, thuTaiKhoanWp } from "@/lib/integrations/wordpress-mot-cham";
import { getProjectService } from "@/lib/projects/project-service.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Bước 2: WordPress trả người dùng về kèm tên và mật khẩu ứng dụng TRÊN ĐỊA CHỈ
 * (WordPress quy định vậy). Đọc xong chuyển hướng ngay để địa chỉ đó không nằm
 * lại trên thanh trình duyệt; không ghi chúng vào log hay thông báo.
 */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const goc = gocNguoiDung(request);
  const kho = await cookies();
  const trangThai = docTrangThaiNoiWp(kho.get(COOKIE_NOI_WP)?.value);
  const quayVe = (vi: KetQuaNoiWp): NextResponse => {
    const dich = new URL(trangThai?.ve ?? "/projects", goc);
    dich.searchParams.set("noi", vi);
    const response = NextResponse.redirect(dich, 302);
    response.cookies.delete(COOKIE_NOI_WP);
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  };

  // So mã trước mọi việc khác: thiếu bước này thì người lạ gửi một đường dẫn là
  // gắn được website CỦA HỌ vào dự án của người bấm.
  if (!trangThai || url.searchParams.get("state") !== trangThai.nonce) return quayVe("het_han");
  if (url.searchParams.get("success") === "false") return quayVe("tu_choi");
  const ten = url.searchParams.get("user_login")?.trim();
  const matKhau = url.searchParams.get("password")?.trim();
  if (!ten || !matKhau) return quayVe("loi");

  try {
    const identity = await requirePermission("project.update");
    const duAn = await getProjectService().get(identity, trangThai.projectId);
    const thu = await thuTaiKhoanWp(trangThai.goc, ten, matKhau);
    if (thu !== "xong") return quayVe(thu);
    await luuWordpress(
      identity,
      duAn.id,
      { url: trangThai.goc, username: ten, password: matKhau },
      chuaCoWebsite(duAn.website) ? trangThai.goc : undefined,
    );
    return quayVe("xong");
  } catch (error) {
    logger.error(
      { projectId: trangThai.projectId, err: error instanceof Error ? error.message : "unknown" },
      "noi wordpress mot cham that bai",
    );
    return quayVe("loi");
  }
}
