import { AiProviderError } from "@/infrastructure/ai/ai-provider-error";

/**
 * Lỗi của hãng AI, nói bằng lời người dùng làm theo được: chuyện gì xảy ra và
 * bấm gì tiếp. Mã lỗi gốc vẫn được giữ, nhưng nằm ở phần chi tiết kỹ thuật.
 */
export function loiAiDeHieu(loi: AiProviderError): string {
  const status = typeof loi.details?.status === "number" ? loi.details.status : undefined;
  const detail = typeof loi.details?.detail === "string" ? loi.details.detail : "";

  if (loi.code === "AI_PROVIDER_UNREACHABLE") return "Hãng AI không trả lời. Đợi một phút rồi bấm chạy lại.";
  if (loi.code === "AI_PROVIDER_EMPTY_RESPONSE") return "AI trả về bài trống. Bấm chạy lại là được.";
  if (loi.code === "AI_PROVIDER_INVALID_RESPONSE") return "AI trả lời không đúng dạng. Bấm chạy lại là được.";
  if (loi.code !== "AI_PROVIDER_REJECTED") return loi.message;

  // Xét tiền trước mã lỗi: hãng trả 400, 402 hoặc 429 đều có khi chỉ vì hết tiền.
  // Gemini cũng nhắc "billing" khi hết lượt MIỄN PHÍ, nên hãng này đi nhánh 429.
  if (
    loi.details?.provider !== "gemini" &&
    (status === 402 || /credit balance|billing|purchase credits|insufficient.*(funds|balance|quota)/i.test(detail))
  ) {
    return "Tài khoản AI của bạn đã hết tiền. Nạp thêm ở trang của hãng, hoặc đổi sang khoá Google miễn phí ở trang Khoá AI.";
  }
  if (status === 429) {
    return "Khoá AI đã dùng hết lượt lúc này. Đợi một phút rồi chạy lại; nếu vẫn báo vậy thì ngày mai lượt sẽ đầy lại.";
  }
  if (status === 401 || status === 403 || /api key not valid|invalid api key/i.test(detail)) {
    return "Khoá AI không đúng hoặc đã bị xoá. Lấy khoá mới rồi dán lại ở trang Khoá AI.";
  }
  if (status === 404) return "Khoá của bạn không dùng được mẫu AI đang chọn. Vào trang Khoá AI, chọn mẫu khác.";
  if (status !== undefined && status >= 500) return "Hãng AI đang quá tải. Đợi vài phút rồi bấm chạy lại.";
  return "Hãng AI không nhận yêu cầu này. Thử lại, hoặc chọn mẫu AI khác ở trang Khoá AI.";
}

/** Phần dành cho người gỡ lỗi. Chưa che bí mật: nơi gọi phải tự che. */
export function chiTietLoiAi(loi: AiProviderError): string {
  const phan = [
    typeof loi.details?.provider === "string" ? loi.details.provider : "",
    typeof loi.details?.status === "number" ? `HTTP ${loi.details.status}` : "",
    typeof loi.details?.detail === "string" ? `"${loi.details.detail}"` : "",
  ].filter(Boolean);
  return phan.join(", ");
}
