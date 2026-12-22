import { BaoKetQuaNoi } from "@/components/modules/noi-wordpress";
import { tenMienHien } from "@/domain/projects/chua-co-website";
import Link from "next/link";
import { ChevronRight, Globe } from "lucide-react";
import { DauTrang, Trang } from "@/components/layout/trang";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { roleHasPermission } from "@/domain/auth/permissions";
import { tomTatLich } from "@/domain/lich-dang/tom-tat";
import { requirePageIdentity } from "@/lib/auth/dal";
import { trangThaiLich } from "@/lib/lich-dang/lich-dang.server";
import { getProjectService } from "@/lib/projects/project-service.server";

export const metadata = { title: "Website" };

/** Danh sách website. Mỗi dòng trả lời ngay: máy có đang tự viết cho nó không. */
export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ noi?: string }> }) {
  const { noi } = await searchParams;
  const identity = await requirePageIdentity();
  const projects = await getProjectService().list(identity);
  const canCreate = roleHasPermission(identity.role, "project.create");
  const bayGio = new Date();
  const lich = new Map(
    await Promise.all(
      projects
        .filter((p) => p.status === "active")
        // Mỗi website vài truy vấn, nên chặn ở 12; phần còn lại chỉ thiếu dòng lịch.
        .slice(0, 12)
        .map(async (p) => {
          const tt = await trangThaiLich(identity, p.id).catch(() => null);
          return [p.id, tt ? tomTatLich(tt, bayGio) : null] as const;
        }),
    ),
  );

  return (
    <Trang>
      <DauTrang ten="Website">
        {canCreate ? (
          <Link href="/projects/new" className={buttonVariants({ size: "lg" })}>
            Thêm website
          </Link>
        ) : (
          <Badge variant="outline">Quyền chỉ xem</Badge>
        )}
      </DauTrang>
      <BaoKetQuaNoi ma={noi} />

      {projects.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="Chưa có website nào"
          description={
            canCreate
              ? "Thêm website của bạn để máy biết viết cho ai, ở đâu, giọng thế nào."
              : "Chủ sở hữu hoặc biên tập viên là người thêm website đầu tiên."
          }
          action={canCreate ? { label: "Thêm website", href: "/projects/new" } : undefined}
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {projects.map((project) => {
            const tt = lich.get(project.id);
            const chiTiet = [project.industry, project.location].filter(Boolean).join(", ");
            return (
              <li key={project.id} data-testid="project-card" className="flex min-w-0 flex-col rounded-[14px] border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-foreground">{project.name}</h2>
                    <p className="truncate text-sm text-muted-foreground">{tenMienHien(project.website)}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                    {project.integrations.wordpress.status === "configured" ? <Badge variant="outline">WordPress</Badge> : null}
                    {project.status === "archived" ? <Badge variant="outline">Đã lưu trữ</Badge> : null}
                  </div>
                </div>
                {tt ? <p className="mt-3 text-sm leading-relaxed text-foreground">{tt.cau}</p> : null}
                {chiTiet ? <p className="mt-3 text-sm text-muted-foreground">{chiTiet}</p> : null}
                {project.competitors.length > 0 ? (
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    Đối thủ: {project.competitors.slice(0, 3).map((c) => c.domain).join(", ")}
                    {project.competitors.length > 3 ? ` và ${project.competitors.length - 3} nơi khác` : ""}
                  </p>
                ) : null}
                <Link
                  href={`/projects/${project.id}`}
                  aria-label={`Mở ${project.name}`}
                  className={buttonVariants({ variant: "outline", className: "mt-5 self-start" })}
                >
                  Mở website <ChevronRight className="h-4 w-4" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Trang>
  );
}
