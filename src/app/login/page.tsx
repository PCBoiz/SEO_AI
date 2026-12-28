import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CuaGoogle } from "@/app/login/cua-google";
import { LoginForm } from "@/app/login/login-form";
import { cauLoiDangNhap } from "@/domain/auth/loi-dang-nhap";
import { MoTrinhDuyet } from "@/components/layout/mo-trinh-duyet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { diaChiMoNgoai, noiMo } from "@/domain/auth/trinh-duyet-nhung";
import { getCurrentIdentity } from "@/lib/auth/dal";
import { getOAuthProviderStatuses } from "@/infrastructure/config/oauth-environment";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oauth_error?: string; "o-lai"?: string }>;
}) {
  if (await getCurrentIdentity()) {
    redirect("/dashboard");
  }

  const query = await searchParams;
  // Make.com chỉ vào được khi tài khoản đã liên kết từ trước, nên không mời
  // người mới bấm: nút ấy với họ luôn báo lỗi. Google thì ai cũng vào được.
  const coGoogle = getOAuthProviderStatuses().some(
    (provider) => provider.id === "google" && provider.configured,
  );
  // Đang nằm trong Zalo, Facebook… thì mời sang Chrome TRƯỚC khi đăng nhập: đăng
  // nhập dở trong đó mà quay ra nhắn tin là mất, phải làm lại từ đầu.
  const dau = await headers();
  const mayChu = dau.get("host");
  const { he, trongApp } = noiMo(dau.get("user-agent"));
  const moNgoai =
    coGoogle && trongApp && query["o-lai"] === undefined
      ? diaChiMoNgoai(he, mayChu, "/login")
      : null;
  const allowPasswordLogin = process.env.APP_RUNTIME?.trim() !== "vercel";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            A
          </div>
          <div>
            <h1 className="text-xl font-semibold">Antigravity OS</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Viết bài chuẩn SEO, dựng website và hẹn lịch đăng bằng AI
            </p>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle bac="h2" className="text-lg">
              {moNgoai ? `Mở bằng ${he === "ios" ? "Safari" : "Chrome"} trước đã` : "Đăng nhập"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {query.oauth_error && (
              <p
                role="alert"
                className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
              >
                {cauLoiDangNhap(query.oauth_error)}
              </p>
            )}
            {moNgoai ? (
              <>
                <p className="mb-5 leading-relaxed">
                  Bạn đang xem trong {trongApp}. Đăng nhập ở đây mà quay ra nhắn tin là phải
                  làm lại từ đầu. Mở bằng {he === "ios" ? "Safari" : "Chrome"} thì không bị.
                </p>
                <MoTrinhDuyet he={he} diaChi={moNgoai} link={`https://${mayChu}`} />
                <div className="mt-3 border-t border-border pt-2">
                  <CuaGoogle phu />
                </div>
              </>
            ) : coGoogle ? (
              <CuaGoogle />
            ) : null}
            {allowPasswordLogin && (
              <div className={coGoogle ? "mt-5 border-t border-border pt-5" : ""}>
                <LoginForm />
              </div>
            )}
            {!allowPasswordLogin && !coGoogle && (
              <p className="text-sm text-destructive" role="alert">
                Đăng nhập đang tạm ngưng. Vui lòng quay lại sau.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
