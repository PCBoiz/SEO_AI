import { describe, expect, it } from "vitest";
import { gomBaiViet } from "@/domain/bai-viet/gom-bai";
import { datTieuDe, docHoiDap, docTieuDe, firstHeadline, ghepBai } from "@/domain/bai-viet/van-ban-bai";

let dem = 0;
function luot(
  moduleKey: string,
  phut: number,
  them: { tuKhoa?: string; nguon?: string[]; projectId?: string; output?: Record<string, unknown>; status?: "succeeded" | "failed"; title?: string } = {},
) {
  return {
    id: `job-${++dem}`,
    projectId: them.projectId ?? "p1",
    moduleKey,
    status: them.status ?? ("succeeded" as const),
    input: {
      primaryKeyword: them.tuKhoa ?? "Giá căn hộ Hạ Long",
      ...(them.nguon ? { upstreamJobIds: them.nguon } : {}),
      ...(them.title ? { title: them.title } : {}),
    },
    output: them.output ?? { x: "y" },
    createdAt: new Date(2026, 11, 22, 8, phut),
    updatedAt: new Date(2026, 11, 22, 8, phut),
  };
}

describe("gomBaiViet", () => {
  it("gom bốn lượt cùng từ khoá thành một bài", () => {
    const h = luot("RIS_CONTENT_HEADLINE", 1, { output: { headlines: "1. **Giá căn hộ Hạ Long năm nay ra sao?**" } });
    const i = luot("RIS_CONTENT_INTRO", 2, { tuKhoa: "giá căn hộ  hạ long" });
    const s = luot("RIS_CONTENT_SECTIONS", 3);
    const g = luot("RIS_GEO_SCHEMA", 4);
    const [bai, ...khac] = gomBaiViet([g, s, i, h]);
    expect(khac).toEqual([]);
    expect(bai).toMatchObject({ id: s.id, tieuDe: "Giá căn hộ Hạ Long năm nay ra sao?" });
    expect([bai.tieuDeJob?.id, bai.moDauJob?.id, bai.hoiDapJob?.id]).toEqual([h.id, i.id, g.id]);
    expect(bai.dang).toBeNull();
  });

  it("mảnh được ghi trong upstreamJobIds thắng bản mới hơn cùng từ khoá", () => {
    const cu = luot("RIS_CONTENT_HEADLINE", 1);
    const moi = luot("RIS_CONTENT_HEADLINE", 2);
    const s = luot("RIS_CONTENT_SECTIONS", 3, { nguon: [cu.id] });
    expect(gomBaiViet([moi, cu, s])[0].tieuDeJob?.id).toBe(cu.id);
  });

  it("viết lại cùng từ khoá ra hai bài, hỏi đáp về đúng bài", () => {
    const s1 = luot("RIS_CONTENT_SECTIONS", 1);
    const g1 = luot("RIS_GEO_SCHEMA", 2);
    const s2 = luot("RIS_CONTENT_SECTIONS", 10);
    const g2 = luot("RIS_GEO_SCHEMA", 11);
    const bai = gomBaiViet([g2, s2, g1, s1]);
    expect(bai.map((b) => [b.id, b.hoiDapJob?.id])).toEqual([
      [s2.id, g2.id],
      [s1.id, g1.id],
    ]);
  });

  it("không trộn hai dự án, bỏ lượt hỏng", () => {
    const s = luot("RIS_CONTENT_SECTIONS", 3);
    const khac = luot("RIS_CONTENT_HEADLINE", 1, { projectId: "p2" });
    const hong = luot("RIS_CONTENT_INTRO", 2, { status: "failed" });
    const bai = gomBaiViet([s, khac, hong]);
    expect(bai).toHaveLength(1);
    expect(bai[0]).toMatchObject({ tieuDeJob: null, moDauJob: null, tieuDe: "Giá căn hộ Hạ Long" });
  });

  it("chỉ báo đã đăng khi lượt đăng ghi rõ dùng thân bài này", () => {
    const s1 = luot("RIS_CONTENT_SECTIONS", 1);
    const s2 = luot("RIS_CONTENT_SECTIONS", 2, { tuKhoa: "Khác" });
    const moHo = luot("RIS_WP_PUBLISH", 5, { output: { postUrl: "https://a.vn/1", result: "ok" } });
    const ro = luot("RIS_VHGG_PUBLISH", 4, { nguon: [s1.id], title: "Tiêu đề đã chọn", output: { postUrl: "https://a.vn/2", result: "ok" } });
    const bai = gomBaiViet([moHo, ro, s2, s1]);
    expect(bai.find((b) => b.id === s1.id)).toMatchObject({ tieuDe: "Tiêu đề đã chọn", dang: { postUrl: "https://a.vn/2" } });
    expect(bai.find((b) => b.id === s2.id)?.dang).toBeNull();
  });
});

it("sửa tiêu đề sau khi đăng thì hiện tiêu đề vừa sửa", () => {
  const h = { ...luot("RIS_CONTENT_HEADLINE", 1, { output: { headlines: "1. Tiêu đề vừa sửa lại hôm nay" } }), updatedAt: new Date(2026, 11, 22, 9) };
  const s = luot("RIS_CONTENT_SECTIONS", 2, { nguon: [h.id] });
  const d = luot("RIS_WP_PUBLISH", 3, { nguon: [s.id], title: "Tiêu đề lúc đăng", output: { postUrl: "x", result: "y" } });
  expect(gomBaiViet([d, s, h])[0].tieuDe).toBe("Tiêu đề vừa sửa lại hôm nay");
});

describe("đọc chữ của bài", () => {
  it("chỉ lấy tiêu đề, bỏ lý do đi kèm", () => {
    const t = ["1. **Giá căn hộ Hạ Long năm 2027** – hợp ý định mua", "   *Lý do: bám sát từ khoá chính của bài*", '2. "Có nên mua căn hộ Hạ Long?"'].join("\n");
    expect(docTieuDe(t)).toEqual(["Giá căn hộ Hạ Long năm 2027", "Có nên mua căn hộ Hạ Long?"]);
  });

  it("không đánh số vẫn đọc được, và không còn dấu sao thừa", () => {
    expect(firstHeadline("## Phương án tiêu đề\n**Giá căn hộ Hạ Long năm nay**")).toBe("Giá căn hộ Hạ Long năm nay");
    expect(firstHeadline("")).toBeNull();
  });

  it("chọn tiêu đề khác thì tiêu đề đó lên đầu, các phương án cũ còn nguyên", () => {
    const goc = "1. Giá căn hộ Hạ Long năm 2027\n2. Có nên mua căn hộ Hạ Long?";
    const moi = datTieuDe(goc, "Có nên mua căn hộ Hạ Long?");
    expect(docTieuDe(moi)).toEqual(["Có nên mua căn hộ Hạ Long?", "Giá căn hộ Hạ Long năm 2027"]);
    expect(datTieuDe(moi, "Có nên mua căn hộ Hạ Long?")).toBe(moi);
  });

  it("tách hỏi đáp và ghép bài", () => {
    const faq = "**Hỏi: Giá bao nhiêu?**\nĐáp: Tuỳ căn.\n\nHỏi: Ở đâu?\nĐáp: Hạ Long.";
    expect(docHoiDap(faq)).toEqual([
      { hoi: "Giá bao nhiêu?", dap: "Tuỳ căn." },
      { hoi: "Ở đâu?", dap: "Hạ Long." },
    ]);
    expect(ghepBai({ tieuDe: "T", moDau: "M", thanBai: "## A\nB" })).toBe("# T\n\nM\n\n## A\nB");
  });
});
