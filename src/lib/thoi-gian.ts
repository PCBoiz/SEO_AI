/** Thời điểm theo cách người Việt hay nói, không phải dấu thời gian máy. */
export function dinhDangLuc(luc: Date, bayGio: Date = new Date()): string {
  const phut = Math.round((bayGio.getTime() - luc.getTime()) / 60_000);
  if (phut < 1) return "vừa xong";
  if (phut < 60) return `${phut} phút trước`;
  const gio = Math.round(phut / 60);
  if (gio < 24) return `${gio} giờ trước`;
  // "vi-VN" chỉ ngày và tháng cho ra "21-12", đọc như phép trừ; ghép tay bằng dấu gạch chéo.
  const [nam, thang, ngay] = luc.toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).split("-");
  return Number(nam) === bayGio.getFullYear() ? `${ngay}/${thang}` : `${ngay}/${thang}/${nam}`;
}
