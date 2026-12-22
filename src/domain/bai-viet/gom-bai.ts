import type { ModuleJob } from "@/domain/modules/module-job";
import { firstHeadline } from "./van-ban-bai";

/**
 * GOM các lượt chạy rời thành từng BÀI VIẾT.
 *
 * Một bài là bốn lượt chạy (tiêu đề, mở đầu, thân bài, hỏi đáp) cộng lượt đăng.
 * Kho kết quả cũ liệt kê từng lượt, nên người dùng tìm "bài hôm qua" thì gặp
 * bốn dòng rời và phải tự ghép.
 *
 * Mỏ neo là lượt VIẾT THÂN BÀI: không có thân bài thì chưa gọi là bài. Các mảnh
 * còn lại lấy theo thứ tự tin cậy:
 *   1. `upstreamJobIds` trong đầu vào: chính lượt đó ghi lại nó dùng mảnh nào.
 *   2. Bản cùng dự án, cùng từ khoá, mới nhất TRƯỚC lúc viết thân bài (hỏi đáp
 *      thì sớm nhất SAU đó). Chỉ dùng cho dữ liệu cũ chưa ghi mục 1.
 */
export const MA_TIEU_DE = "RIS_CONTENT_HEADLINE";
export const MA_MO_DAU = "RIS_CONTENT_INTRO";
export const MA_THAN_BAI = "RIS_CONTENT_SECTIONS";
export const MA_HOI_DAP = "RIS_GEO_SCHEMA";
export const MA_DANG = ["RIS_VHGG_PUBLISH", "RIS_WP_PUBLISH"] as const;

const MA_CUA_BAI = new Set<string>([MA_TIEU_DE, MA_MO_DAU, MA_THAN_BAI, MA_HOI_DAP, ...MA_DANG]);

type Luot = Pick<ModuleJob, "id" | "projectId" | "moduleKey" | "status" | "input" | "output" | "createdAt" | "updatedAt">;

export interface BaiViet<T extends Luot = Luot> {
  /** Mã của lượt viết thân bài, dùng làm địa chỉ của bài. */
  id: string;
  projectId: string;
  tuKhoa: string;
  tieuDe: string;
  luc: Date;
  tieuDeJob: T | null;
  moDauJob: T | null;
  thanBaiJob: T;
  hoiDapJob: T | null;
  dang: { kenh: (typeof MA_DANG)[number]; luc: Date; postUrl: string; ketQua: string } | null;
}

const chu = (x: unknown): string => (typeof x === "string" ? x : "");

export function chuanTuKhoa(x: unknown): string {
  return chu(x).normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ");
}

function nguon(job: Luot): string[] {
  const ds = job.input.upstreamJobIds;
  return Array.isArray(ds) ? ds.filter((x): x is string => typeof x === "string") : [];
}

export function laManhCuaBai(moduleKey: string): boolean {
  return MA_CUA_BAI.has(moduleKey);
}

export function gomBaiViet<T extends Luot>(jobs: readonly T[]): BaiViet<T>[] {
  const xong = jobs.filter((j) => j.status === "succeeded" && j.output && MA_CUA_BAI.has(j.moduleKey));
  const theoId = new Map(xong.map((j) => [j.id, j]));
  const luc = (j: Luot) => j.createdAt.getTime();
  const than = xong.filter((j) => j.moduleKey === MA_THAN_BAI).sort((a, b) => luc(b) - luc(a));

  return than.map((t) => {
    const khoa = chuanTuKhoa(t.input.primaryKeyword);
    const cungBai = (j: T) =>
      j.projectId === t.projectId && khoa !== "" && chuanTuKhoa(j.input.primaryKeyword) === khoa;

    const truoc = (ma: string): T | null => {
      const ghi = nguon(t)
        .map((id) => theoId.get(id))
        .find((j) => j?.moduleKey === ma && j.projectId === t.projectId);
      if (ghi) return ghi;
      return (
        xong
          .filter((j) => j.moduleKey === ma && cungBai(j) && luc(j) <= luc(t))
          .sort((a, b) => luc(b) - luc(a))[0] ?? null
      );
    };

    // Bài viết lại cùng từ khoá: hỏi đáp chạy sau lần viết KẾ TIẾP là của lần đó.
    const lanSau = than.filter((k) => k.id !== t.id && cungBai(k) && luc(k) > luc(t)).sort((a, b) => luc(a) - luc(b))[0];
    const hoiDap =
      xong
        .filter((j) => j.moduleKey === MA_HOI_DAP && j.projectId === t.projectId && nguon(j).includes(t.id))
        .sort((a, b) => luc(b) - luc(a))[0] ??
      xong
        .filter(
          (j) =>
            j.moduleKey === MA_HOI_DAP &&
            nguon(j).length === 0 &&
            cungBai(j) &&
            luc(j) >= luc(t) &&
            (!lanSau || luc(j) < luc(lanSau)),
        )
        .sort((a, b) => luc(a) - luc(b))[0] ??
      null;

    // Lượt đăng chỉ nhận khi nó GHI RÕ đã dùng thân bài này. Đoán theo thời gian
    // có thể gắn nhầm "đã đăng" cho bài chưa đăng.
    const dang = xong
      .filter((j) => (MA_DANG as readonly string[]).includes(j.moduleKey) && nguon(j).includes(t.id))
      .sort((a, b) => luc(b) - luc(a))[0];

    const tieuDeJob = truoc(MA_TIEU_DE);
    // Tiêu đề điền lúc đăng thắng tiêu đề đầu tiên AI gợi ý, TRỪ khi người dùng
    // sửa tiêu đề sau lần đăng đó.
    const tieuDeDang = dang && !(tieuDeJob && tieuDeJob.updatedAt > dang.createdAt) ? chu(dang.input.title).trim() : "";
    return {
      id: t.id,
      projectId: t.projectId,
      tuKhoa: chu(t.input.primaryKeyword).trim(),
      tieuDe:
        tieuDeDang ||
        firstHeadline(chu(tieuDeJob?.output?.headlines)) ||
        chu(t.input.primaryKeyword).trim() ||
        "Bài chưa có tiêu đề",
      luc: t.createdAt,
      tieuDeJob,
      moDauJob: truoc(MA_MO_DAU),
      thanBaiJob: t,
      hoiDapJob: hoiDap,
      dang: dang
        ? {
            kenh: dang.moduleKey as (typeof MA_DANG)[number],
            luc: dang.createdAt,
            postUrl: chu(dang.output?.postUrl),
            ketQua: chu(dang.output?.result),
          }
        : null,
    };
  });
}
