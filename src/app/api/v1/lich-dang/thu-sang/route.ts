import { errorResponse } from "@/lib/api-response";
import { CAU_CRON_CHUA_BAT, kiemMaCron } from "@/lib/lich-dang/cron";
import { guiThuSang } from "@/lib/lich-dang/thu-sang.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

/** Cron buổi sáng (`0 0 * * *` = 07:00–07:59 giờ Việt Nam): báo bài mới qua email. */
export async function GET(request: Request): Promise<Response> {
  try {
    const kiem = kiemMaCron(request.headers.get("authorization"), process.env.CRON_SECRET);
    if (kiem !== "dung") {
      return Response.json(
        kiem === "chua-bat"
          ? { error: { code: "CRON_CHUA_BAT", message: CAU_CRON_CHUA_BAT } }
          : { error: { code: "CRON_UNAUTHORIZED", message: "Mã cron không đúng." } },
        { status: kiem === "chua-bat" ? 503 : 401, headers: { "Cache-Control": "no-store" } },
      );
    }
    return Response.json(await guiThuSang(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}
