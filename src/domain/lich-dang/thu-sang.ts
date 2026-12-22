/**
 * EMAIL BUỔI SÁNG: soạn một lá thư ngắn từ kết quả lịch tự viết.
 *
 * Thuần, không chạm mạng. Người nhận mở trên điện thoại lúc uống cà phê, nên thư
 * chỉ trả lời ba câu: có bài gì, cần nhìn chỗ nào, bấm vào đâu.
 */
export type TinSang =
  | {
      loai: "co-bai";
      tenDuAn: string;
      tieuDe: string;
      moDau: string;
      /** Các giá, ngày, con số cần soát trong bài. */
      soLieu: readonly string[];
      docUrl: string;
      suaUrl: string;
      /** Trang duyệt trên website, khi bài đã nằm chờ ở đó. */
      duyetUrl?: string;
    }
  | { loai: "hong"; tenDuAn: string; chuDe: string; lyDo: string; moUrl: string }
  | { loai: "het-chu-de"; tenDuAn: string; moUrl: string };

export interface ThuSang {
  tieuDe: string;
  chu: string;
  html: string;
}

export const SO_LIEU_HIEN = 5;

function thoat(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function rutGon(s: string, dai: number): string {
  const mot = s.replace(/[*#`|]/g, "").replace(/\s+/g, " ").trim();
  if (mot.length <= dai) return mot;
  return `${mot.slice(0, dai).replace(/\s+\S*$/, "")}…`;
}

function tieuDeThu(tin: readonly TinSang[]): string {
  const bai = tin.filter((t) => t.loai === "co-bai");
  if (bai.length === 1) return `Bài mới chờ duyệt: ${rutGon(bai[0]!.tieuDe, 80)}`;
  if (bai.length > 1) return `${bai.length} bài mới chờ bạn duyệt`;
  return tin.every((t) => t.loai === "het-chu-de") ? "Lịch tự viết đã hết chủ đề" : "Bài hôm qua chưa viết xong";
}

function cauSoLieu(so: readonly string[]): string {
  if (so.length === 0) return "";
  const khac = [...new Set(so)];
  const duoi = khac.length > SO_LIEU_HIEN ? "…" : ".";
  return `Nhớ soát ${so.length} chỗ có giá, ngày, con số: ${khac.slice(0, SO_LIEU_HIEN).join("; ")}${duoi}`;
}

const O = "font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1a1d24;";
function nut(url: string, chu: string, chinh: boolean): string {
  const mau = chinh ? "background:#2347d9;color:#ffffff;border:1px solid #2347d9;" : "background:#ffffff;color:#1a1d24;border:1px solid #c9ced8;";
  return `<a href="${thoat(url)}" style="${O}${mau}display:inline-block;padding:13px 20px;margin:0 8px 8px 0;border-radius:8px;font-size:16px;font-weight:600;text-decoration:none">${thoat(chu)}</a>`;
}
function doan(chu: string, them = ""): string {
  return `<p style="${O}margin:0 0 14px;font-size:16px;line-height:1.6;${them}">${thoat(chu)}</p>`;
}

function mucHtml(t: TinSang): string {
  const ten = doan(t.tenDuAn, "font-size:14px;color:#5b6270;margin-bottom:4px;");
  if (t.loai === "co-bai") {
    const so = cauSoLieu(t.soLieu);
    return [
      ten,
      `<h2 style="${O}margin:0 0 10px;font-size:20px;line-height:1.35">${thoat(t.tieuDe)}</h2>`,
      t.moDau ? doan(rutGon(t.moDau, 260)) : "",
      so ? doan(so, "background:#fff6dd;padding:10px 12px;border-radius:8px;font-size:15px;") : "",
      `<div style="margin-top:4px">${nut(t.docUrl, "Đọc và duyệt", true)}${nut(t.suaUrl, "Sửa bài", false)}</div>`,
      t.duyetUrl
        ? `<p style="${O}margin:6px 0 0;font-size:14px;line-height:1.6">Bài đang nằm chờ trên website. Đọc xong thấy ổn thì <a href="${thoat(t.duyetUrl)}" style="color:#2347d9">duyệt cho lên trang</a>.</p>`
        : "",
    ].join("");
  }
  if (t.loai === "hong") {
    return ten + doan(`Bài “${t.chuDe}” chưa viết xong. ${t.lyDo}`) + nut(t.moUrl, "Mở lịch tự viết", true);
  }
  return ten + doan("Đã viết hết các chủ đề trong danh sách. Thêm vài chủ đề mới để máy viết tiếp.") + nut(t.moUrl, "Thêm chủ đề", true);
}

function mucChu(t: TinSang): string {
  if (t.loai === "co-bai") {
    return [
      t.tenDuAn,
      t.tieuDe,
      rutGon(t.moDau, 260),
      cauSoLieu(t.soLieu),
      `Đọc và duyệt: ${t.docUrl}`,
      `Sửa bài: ${t.suaUrl}`,
      t.duyetUrl ? `Duyệt cho lên trang: ${t.duyetUrl}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }
  if (t.loai === "hong") return `${t.tenDuAn}\nBài “${t.chuDe}” chưa viết xong. ${t.lyDo}\nMở lịch tự viết: ${t.moUrl}`;
  return `${t.tenDuAn}\nĐã viết hết các chủ đề trong danh sách.\nThêm chủ đề: ${t.moUrl}`;
}

/** Lá thư cho MỘT người, gộp mọi website của họ. `tin` không được rỗng. */
export function soanThuSang(tin: readonly TinSang[], ngungUrl: string): ThuSang {
  const cuoi = "Bạn nhận thư này vì đã bật tự viết bài mỗi ngày trên Antigravity.";
  return {
    tieuDe: tieuDeThu(tin),
    chu: `${tin.map(mucChu).join("\n\n")}\n\n${cuoi}\nNgừng nhận: ${ngungUrl}\n`,
    html: `<!doctype html><html lang="vi"><body style="margin:0;background:#f4f5f7;padding:20px 12px"><div style="max-width:560px;margin:0 auto">${tin
      .map((t) => `<div style="background:#ffffff;border:1px solid #e3e6eb;border-radius:14px;padding:22px 20px;margin-bottom:14px">${mucHtml(t)}</div>`)
      .join("")}<p style="${O}font-size:13px;line-height:1.6;color:#5b6270">${cuoi} <a href="${thoat(ngungUrl)}" style="color:#5b6270">Ngừng nhận email</a></p></div></body></html>`,
  };
}
