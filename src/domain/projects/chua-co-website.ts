/**
 * Người chưa có website vẫn dùng được: viết bài, dựng web mới.
 *
 * Cột `website` bắt buộc có địa chỉ, nên trường hợp này ghi một địa chỉ giữ chỗ
 * thuộc `.example` (đuôi dành riêng, không ai đăng ký được). Mọi nơi ĐỌC địa chỉ
 * để hiện ra hoặc đưa cho AI phải đi qua `webThat`: sót một chỗ là bài viết mời
 * khách vào một trang không tồn tại.
 *
 * Tệp này KHÔNG import gì: cả trình duyệt lẫn máy chủ đều dùng.
 */
export const CHUA_CO_WEBSITE = "https://chua-co-website.example/";

export function chuaCoWebsite(dia: string | null | undefined): boolean {
  if (!dia?.trim()) return true;
  try {
    return new URL(dia).hostname === "chua-co-website.example";
  } catch {
    return false;
  }
}

/** Địa chỉ thật, hoặc chuỗi rỗng khi chưa có. */
export function webThat(dia: string | null | undefined): string {
  return chuaCoWebsite(dia) ? "" : (dia as string);
}

/** Tên miền để hiện cho người đọc. */
export function tenMienHien(dia: string): string {
  if (chuaCoWebsite(dia)) return "Chưa có website";
  try {
    return new URL(dia).hostname;
  } catch {
    return dia;
  }
}
