import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, CircleAlert, CircleCheck, FileText, Loader2 } from "lucide-react";
import { DauTrang, Trang } from "@/components/layout/trang";
import { buttonVariants } from "@/components/ui/button";
import { diaChiMoNgoai, noiMo } from "@/domain/auth/trinh-duyet-nhung";
import { gomBaiViet } from "@/domain/bai-viet/gom-bai";
import { tenHienThi } from "@/domain/modules/ngon-ngu-nguoi-dung";
// Nạp registry để `tenHienThi()` biết tên mọi module. Import chỉ-để-tác-dụng-phụ
// này BẮT BUỘC phải có: thiếu nó thì tên việc rơi về "Việc không rõ".
import "@/domain/modules/registry";
import { getAiKeyService } from "@/lib/ai/ai-key-service.server";
import { listAiProviderStatuses } from "@/lib/ai/ai-provider-registry.server";
import { requirePageIdentity } from "@/lib/auth/dal";
import { khoWebCuaDuAn } from "@/lib/dung-web/github.server";
import { docHopDongWeb } from "@/lib/dung-web/tu-job.server";
import { getModuleJobService } from "@/lib/modules/module-service.server";
import { getProjectService } from "@/lib/projects/project-service.server";
import { dinhDangLuc } from "@/lib/thoi-gian";
import { getTroChuyenService, thieuBangTroChuyen } from "@/lib/tro-chuyen/tro-chuyen-service.server";
import { DuaRaManHinh } from "./dua-ra-man-hinh";
import { HomNay } from "./hom-nay";
import { KhoiDongNhanh } from "./khoi-dong-nhanh";
import { TaoBaiNhanh } from "./tao-bai-nhanh";

export const metadata = { title: "Trang chủ" };

const HAI_NGAY_MS = 48 * 60 * 60_000;

/**
 * TRANG CHỦ: chỉ giữ những việc làm HẰNG NGÀY.
 *
 *   - Chưa đủ website và khoá AI: hai bước khởi động, không bày gì khác lên trước.
 *   - Đủ rồi: ô viết bài, máy đã tự làm gì hôm nay, bên phải là việc đang chạy,
 *     việc hỏng, bài gần đây.
 *
 * Danh sách hơn hai mươi việc lẻ nằm ở trang Công cụ. Để chung ở đây thì trang
 * dài hơn ba màn hình và việc dùng mỗi ngày chìm giữa việc cả năm dùng một lần.
 */
export default async function TrangChu() {
  const identity = await requirePageIdentity();
  const [khoaNguoiDung, projects, recentJobs] = await Promise.all([
    getAiKeyService().listStatus(identity.userId),
    getProjectService().list(identity),
    getModuleJobService().listRecentActivity(identity, 60),
  ]);

  /**
   * Trò chuyện dùng được chưa? Nó cần hai bảng mà chủ dự án phải tự tạo một lần
   * (VIEC-CAN-LAM mục 23 / A8). Phải ĐO chứ không cứ thế mời: dẫn người dùng vào
   * một màn đang hỏng còn khó hiểu hơn màn cũ. Lỗi khác (mạng chập, Neon ngủ)
   * không được làm hỏng Trang chủ: coi như dùng được, màn Trò chuyện tự báo.
   */
  let troChuyenDung = true;
  try {
    await getTroChuyenService(identity).danhSach(identity);
  } catch (loi) {
    if (thieuBangTroChuyen(loi)) troChuyenDung = false;
  }

  const duAnHoatDong = projects.filter((p) => p.status === "active");
  const tenDuAn = new Map(projects.map((p) => [p.id, p.name]));

  // Khoá CỦA CHÍNH NGƯỜI DÙNG, không phải trạng thái theo biến môi trường:
  // `listAiProviderStatuses` báo sẵn sàng cả khi không ai có khoá nào.
  const hang = listAiProviderStatuses();
  const khoaDung = khoaNguoiDung.find((k) => k.configured && k.status !== "error");
  const coKhoa = khoaDung !== undefined;
  const moHinh = khoaDung
    ? { ma: khoaDung.provider, model: khoaDung.model ?? hang.find((h) => h.id === khoaDung.provider)?.model ?? "" }
    : null;

  const baiGanDay = gomBaiViet(recentJobs).slice(0, 5);
  const dangChay = recentJobs.filter((j) => ["queued", "dispatching", "running"].includes(j.status));
  // Chỉ nhắc việc hỏng còn mới VÀ chưa được chạy lại thành công. Không lọc thì
  // một lỗi cũ đứng mãi ở đây dù người dùng đã xử lý xong từ hôm kia.
  const bayGio = new Date();
  const bicLoi = recentJobs.filter(
    (j) =>
      ["failed", "timed_out"].includes(j.status) &&
      bayGio.getTime() - j.createdAt.getTime() < HAI_NGAY_MS &&
      !recentJobs.some(
        (k) =>
          k.status === "succeeded" &&
          k.moduleKey === j.moduleKey &&
          k.projectId === j.projectId &&
          k.createdAt > j.createdAt,
      ),
  );

  // Website khách đã dựng: để người dùng thấy ngay cái nào CHƯA lên mạng —
  // bản dựng xong mà nằm im trong máy là việc chưa xong, và trang Bắt đầu là
  // chỗ duy nhất họ nhìn mỗi ngày. Tối đa 12 dự án: mỗi dự án vài truy vấn.
  const webKhach = (
    await Promise.all(
      duAnHoatDong.slice(0, 12).map(async (p) => {
        const hd = await docHopDongWeb(identity, p.id).catch(() => null);
        if (!hd) return null;
        const kho = await khoWebCuaDuAn(p.id).catch(() => null);
        return { id: p.id, tenWebsite: hd.kienTruc.tenWebsite, soTrang: hd.kienTruc.trang.length, kho };
      }),
    )
  ).filter((x): x is NonNullable<typeof x> => x !== null);

  const dau = await headers();
  const { he, trongApp } = noiMo(dau.get("user-agent"));
  const moNgoai = trongApp && he === "android" ? diaChiMoNgoai(he, dau.get("host"), "/bat-dau") : null;

  const thieuBuoc = !coKhoa || duAnHoatDong.length === 0;

  return (
    <Trang>
      <DauTrang ten="Hôm nay bạn muốn làm gì?" />

      <DuaRaManHinh moNgoai={moNgoai} trongApp={trongApp} />

      {thieuBuoc ? (
        <KhoiDongNhanh
          coKhoa={coKhoa}
          coDuAn={duAnHoatDong.length > 0}
          hang={hang.map(({ id, label, model }) => ({ id, ten: label, model }))}
        />
      ) : null}

      {duAnHoatDong.length === 0 ? null : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex min-w-0 flex-col gap-8">
            {moHinh ? (
              <TaoBaiNhanh
                duAn={duAnHoatDong.map((p) => ({
                  id: p.id,
                  ten: p.name,
                  // Các trường dưới KHÔNG để hiển thị: chúng là đầu vào bắt buộc
                  // của module. Bỏ sót là luồng chết ngay bước đầu tiên.
                  diaDiem: p.location,
                  ngonNgu: p.language,
                  giongVan: p.tone,
                  nganh: p.industry,
                  website: p.website,
                }))}
                moHinh={moHinh}
              />
            ) : null}
            <HomNay
              identity={identity}
              duAn={duAnHoatDong.map((p) => ({ id: p.id, ten: p.name }))}
              coKhoa={coKhoa}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-8">
            {dangChay.length > 0 || bicLoi.length > 0 ? (
              <section aria-labelledby="can-de-y">
                <h2 id="can-de-y" className="text-base font-semibold text-foreground">
                  Cần để ý
                </h2>
                <ul className="mt-2 flex flex-col">
                  {dangChay.slice(0, 3).map((j) => (
                    <li key={j.id} className="flex min-h-11 items-center gap-2.5 text-sm text-foreground">
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" aria-hidden />
                      <span className="min-w-0 truncate">Đang chạy: {tenHienThi(j.moduleKey)}</span>
                    </li>
                  ))}
                  {bicLoi.slice(0, 3).map((j) => (
                    <li key={j.id}>
                      <Link
                        href={`/automations/run/${j.moduleKey}`}
                        className="-mx-2 flex min-h-11 items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-foreground transition-colors hover:bg-accent"
                      >
                        <CircleAlert className="h-4 w-4 shrink-0 text-destructive" aria-hidden />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">Chưa xong: {tenHienThi(j.moduleKey)}</span>
                          <span className="block truncate text-[13px] text-muted-foreground">Mở ra để chạy lại</span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby="bai-gan-day">
              <div className="flex items-center justify-between gap-3">
                <h2 id="bai-gan-day" className="text-base font-semibold text-foreground">
                  Bài gần đây
                </h2>
                {baiGanDay.length > 0 ? (
                  <Link href="/outputs" className="inline-flex min-h-11 items-center text-sm text-primary underline-offset-4 hover:underline">
                    Xem tất cả
                  </Link>
                ) : null}
              </div>
              {baiGanDay.length === 0 ? (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Chưa có bài nào. Bài viết xong sẽ nằm ở đây.
                </p>
              ) : (
                <ul className="flex flex-col">
                  {baiGanDay.map((b) => (
                    <li key={b.id}>
                      <Link
                        href={`/outputs/${b.id}`}
                        className="-mx-2 flex min-h-11 items-start gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-accent"
                      >
                        {b.dang ? (
                          <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-label="Đã gửi lên website" />
                        ) : (
                          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                        )}
                        <span className="min-w-0">
                          <span className="line-clamp-2 text-sm text-foreground">{b.tieuDe}</span>
                          <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                            {tenDuAn.get(b.projectId) ?? "Website đã xoá"}, {dinhDangLuc(b.luc, bayGio)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-[14px] border border-border bg-card p-5" aria-labelledby="dung-web-moi">
              <h2 id="dung-web-moi" className="text-base font-semibold text-foreground">
                Dựng một website mới
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Kể website để làm gì, cho ai. Bạn xem thử ngay tại chỗ, ưng rồi mới đưa lên mạng.
              </p>
              {webKhach.length > 0 ? (
                <ul className="mt-3 flex flex-col divide-y divide-border border-y border-border" data-testid="web-khach-da-dung">
                  {webKhach.map((w) => (
                    <li key={w.id}>
                      <Link href={`/projects/${w.id}#dung-web`} className="group flex min-h-11 items-center gap-3 py-2.5">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-foreground group-hover:underline">{w.tenWebsite}</span>
                          <span className="block text-[13px] text-muted-foreground">
                            {w.soTrang} trang,{" "}
                            {w.kho ? `đã đưa lên ${new Date(w.kho.dayLuc).toLocaleDateString("vi-VN")}` : "chưa đưa lên mạng"}
                          </span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-4 flex flex-col items-start gap-1">
                {troChuyenDung ? (
                  <Link href="/tro-chuyen" className={buttonVariants({ variant: "outline", size: "lg", className: "w-full" })}>
                    Kể cho trợ lý, nó dựng luôn
                  </Link>
                ) : null}
                <Link
                  href="/pipelines?luong=website_draft"
                  className={
                    troChuyenDung
                      ? "inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
                      : buttonVariants({ variant: "outline", size: "lg", className: "w-full" })
                  }
                >
                  {troChuyenDung ? "hoặc tự điền từng ô" : "Bắt đầu dựng website"}
                </Link>
                {troChuyenDung ? null : (
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    Kể bằng lời với trợ lý còn dễ hơn, nhưng màn đó chưa bật.{" "}
                    <Link href="/tro-chuyen" className="underline underline-offset-2">
                      Xem ba bước để bật
                    </Link>
                  </p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </Trang>
  );
}
