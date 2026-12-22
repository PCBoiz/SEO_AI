import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

/**
 * `fetch` cho địa chỉ do NGƯỜI DÙNG gõ (website dự án, WordPress, trang tự code).
 *
 * Ai có Gmail cũng đăng ký được, nên địa chỉ gõ vào có thể trỏ vào mạng nội bộ
 * của máy chủ (`127.0.0.1`, `169.254.169.254`…) để bắt máy chủ đọc hộ. Kiểm cả
 * tên miền phân giải ra IP nội bộ, và kiểm lại ở TỪNG bước chuyển hướng — một
 * trang công khai trả 302 về `127.0.0.1` là đường vòng thường gặp nhất.
 *
 * Còn hở: tên miền đổi IP giữa lúc kiểm và lúc gọi. Bịt kín phải ghim IP khi
 * nối; chưa làm vì bên trong mạng này không có dịch vụ nào đáng đọc.
 *
 * Chỉ chặn ở bản production: chạy ở máy thì localhost là chuyện bình thường.
 */
const NOI_BO = new BlockList();
for (const [dia, bit] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3],
] as const) NOI_BO.addSubnet(dia, bit, "ipv4");
for (const [dia, bit] of [["::", 128], ["::1", 128], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8]] as const) {
  NOI_BO.addSubnet(dia, bit, "ipv6");
}

const TOI_DA_CHUYEN_HUONG = 5;

export function laIpNoiBo(ip: string): boolean {
  const loai = isIP(ip);
  if (loai === 0) return false;
  return NOI_BO.check(ip, loai === 4 ? "ipv4" : "ipv6");
}

export async function kiemDiaChiCongKhai(
  dia: string | URL,
  chan = process.env.NODE_ENV === "production",
): Promise<void> {
  if (!chan) return;
  const url = new URL(dia);
  const may = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "").toLowerCase();
  const tuChoi = () => new Error(`Địa chỉ ${may} không phải trang web công khai.`);
  if (url.protocol !== "https:" && url.protocol !== "http:") throw tuChoi();
  if (may === "localhost" || /\.(localhost|local|internal)$/.test(may)) throw tuChoi();
  if (isIP(may)) {
    if (laIpNoiBo(may)) throw tuChoi();
    return;
  }
  // Không phân giải được thì để `fetch` tự báo lỗi mạng — câu lỗi của nó rõ hơn.
  const ip = await lookup(may, { all: true }).catch(() => []);
  if (ip.some((x) => laIpNoiBo(x.address))) throw tuChoi();
}

/** GET đi theo chuyển hướng, kiểm từng chặng. `Response.url` là địa chỉ cuối. */
export async function docCongKhai(
  dia: string,
  init: Omit<RequestInit, "redirect" | "method" | "body"> = {},
  chan?: boolean,
): Promise<Response> {
  let url = dia;
  for (let i = 0; i <= TOI_DA_CHUYEN_HUONG; i += 1) {
    await kiemDiaChiCongKhai(url, chan);
    const r = await fetch(url, { ...init, redirect: "manual" });
    const toi = r.status >= 300 && r.status < 400 ? r.headers.get("location") : null;
    if (!toi) return r;
    url = new URL(toi, url).toString();
  }
  throw new Error("Trang chuyển hướng quá nhiều lần.");
}
