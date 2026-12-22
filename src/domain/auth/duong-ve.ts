/**
 * Nơi được phép đưa người dùng tới sau khi đăng nhập từ một đường dẫn trong
 * email. Chỉ nhận trang bài viết và trang website của chính app: nhận bừa địa
 * chỉ là biến trang đăng nhập thành cửa chuyển hướng sang trang lừa đảo.
 */
export const COOKIE_DUONG_VE = "antigravity_ve";
export const DUONG_VE_SONG_GIAY = 15 * 60;

const CHO_PHEP = /^\/(?:outputs\/[A-Za-z0-9_-]{1,80}(?:\?sua=1)?|projects\/[A-Za-z0-9_-]{1,80})$/;

export function duongVe(gia: string | null | undefined): string | null {
  return gia && CHO_PHEP.test(gia) ? gia : null;
}
