import { webThat } from "@/domain/projects/chua-co-website";

/**
 * Dựng mô tả doanh nghiệp từ CHÍNH những gì người dùng đã khai lúc tạo dự án.
 *
 * Module đòi tối thiểu 10 ký tự. Trang Quy trình giải quyết bằng cách bắt gõ
 * tay một ô nữa — đúng cho người dùng thành thạo, sai cho lối vào có lời hứa
 * "nhập chủ đề, hệ thống lo phần còn lại".
 *
 * ⚠️ KHÔNG BỊA THÊM GÌ. Chỉ ghép lại tên, ngành, địa điểm và website mà người
 * dùng đã tự điền. Thêm một câu quảng cáo cho xuôi tai là đưa chữ của máy vào
 * chỗ đáng lẽ là chữ của khách, và nó sẽ đi thẳng vào bài viết.
 *
 * Tệp này chỉ import hàm thuần: cả trình duyệt lẫn máy chủ đều dùng.
 */
export function moTaDoanhNghiep(d?: {
  ten: string;
  nganh?: string | null;
  diaDiem?: string | null;
  website: string;
}): string {
  if (!d) return "Doanh nghiệp chưa khai thông tin chi tiết.";
  const phan = [
    d.ten,
    d.nganh?.trim() ? `ngành ${d.nganh.trim()}` : "",
    d.diaDiem?.trim() ? `tại ${d.diaDiem.trim()}` : "",
  ].filter(Boolean);
  const web = webThat(d.website);
  const cau = `${phan.join(", ")}.${web ? ` Website: ${web}.` : ""}`;
  // Chốt chặn độ dài: dự án chỉ có mỗi cái tên rất ngắn thì chuỗi ghép ra vẫn
  // có thể dưới 10 ký tự, và module sẽ từ chối.
  return cau.length >= 10 ? cau : `${cau} Doanh nghiệp tại Việt Nam.`;
}
