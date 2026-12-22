/** Mã lỗi trên địa chỉ `/login?oauth_error=…` → câu người dùng hiểu và biết làm gì tiếp. */
const CAU: Record<string, string> = {
  oauth_provider_rejected: "Bạn đã huỷ đăng nhập Google. Bấm lại khi sẵn sàng.",
  oauth_transaction_missing: "Lượt đăng nhập đã hết hạn. Vui lòng bấm lại nút Google.",
  oauth_transaction_expired: "Lượt đăng nhập đã hết hạn. Vui lòng bấm lại nút Google.",
  invalid_oauth_transaction: "Lượt đăng nhập đã hết hạn. Vui lòng bấm lại nút Google.",
  invalid_oauth_callback: "Lượt đăng nhập đã hết hạn. Vui lòng bấm lại nút Google.",
  tai_khoan_bi_khoa: "Tài khoản này đang bị khoá. Liên hệ người quản lý để được mở lại.",
  dang_ky_dong: "Hiện chưa nhận tài khoản mới.",
  dang_ky_qua_tai: "Hôm nay có quá nhiều tài khoản mới. Vui lòng thử lại ngày mai.",
};

export function cauLoiDangNhap(ma: string): string {
  return Object.hasOwn(CAU, ma) ? CAU[ma]! : "Chưa đăng nhập được. Vui lòng thử lại sau ít phút.";
}
