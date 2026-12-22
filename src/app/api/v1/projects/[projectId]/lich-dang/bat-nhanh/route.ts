import { errorResponse } from "@/lib/api-response";
import { requirePermission } from "@/lib/auth/dal";
import { batLichNhanh } from "@/lib/lich-dang/bat-nhanh.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

/** Bật lịch tự viết mỗi ngày bằng một nút — xem `bat-nhanh.server.ts`. */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> },
): Promise<Response> {
  try {
    const identity = await requirePermission("pipeline.run");
    const { projectId } = await params;
    return Response.json(await batLichNhanh(identity, projectId), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}
