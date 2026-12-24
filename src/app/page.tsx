import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ThuongHieu } from "@/components/layout/thuong-hieu";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentIdentity } from "@/lib/auth/dal";
import { cn } from "@/lib/utils";

const TIEU_DE = "Antigravity: gõ chủ đề, có bài viết cho website";
const MO_TA =
  "Viết bài chuẩn SEO bằng tiếng Việt, tô sẵn những con số cần soát, rồi đăng lên website của bạn. Vào bằng Gmail.";

export function generateMetadata(): Metadata {
  return {
    // Zalo và Facebook cần địa chỉ ảnh đầy đủ, nên phải biết gốc của trang.
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000",
    ),
    title: TIEU_DE,
    description: MO_TA,
    alternates: { canonical: "/" },
    openGraph: { title: TIEU_DE, description: MO_TA, url: "/", locale: "vi_VN", type: "website" },
  };
}

const CAC_BUOC = [
  {
    ten: "Gõ chủ đề",
    ke: "Một câu là đủ, ví dụ “niềng răng cho trẻ 8 tuổi”. Chưa có website vẫn viết được.",
  },
  {
    ten: "Đọc và sửa",
    ke: "Giá tiền, ngày tháng và con số được tô màu để bạn soát trước. AI có thể viết sai, nên bước này là của bạn.",
  },
  {
    ten: "Đăng",
    ke: "Website WordPress thì nối một lần rồi bấm đăng. Website khác thì chép cả bài sang.",
  },
];

const HOI_DAP = [
  {
    hoi: "Có mất tiền không?",
    dap: "Vào dùng không mất tiền. Phần viết chạy bằng khoá AI của riêng bạn, và Google có loại khoá miễn phí. Trang chỉ từng nút để lấy.",
  },
  {
    hoi: "Người khác có thấy bài của tôi không?",
    dap: "Không. Mỗi người có một không gian riêng, chỉ bạn thấy bài viết và khoá AI của mình.",
  },
  {
    hoi: "Có tự viết mỗi ngày được không?",
    dap: "Có. Bật một nút, mỗi ngày có sẵn một bài mới để bạn đọc lại.",
  },
];

/**
 * Trang giới thiệu — cửa vào duy nhất KHÔNG đòi đăng nhập.
 *
 * Trước 24/12/2026 địa chỉ gốc đẩy thẳng sang màn đăng nhập, nên gửi link cho
 * người quen là họ chỉ thấy một ô bắt đăng nhập. Người đã đăng nhập thì vẫn vào
 * thẳng Trang chủ như cũ.
 */
export default async function TrangGioiThieu() {
  if (await getCurrentIdentity()) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <ThuongHieu />
        <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Đăng nhập
        </Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pb-24 lg:pt-16">
          <div>
            <h1 className="display-balance text-4xl font-semibold leading-[1.15] sm:text-5xl sm:leading-[1.12]">
              Gõ chủ đề, có bài viết cho website
            </h1>
            <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
              Antigravity viết bài tiếng Việt chuẩn SEO, để khách tìm trên Google
              dễ thấy bạn hơn. Bạn đọc lại, sửa chỗ cần sửa rồi đăng.
            </p>
            <Link
              href="/login"
              className={cn(buttonVariants({ size: "lg" }), "mt-8 h-12 px-6 text-base")}
            >
              Viết bài đầu tiên
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">
              Vào bằng Gmail, không cần ai duyệt.
            </p>
          </div>
          <BaiMau />
        </section>

        <section className="border-y border-border bg-card" aria-labelledby="cach-dung">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
            <h2 id="cach-dung" className="text-2xl font-semibold tracking-tight">
              Từ chủ đề đến bài đăng
            </h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
              {CAC_BUOC.map((buoc, i) => (
                <li key={buoc.ten}>
                  <p className="text-lg font-semibold">
                    <span className="mr-2 text-primary">{i + 1}.</span>
                    {buoc.ten}
                  </p>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{buoc.ke}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_2fr] lg:py-20"
          aria-labelledby="hoi-dap"
        >
          <h2 id="hoi-dap" className="text-2xl font-semibold tracking-tight">
            Hỏi trước khi dùng
          </h2>
          <dl className="space-y-7">
            {HOI_DAP.map((muc) => (
              <div key={muc.hoi}>
                <dt className="font-semibold">{muc.hoi}</dt>
                <dd className="mt-1.5 max-w-[60ch] leading-relaxed text-muted-foreground">
                  {muc.dap}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </div>
  );
}

/** Một đoạn bài mẫu, vẽ đúng như trang đọc bài: con số cần soát được tô màu. */
function BaiMau() {
  return (
    <figure className="glass overflow-hidden">
      <figcaption className="border-b border-border px-5 py-3 text-sm text-muted-foreground sm:px-7">
        Bài mẫu
      </figcaption>
      <div className="space-y-4 px-5 py-6 leading-relaxed sm:px-7">
        <p className="text-xl font-semibold leading-snug tracking-tight">
          Niềng răng cho trẻ 8 tuổi có sớm quá không?
        </p>
        <p>
          Câu trả lời ngắn: <So>từ 7 tuổi</So> nên đi khám, còn đeo mắc cài thường
          bắt đầu lúc <So>10 đến 14 tuổi</So>.
        </p>
        <p className="font-semibold">Vì sao nên khám sớm</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Phát hiện khớp cắn ngược</li>
          <li>Giữ chỗ cho răng sắp mọc</li>
          <li>Tránh nhổ răng về sau</li>
        </ul>
      </div>
      <p className="border-t border-border bg-muted px-5 py-3.5 text-sm sm:px-7">
        <strong className="font-semibold">2 chỗ cần soát</strong> trước khi đăng
      </p>
    </figure>
  );
}

function So({ children }: { children: React.ReactNode }) {
  return (
    <mark className="rounded-sm bg-warning/20 px-1 text-foreground">{children}</mark>
  );
}
