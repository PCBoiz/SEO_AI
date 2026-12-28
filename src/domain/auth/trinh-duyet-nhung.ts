/**
 * NGƯỜI DÙNG ĐANG MỞ TRANG Ở ĐÂU: trình duyệt thật, hay khung xem web nằm trong
 * Zalo, Facebook…
 *
 * Phân biệt vì khung trong ứng dụng làm hỏng đúng lúc đăng nhập (28/12/2026, một
 * người dùng thật): quay ra nhắn tin là khung đóng, phải làm lại từ đầu; và khung
 * không biết tài khoản Google có sẵn trong máy nên bắt gõ email bằng tay, gõ sai
 * một chữ là Google báo "Không tìm thấy tài khoản này". Chrome thì giữ trang và
 * thường hiện sẵn tên để chạm.
 */
export type HeMay = "android" | "ios" | "khac";

export interface NoiMo {
  he: HeMay;
  /** Tên ứng dụng đang chứa trang, `null` nếu là trình duyệt thật. */
  trongApp: string | null;
}

const UNG_DUNG: [RegExp, string][] = [
  [/\bZalo/i, "Zalo"],
  [/\bMessenger|FBAN\/Messenger|MessengerForiOS|Orca-Android/i, "Messenger"],
  [/\bFBAN\b|\bFBAV\b|\bFB_IAB\b/i, "Facebook"],
  [/\bInstagram\b/i, "Instagram"],
  [/BytedanceWebview|musical_ly|\bTikTok/i, "TikTok"],
  [/\bLine\//i, "LINE"],
];

export function noiMo(userAgent: string | null | undefined): NoiMo {
  const ua = userAgent ?? "";
  const he: HeMay = /Android/i.test(ua) ? "android" : /iPhone|iPad|iPod/i.test(ua) ? "ios" : "khac";
  // Zalo, Facebook trên máy tính mở link bằng trình duyệt thật, không có gì phải gỡ.
  if (he === "khac") return { he, trongApp: null };
  const ten = UNG_DUNG.find(([mau]) => mau.test(ua))?.[1];
  if (ten) return { he, trongApp: ten };
  // `; wv)` là dấu Android tự gắn cho mọi khung web nhúng. iPhone không có dấu
  // tương đương đáng tin: trang mở từ biểu tượng ngoài màn hình cũng thiếu chữ
  // "Safari", nên ở đó chỉ nhận ứng dụng gọi được tên.
  return { he, trongApp: he === "android" && /;\s*wv\)/.test(ua) ? "ứng dụng này" : null };
}

/** Chỉ nhận tên máy chủ bình thường: chữ lạ lọt vào đây là lọt vào địa chỉ `intent:`. */
const MAY_CHU = /^[a-z0-9.-]+(?::\d+)?$/i;

/**
 * Địa chỉ mở chính trang này ở trình duyệt thật.
 *
 * Android gọi thẳng Chrome, không gọi "trình duyệt mặc định": tài khoản Google
 * trong máy hiện sẵn ở Chrome, còn Samsung Internet thì không. Máy không có
 * Chrome thì về `/login?o-lai=1`, nơi hiện nút Google như thường.
 */
export function diaChiMoNgoai(he: HeMay, mayChu: string | null | undefined, duong: string): string | null {
  if (!mayChu || !MAY_CHU.test(mayChu) || !/^\/[a-z0-9/-]*$/.test(duong)) return null;
  if (he === "android") {
    const luiVe = encodeURIComponent(`https://${mayChu}/login?o-lai=1`);
    return `intent://${mayChu}${duong}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${luiVe};end`;
  }
  if (he === "ios") return `x-safari-https://${mayChu}${duong}`;
  return null;
}
