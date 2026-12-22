import type { AiProviderId } from "./ai-model-provider";

/**
 * Đoán khoá AI của hãng nào từ chính chuỗi khoá, để người dùng chỉ phải DÁN.
 *
 * Chỉ trả lời khi chắc: `sk-` trần có ở cả OpenAI đời cũ lẫn DeepSeek, nên khác
 * khuôn 32 ký tự hex của DeepSeek thì trả null và để người dùng tự chọn — đoán
 * sai thì họ nhận câu "khoá không hợp lệ" cho một khoá đúng.
 *
 * Gemini có hai dạng: `AIza…` (cũ) và `AQ.…` (Google AI Studio cấp từ 2026).
 */
export function doanNhaCungCap(khoa: string): AiProviderId | null {
  const k = khoa.trim();
  if (k.startsWith("sk-ant-")) return "anthropic";
  if (/^(AIza|AQ\.)/.test(k)) return "gemini";
  if (/^sk-(proj|svcacct|admin)-/.test(k)) return "openai";
  if (/^sk-[0-9a-f]{32}$/.test(k)) return "deepseek";
  return null;
}

/**
 * Model cho người dùng khoá Google MIỄN PHÍ. Mức miễn phí của các bản Flash đầy
 * đủ chỉ khoảng 20 lượt một ngày (chưa đủ ba bài), bản Lite khoảng 500. Google
 * không công bố con số; đây là số các dự án miễn phí đọc được cuối 2026.
 */
export const MODEL_GOOGLE_MIEN_PHI = "gemini-3.5-flash-lite";

/** Trang lấy khoá của từng hãng. */
export const NOI_LAY_KHOA: Record<AiProviderId, string> = {
  gemini: "https://aistudio.google.com/apikey",
  openai: "https://platform.openai.com/api-keys",
  deepseek: "https://platform.deepseek.com/api_keys",
  anthropic: "https://platform.claude.com/settings/keys",
};

/** `tencongty.vn` → `https://tencongty.vn`; đã có giao thức thì giữ nguyên. */
export function themHttps(dia: string): string {
  const d = dia.trim();
  return !d || /^https?:\/\//i.test(d) ? d : `https://${d}`;
}
