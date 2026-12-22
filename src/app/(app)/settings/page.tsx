import { redirect } from "next/navigation";
import { DoiCheDo } from "@/app/(app)/settings/doi-che-do";
import { KhungCaiDat } from "@/app/(app)/settings/khung-cai-dat";
import { WorkspaceSettingsForm } from "@/app/(app)/settings/workspace-settings-form";
import { roleHasPermission } from "@/domain/auth/permissions";
import { requirePageIdentity } from "@/lib/auth/dal";
import { layCheDo } from "@/lib/che-do-don-gian.server";
import { getWorkspaceService } from "@/lib/workspaces/workspace-service.server";

export const metadata = { title: "Cài đặt" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ oauth?: string; oauth_error?: string }>;
}) {
  // Google trả người dùng về đây sau khi cấp quyền; câu báo kết quả nằm ở thẻ
  // Kết nối, nên chuyển tiếp thay vì để họ tự đi tìm.
  const { oauth, oauth_error } = await searchParams;
  if (typeof oauth_error === "string") redirect(`/settings/ket-noi?oauth_error=${encodeURIComponent(oauth_error)}`);
  if (typeof oauth === "string") redirect(`/settings/ket-noi?oauth=${encodeURIComponent(oauth)}`);

  const identity = await requirePageIdentity();
  const [workspace, cheDo] = await Promise.all([getWorkspaceService().get(identity), layCheDo()]);
  return (
    <KhungCaiDat mo="chung">
      <DoiCheDo cheDo={cheDo} />
      <WorkspaceSettingsForm
        workspace={{ id: workspace.id, name: workspace.name, slug: workspace.slug, members: workspace.members }}
        canEdit={roleHasPermission(identity.role, "workspace.update")}
      />
    </KhungCaiDat>
  );
}
