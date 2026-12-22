import Link from "next/link";
import { KeyRound, Link2, ShieldCheck } from "lucide-react";
import type { OAuthConnectionSummary } from "@/domain/auth/oauth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const providerLabels = {
  google: "Google",
  make: "Make.com",
} as const;

export function OAuthConnections({
  connections,
  canManageIntegrations,
  notice,
}: {
  connections: OAuthConnectionSummary[];
  canManageIntegrations: boolean;
  notice?: { kind: "success" | "error"; message: string };
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="h-4 w-4" aria-hidden /> Google
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Nối để máy lấy ảnh từ Drive, ghi khách vào Sheets và đọc Search Console.
          Bạn chỉ cấp quyền khi bấm nút, và gỡ được trong tài khoản Google.
        </p>
        {notice && (
          <p
            role={notice.kind === "error" ? "alert" : "status"}
            className={
              notice.kind === "error"
                ? "rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-[13px] text-destructive"
                : "rounded-lg border border-success/30 bg-success/10 p-3 text-[13px] text-success"
            }
          >
            {notice.message}
          </p>
        )}
        <div className="grid gap-3">
          {connections
            .filter((connection) => connection.provider !== "make")
            .map((connection) => {
            const thieuQuyen = connection.quyenConThieu.length > 0;
            return (
            <div
              key={connection.provider}
              className="flex flex-col gap-3 rounded-lg border border-border p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">
                    {providerLabels[connection.provider]}
                  </p>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">
                    {connection.accountLabel ?? "Chưa có tài khoản liên kết"}
                  </p>
                </div>
                {/* ⚠️ "ĐÃ KẾT NỐI" MÀ THIẾU QUYỀN THÌ KHÔNG ĐƯỢC TÔ XANH.
                    Màu xanh là lời hứa rằng mọi thứ chạy được. Một token thiếu
                    quyền vẫn hợp lệ, vẫn còn hạn, vẫn gọi được Drive — chỉ
                    riêng Search Console trả 403. Tô xanh nó là để người dùng
                    đi tìm lỗi ở mọi chỗ khác trước khi nghĩ tới đây. */}
                <Badge
                  variant={
                    thieuQuyen
                      ? "warning"
                      : connection.connectedForAutomation
                        ? "success"
                        : connection.configured
                          ? "warning"
                          : "outline"
                  }
                >
                  {thieuQuyen
                    ? "Thiếu quyền"
                    : connection.connectedForAutomation
                      ? "Đã kết nối"
                      : connection.configured
                        ? "Sẵn sàng"
                        : "Thiếu cấu hình"}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  {connection.linkedForLogin
                    ? "Đăng nhập được bằng Google"
                    : "Chưa dùng để đăng nhập"}
                </span>
                {/* ĐẾM SCOPE KHÔNG NÓI LÊN ĐIỀU GÌ. "5 scope đã cấp" đọc như
                    một lời trấn an, trong khi cái thiếu lại đúng là cái người
                    dùng đang cần. Nên khi thiếu thì gọi TÊN nó ra. */}
                {thieuQuyen ? (
                  <span className="text-warning">
                    Chưa cấp quyền: {connection.quyenConThieu.join(", ")}
                  </span>
                ) : connection.scopes.length > 0 ? (
                  <span>{connection.scopes.length} quyền đã cấp</span>
                ) : null}
              </div>
              {connection.choThamDinh ? (
                <p className="text-[13px] leading-relaxed text-muted-foreground">
                  Nối Google Drive, Sheets và Search Console đang chờ Google duyệt nên chưa mở cho tài khoản này. Viết
                  bài, dựng website và lịch tự viết vẫn dùng bình thường.
                </p>
              ) : null}
              {connection.configured && (
                <div className="mt-auto flex flex-wrap gap-2">
                  <Link
                    href={`/api/v1/oauth/${connection.provider}/start?intent=link`}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-border px-4 text-sm font-medium hover:bg-accent"
                  >
                    <Link2 className="h-3.5 w-3.5" /> Dùng để đăng nhập
                  </Link>
                  {canManageIntegrations && connection.automationConfigured && (
                    <Link
                      href={`/api/v1/oauth/${connection.provider}/start?intent=connect`}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                      {thieuQuyen ? "Cấp thêm quyền" : "Nối Google"}
                    </Link>
                  )}
                </div>
              )}
            </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
