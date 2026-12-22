import "server-only";

import nodemailer from "nodemailer";

/**
 * Gửi email qua SMTP. Mặc định là Gmail vì chủ dự án có sẵn Gmail: chỉ cần địa
 * chỉ và "mật khẩu ứng dụng", không phải mua tên miền hay sửa DNS như các dịch
 * vụ gửi thư. Gmail thường cho 500 người nhận mỗi 24 giờ. Đổi sang dịch vụ khác
 * thì chỉ đổi biến `EMAIL_GUI_MAY_CHU`, không đổi mã.
 *
 * Vercel chặn cổng 25; cổng 465 và 587 thì được.
 */
export interface CauHinhThu {
  mayChu: string;
  cong: number;
  taiKhoan: string;
  matKhau: string;
  tu: string;
}

export function docCauHinhThu(moiTruong: Record<string, string | undefined> = process.env): CauHinhThu | null {
  const taiKhoan = moiTruong.EMAIL_GUI_TAI_KHOAN?.trim();
  // Google hiện mật khẩu ứng dụng thành bốn cụm cách nhau; chép nguyên vẫn chạy.
  const matKhau = moiTruong.EMAIL_GUI_MAT_KHAU?.replace(/\s+/g, "");
  if (!taiKhoan || !matKhau) return null;
  const cong = Number(moiTruong.EMAIL_GUI_CONG);
  return {
    mayChu: moiTruong.EMAIL_GUI_MAY_CHU?.trim() || "smtp.gmail.com",
    cong: Number.isInteger(cong) && cong > 0 ? cong : 465,
    taiKhoan,
    matKhau,
    tu: moiTruong.EMAIL_GUI_TU?.trim() || taiKhoan,
  };
}

export function thuDangBat(): boolean {
  return docCauHinhThu() !== null;
}

export interface Thu {
  toi: string;
  tieuDe: string;
  chu: string;
  html: string;
  /** Địa chỉ ngừng nhận: để hộp thư hiện nút "Huỷ đăng ký" của chính nó. */
  ngung?: string;
}

/** Mở kết nối một lần cho cả đợt gửi. Trả `null` khi máy chủ chưa cài email. */
export function moHopThu(): { gui: (thu: Thu) => Promise<void>; dong: () => void } | null {
  const c = docCauHinhThu();
  if (!c) return null;
  const may = nodemailer.createTransport({
    pool: true,
    maxConnections: 1,
    host: c.mayChu,
    port: c.cong,
    secure: c.cong === 465,
    // Cổng khác 465 thì bắt buộc nâng lên TLS trước khi gửi mật khẩu.
    requireTLS: c.cong !== 465,
    auth: { user: c.taiKhoan, pass: c.matKhau },
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 20_000,
  });
  return {
    async gui(thu) {
      await may.sendMail({
        from: { name: "Antigravity", address: c.tu },
        to: { name: "", address: thu.toi },
        subject: thu.tieuDe.replace(/[\r\n]+/g, " "),
        text: thu.chu,
        html: thu.html,
        ...(thu.ngung
          ? { headers: { "List-Unsubscribe": `<${thu.ngung}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } }
          : {}),
      });
    },
    dong: () => may.close(),
  };
}

/** Lỗi gửi thư nói bằng lời làm theo được. */
export function loiGuiThu(loi: unknown): string {
  const ma = (loi as { code?: unknown } | null)?.code;
  if (ma === "EAUTH") {
    return "Hộp thư gửi không nhận mật khẩu. Tạo lại mật khẩu ứng dụng của Google rồi thay biến EMAIL_GUI_MAT_KHAU trên Vercel.";
  }
  if (ma === "ESOCKET" || ma === "ECONNECTION" || ma === "ETIMEDOUT" || ma === "EDNS") {
    return "Không nối được tới máy chủ email. Thử lại sau ít phút.";
  }
  return "Chưa gửi được email. Có thể hộp thư gửi đã hết lượt hôm nay; thử lại ngày mai.";
}
