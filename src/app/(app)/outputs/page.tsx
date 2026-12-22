import Link from "next/link";
import { FileText } from "lucide-react";
import { TheTrang } from "@/components/layout/the-trang";
import { DauTrang, Trang } from "@/components/layout/trang";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { gomBaiViet, type BaiViet } from "@/domain/bai-viet/gom-bai";
import { getModuleDefinition } from "@/domain/modules/module-definition";
import type { ModuleJob } from "@/domain/modules/module-job";
import { tenHienThi } from "@/domain/modules/ngon-ngu-nguoi-dung";
import "@/domain/modules/registry";
import { requirePageIdentity } from "@/lib/auth/dal";
import { getModuleJobService } from "@/lib/modules/module-service.server";
import { getProjectService } from "@/lib/projects/project-service.server";
import { dinhDangLuc } from "@/lib/thoi-gian";
import { DanhSachBai } from "./danh-sach-bai";
import { OutputsBrowser, type OutputRecord } from "./outputs-browser";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bài viết" };

/**
 * BÀI VIẾT: mỗi dòng là một bài hoàn chỉnh, không phải một lượt chạy.
 *
 * Kết quả không thuộc bài nào (từ khoá, kiểm tra trang, kịch bản video…) nằm ở
 * thẻ "Kết quả khác", vẫn xem và lọc được như kho cũ.
 */
export default async function TrangBaiViet({ searchParams }: { searchParams: Promise<{ loai?: string }> }) {
  const [identity, { loai }] = await Promise.all([requirePageIdentity(), searchParams]);
  const [jobs, projects] = await Promise.all([
    getModuleJobService().listRecentActivity(identity, 200),
    getProjectService().list(identity),
  ]);
  const tenDuAn = new Map(projects.map((p) => [p.id, p.name]));

  const bai = gomBaiViet(jobs);
  const thuocBai = new Set(bai.flatMap(maCacManh));
  // Lượt đăng đã gắn với một bài thì bài tự nói; liệt kê riêng là lặp.
  const daGanDang = (j: ModuleJob) =>
    Array.isArray(j.input.upstreamJobIds) &&
    (j.moduleKey === "RIS_VHGG_PUBLISH" || j.moduleKey === "RIS_WP_PUBLISH") &&
    j.input.upstreamJobIds.some((id) => thuocBai.has(String(id)));
  const khac = jobs.filter((j) => j.status === "succeeded" && j.output && !thuocBai.has(j.id) && !daGanDang(j));

  const xemKhac = loai === "khac";
  const the = [
    { ten: "Bài hoàn chỉnh", so: bai.length, href: "/outputs", mo: !xemKhac },
    { ten: "Kết quả khác", so: khac.length, href: "/outputs?loai=khac", mo: xemKhac },
  ];

  return (
    <Trang>
      <DauTrang ten="Bài viết">
        <Link href="/bat-dau#viet-bai" className={buttonVariants({ size: "lg", className: "md:hidden" })}>
          Viết bài mới
        </Link>
      </DauTrang>

      <TheTrang nhan="Loại kết quả" the={the} />

      {xemKhac ? (
        khac.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Chưa có kết quả nào khác"
            description="Từ khoá, kiểm tra trang, kịch bản video và các việc lẻ chạy từ trang Công cụ sẽ nằm ở đây."
            action={{ label: "Mở Công cụ", href: "/cong-cu" }}
          />
        ) : (
          <OutputsBrowser
            records={khac.map((j) => banGhi(j, tenDuAn))}
            projects={projects.map((p) => ({ id: p.id, name: p.name }))}
          />
        )
      ) : bai.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Chưa có bài viết nào"
          description="Nhập một chủ đề ở Trang chủ, vài phút sau bài hoàn chỉnh sẽ nằm ở đây để bạn đọc, sửa và đăng."
          action={{ label: "Viết bài đầu tiên", href: "/bat-dau#viet-bai" }}
        />
      ) : (
        <DanhSachBai
          duAn={projects.map((p) => ({ id: p.id, ten: p.name }))}
          bai={bai.map((b) => ({
            id: b.id,
            projectId: b.projectId,
            tenDuAn: tenDuAn.get(b.projectId) ?? "Website đã xoá",
            tieuDe: b.tieuDe,
            tuKhoa: b.tuKhoa,
            luc: dinhDangLuc(b.luc),
            daGui: b.dang !== null,
          }))}
        />
      )}
    </Trang>
  );
}

function maCacManh(b: BaiViet): string[] {
  return [b.tieuDeJob, b.moDauJob, b.thanBaiJob, b.hoiDapJob].flatMap((j) => (j ? [j.id] : []));
}

function banGhi(job: ModuleJob, tenDuAn: Map<string, string>): OutputRecord {
  let outputBlocks: OutputRecord["outputBlocks"] = [];
  try {
    outputBlocks = getModuleDefinition(job.moduleKey).outputBlocks;
  } catch {
    // Module đã gỡ khỏi registry: vẫn hiện bản ghi cũ, chỉ thiếu nhãn đẹp.
  }
  return {
    id: job.id,
    moduleKey: job.moduleKey,
    moduleTitle: tenHienThi(job.moduleKey),
    projectId: job.projectId,
    projectName: tenDuAn.get(job.projectId) ?? "Website đã xoá",
    luc: dinhDangLuc(job.createdAt),
    pinned: job.pinnedAt !== null,
    outputBlocks,
    output: job.output ?? {},
  };
}
