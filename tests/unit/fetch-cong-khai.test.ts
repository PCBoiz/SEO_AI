import { afterEach, describe, expect, it, vi } from "vitest";
import { docCongKhai, kiemDiaChiCongKhai, laIpNoiBo } from "@/infrastructure/http/fetch-cong-khai";

afterEach(() => vi.unstubAllGlobals());

describe("địa chỉ do người dùng gõ", () => {
  it.each(["127.0.0.1", "10.1.2.3", "172.31.0.1", "192.168.1.1", "169.254.169.254", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:127.0.0.1"])(
    "%s là mạng nội bộ",
    (ip) => expect(laIpNoiBo(ip)).toBe(true),
  );
  it.each(["93.184.216.34", "172.32.0.1", "2606:4700::1111"])("%s là công khai", (ip) => expect(laIpNoiBo(ip)).toBe(false));

  it.each(["http://localhost:3000", "http://a.localhost", "https://db.internal", "http://[::1]/", "http://2130706433/", "http://0x7f.1/", "ftp://93.184.216.34", "http://[::ffff:7f00:1]/"])(
    "chặn %s",
    async (dia) => expect(kiemDiaChiCongKhai(dia, true)).rejects.toThrow(/không phải trang web công khai/),
  );

  it("chỉ chặn ở production", async () => {
    await expect(kiemDiaChiCongKhai("http://localhost:3000", false)).resolves.toBeUndefined();
  });

  it("trang công khai chuyển hướng về mạng nội bộ thì dừng, không gọi tới đó", async () => {
    const goi: string[] = [];
    vi.stubGlobal("fetch", async (u: string) => {
      goi.push(u);
      return new Response(null, { status: 302, headers: { location: "http://169.254.169.254/latest" } });
    });
    await expect(docCongKhai("http://93.184.216.34/", {}, true)).rejects.toThrow(/không phải trang web công khai/);
    expect(goi).toEqual(["http://93.184.216.34/"]);
  });

  it("đi theo chuyển hướng công khai, kể cả địa chỉ tương đối", async () => {
    vi.stubGlobal("fetch", async (u: string) =>
      u.endsWith("/b") ? new Response("tới nơi") : new Response(null, { status: 301, headers: { location: "/b" } }),
    );
    expect(await (await docCongKhai("http://93.184.216.34/a", {}, true)).text()).toBe("tới nơi");
  });
});
