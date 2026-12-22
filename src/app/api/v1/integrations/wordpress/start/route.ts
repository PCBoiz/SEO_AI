import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { themHttps } from "@/domain/ai/doan-nha-cung-cap";
import { webThat } from "@/domain/projects/chua-co-website";
import { ValidationError } from "@/domain/shared/app-error";
import { isWordpressComOAuthConfigured } from "@/infrastructure/config/wordpress-com-environment";
import { errorResponse } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth/dal";
import { stateCookieOptions } from "@/lib/integrations/wordpress-com-oauth";
import { COOKIE_NOI_WP, gocNguoiDung, timManChapThuan, trangQuayVe, type TrangThaiNoiWp } from "@/lib/integrations/wordpress-mot-cham";
import { getProjectService } from "@/lib/projects/project-service.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Bước 1: tìm màn chấp thuận của website rồi đưa người dùng tới đó. */
export async function GET(request: Request): Promise<Response> {
  try {
    const identity = await requirePermission("project.update");
    const url = new URL(request.url);
    const goc = gocNguoiDung(request);
    const projectId = url.searchParams.get("projectId")?.trim();
    if (!projectId) throw new ValidationError("PROJECT_ID_REQUIRED", "Thiếu website cần nối.");
    const duAn = await getProjectService().get(identity, projectId);
    const ve = trangQuayVe(url.searchParams.get("ve"), projectId);
    const quayVe = (vi: string): NextResponse => {
      const dich = new URL(ve, goc);
      dich.searchParams.set("noi", vi);
      return NextResponse.redirect(dich, 302);
    };

    const dia = themHttps(url.searchParams.get("dia") ?? "") || webThat(duAn.website);
    if (!dia || !URL.canParse(dia)) return quayVe("khong_mo_duoc");

    // Site gói miễn phí ở WordPress.com không có màn chấp thuận này, chúng đi
    // đường OAuth riêng.
    if (new URL(dia).hostname.endsWith(".wordpress.com") && isWordpressComOAuthConfigured()) {
      const wpcom = new URL("/api/v1/integrations/wordpress-com/start", goc);
      wpcom.searchParams.set("projectId", projectId);
      return NextResponse.redirect(wpcom, 302);
    }

    const tim = await timManChapThuan(dia);
    if (!tim.ok) return quayVe(tim.vi);

    const trangThai: TrangThaiNoiWp = { nonce: randomUUID(), projectId, goc: tim.goc, ve };
    const callback = new URL("/api/v1/integrations/wordpress/callback", goc);
    callback.searchParams.set("state", trangThai.nonce);
    const tuChoi = new URL(callback);
    tuChoi.searchParams.set("success", "false");
    const man = new URL(tim.man);
    man.searchParams.set("app_name", "Antigravity");
    man.searchParams.set("success_url", callback.toString());
    man.searchParams.set("reject_url", tuChoi.toString());

    const response = NextResponse.redirect(man, 302);
    response.cookies.set(COOKIE_NOI_WP, JSON.stringify(trangThai), stateCookieOptions());
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
