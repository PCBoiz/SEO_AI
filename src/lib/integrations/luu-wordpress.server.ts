import "server-only";

import { getProjectService } from "@/lib/projects/project-service.server";

type NguoiGoi = Parameters<ReturnType<typeof getProjectService>["update"]>[0];

/**
 * Ghi thông tin đăng bài WordPress vào dự án, giữ nguyên mọi trường khác.
 * `update` thay cả bản ghi nên thiếu trường nào là mất trường đó.
 */
export async function luuWordpress(
  nguoiGoi: NguoiGoi,
  projectId: string,
  wordpress: { url: string; username: string; password: string },
  website?: string,
): Promise<void> {
  const dichVu = getProjectService();
  const cu = await dichVu.get(nguoiGoi, projectId);
  await dichVu.update(nguoiGoi, projectId, {
    name: cu.name,
    website: website ?? cu.website,
    location: cu.location ?? undefined,
    industry: cu.industry ?? undefined,
    language: cu.language,
    tone: cu.tone,
    competitors: cu.competitors.map((c) => ({
      domain: c.domain,
      title: c.title ?? undefined,
      notes: c.notes ?? undefined,
      priority: c.priority,
    })),
    wordpress,
  });
}
