import { laKhongGianGoc } from "@/lib/workspaces/khong-gian-goc.server";
import { BaoKetQuaNoi, NoiWordpress } from "@/components/modules/noi-wordpress";
import { chuaCoWebsite, tenMienHien } from "@/domain/projects/chua-co-website";
import { notFound } from "next/navigation";
import { NotFoundError } from "@/domain/shared/app-error";
import { roleHasPermission } from "@/domain/auth/permissions";
import { requirePageIdentity } from "@/lib/auth/dal";
import { getProjectService } from "@/lib/projects/project-service.server";
import { isWordpressComOAuthConfigured } from "@/infrastructure/config/wordpress-com-environment";
import { ProjectEditForm } from "@/app/(app)/projects/[projectId]/project-edit-form";
import { LeadSheetCard } from "@/app/(app)/projects/[projectId]/lead-sheet-card";
import { DriveFolderCard } from "@/app/(app)/projects/[projectId]/drive-folder-card";
import { DungWebCard } from "@/app/(app)/projects/[projectId]/dung-web-card";
import { XoaDuAnCard } from "@/app/(app)/projects/[projectId]/xoa-du-an-card";
import { LichDangCard } from "@/app/(app)/projects/[projectId]/lich-dang-card";
import { trangThaiBangKhach } from "@/lib/integrations/lead-sheet.server";
import { trangThaiLich } from "@/lib/lich-dang/lich-dang.server";
import { getAiKeyService } from "@/lib/ai/ai-key-service.server";
import { listAiProviderStatuses } from "@/lib/ai/ai-provider-registry.server";
import { DauTrang, Trang } from "@/components/layout/trang";
import { TheDuAn } from "@/app/(app)/projects/[projectId]/the-du-an";

interface ProjectPageProps {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ wpcom?: string; noi?: string }>;
}

export default async function ProjectPage({
  params,
  searchParams,
}: ProjectPageProps) {
  const identity = await requirePageIdentity();
  const { projectId } = await params;
  const { wpcom, noi } = await searchParams;
  let project;
  try {
    project = await getProjectService().get(identity, projectId);
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  const noiWp = project.integrations.wordpress;
  const canEdit =
    project.status === "active" && roleHasPermission(identity.role, "project.update");
  // Xoá hẳn: chỉ chủ workspace, và được cả với dự án đã lưu trữ — dọn dự án thử
  // là việc hay làm nhất với nút này.
  const canDelete = roleHasPermission(identity.role, "project.delete");
  const bangKhach = canDelete ? await trangThaiBangKhach(identity, project.id) : { daLap: false };
  // Lịch đăng chạy bằng khoá AI của người bấm Lưu — hộp chọn chỉ mở những nhà
  // cung cấp người này đã có khoá.
  const khoaCuaToi = await getAiKeyService().listStatus(identity.userId);
  const nhaCungCap = listAiProviderStatuses().map((n) => {
    const k = khoaCuaToi.find((x) => x.provider === n.id && x.configured);
    return { id: n.id, label: n.label, model: k ? (k.model ?? n.model) : null };
  });
  // Đọc trạng thái lịch ở máy chủ để thẻ vẽ đúng ngay từ HTML đầu — không nở
  // ra sau khi tải làm mọi thứ bên dưới nhảy xuống.
  const lichBanDau = await trangThaiLich(identity, project.id).catch(() => undefined);

  const bieuMau = (
    <ProjectEditForm
      project={{
        id: project.id,
        name: project.name,
        website: project.website,
        location: project.location ?? "",
        industry: project.industry ?? "",
        language: project.language,
        tone: project.tone,
        status: project.status,
        competitors: project.competitors.map((competitor) => ({
          id: competitor.id,
          domain: competitor.domain,
          priority: competitor.priority,
        })),
        wordpress: project.integrations.wordpress,
      }}
      canEdit={
        project.status === "active" &&
        roleHasPermission(identity.role, "project.update")
      }
      canArchive={
        project.status === "active" &&
        roleHasPermission(identity.role, "project.delete")
      }
      wordpressComConfigured={isWordpressComOAuthConfigured()}
      wordpressComResult={wpcom}
    />
  );

  return (
    <Trang hep>
      <DauTrang
        veDau={{ href: "/projects", ten: "Website" }}
        ten={project.name}
        moTa={project.status === "archived" ? `${tenMienHien(project.website)}, đã lưu trữ` : tenMienHien(project.website)}
      />
      <TheDuAn
        // Vừa nối WordPress xong thì mở đúng thẻ có câu báo kết quả.
        macDinh={wpcom || noi ? "thong-tin" : undefined}
        phan={[
          {
            neo: "lich-dang",
            ten: "Tự viết bài",
            noiDung: (
              <LichDangCard
                projectId={project.id}
                tenDuAn={project.name}
                website={project.website}
                canEdit={canEdit && roleHasPermission(identity.role, "pipeline.run")}
                canRotate={roleHasPermission(identity.role, "workspace.secrets.manage")}
                canThuEmail={roleHasPermission(identity.role, "integration.manage") && (await laKhongGianGoc(identity.workspaceId))}
                macDinh={{
                  location: project.location ?? "Việt Nam",
                  language: project.language,
                  tone: project.tone,
                }}
                nhaCungCap={nhaCungCap}
                banDau={lichBanDau}
              />
            ),
          },
          { neo: "dung-web", ten: "Dựng web", noiDung: <DungWebCard projectId={project.id} /> },
          {
            neo: "anh-khach",
            ten: "Ảnh và khách",
            noiDung: (
              <>
                <DriveFolderCard projectId={project.id} canEdit={canEdit} />
                {/* Lập bảng khách: chỉ chủ workspace, xem chú thích trong route. */}
                <LeadSheetCard
                  projectId={project.id}
                  canEdit={canEdit && roleHasPermission(identity.role, "workspace.secrets.manage")}
                />
              </>
            ),
          },
          {
            neo: "thong-tin",
            ten: "Thông tin",
            noiDung: (
              <>
                <BaoKetQuaNoi ma={noi} />
                {canEdit ? (
                  <section className="rounded-[14px] border border-border bg-card p-5" aria-labelledby="noi-website">
                    <h2 id="noi-website" className="text-base font-semibold text-foreground">Nối website để đăng bài</h2>
                    {noiWp.status === "configured" && noiWp.url ? (
                      <>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          Đã nối <strong className="font-medium text-foreground">{tenMienHien(noiWp.url)}</strong>. Mở một bài viết là đăng được.
                        </p>
                        <details className="mt-1">
                          <summary className="mo-them flex min-h-11 w-fit cursor-pointer items-center text-sm text-muted-foreground hover:text-foreground">
                            Nối lại, hoặc đổi website
                          </summary>
                          <div className="pt-2"><NoiWordpress projectId={project.id} website={tenMienHien(noiWp.url)} /></div>
                        </details>
                      </>
                    ) : (
                      <>
                        <p className="mb-4 mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          Dành cho website dùng WordPress. Không dùng WordPress thì bỏ qua: ở mỗi bài viết có nút chép cả bài để bạn dán vào website.
                        </p>
                        <NoiWordpress projectId={project.id} website={chuaCoWebsite(project.website) ? "" : tenMienHien(project.website)} />
                      </>
                    )}
                  </section>
                ) : null}
                {bieuMau}
                {canDelete ? (
                  <XoaDuAnCard projectId={project.id} tenDuAn={project.name} coBangKhach={bangKhach.daLap} />
                ) : null}
              </>
            ),
          },
        ]}
      />
    </Trang>
  );
}
