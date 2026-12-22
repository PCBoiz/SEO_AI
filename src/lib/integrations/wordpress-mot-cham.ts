import { gocWordpress } from "@/domain/projects/goc-wordpress";
import { docCongKhai, kiemDiaChiCongKhai } from "@/infrastructure/http/fetch-cong-khai";
import type { KetQuaNoiWp } from "@/lib/integrations/ket-qua-noi-wp";

/**
 * NỐI WORDPRESS MỘT CHẠM, bằng màn chấp thuận có sẵn trong WordPress từ bản 5.6.
 *
 * Trước đây người dùng phải tự vào hồ sơ, tạo "Application Password", chép 24 ký
 * tự rồi dán về. WordPress có sẵn `wp-admin/authorize-application.php`: mình đưa
 * người dùng tới đó, họ bấm đồng ý, WordPress tự tạo mật khẩu ứng dụng và trả về.
 * Tài liệu: make.wordpress.org/core/2020/11/05/application-passwords-integration-guide
 */
export const COOKIE_NOI_WP = "noi_wordpress";

export interface TrangThaiNoiWp {
  nonce: string;
  projectId: string;
  /** Gốc của website, đã đi hết chuyển hướng. */
  goc: string;
  /** Trang quay về khi xong. */
  ve: string;
}

export function docTrangThaiNoiWp(raw: string | undefined): TrangThaiNoiWp | null {
  if (!raw) return null;
  try {
    const x = JSON.parse(raw) as Partial<Record<keyof TrangThaiNoiWp, unknown>>;
    if (![x.nonce, x.projectId, x.goc, x.ve].every((v) => typeof v === "string" && v)) return null;
    return x as TrangThaiNoiWp;
  } catch {
    return null;
  }
}

/** Chỉ quay về trang bài viết hoặc trang website; địa chỉ lạ thì bỏ. */
export function trangQuayVe(ve: string | null, projectId: string): string {
  return ve && /^\/outputs\/[\w-]{1,64}$/.test(ve) ? ve : `/projects/${encodeURIComponent(projectId)}`;
}

/** Hỏi website xem màn chấp thuận nằm ở đâu. */
export async function timManChapThuan(
  dia: string,
): Promise<{ ok: true; goc: string; man: string } | { ok: false; vi: KetQuaNoiWp }> {
  const cong = `${dia.replace(/\/+$/, "")}/wp-json/`;
  let r: Response;
  try {
    r = await docCongKhai(cong, { signal: AbortSignal.timeout(12_000) });
  } catch {
    return { ok: false, vi: "khong_mo_duoc" };
  }
  if (r.status >= 500) return { ok: false, vi: "khong_mo_duoc" };
  const d = (await r.json().catch(() => null)) as {
    namespaces?: unknown;
    authentication?: { "application-passwords"?: { endpoints?: { authorization?: unknown } } };
  } | null;
  // Trang thường cũng có thể trả JSON; `namespaces` là dấu riêng của WordPress.
  if (!d || !Array.isArray(d.namespaces)) {
    // 401 và 403 là WordPress (hoặc tường lửa của nó) khoá cổng, không phải trang khác.
    return { ok: false, vi: r.status === 401 || r.status === 403 ? "bi_tat" : "khong_phai_wp" };
  }
  const man = d.authentication?.["application-passwords"]?.endpoints?.authorization;
  const goc = gocWordpress(r.url || cong) ?? "";
  if (typeof man !== "string" || !man.startsWith("https://") || !goc.startsWith("https://")) {
    return { ok: false, vi: "bi_tat" };
  }
  return { ok: true, goc, man };
}

/** Thử tài khoản vừa nhận: có vào được và có quyền viết bài không. */
export async function thuTaiKhoanWp(goc: string, ten: string, matKhau: string): Promise<KetQuaNoiWp> {
  const url = `${goc}/wp-json/wp/v2/users/me?context=edit`;
  let r: Response;
  try {
    await kiemDiaChiCongKhai(url);
    // Không đi theo chuyển hướng: lời gọi này mang mật khẩu.
    r = await fetch(url, {
      headers: { Authorization: `Basic ${Buffer.from(`${ten}:${matKhau}`, "utf8").toString("base64")}` },
      redirect: "manual",
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    return "khong_mo_duoc";
  }
  if (r.status === 401) return "bi_tat";
  if (r.status === 403) return "khong_du_quyen";
  if (!r.ok) return "loi";
  const d = (await r.json().catch(() => null)) as { capabilities?: Record<string, unknown> } | null;
  return d?.capabilities?.edit_posts === true ? "xong" : "khong_du_quyen";
}

/**
 * Địa chỉ mà NGƯỜI DÙNG đang mở. `request.url` có thể mang tên máy nội bộ
 * (`localhost`) thay cho tên miền thật, mà cookie đăng nhập gắn theo tên miền:
 * quay về nhầm tên là bị đẩy ra trang đăng nhập.
 */
export function gocNguoiDung(request: Request): string {
  const url = new URL(request.url);
  const may = request.headers.get("host");
  const giaoThuc = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || url.protocol.replace(":", "");
  return may ? `${giaoThuc}://${may}` : url.origin;
}
