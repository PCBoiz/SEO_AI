import { mkdtemp, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ModuleJobService } from "@/application/modules/module-service";
import { ProjectService } from "@/application/projects/project-service";
import { HAN_MUC } from "@/domain/auth/han-muc";
import "@/domain/modules/registry";
import { SqliteDatabaseAdapter } from "@/infrastructure/database/sqlite-adapter";
import { SqliteModuleJobRepository } from "@/infrastructure/modules/sqlite-module-job-repository";
import { SqliteProjectRepository } from "@/infrastructure/projects/sqlite-project-repository";
import { authAccounts, moduleJobs, projects, sessions, users, workspaceMembers, workspaces } from "@/lib/db/schema";
import { Vault } from "@/lib/vault";

/**
 * Ai có Gmail cũng vào được — chạy đường đăng nhập THẬT (`completeOAuth`) trên
 * SQLite thật. Chỉ giả ba thứ: Google (đổi mã lấy token, chữ ký JWT) và cookie.
 */
const giu = vi.hoisted(() => ({
  adapter: null as unknown,
  hoSo: {} as Record<string, unknown>,
  cookie: new Map<string, string>(),
}));

vi.mock("@/lib/db", () => ({
  get databaseAdapter() {
    return giu.adapter;
  },
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (k: string) => (giu.cookie.has(k) ? { value: giu.cookie.get(k)! } : undefined),
    set: (k: string, v: string) => void giu.cookie.set(k, v),
    delete: (k: string) => void giu.cookie.delete(k),
  }),
}));
// Chỉ giả chữ ký của GOOGLE. Phiên đăng nhập của app cũng dùng `jose` — cái đó
// phải ký và kiểm thật.
vi.mock("jose", async (goc) => {
  const that = await goc<typeof import("jose")>();
  const khoaGoogle = {};
  return {
    ...that,
    createRemoteJWKSet: () => khoaGoogle,
    jwtVerify: async (...a: unknown[]) =>
      a[1] === khoaGoogle ? { payload: giu.hoSo } : (that.jwtVerify as (...x: unknown[]) => unknown)(...a),
  };
});

import { beginOAuth, completeOAuth, listOAuthConnectionSummaries } from "@/lib/auth/oauth.server";
import { getCurrentIdentity } from "@/lib/auth/dal";
import { kiemHanMucBuoc, kiemHanMucDuAn } from "@/lib/han-muc/han-muc.server";
import { laKhongGianGoc } from "@/lib/workspaces/khong-gian-goc.server";

const KHOA = Buffer.alloc(32, 9).toString("hex");
let thuMuc = "";
let adapter: SqliteDatabaseAdapter;

beforeEach(async () => {
  thuMuc = await mkdtemp(path.join(os.tmpdir(), "antigravity-dang-ky-"));
  adapter = new SqliteDatabaseAdapter(path.join(thuMuc, "test.db"));
  migrate(adapter.db, { migrationsFolder: path.resolve("drizzle") });
  giu.adapter = adapter;
  giu.cookie.clear();
  vi.stubEnv("VAULT_ENCRYPTION_KEY", KHOA);
  vi.stubEnv("GOOGLE_OAUTH_CLIENT_ID", "id-gia");
  vi.stubEnv("GOOGLE_OAUTH_CLIENT_SECRET", "bi-mat-gia");
  vi.stubEnv("DANG_KY_MOI", "");
  vi.stubGlobal("fetch", async () => Response.json({ access_token: "a", id_token: "i" }));

  // Chủ dự án có từ trước, trong không gian gốc.
  const cu = new Date("2026-07-01T00:00:00Z");
  const moc = { createdAt: cu, updatedAt: cu };
  adapter.db.insert(workspaces).values({ id: "goc", name: "Gốc", slug: "goc", ...moc }).run();
  adapter.db.insert(users).values({ id: "chu", email: "chu@x.test", displayName: "Chủ", passwordHash: "x", status: "active", ...moc }).run();
  adapter.db.insert(workspaceMembers).values({ workspaceId: "goc", userId: "chu", role: "owner", ...moc }).run();
});

afterEach(async () => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  adapter.close();
  await rm(thuMuc, { recursive: true, force: true });
});

async function dangNhap(hoSo: { sub: string; email: string; name?: string; email_verified?: boolean }) {
  giu.cookie.clear();
  const url = new URL(await beginOAuth("google", "login", null));
  giu.hoSo = { email_verified: true, ...hoSo, nonce: url.searchParams.get("nonce") };
  const kq = await completeOAuth("google", new URLSearchParams({ state: url.searchParams.get("state")!, code: "ma" }), null);
  return { kq, nguoi: (await getCurrentIdentity())! };
}

const LAN = { sub: "g-lan", email: "Lan@Gmail.com", name: "Lan" };
const MINH = { sub: "g-minh", email: "minh@gmail.com", name: "Minh" };

const duAn = (ten: string) => ({ name: ten, website: "https://example.com", location: "", industry: "", language: "Tiếng Việt", tone: "Rõ ràng", competitors: [] });

describe("đăng nhập Google mở cho mọi người", () => {
  it("người lạ vào lần đầu: có ngay không gian RIÊNG, không vào không gian của chủ dự án", async () => {
    const { kq, nguoi } = await dangNhap(LAN);
    expect(kq.redirectPath).toBe("/bat-dau");
    expect(nguoi).toMatchObject({ displayName: "Lan", role: "owner", workspaceName: "Không gian của Lan" });
    expect(nguoi.workspaceId).not.toBe("goc");
    expect(await laKhongGianGoc(nguoi.workspaceId)).toBe(false);
    expect(await laKhongGianGoc("goc")).toBe(true);
  });

  it("vào lần hai vẫn là tài khoản cũ; hai người là hai không gian", async () => {
    const lan1 = (await dangNhap(LAN)).nguoi;
    const lan2 = (await dangNhap(LAN)).nguoi;
    const minh = (await dangNhap(MINH)).nguoi;
    expect(lan2.workspaceId).toBe(lan1.workspaceId);
    expect(minh.workspaceId).not.toBe(lan1.workspaceId);
    expect(adapter.db.select().from(users).all()).toHaveLength(3);
  });

  it("email đã được thêm tay thì vào đúng không gian cũ, không mở tài khoản mới", async () => {
    const { nguoi } = await dangNhap({ sub: "g-chu", email: "chu@x.test" });
    expect(nguoi).toMatchObject({ userId: "chu", workspaceId: "goc" });
  });

  it("người bị KHOÁ không vào lại được, kể cả bằng tài khoản Google khác cùng email", async () => {
    const { nguoi } = await dangNhap(LAN);
    adapter.db.update(users).set({ status: "disabled" }).where(eq(users.id, nguoi.userId)).run();
    await expect(dangNhap(LAN)).rejects.toMatchObject({ code: "TAI_KHOAN_BI_KHOA" });
    await expect(dangNhap({ ...LAN, sub: "g-khac" })).rejects.toMatchObject({ code: "TAI_KHOAN_BI_KHOA" });
    expect(adapter.db.select().from(users).all()).toHaveLength(2);
  });

  it("email Google chưa xác minh thì từ chối, không để lại dòng nào", async () => {
    await expect(dangNhap({ ...LAN, email_verified: false })).rejects.toThrow(/chưa được xác minh/);
    expect(adapter.db.select().from(users).all()).toHaveLength(1);
    expect(adapter.db.select().from(authAccounts).all()).toHaveLength(0);
    expect(adapter.db.select().from(sessions).all()).toHaveLength(0);
  });

  it("đóng đăng ký: người mới bị từ chối, người cũ vẫn vào", async () => {
    await dangNhap(LAN);
    vi.stubEnv("DANG_KY_MOI", "dong");
    await expect(dangNhap(MINH)).rejects.toMatchObject({ code: "DANG_KY_DONG" });
    expect((await dangNhap(LAN)).nguoi.displayName).toBe("Lan");
  });

  it("quá nhiều tài khoản mới trong ngày thì dừng nhận", async () => {
    const luc = new Date();
    for (let i = 0; i < HAN_MUC.taiKhoanMoiMoiNgay; i += 1) {
      adapter.db.insert(users).values({ id: `m${i}`, email: `m${i}@x.test`, displayName: "M", passwordHash: "x", status: "active", createdAt: luc, updatedAt: luc }).run();
    }
    await expect(dangNhap(MINH)).rejects.toMatchObject({ code: "DANG_KY_QUA_TAI" });
  });
});

describe("quyền nhạy cảm của Google chỉ có 100 suất", () => {
  it("người mới không mở được màn cấp quyền Drive/Search Console, kể cả gõ thẳng địa chỉ; chủ dự án thì được", async () => {
    const { nguoi } = await dangNhap(LAN);
    await expect(beginOAuth("google", "connect", nguoi)).rejects.toMatchObject({ code: "GOOGLE_CHUA_THAM_DINH", status: 403 });
    const google = (await listOAuthConnectionSummaries(nguoi)).find((c) => c.provider === "google")!;
    expect(google).toMatchObject({ configured: true, automationConfigured: false, choThamDinh: true });

    const chu = { ...nguoi, userId: "chu", workspaceId: "goc" };
    expect(await beginOAuth("google", "connect", chu)).toContain("drive.readonly");

    vi.stubEnv("GOOGLE_DA_THAM_DINH", "1");
    expect(await beginOAuth("google", "connect", nguoi)).toContain("drive.readonly");
  });

  it("đăng nhập chỉ xin tên và email", async () => {
    const scope = new URL(await beginOAuth("google", "login", null)).searchParams.get("scope");
    expect(scope?.split(" ").sort()).toEqual(["email", "openid", "profile"]);
  });
});

describe("người này không chạm được dữ liệu của người kia", () => {
  it("dự án và job: xem, sửa, xoá, chạy, ghim, sửa kết quả đều báo không tìm thấy", async () => {
    const lan = (await dangNhap(LAN)).nguoi;
    const minh = (await dangNhap(MINH)).nguoi;
    const kho = new SqliteProjectRepository(adapter.db);
    const dv = new ProjectService(kho, new Vault(KHOA));
    const job = new ModuleJobService(new SqliteModuleJobRepository(adapter.db), kho);
    const p = await dv.create(lan, duAn("Của Lan"));
    const dauVao = { projectId: p.id, idempotencyKey: randomUUID(), ai: { provider: "deepseek", model: "m" }, upstreamJobIds: [] };
    const now = new Date();
    adapter.db.insert(moduleJobs).values({ id: "j1", workspaceId: lan.workspaceId, userId: lan.userId, projectId: p.id, moduleKey: "RIS_VHGG_PUBLISH", idempotencyKey: "k", status: "succeeded", inputPayload: {}, outputPayload: { result: "bí mật của Lan" }, createdAt: now, updatedAt: now }).run();

    expect(await dv.list(minh)).toEqual([]);
    await expect(dv.get(minh, p.id)).rejects.toMatchObject({ status: 404 });
    await expect(dv.update(minh, p.id, duAn("Chiếm"))).rejects.toMatchObject({ status: 404 });
    await expect(dv.deletePermanently(minh, p.id, "Của Lan")).rejects.toMatchObject({ status: 404 });
    await expect(job.create(minh, "RIS_VHGG_PUBLISH", { ...dauVao, chuyenMuc: "Thị trường", title: "", ngayDang: "" })).rejects.toMatchObject({ status: 404 });
    await expect(job.get(minh, "j1")).rejects.toMatchObject({ status: 404 });
    await expect(job.pin(minh, "RIS_VHGG_PUBLISH", "j1")).rejects.toMatchObject({ status: 404 });
    await expect(job.updateOutput(minh, "j1", { result: "sửa" })).rejects.toMatchObject({ status: 404 });
    expect(await job.listRecentActivity(minh)).toEqual([]);
    expect(await job.listHistory(minh, p.id, "RIS_VHGG_PUBLISH")).toEqual([]);

    expect((await dv.get(lan, p.id)).name).toBe("Của Lan");
    expect((await job.get(lan, "j1")).output).toEqual({ result: "bí mật của Lan" });
  });
});

describe("hạn mức", () => {
  function themJob(workspaceId: string, so: number, luc: Date) {
    adapter.db.insert(projects).values({ id: `p-${workspaceId}`, workspaceId, name: "P", website: "https://x.test", language: "vi", tone: "t", status: "active", createdAt: luc, updatedAt: luc }).onConflictDoNothing().run();
    for (let i = 0; i < so; i += 1) {
      adapter.db.insert(moduleJobs).values({ id: `${workspaceId}-${luc.getTime()}-${i}`, workspaceId, userId: "chu", projectId: `p-${workspaceId}`, moduleKey: "X", idempotencyKey: `${luc.getTime()}-${i}`, status: "queued", inputPayload: {}, createdAt: luc, updatedAt: luc }).run();
    }
  }

  it("chặn ở mức tối đa; job quá 24 giờ không tính; không gian gốc không bị giới hạn", async () => {
    const { nguoi } = await dangNhap(LAN);
    themJob(nguoi.workspaceId, 5, new Date(Date.now() - 25 * 3_600_000));
    themJob(nguoi.workspaceId, HAN_MUC.buocMoiNgay - 1, new Date());
    await expect(kiemHanMucBuoc(nguoi.workspaceId)).resolves.toBeUndefined();
    themJob(nguoi.workspaceId, 1, new Date(Date.now() - 1000));
    await expect(kiemHanMucBuoc(nguoi.workspaceId)).rejects.toMatchObject({ status: 429 });

    themJob("goc", HAN_MUC.buocMoiNgay + 1, new Date());
    await expect(kiemHanMucBuoc("goc")).resolves.toBeUndefined();
  });

  it("hết hạn mức vẫn đọc lại được job đã tạo bằng cùng khoá chống trùng", async () => {
    const lan = (await dangNhap(LAN)).nguoi;
    const kho = new SqliteProjectRepository(adapter.db);
    const p = await new ProjectService(kho, new Vault(KHOA)).create(lan, duAn("P"));
    let het = false;
    const dv = new ModuleJobService(new SqliteModuleJobRepository(adapter.db), kho, async () => {
      if (het) throw new Error("hết hạn mức");
    });
    const dauVao = { projectId: p.id, idempotencyKey: randomUUID(), ai: { provider: "deepseek", model: "m" }, chuyenMuc: "Thị trường" };
    const dau = await dv.create(lan, "RIS_VHGG_PUBLISH", dauVao);
    het = true;
    expect((await dv.create(lan, "RIS_VHGG_PUBLISH", dauVao)).id).toBe(dau.id);
    await expect(dv.create(lan, "RIS_VHGG_PUBLISH", { ...dauVao, idempotencyKey: randomUUID() })).rejects.toThrow("hết hạn mức");
  });

  it("số dự án", async () => {
    const { nguoi } = await dangNhap(LAN);
    const now = new Date();
    for (let i = 0; i < HAN_MUC.duAn; i += 1) {
      await kiemHanMucDuAn(nguoi.workspaceId);
      adapter.db.insert(projects).values({ id: `d${i}`, workspaceId: nguoi.workspaceId, name: "P", website: "https://x.test", language: "vi", tone: "t", status: "active", createdAt: now, updatedAt: now }).run();
    }
    await expect(kiemHanMucDuAn(nguoi.workspaceId)).rejects.toMatchObject({ code: "HAN_MUC_HET" });
  });
});
