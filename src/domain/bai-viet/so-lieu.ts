import { LUAT_VIET_BAI } from "@/domain/lich-dang/luat-viet";
import { docHoiDap } from "./van-ban-bai";
import { manhCuaBai } from "./khoi-bai";

/**
 * SOÁT SỐ LIỆU: tìm giá, ngày và con số trong bài để người duyệt đối chiếu.
 *
 * AI viết số rất trơn tru kể cả khi không có nguồn, mà sai giá hay sai ngày là
 * lỗi người đọc trách chủ website. Máy KHÔNG kết luận số nào đúng; nó chỉ chỉ ra
 * chỗ cần nhìn. Số nào người dùng đã tự nhập trong mô tả doanh nghiệp thì bỏ
 * qua, để danh sách còn lại đủ ngắn mà có người đọc hết.
 */
export type LoaiSoLieu = "gia" | "ngay" | "so";

export interface SoLieu {
  loai: LoaiSoLieu;
  chu: string;
  tu: number;
  den: number;
}

const SO = String.raw`\d+(?:[.,]\d+)*`;
const KHOANG = String.raw`${SO}(?:\s*(?:-|–|đến|tới)\s*${SO})?`;
const HET = String.raw`(?![\p{L}\p{N}])`;
const NAM = String.raw`(?:19|20)\d{2}`;
const SAU_NAM = String.raw`(?:\s*(?:,?\s*năm|[/-])\s*${NAM})?`;
const BOI = String.raw`(?:trăm|nghìn|ngàn|triệu|tỷ|tỉ)`;
const TIEN = String.raw`(?:đồng|đ|vnđ|vnd|usd|đô la|đô|₫|\$)`;
const MOI = String.raw`(?:\s*/\s*[\p{L}\d²³]+)?`;
const DON_VI = String.raw`(?:%|phần trăm|m²|m2|m³|m3|km²|km2|km|cm|mm|m|ha|héc-?ta|kg|g|mg|ml|lít|tuổi|người|khách|căn|phòng|tầng|chỗ|suất|năm|tháng|tuần|ngày|giờ|phút|giây|lần|sao|độ|°C)`;

const MAU: { loai: LoaiSoLieu; mau: string }[] = [
  { loai: "so", mau: String.raw`(?:\+84|0)\d{1,3}(?:[ .-]?\d{3}){2}\d?${HET}` },
  { loai: "ngay", mau: String.raw`(?:ngày\s+)?\d{1,2}/\d{1,2}/\d{2,4}${HET}` },
  { loai: "ngay", mau: String.raw`(?:ngày\s+)?\d{1,2}-\d{1,2}-${NAM}${HET}` },
  { loai: "ngay", mau: String.raw`(?:ngày\s+)(?:0?[1-9]|[12]\d|3[01])/(?:0?[1-9]|1[0-2])${HET}` },
  { loai: "ngay", mau: String.raw`(?:ngày\s+\d{1,2}\s+)?tháng\s+(?:1[0-2]|0?[1-9])${SAU_NAM}${HET}` },
  { loai: "ngay", mau: String.raw`(?:0?[1-9]|1[0-2])/${NAM}${HET}` },
  { loai: "ngay", mau: String.raw`quý\s+(?:IV|I{1,3}|[1-4])${SAU_NAM}${HET}` },
  { loai: "gia", mau: String.raw`\$\s?${KHOANG}${HET}` },
  { loai: "gia", mau: String.raw`${KHOANG}\s*${BOI}(?:\s+${BOI})?(?:\s*${TIEN})?${HET}${MOI}` },
  { loai: "gia", mau: String.raw`${KHOANG}\s*${TIEN}(?:(?<=[₫$])|${HET})${MOI}` },
  { loai: "gia", mau: String.raw`${KHOANG}k${HET}` },
  { loai: "ngay", mau: String.raw`(?:năm\s+)?${NAM}(?:\s*(?:-|–|đến)\s*${NAM})?(?![.,]?\d)(?!\s*${DON_VI}${HET})${HET}` },
  { loai: "so", mau: String.raw`${KHOANG}\s*${DON_VI}(?:(?<=%)|${HET})` },
  { loai: "so", mau: KHOANG },
];

// Một biểu thức có nhóm cho từng mẫu: mẫu đứng trước thắng tại cùng một vị trí.
const TIM = new RegExp(
  String.raw`(?<![\p{L}\p{N}]|[\p{N}][.,/]|\p{L}-)(?:${MAU.map((m) => `(${m.mau})`).join("|")})`,
  "giu",
);

/** "5 lý do", "3 bước": số đếm mục của chính bài viết, không phải số liệu. */
const DEM_MUC =
  /^\s+(?:lý do|bước|cách|điều|mẹo|lưu ý|dấu hiệu|câu hỏi|phần|nhóm|yếu tố|tiêu chí|lợi ích|sai lầm|loại|gợi ý|ý|mục|kiểu|thứ|việc|bí quyết|kinh nghiệm|nguyên nhân|giai đoạn|trường hợp|vấn đề|đặc điểm|ưu điểm|nhược điểm)(?![\p{L}])/iu;
/** "Bước 2", "Phần 3": số thứ tự. */
const THU_TU = /(?:bước|phần|mục|cách|câu|câu hỏi|giai đoạn|loại|nhóm|điều|lưu ý|mẹo|hình|bảng)\s+$/iu;

export function timSoLieu(chu: string): SoLieu[] {
  const ra: SoLieu[] = [];
  for (const m of chu.matchAll(TIM)) {
    const tu = m.index;
    const den = tu + m[0].length;
    const truoc = chu.slice(0, tu);
    const sau = chu.slice(den);
    const loai = MAU[m.slice(1).findIndex((x) => x !== undefined)]!.loai;
    if (loai === "so" && /^\d{1,2}$/.test(m[0])) {
      if (DEM_MUC.test(sau) || THU_TU.test(truoc)) continue;
      // Đánh số đầu dòng: "1. Khám", "2) Chụp phim".
      if (truoc.trim() === "" && /^[.):]\s/.test(sau)) continue;
    }
    // "24/7" là cách nói, không phải số liệu.
    if (m[0] === "24" && sau.startsWith("/7")) continue;
    if (m[0] === "7" && truoc.endsWith("24/")) continue;
    ra.push({ loai, chu: m[0], tu, den });
  }
  return ra;
}

/** Hai cách viết cùng một số thì so ra bằng nhau: "năm 2026" và "2026", "30 triệu đồng" và "30 triệu". */
function chuan(chu: string): string {
  return chu
    .toLowerCase()
    .replace(/^(?:ngày|năm)\s+/u, "")
    .replace(/tỉ/gu, "tỷ")
    .replace(/ngàn/gu, "nghìn")
    .replace(/vnđ|vnd|₫|đồng/gu, "đ")
    .replace(/[\s–]/gu, (c) => (c === "–" ? "-" : ""))
    .replace(/(trăm|nghìn|triệu|tỷ)đ$/u, "$1");
}

/** Tập số người dùng đã tự nhập. Phần luật viết do app chèn thêm thì cắt bỏ. */
export function soNguoiDungDaNhap(nguon: readonly unknown[]): ReadonlySet<string> {
  const chu = nguon
    .filter((x): x is string => typeof x === "string")
    .map((x) => x.split(LUAT_VIET_BAI.slice(0, 40))[0]!.normalize("NFC"));
  return new Set(chu.flatMap((c) => timSoLieu(c).map((s) => chuan(s.chu))));
}

export interface ChoSoat extends SoLieu {
  /** Khoá nhớ "đã soát": gồm chữ quanh số, nên sửa chỗ khác trong bài không làm mất. */
  khoa: string;
}

/** Các chỗ cần soát trong MỘT mảnh chữ, dùng cho cả việc tô lẫn việc đếm. */
export function choSoatTrong(chu: string, daNhap: ReadonlySet<string>): ChoSoat[] {
  return timSoLieu(chu)
    .filter((s) => !daNhap.has(chuan(s.chu)))
    .map((s) => ({ ...s, khoa: `${chu.slice(Math.max(0, s.tu - 24), s.tu)}[${s.chu}]${chu.slice(s.den, s.den + 24)}` }));
}

export interface PhanBai {
  tieuDe: string;
  moDau: string;
  thanBai: string;
  hoiDap: string;
}

/** Toàn bộ chỗ cần soát của bài, theo thứ tự đọc, mỗi khoá một lần. */
export function choSoatCuaBai(bai: PhanBai, daNhap: ReadonlySet<string>): ChoSoat[] {
  const hoiDap = docHoiDap(bai.hoiDap);
  const manh = [
    bai.tieuDe,
    ...manhCuaBai(bai.moDau),
    ...manhCuaBai(bai.thanBai),
    ...(hoiDap.length > 0 ? hoiDap.flatMap((q) => [q.hoi, q.dap]) : manhCuaBai(bai.hoiDap)),
  ];
  const ra = new Map<string, ChoSoat>();
  for (const c of manh.flatMap((m) => choSoatTrong(m, daNhap))) if (!ra.has(c.khoa)) ra.set(c.khoa, c);
  return [...ra.values()];
}

/** Chữ người dùng tự nhập cho bài này: đầu vào của lượt viết và hồ sơ website. */
export function nguonSoCuaBai(
  dauVao: Record<string, unknown>,
  duAn?: { name: string; industry?: string | null; location?: string | null } | null,
): string[] {
  return [
    ...["primaryKeyword", "audienceBrief", "location", "pageLabel"].map((k) => dauVao[k]),
    duAn?.name,
    duAn?.industry,
    duAn?.location,
  ].filter((x): x is string => typeof x === "string" && x !== "");
}
