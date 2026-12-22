import { dungChuKyNgung, ngungThuSang } from "@/lib/lich-dang/thu-sang.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Ngừng nhận email buổi sáng, bấm từ thư, không cần đăng nhập.
 *
 * GET chỉ HỎI, POST mới tắt: bộ quét thư của nhiều hộp thư tự mở mọi đường dẫn
 * để kiểm lừa đảo, tắt ngay ở GET là người dùng mất thư mà không hiểu vì sao.
 * Nút "Huỷ đăng ký" có sẵn của Gmail gửi POST tới cùng địa chỉ (RFC 8058).
 */
function trang(tieuDe: string, than: string, status = 200): Response {
  return new Response(
    `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${tieuDe}</title><style>body{font-family:system-ui,sans-serif;margin:0;background:#f4f5f7;color:#1a1d24}main{max-width:26rem;margin:15vh auto 0;padding:0 1.25rem}h1{font-size:1.375rem;line-height:1.35}p{line-height:1.6}button{font:600 1rem system-ui,sans-serif;min-height:44px;padding:0 1.25rem;border:0;border-radius:8px;background:#2347d9;color:#fff;cursor:pointer}</style></head><body><main><h1>${tieuDe}</h1>${than}</main></body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
      },
    },
  );
}

function duAnHopLe(request: Request): string | null {
  const q = new URL(request.url).searchParams;
  const duAn = q.get("duAn") ?? "";
  return duAn && dungChuKyNgung(duAn, q.get("ky") ?? "") ? duAn : null;
}

const HONG = () => trang("Đường dẫn không đúng", "<p>Mở lại từ email mới nhất, hoặc tắt email trong lịch tự viết của website.</p>", 400);

export async function GET(request: Request): Promise<Response> {
  if (!duAnHopLe(request)) return HONG();
  return trang(
    "Ngừng nhận email mỗi sáng?",
    '<p>Máy vẫn viết bài mỗi ngày. Bạn chỉ không nhận email báo nữa.</p><form method="post"><button type="submit">Ngừng nhận</button></form>',
  );
}

export async function POST(request: Request): Promise<Response> {
  const duAn = duAnHopLe(request);
  if (!duAn) return HONG();
  if (!(await ngungThuSang(duAn))) return trang("Chưa tắt được", "<p>Thử lại sau ít phút.</p>", 503);
  return trang("Đã ngừng gửi email", "<p>Muốn nhận lại thì bật trong lịch tự viết của website.</p>");
}
