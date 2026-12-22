import { redirect } from "next/navigation";
import { LoginForm } from "@/app/login/login-form";
import { cauLoiDangNhap } from "@/domain/auth/loi-dang-nhap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentIdentity } from "@/lib/auth/dal";
import { getOAuthProviderStatuses } from "@/infrastructure/config/oauth-environment";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oauth_error?: string }>;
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
            <CardTitle bac="h2">Đăng nhập</CardTitle>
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
            {coGoogle && (
              <>
                <a
                  href="/api/v1/oauth/google/start?intent=login"
                  className="flex h-11 items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Tiếp tục với Google
                </a>
                <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
                  Lần đầu vào, bạn có ngay một không gian riêng. Chỉ bạn thấy dự
                  án và khoá AI của mình.
                </p>
              </>
            )}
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
