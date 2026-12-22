import { BaoKetQuaNoi } from "@/components/modules/noi-wordpress";
import { chuaCoWebsite, tenMienHien } from "@/domain/projects/chua-co-website";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DauTrang, Trang } from "@/components/layout/trang";
import { roleHasPermission } from "@/domain/auth/permissions";
import { gomBaiViet, laManhCuaBai, MA_THAN_BAI } from "@/domain/bai-viet/gom-bai";
import { nguonSoCuaBai } from "@/domain/bai-viet/so-lieu";
import { docTieuDe } from "@/domain/bai-viet/van-ban-bai";
import type { ModuleJob } from "@/domain/modules/module-job";
import { NotFoundError } from "@/domain/shared/app-error";
import { requirePageIdentity } from "@/lib/auth/dal";
import { isVinhomesSiteConfigured } from "@/infrastructure/config/vinhomes-site-environment";
import { listSocialIntegrationStatus } from "@/lib/integrations/integration-service.server";
import { getModuleJobService } from "@/lib/modules/module-service.server";
import { getProjectService } from "@/lib/projects/project-service.server";
import { laKhongGianGoc } from "@/lib/workspaces/khong-gian-goc.server";
import { BaiChiTiet } from "./bai-chi-tiet";

export const metadata: Metadata = { title: "Đọc bài viết" };

const chu = (x: unknown): string => (typeof x === "string" ? x : "");

/** Một bài viết hoàn chỉnh: đọc, chọn tiêu đề, sửa, chép, tải, đăng. */
export default async function TrangDocBai({
  params,
  searchParams,
}: {
  params: Promise<{ jobId: string }>;
  searchParams: Promise<{ noi?: string; sua?: string }>;
}) {
  const [{ jobId }, { noi, sua }, identity] = await Promise.all([params, searchParams, requirePageIdentity()]);
  const viec = getModuleJobService();
  const lay = async (id: string): Promise<ModuleJob | null> => {
    try {
      return await viec.get(identity, id);
    } catch (loi) {
      if (loi instanceof NotFoundError) return null;
      throw loi;
    }
  };

  const than = await lay(jobId);
  if (!than || than.moduleKey !== MA_THAN_BAI || than.status !== "succeeded") notFound();

  // Bài cũ có thể đã trôi khỏi danh sách gần đây, nên các mảnh mà chính bài ghi
  // lại được đọc thẳng theo mã.
  const ghiLai = Array.isArray(than.input.upstreamJobIds) ? than.input.upstreamJobIds : [];
  const [ganDay, manh, projects] = await Promise.all([
    viec.listRecentActivity(identity, 200),
    Promise.all(ghiLai.map((id) => lay(String(id)))),
    getProjectService().list(identity),
  ]);
  const tatCa = new Map<string, ModuleJob>();
  for (const j of [...ganDay.filter((j) => laManhCuaBai(j.moduleKey)), ...manh, than]) if (j) tatCa.set(j.id, j);
  const bai = gomBaiViet([...tatCa.values()]).find((b) => b.id === jobId);
  if (!bai) notFound();

  const duAn = projects.find((p) => p.id === bai.projectId);
  const duocSua = roleHasPermission(identity.role, "pipeline.run");

  // Chỉ mời đăng qua kênh ĐÃ nối. Mời kênh chưa nối thì bấm vào mới biết hỏng.
  const kenh: ("RIS_VHGG_PUBLISH" | "RIS_WP_PUBLISH")[] = [];
  if (duAn && duAn.status === "active" && duocSua) {
    const noi = await listSocialIntegrationStatus(identity.workspaceId, duAn.id).catch(() => []);
    const trangRieng =
      noi.some((n) => n.type === "custom_site" && n.configured) ||
      (isVinhomesSiteConfigured() && (await laKhongGianGoc(identity.workspaceId)));
    if (trangRieng) kenh.push("RIS_VHGG_PUBLISH");
    if (duAn.integrations.wordpress.status === "configured") kenh.push("RIS_WP_PUBLISH");
  }

  const headlines = chu(bai.tieuDeJob?.output?.headlines);
  return (
    <Trang>
      <DauTrang
        veDau={{ href: "/outputs", ten: "Bài viết" }}
        ten={bai.tieuDe}
        moTa={`${duAn?.name ?? "Website đã xoá"}, viết ngày ${bai.luc.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}`}
      />
      <BaoKetQuaNoi ma={noi} />
      <BaiChiTiet
        // Lưu tiêu đề hay nội dung xong thì trang đọc lại từ máy chủ; khoá theo
        // lần sửa cuối để ô nhập nhận đúng bản mới.
        key={[bai.tieuDeJob, bai.moDauJob, bai.thanBaiJob, bai.hoiDapJob].map((j) => j?.updatedAt.getTime() ?? 0).join("-")}
        bai={{
          id: bai.id,
          projectId: bai.projectId,
          tieuDe: bai.tieuDe,
          cacTieuDe: docTieuDe(headlines),
          headlines,
          moDau: chu(bai.moDauJob?.output?.intro),
          thanBai: chu(bai.thanBaiJob.output?.sections),
          hoiDap: chu(bai.hoiDapJob?.output?.faq),
          maTieuDe: bai.tieuDeJob?.id ?? null,
          maMoDau: bai.moDauJob?.id ?? null,
          maHoiDap: bai.hoiDapJob?.id ?? null,
          dang: bai.dang ? { postUrl: bai.dang.postUrl, ketQua: bai.dang.ketQua, luc: bai.dang.luc.toISOString() } : null,
        }}
        ai={bai.thanBaiJob.input.ai as { provider: string; model: string }}
        kenh={kenh}
        website={!duAn || chuaCoWebsite(duAn.website) ? "" : tenMienHien(duAn.website)}
        duocNoi={duAn?.status === "active" && roleHasPermission(identity.role, "project.update")}
        duocSua={duocSua}
        nguonSo={nguonSoCuaBai(bai.thanBaiJob.input, duAn)}
        moSua={sua === "1"}
      />
    </Trang>
  );
}
