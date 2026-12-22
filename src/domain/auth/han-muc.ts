import { AppError } from "@/domain/shared/app-error";

/**
 * Hạn mức cho người tự đăng ký. AI chạy bằng khoá của chính họ, nhưng máy chủ
 * (Vercel) và cơ sở dữ liệu (Neon) là chủ dự án trả tiền.
 *
 * Chạy trọn một luồng nội dung khoảng 10 bước, dựng một website 4 bước — 150
 * bước là hơn mười lượt trọn vẹn một ngày. Không gian gốc không bị giới hạn.
 */
export const HAN_MUC = {
  buocMoiNgay: 150,
  sitemapMoiNgay: 20,
  tinNhanMoiNgay: 200,
  duAn: 20,
  /** Số tài khoản mới cả hệ thống nhận trong 24 giờ — chặn máy tạo hàng loạt. */
  taiKhoanMoiMoiNgay: 100,
} as const;

export const MOT_NGAY_MS = 24 * 60 * 60 * 1000;

export class HanMucError extends AppError {
  constructor(message: string, details: Record<string, unknown> = {}) {
    super("HAN_MUC_HET", message, { status: 429, details });
  }
}

export function kiemHanMuc(daDung: number, gioiHan: number, cau: string): void {
  if (daDung >= gioiHan) throw new HanMucError(cau, { daDung, gioiHan });
}
