import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import { gomBaiViet, laManhCuaBai } from "@/domain/bai-viet/gom-bai";
import { choSoatCuaBai, nguonSoCuaBai, soNguoiDungDaNhap } from "@/domain/bai-viet/so-lieu";
import type { LuotLich } from "@/domain/lich-dang/lich-dang-thuan";
import { soanThuSang, type TinSang } from "@/domain/lich-dang/thu-sang";
import { duongDuyet } from "@/domain/lich-dang/tom-tat";
import { ConfigurationError } from "@/domain/shared/app-error";
import { loiGuiThu, moHopThu } from "@/infrastructure/email/gui-thu.server";
import { logger } from "@/infrastructure/observability/logger";
import { tachCauLoi } from "@/lib/ai/tach-cau-loi";
import { databaseAdapter } from "@/lib/db";
import { pgProjectIntegrations, pgProjects, pgUsers } from "@/lib/db/postgres-schema";
import { projectIntegrations, projects, users } from "@/lib/db/schema";
import { docCauHinh, khoaCuaLuot, vaiTro, type CauHinhLuu } from "@/lib/lich-dang/lich-dang.server";
import { getModuleJobRepository } from "@/lib/modules/module-engine.server";

/* ══════════════════════════════════════════════════════════════════════════
   EMAIL BUỔI SÁNG cho người bật lịch tự viết

   Cron tối (`/lich-dang/cron`, 19:00) viết bài; cron sáng (`/lich-dang/thu-sang`,
   07:00) báo kết quả. Tách hai cron vì gói Hobby chỉ cho mỗi cron một lần một
   ngày, và vì không ai muốn nhận thư lúc bài còn viết dở.

   KHÔNG GỬI HAI LẦN: Vercel có thể gọi cron trùng. Mỗi lượt được ĐÁNH DẤU trước
   khi gửi, bằng câu lệnh chỉ ăn khi bản ghi chưa ai sửa từ lúc đọc
   (`updatedAt`); lượt gọi thứ hai không giành được thì bỏ qua. Gửi hỏng thì gỡ
   dấu, sáng mai gửi lại.
   ══════════════════════════════════════════════════════════════════════════ */

const LOAI = "lich_dang" as const;

/** Kết quả cũ hơn ngần này thì thôi, để bật email lần đầu không dội cả tháng bài cũ. */
const TIN_CU_SAU_MS = 48 * 3_600_000;
/** Ngừng nhận việc mới trước trần 300 giây của Vercel. */
const HET_GIO_MS = 230_000;

type BanGhi = {
  projectId: string;
  workspaceId: string;
  tenDuAn: string;
  nganh: string | null;
  diaDiem: string | null;
  config: unknown;
  updatedAt: Date;
};

async function docLich(projectId?: string): Promise<BanGhi[]> {
  if (databaseAdapter.kind === "neon") {
    return databaseAdapter.db
      .select({
        projectId: pgProjects.id,
        workspaceId: pgProjects.workspaceId,
        tenDuAn: pgProjects.name,
        nganh: pgProjects.industry,
        diaDiem: pgProjects.location,
        config: pgProjectIntegrations.config,
        updatedAt: pgProjectIntegrations.updatedAt,
      })
      .from(pgProjectIntegrations)
      .innerJoin(pgProjects, eq(pgProjects.id, pgProjectIntegrations.projectId))
      .where(
        and(
          eq(pgProjectIntegrations.type, LOAI),
          eq(pgProjectIntegrations.status, "configured"),
          eq(pgProjects.status, "active"),
          projectId ? eq(pgProjects.id, projectId) : undefined,
        ),
      )
      .orderBy(asc(pgProjects.createdAt));
  }
  return databaseAdapter.db
    .select({
      projectId: projects.id,
      workspaceId: projects.workspaceId,
      tenDuAn: projects.name,
      nganh: projects.industry,
      diaDiem: projects.location,
      config: projectIntegrations.config,
      updatedAt: projectIntegrations.updatedAt,
    })
    .from(projectIntegrations)
    .innerJoin(projects, eq(projects.id, projectIntegrations.projectId))
    .where(
      and(
        eq(projectIntegrations.type, LOAI),
        eq(projectIntegrations.status, "configured"),
        eq(projects.status, "active"),
        projectId ? eq(projects.id, projectId) : undefined,
      ),
    )
    .orderBy(asc(projects.createdAt));
}

/** Ghi chỉ khi chưa ai sửa từ lúc đọc. Trả `false` khi đã có người sửa. */
async function ghiNeuChuaDoi(row: BanGhi, config: CauHinhLuu): Promise<boolean> {
  // Mốc mới phải KHÁC mốc cũ, kể cả trên SQLite vốn chỉ lưu tới giây.
  const moi = new Date(Math.max(Date.now(), row.updatedAt.getTime() + 1_000));
  if (databaseAdapter.kind === "neon") {
    const ra = await databaseAdapter.db
      .update(pgProjectIntegrations)
      .set({ config, updatedAt: moi })
      .where(
        and(
          eq(pgProjectIntegrations.projectId, row.projectId),
          eq(pgProjectIntegrations.type, LOAI),
          eq(pgProjectIntegrations.updatedAt, row.updatedAt),
        ),
      )
      .returning({ id: pgProjectIntegrations.id });
    return ra.length > 0;
  }
  return (
    databaseAdapter.db
      .update(projectIntegrations)
      .set({ config, updatedAt: moi })
      .where(
        and(
          eq(projectIntegrations.projectId, row.projectId),
          eq(projectIntegrations.type, LOAI),
          eq(projectIntegrations.updatedAt, row.updatedAt),
        ),
      )
      .returning({ id: projectIntegrations.id })
      .all().length > 0
  );
}

/** Đọc lại bản mới nhất rồi sửa; thua người khác thì đọc lại và thử tiếp. */
async function suaLich(projectId: string, sua: (c: CauHinhLuu) => void): Promise<boolean> {
  for (let i = 0; i < 4; i += 1) {
    const [row] = await docLich(projectId);
    const c = row ? docCauHinh(row.config) : null;
    if (!row || !c) return false;
    sua(c);
    if (await ghiNeuChuaDoi(row, c)) return true;
  }
  return false;
}

async function emailCua(userId: string): Promise<string | null> {
  const [u] =
    databaseAdapter.kind === "neon"
      ? await databaseAdapter.db
          .select({ email: pgUsers.email, status: pgUsers.status })
          .from(pgUsers)
          .where(eq(pgUsers.id, userId))
          .limit(1)
      : await databaseAdapter.db
          .select({ email: users.email, status: users.status })
          .from(users)
          .where(eq(users.id, userId))
          .limit(1);
  return u?.status === "active" ? u.email : null;
}

/* ─────────────────────────── Đường dẫn trong thư ──────────────────────── */

/** Địa chỉ công khai của app. Không lấy từ yêu cầu: cron có thể gọi bằng tên máy nội bộ. */
export function gocCongKhai(): string {
  return new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").origin;
}

function moUrl(goc: string, toi: string): string {
  return `${goc}/api/v1/mo?toi=${encodeURIComponent(toi)}`;
}

function kyNgung(projectId: string): string {
  const khoa = process.env.AUTH_SESSION_SECRET;
  if (!khoa) throw new ConfigurationError("AUTH_SESSION_SECRET_MISSING", "Thiếu khoá ký của máy chủ.");
  return createHmac("sha256", khoa).update(`ngung-thu-sang:${projectId}`).digest("base64url");
}

export function ngungUrl(goc: string, projectId: string): string {
  return `${goc}/api/v1/lich-dang/ngung-thu?duAn=${encodeURIComponent(projectId)}&ky=${kyNgung(projectId)}`;
}

/** Chữ ký trong đường dẫn ngừng nhận có đúng không (bấm từ thư, không cần đăng nhập). */
export function dungChuKyNgung(projectId: string, ky: string): boolean {
  const a = Buffer.from(kyNgung(projectId));
  const b = Buffer.from(ky);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Một thư gộp mọi website của một người, nên ngừng nhận là ngừng cho tất cả. */
export async function ngungThuSang(projectId: string): Promise<boolean> {
  const tatCa = (await docLich()).map((row) => ({ row, c: docCauHinh(row.config) }));
  const chu = tatCa.find((x) => x.row.projectId === projectId)?.c?.userId;
  if (!chu) return false;
  let duocHet = true;
  for (const { row } of tatCa.filter((x) => x.c?.userId === chu)) {
    duocHet =
      (await suaLich(row.projectId, (c) => {
        c.cauHinh.emailSang = false;
      })) && duocHet;
  }
  return duocHet;
}

/* ─────────────────────────── Gom tin ──────────────────────────────────── */

async function tinCuaLuot(row: BanGhi, luot: LuotLich, goc: string): Promise<TinSang | null> {
  const kho = getModuleJobRepository();
  const trang = moUrl(goc, `/projects/${row.projectId}`);
  if (luot.ketQua !== "da-dang") {
    const lyDo = tachCauLoi(luot.loi ?? "").cau.split("\n")[0]!.trim();
    return {
      loai: "hong",
      tenDuAn: row.tenDuAn,
      chuDe: luot.chuDe,
      lyDo: lyDo.length > 220 ? `${lyDo.slice(0, 220)}…` : lyDo,
      moUrl: trang,
    };
  }
  const [cuaLuot, ganDay] = await Promise.all([
    kho.listByIdempotencyKeys(row.workspaceId, row.projectId, khoaCuaLuot(row.projectId, luot)),
    kho.listRecentByWorkspace(row.workspaceId, 60),
  ]);
  const ma = new Set(cuaLuot.map((j) => j.id));
  const tatCa = [...cuaLuot, ...ganDay.filter((j) => !ma.has(j.id) && laManhCuaBai(j.moduleKey))];
  const bai = gomBaiViet(tatCa).find((b) => ma.has(b.id));
  if (!bai) return null;
  // Tự tay đăng từ tối qua rồi thì sáng nay không còn gì để duyệt.
  if (luot.khongDang && bai.dang) return null;

  const chu = (x: unknown): string => (typeof x === "string" ? x : "");
  const moDau = chu(bai.moDauJob?.output?.intro);
  const daNhap = soNguoiDungDaNhap(
    nguonSoCuaBai(bai.thanBaiJob.input, { name: row.tenDuAn, industry: row.nganh, location: row.diaDiem }),
  );
  return {
    loai: "co-bai",
    tenDuAn: row.tenDuAn,
    tieuDe: bai.tieuDe,
    moDau: moDau.replace(/^#+ .*$/gm, ""),
    soLieu: choSoatCuaBai(
      { tieuDe: bai.tieuDe, moDau, thanBai: chu(bai.thanBaiJob.output?.sections), hoiDap: chu(bai.hoiDapJob?.output?.faq) },
      daNhap,
    ).map((c) => c.chu),
    docUrl: moUrl(goc, `/outputs/${bai.id}`),
    suaUrl: moUrl(goc, `/outputs/${bai.id}?sua=1`),
    duyetUrl: luot.postUrl ? duongDuyet(luot.postUrl) : undefined,
  };
}

/** Các lượt đã chốt mà chưa báo. Lượt hỏng đã có lượt viết lại cùng ngày thì thôi. */
function luotCanBao(c: CauHinhLuu, bayGio: Date): LuotLich[] {
  return c.luot.filter(
    (l) =>
      l.ketQua !== undefined &&
      !l.daBaoThu &&
      l.xongLuc !== undefined &&
      bayGio.getTime() - new Date(l.xongLuc).getTime() < TIN_CU_SAU_MS &&
      !(l.ketQua !== "da-dang" && c.luot.some((k) => k.ngay === l.ngay && k.lan > l.lan)),
  );
}

export interface KetQuaThuSang {
  bat: boolean;
  daGui: number;
  hong: number;
  boLai: number;
}

export async function guiThuSang(bayGio: Date = new Date()): Promise<KetQuaThuSang> {
  const hop = moHopThu();
  if (!hop) return { bat: false, daGui: 0, hong: 0, boLai: 0 };
  const batDau = Date.now();
  const goc = gocCongKhai();
  const dau = bayGio.toISOString();
  const ra: KetQuaThuSang = { bat: true, daGui: 0, hong: 0, boLai: 0 };

  try {
    // Một người có nhiều website thì nhận MỘT thư.
    const theoNguoi = new Map<string, { row: BanGhi; c: CauHinhLuu }[]>();
    for (const row of await docLich()) {
      const c = docCauHinh(row.config);
      if (!c || c.cauHinh.emailSang === false) continue;
      const hetChuDe = c.cauHinh.bat && c.ketQuaGoCuoi === "het-chu-de" && !c.baoHetChuDe;
      if (luotCanBao(c, bayGio).length === 0 && !hetChuDe) continue;
      theoNguoi.set(c.userId, [...(theoNguoi.get(c.userId) ?? []), { row, c }]);
    }

    for (const [userId, cac] of theoNguoi) {
      if (Date.now() - batDau > HET_GIO_MS) {
        ra.boLai += 1;
        continue;
      }
      const giuDuoc: string[] = [];
      try {
        const toi = await emailCua(userId);
        if (!toi) continue;
        const tin: TinSang[] = [];
        for (const { row, c } of cac) {
          if (!(await vaiTro(row.workspaceId, userId))) continue;
          const luot = luotCanBao(c, bayGio);
          const hetChuDe = c.cauHinh.bat && c.ketQuaGoCuoi === "het-chu-de" && !c.baoHetChuDe;
          for (const l of luot) l.daBaoThu = dau;
          if (hetChuDe) c.baoHetChuDe = dau;
          if (!(await ghiNeuChuaDoi(row, c))) continue;
          giuDuoc.push(row.projectId);
          for (const l of luot) {
            const t = await tinCuaLuot(row, l, goc);
            if (t) tin.push(t);
          }
          if (hetChuDe) tin.push({ loai: "het-chu-de", tenDuAn: row.tenDuAn, moUrl: moUrl(goc, `/projects/${row.projectId}`) });
        }
        if (tin.length === 0) continue;
        const ngung = ngungUrl(goc, giuDuoc[0]!);
        await hop.gui({ toi, ngung, ...soanThuSang(tin, ngung) });
        ra.daGui += 1;
      } catch (error) {
        ra.hong += 1;
        logger.error({ userId, loi: loiGuiThu(error), ma: (error as { code?: string })?.code }, "thu_sang: gui hong");
        // Gỡ dấu để sáng mai gửi lại.
        for (const projectId of giuDuoc) {
          await suaLich(projectId, (c) => {
            for (const l of c.luot) if (l.daBaoThu === dau) delete l.daBaoThu;
            if (c.baoHetChuDe === dau) delete c.baoHetChuDe;
          }).catch(() => false);
        }
      }
    }
  } finally {
    hop.dong();
  }
  return ra;
}

/** Lá thư mẫu, để chủ dự án biết hộp thư gửi đã cài đúng mà không phải đợi tới sáng. */
export async function guiThuMau(userId: string, projectId: string): Promise<{ ok: true; toi: string } | { ok: false; lyDo: string }> {
  const hop = moHopThu();
  if (!hop) return { ok: false, lyDo: "Máy chủ chưa cài hộp thư gửi." };
  try {
    const toi = await emailCua(userId);
    if (!toi) return { ok: false, lyDo: "Tài khoản này chưa có email." };
    const goc = gocCongKhai();
    const mo = moUrl(goc, `/projects/${projectId}`);
    const thu = soanThuSang(
      [
        {
          loai: "co-bai",
          tenDuAn: "Thư mẫu",
          tieuDe: "Đây là email bạn sẽ nhận mỗi sáng",
          moDau: "Khi máy viết xong một bài, thư này có tiêu đề, vài dòng đầu và nút mở thẳng bài đó.",
          soLieu: [],
          docUrl: mo,
          suaUrl: mo,
        },
      ],
      ngungUrl(goc, projectId),
    );
    await hop.gui({ toi, ...thu, tieuDe: "Thư mẫu từ Antigravity" });
    return { ok: true, toi };
  } catch (error) {
    logger.warn({ ma: (error as { code?: string })?.code }, "thu_sang: gui thu mau hong");
    return { ok: false, lyDo: loiGuiThu(error) };
  } finally {
    hop.dong();
  }
}
