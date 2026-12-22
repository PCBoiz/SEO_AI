/** Dấu ngăn giữa câu cho người dùng và phần cho người gỡ lỗi, trong một chuỗi lỗi. */
export const DAU_CHI_TIET = "\nChi tiết kỹ thuật: ";

export function tachCauLoi(loi: string): { cau: string; chiTiet: string } {
  const i = loi.indexOf(DAU_CHI_TIET);
  return i < 0 ? { cau: loi, chiTiet: "" } : { cau: loi.slice(0, i), chiTiet: loi.slice(i + DAU_CHI_TIET.length) };
}
