/**
 * Địa chỉ gốc của website WordPress, suy từ nơi `/wp-json/` thật sự trả lời.
 * Giữ cả thư mục con: WordPress hay được cài ở `ten-mien.vn/blog`, bỏ mất
 * `/blog` là gọi nhầm sang trang khác. Bị chuyển sang đường dẫn lạ thì chỉ lấy
 * tên miền.
 */
export function gocWordpress(diaChiWpJson: string): string | null {
  if (!URL.canParse(diaChiWpJson)) return null;
  const { origin, pathname } = new URL(diaChiWpJson);
  const thuMuc = /^(.*?)\/+wp-json\/?$/.exec(pathname)?.[1] ?? "";
  return origin + thuMuc;
}
