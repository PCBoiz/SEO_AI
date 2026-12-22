/** Kết quả một lượt nối, đi trên địa chỉ trang sau khi quay về. */
export const KET_QUA_NOI_WP = {
  xong: "Đã nối website. Giờ bạn mở một bài viết và bấm đăng.",
  tu_choi: "Bạn chưa đồng ý ở màn hình WordPress nên chưa nối được. Bấm nối lại khi sẵn sàng.",
  het_han: "Lượt nối đã quá 10 phút. Bấm nối lại từ đầu.",
  khong_mo_duoc: "Không mở được website này. Kiểm lại địa chỉ, hoặc thử lại sau ít phút.",
  khong_phai_wp: "Website này có vẻ không dùng WordPress. Bạn vẫn dùng được: mở bài viết, bấm Chép cả bài rồi dán vào website.",
  bi_tat: "Website này dùng WordPress nhưng đang tắt chức năng kết nối, thường do tiện ích bảo mật hoặc chưa có https. Nhờ người quản lý website bật “Application Passwords”, hoặc chép bài rồi dán tay.",
  khong_du_quyen: "Tài khoản vừa dùng không được phép viết bài trên website. Nối lại bằng tài khoản quản trị hoặc biên tập.",
  loi: "Chưa nối được website. Bấm nối lại; nếu vẫn không được, chép bài rồi dán tay.",
} as const;

export type KetQuaNoiWp = keyof typeof KET_QUA_NOI_WP;
