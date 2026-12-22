import { KetNoiGitHub } from "@/app/(app)/settings/ket-noi-github";
import { KhungCaiDat } from "@/app/(app)/settings/khung-cai-dat";
import { OAuthConnections } from "@/app/(app)/settings/oauth-connections";
import { roleHasPermission } from "@/domain/auth/permissions";
import { requirePageIdentity } from "@/lib/auth/dal";
import { listOAuthConnectionSummaries } from "@/lib/auth/oauth.server";
import { ketNoiGitHub } from "@/lib/dung-web/github.server";

export const metadata = { title: "Kết nối" };

const CAU_XONG: Record<string, string> = {
  link_success: "Từ giờ bạn đăng nhập được bằng tài khoản Google này.",
  connect_success: "Đã nối. Máy dùng được Drive, Sheets và Search Console của bạn.",
};

export default async function TrangKetNoi({
  searchParams,
}: {
  searchParams: Promise<{ oauth?: string; oauth_error?: string }>;
}) {
  const identity = await requirePageIdentity();
  const [connections, query, github] = await Promise.all([
    listOAuthConnectionSummaries(identity),
    searchParams,
    ketNoiGitHub(identity).catch(() => null),
  ]);
  const notice = query.oauth_error
    ? {
        kind: "error" as const,
        message:
          query.oauth_error === "google_chua_tham_dinh"
            ? "Nối Google Drive, Sheets và Search Console đang chờ Google duyệt nên chưa mở cho tài khoản này."
            : `Chưa nối được, bạn thử lại giúp. Mã lỗi: ${query.oauth_error}.`,
      }
    : query.oauth && CAU_XONG[query.oauth]
      ? { kind: "success" as const, message: CAU_XONG[query.oauth] }
      : undefined;
  return (
    <KhungCaiDat mo="ket-noi">
      <OAuthConnections
        connections={connections}
        canManageIntegrations={roleHasPermission(identity.role, "integration.manage")}
        notice={notice}
      />
      <KetNoiGitHub banDau={github} canManage={roleHasPermission(identity.role, "pipeline.run")} />
    </KhungCaiDat>
  );
}
