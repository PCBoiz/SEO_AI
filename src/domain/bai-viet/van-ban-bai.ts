/**
 * Đọc chữ của bài viết từ đầu ra các module nội dung.
 *
 * Thuần, không import gì: trang xem bài (trình duyệt) và hai module đăng bài
 * (máy chủ) phải hiểu "tiêu đề của bài" GIỐNG NHAU. Trước đây mỗi module đăng
 * giữ một bản chép riêng; thêm trang xem bài thành bản thứ ba thì người dùng sẽ
 * thấy một tiêu đề trên màn hình và một tiêu đề khác trên website.
 */

/** Bỏ dòng nhãn "## …" do `flattenModuleOutput` chèn (nhãn khối, không phải nội dung). */
export function stripBlockLabels(value: string): string {
  return value
    .split("\n")
    .filter((line, index) => !(index === 0 && line.startsWith("## ")))
    .join("\n");
}

const DANH_SO = /^[\s>*#-]*\d+[.)]\s*/;

/**
 * Mọi tiêu đề khả dĩ, theo thứ tự AI đưa ra.
 *
 * Câu lệnh xin AI "ghi ngắn gọn lý do" sau mỗi tiêu đề, nên phải bỏ được lý do:
 * có dòng đánh số thì chỉ dòng đánh số là tiêu đề, và phần in đậm đầu dòng
 * thắng phần chữ đi sau nó.
 */
export function docTieuDe(headlines: string | null | undefined): string[] {
  if (!headlines) return [];
  const dong = stripBlockLabels(headlines).split("\n");
  const coSo = dong.filter((d) => DANH_SO.test(d));
  const ra: string[] = [];
  for (const raw of coSo.length > 0 ? coSo : dong) {
    const tho = raw.replace(DANH_SO, "").replace(/^[#>\s-]+/, "").trim();
    const dam = /^\*\*(.+?)\*\*/.exec(tho)?.[1];
    const line = (dam ?? tho)
      .replace(/\*\*/g, "")
      .replace(/^[*\s]+/, "")
      .trim()
      .replace(/^["“”]+|["“”]+$/g, "")
      .trim();
    if (line.length >= 15 && line.length <= 120 && !ra.includes(line)) ra.push(line);
  }
  return ra;
}

/** Đưa tiêu đề người dùng chọn lên đầu, giữ nguyên các phương án còn lại. */
export function datTieuDe(headlines: string, chon: string): string {
  const dau = `1. ${chon.trim()}`;
  const conLai = stripBlockLabels(headlines)
    .split("\n")
    .filter((d) => d.trim() !== dau)
    .join("\n")
    .trimStart();
  return `${dau}\n${conLai}`;
}

export function firstHeadline(headlines: string | null | undefined): string | null {
  return docTieuDe(headlines)[0] ?? null;
}

export interface HoiDap {
  hoi: string;
  dap: string;
}

/** Tách "Hỏi: … / Đáp: …" thành từng cặp. Không nhận ra thì trả mảng rỗng. */
export function docHoiDap(faq: string | null | undefined): HoiDap[] {
  if (!faq) return [];
  const ra: HoiDap[] = [];
  for (const raw of faq.split(/\r?\n/)) {
    const dong = raw.replace(/\*\*/g, "").replace(/^[\s#>*-]+/, "").trim();
    if (!dong) continue;
    const hoi = /^(?:\d+[.)]\s*)?(?:câu hỏi|hỏi|q)\s*\d*\s*[:.]\s*(.+)$/i.exec(dong);
    if (hoi) {
      ra.push({ hoi: hoi[1], dap: "" });
      continue;
    }
    const cuoi = ra.at(-1);
    if (!cuoi) continue;
    const chu = dong.replace(/^(?:trả lời|đáp|a)\s*\d*\s*[:.]\s*/i, "");
    cuoi.dap = cuoi.dap ? `${cuoi.dap}\n${chu}` : chu;
  }
  return ra.filter((x) => x.dap);
}

/** Bài hoàn chỉnh dạng văn bản, để chép hoặc tải về. */
export function ghepBai(b: { tieuDe: string; moDau?: string; thanBai: string; faq?: string }): string {
  return [
    `# ${b.tieuDe}`,
    b.moDau?.trim(),
    b.thanBai.trim(),
    b.faq?.trim() ? `## Câu hỏi thường gặp\n\n${b.faq.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function demTu(...doan: (string | undefined)[]): number {
  return doan.join(" ").split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
}
