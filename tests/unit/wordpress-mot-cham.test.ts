import { afterEach, describe, expect, it, vi } from "vitest";
import { gocWordpress } from "@/domain/projects/goc-wordpress";
import { docTrangThaiNoiWp, thuTaiKhoanWp, timManChapThuan, trangQuayVe } from "@/lib/integrations/wordpress-mot-cham";

function gia(than: unknown, status = 200): void {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(than), { status })));
}
afterEach(() => vi.unstubAllGlobals());

const MAN = "https://nha-khoa.example/wp-admin/authorize-application.php";
const WP = { namespaces: ["wp/v2"], authentication: { "application-passwords": { endpoints: { authorization: MAN } } } };

describe("tìm màn chấp thuận", () => {
  it("website WordPress: trả đúng địa chỉ do website khai", async () => {
    gia(WP);
    expect(await timManChapThuan("https://nha-khoa.example/")).toEqual({ ok: true, goc: "https://nha-khoa.example", man: MAN });
  });

  it("WordPress cài trong thư mục con: giữ nguyên thư mục", async () => {
    gia(WP);
    expect(await timManChapThuan("https://nha-khoa.example/blog/")).toMatchObject({ goc: "https://nha-khoa.example/blog" });
    expect(gocWordpress("https://a.example/dang-nhap")).toBe("https://a.example");
    expect(gocWordpress("https://a.example/wp-json/")).toBe("https://a.example");
  });

  it("phân biệt không phải WordPress, bị tắt, và không mở được", async () => {
    gia({ chao: 1 }, 404);
    expect(await timManChapThuan("https://a.example")).toEqual({ ok: false, vi: "khong_phai_wp" });
    gia({ namespaces: ["wp/v2"], authentication: [] });
    expect(await timManChapThuan("https://a.example")).toEqual({ ok: false, vi: "bi_tat" });
    gia({}, 403);
    expect(await timManChapThuan("https://a.example")).toEqual({ ok: false, vi: "bi_tat" });
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("mạng"); }));
    expect(await timManChapThuan("https://a.example")).toEqual({ ok: false, vi: "khong_mo_duoc" });
  });

  it("không đưa người dùng tới màn chấp thuận chạy http trần", async () => {
    gia({ ...WP, authentication: { "application-passwords": { endpoints: { authorization: MAN.replace("https", "http") } } } });
    expect(await timManChapThuan("https://a.example")).toEqual({ ok: false, vi: "bi_tat" });
  });
});

describe("thử tài khoản vừa nhận", () => {
  it("chỉ nhận tài khoản có quyền viết bài, và không mang mật khẩu theo chuyển hướng", async () => {
    gia({ capabilities: { edit_posts: true } });
    expect(await thuTaiKhoanWp("https://a.example", "an", "x")).toBe("xong");
    expect(vi.mocked(fetch).mock.calls[0]![1]).toMatchObject({ redirect: "manual" });
    gia({ capabilities: { read: true } });
    expect(await thuTaiKhoanWp("https://a.example", "an", "x")).toBe("khong_du_quyen");
    gia({}, 401);
    expect(await thuTaiKhoanWp("https://a.example", "an", "x")).toBe("bi_tat");
  });
});

describe("trạng thái và trang quay về", () => {
  it("trang quay về lạ thì đưa về trang website", () => {
    expect(trangQuayVe("/outputs/abc-1", "p")).toBe("/outputs/abc-1");
    for (const xau of ["//evil.example", "https://evil.example", "/outputs/../x", "/outputs/a?b", null]) {
      expect(trangQuayVe(xau, "p")).toBe("/projects/p");
    }
  });
  it("cookie hỏng hoặc thiếu trường thì coi như không có", () => {
    expect(docTrangThaiNoiWp(undefined)).toBeNull();
    expect(docTrangThaiNoiWp("{")).toBeNull();
    expect(docTrangThaiNoiWp(JSON.stringify({ nonce: "a", projectId: "b", goc: "c" }))).toBeNull();
  });
});
