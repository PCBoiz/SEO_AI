import { kiemDiaChiCongKhai } from "@/infrastructure/http/fetch-cong-khai";
import { z } from "zod";
import type { ModuleDefinition } from "@/domain/modules/module-definition";
import { moduleJobBaseShape } from "@/domain/modules/module-job";
import { layCauHinhTrang } from "@/infrastructure/config/vinhomes-site-environment";
import { docDongAnh } from "@/domain/modules/definitions/chon-anh";

// Module 21 · Đăng lên site Vinhomes Global Gate Hạ Long.
//
// KHÔNG gọi model AI — ghép bài từ đầu ra các module trước rồi POST sang cổng
// `/api/ingest` của site. Đây là mảnh ghép khiến Antigravity không còn phụ thuộc
// WordPress: site đích do chính chúng ta code nên hợp đồng dữ liệu do ta định
// nghĩa, và nó giàu hơn hẳn một cục HTML.
//
// Đích đến đọc từ biến môi trường (VINHOMES_SITE_URL, VINHOMES_INGEST_TOKEN)
// chứ không lưu theo dự án — xem ghi chú trong vinhomes-site-environment.ts.

const CHUYEN_MUC = ["Tiến độ", "Chính sách", "Sự kiện", "Thị trường"] as const;

const inputSchema = z
  .object({
    ...moduleJobBaseShape,
    title: z.string().trim().max(300).default(""),
    chuyenMuc: z.enum(CHUYEN_MUC).default("Thị trường"),
    // Cho phép hẹn ngày để rải bài nhiều ngày liên tiếp: site chỉ hiện bài đã
    // tới ngày, nên đẩy sẵn cả loạt cũng không lộ ra cùng lúc.
    ngayDang: z.string().trim().max(30).default(""),
  })
  .strict();
export type VinhomesPublishInput = z.infer<typeof inputSchema>;

const outputSchema = z
  .object({
    contractVersion: z.literal("1.0"),
    result: z.string().min(1),
    postUrl: z.string().min(1),
  })
  .strict();
export type VinhomesPublishOutput = z.infer<typeof outputSchema>;

export const vinhomesPublishModule: ModuleDefinition<
  VinhomesPublishInput,
  VinhomesPublishOutput
> = {
  // KHOÁ GIỮ NGUYÊN dù tên đã đổi. Khoá này nằm trong dữ liệu job đã chạy và
  // trong ngữ cảnh nối luồng; đổi nó là làm mọi bản ghi cũ trỏ vào hư không.
  // Tên file cũng giữ nguyên vì cùng lý do — sửa cả hai chỉ tạo nhiễu.
  key: "RIS_VHGG_PUBLISH",
  moduleNumber: 21,
  // Tên cũ là "Đăng lên site Vinhomes Hạ Long" — đúng khi module chỉ có một
  // đích đến đọc từ biến môi trường. Giờ nó đọc kết nối theo TỪNG DỰ ÁN, nên
  // một cái tên gắn với một khách hàng cụ thể sẽ đọc rất sai trong ô chọn của
  // dự án khác.
  title: "Đăng lên trang tự code",
  description:
    "Ghép bài từ các module trước rồi đẩy sang mục Tin tức của trang do đội mình tự dựng, qua cổng /api/ingest. Đích đến lấy từ kết nối của chính dự án. Có thể hẹn ngày để rải bài nhiều ngày liên tiếp.",
  category: "Publishing",
  inputSchema,
  outputSchema,
  requiresAi: false,
  // TÙY CHỌN chứ không bắt buộc — xem ghi chú `optionalIntegrations` trong
  // `module-definition.ts`. Dự án đã điền kết nối thì dùng của dự án; chưa điền
  // thì module rơi về biến môi trường.
  optionalIntegrations: ["custom_site"],
  // Ảnh kèm bài: đọc danh sách do module chọn ảnh (#23) để lại, tải từ Drive
  // qua engine. Không nối Drive → đăng không ảnh, website tự lấy ảnh chuyên mục.
  needsDrive: true,
  form: [
    {
      key: "title",
      label: "Tiêu đề bài (tùy chọn)",
      type: "text",
      placeholder: "Để trống sẽ lấy tiêu đề đầu tiên từ Module 7",
    },
    {
      key: "chuyenMuc",
      label: "Chuyên mục",
      type: "select",
      required: true,
      options: CHUYEN_MUC.map((muc) => ({ label: muc, value: muc })),
    },
    {
      key: "ngayDang",
      label: "Ngày đăng (tùy chọn)",
      type: "text",
      placeholder: "2026-08-15 — để trống là đăng ngay hôm nay",
      description:
        "Đặt ngày trong tương lai để hẹn giờ. Site chỉ hiển thị bài đã tới ngày, nên đẩy sẵn cả loạt bài vẫn không lộ ra cùng lúc.",
    },
  ],
  outputBlocks: [{ key: "result", label: "Kết quả đăng bài" }],
  consumes: [
    "RIS_CONTENT_HEADLINE",
    "RIS_CONTENT_INTRO",
    "RIS_CONTENT_SECTIONS",
    "RIS_GEO_SCHEMA",
    "RIS_CHON_ANH",
  ],
  async execute({ input, upstream, integrations, drive, laKhongGianGoc }) {
    // Ưu tiên kết nối theo DỰ ÁN; chưa cấu hình thì rơi về biến môi trường.
    const cauHinh = layCauHinhTrang(integrations.custom_site, laKhongGianGoc === true);

    const title =
      input.title.trim() ||
      firstHeadline(upstream.RIS_CONTENT_HEADLINE) ||
      "Bài viết từ Antigravity OS";

    const doan: string[] = [];
    if (upstream.RIS_CONTENT_INTRO) {
      doan.push(markdownToHtml(stripBlockLabels(upstream.RIS_CONTENT_INTRO)));
    }
    if (upstream.RIS_CONTENT_SECTIONS) {
      doan.push(markdownToHtml(stripBlockLabels(upstream.RIS_CONTENT_SECTIONS)));
    }
    if (upstream.RIS_GEO_SCHEMA) {
      const faq = extractSection(upstream.RIS_GEO_SCHEMA, "FAQ khớp câu hỏi");
      if (faq) doan.push(`<h2>Câu hỏi thường gặp</h2>\n${markdownToHtml(faq)}`);
    }
    if (doan.length === 0) {
      throw new Error(
        "Chưa có nội dung để đăng — hãy chạy các module nội dung (7, 8, 10) trước, hoặc chạy cả luồng ở trang Quy trình.",
      );
    }

    const moTa = firstParagraph(doan[0]) || title;
    const ngayDang = input.ngayDang.trim() || today();
    if (Number.isNaN(new Date(ngayDang).getTime())) {
      throw new Error(`Ngày đăng không hợp lệ: ${input.ngayDang}`);
    }

    // ẢNH KÈM: module #23 để lại `id | tên | alt`; tải từng tấm (đã thu về cỡ
    // web) rồi gửi base64. Tải hỏng một tấm thì bỏ tấm đó, không hỏng cả bài —
    // ảnh là thứ có thì tốt. Ghi lại vì sao để người đọc kết quả biết.
    const anhMuon = docDongAnh(khoiDanhSachAnh(upstream.RIS_CHON_ANH));
    const anhGui: Array<{ mime: string; base64: string; alt: string }> = [];
    const ghiChuAnh: string[] = [];
    if (anhMuon.length > 0 && !drive) {
      ghiChuAnh.push("Có danh sách ảnh nhưng dự án không còn nối Drive — đăng không ảnh.");
    }
    for (const a of anhMuon) {
      if (!drive) break;
      try {
        const t = await drive.tai(a.id);
        if (t.bytes.length > 3 * 1024 * 1024) {
          ghiChuAnh.push(`Bỏ ${a.ten}: sau khi thu vẫn lớn hơn 3 MB.`);
          continue;
        }
        anhGui.push({ mime: t.mime, base64: t.bytes.toString("base64"), alt: a.alt });
      } catch (loi) {
        ghiChuAnh.push(`Bỏ ${a.ten}: ${loi instanceof Error ? loi.message : "không tải được"}.`);
      }
    }

    const bai = {
      slug: toSlug(title),
      tieuDe: title,
      moTa: moTa.slice(0, 600),
      ngayDang,
      chuyenMuc: input.chuyenMuc,
      noiDung: doan.join("\n\n"),
      ...(anhGui.length > 0 ? { anh: anhGui } : {}),
    };

    await kiemDiaChiCongKhai(cauHinh.ingestUrl);
    const phanHoi = await fetch(cauHinh.ingestUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cauHinh.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bai),
      // Không đi theo chuyển hướng: chuẩn fetch xoá header Authorization khi
      // sang host khác, nên job sẽ báo thành công trong khi không bài nào được
      // tạo. Đúng cái bẫy đã gặp với WordPress.
      redirect: "manual",
    });

    if (phanHoi.status >= 300 && phanHoi.status < 400) {
      throw new Error(
        `Site chuyển hướng sang địa chỉ khác (HTTP ${phanHoi.status}). Bài viết CHƯA được tạo — kiểm tra lại VINHOMES_SITE_URL.`,
      );
    }
    if (!phanHoi.ok) {
      const than = await phanHoi.text().catch(() => "");

      // 403 KHÔNG PHẢI LỖI KỸ THUẬT — đừng hiển thị như lỗi kỹ thuật.
      //
      // Site có một cổng chặn nội dung: mã voucher, cam kết lợi nhuận, số điện
      // thoại lạ, danh xưng "nhất". Chạm phải là bài không vào tới hàng chờ.
      //
      // Đổ nguyên chuỗi JSON cắt cụt 300 ký tự vào thông báo lỗi sẽ khiến người
      // dùng đi kiểm token, kiểm mạng, kiểm địa chỉ — tức là đi tìm một lỗi hạ
      // tầng không tồn tại, trong khi việc phải làm là SỬA MỘT CÂU trong bài.
      // Nên bóc đúng phần lý do ra và nói thẳng.
      if (phanHoi.status === 403) {
        // Thông báo lỗi của job bị cắt ở 500 ký tự, mà lý do đầy đủ của MỘT
        // luật đã dài hơn 200. Nên giữ đúng phần dùng được: mã luật + câu bị
        // chạm — mỗi vi phạm một dòng `[luat] “trích”`. Lịch đăng đọc lại
        // đúng các dòng này để bảo AI viết lại (xem `domain/lich-dang/luat-viet.ts`).
        let dong: string[] = [];
        try {
          const du = JSON.parse(than) as {
            viPham?: Array<{ luat?: string; trichDan?: string }>;
            chiTiet?: string;
            loi?: string;
          };
          if (Array.isArray(du.viPham) && du.viPham.length > 0) {
            dong = du.viPham.map((v) => `[${v.luat ?? "?"}] “${(v.trichDan ?? "").trim().slice(0, 120)}”`);
          } else if (du.chiTiet || du.loi) {
            dong = [(du.chiTiet || du.loi || "").slice(0, 300)];
          }
        } catch {
          dong = [than.slice(0, 300)];
        }
        throw new Error(
          [
            "Site TỪ CHỐI vì nội dung chạm luật cấm (không phải lỗi kỹ thuật — token và đường dẫn đúng). Vi phạm:",
            ...dong,
            "Sửa những câu trên rồi chạy lại.",
          ].join("\n"),
        );
      }

      // 429 KHÔNG PHẢI LỖI CẤU HÌNH — đừng để người dùng đi kiểm token.
      //
      // Site đã thêm giới hạn tần suất ở cổng nhận bài (20 lượt/phút cho mỗi
      // địa chỉ). Nó nằm TRƯỚC phần kiểm khoá, cố ý: đếm sau khi kiểm khoá thì
      // bộ đếm không bao giờ chạy cho kẻ đoán sai, tức là không chặn được gì.
      //
      // Hệ quả với bên này: gửi một loạt bài liên tiếp có thể chạm hạn mức dù
      // token hoàn toàn đúng. Không tách 429 ra thì thông báo lỗi lẫn vào
      // nhánh mặc định, và người dùng đi kiểm một cái token đang đúng.
      //
      // `Retry-After` cho biết chờ bao lâu — đọc ra và nói thẳng số giây, thay
      // vì để người dùng tự đoán "một lát" là bao lâu.
      const choGiay = phanHoi.headers.get("retry-after");
      const goiY =
        phanHoi.status === 429
          ? `\nGửi quá nhanh — site giới hạn 20 lượt mỗi phút. Token vẫn ĐÚNG, không phải sửa gì.${
              choGiay ? ` Chờ ${choGiay} giây rồi chạy lại.` : " Chờ một phút rồi chạy lại."
            }`
          : phanHoi.status === 401
            ? "\nToken không khớp — kiểm tra VINHOMES_INGEST_TOKEN ở cả hai bên."
            : phanHoi.status === 503
              ? "\nSite chưa cấu hình INGEST_TOKEN."
              : "";
      throw new Error(
        `Site từ chối (HTTP ${phanHoi.status}): ${than.slice(0, 300)}${goiY}`,
      );
    }

    // ĐỌC TRẠNG THÁI TỪ CHÍNH PHẢN HỒI, không tự suy ra.
    //
    // ⚠️ Site đã thêm HÀNG RÀO DUYỆT BÀI: bài gửi sang KHÔNG lên trang ngay mà
    // vào hàng chờ, đợi chủ trang đọc và bấm duyệt. Trước khi sửa, chỗ này báo
    // "Đăng thành công · Bài hiển thị ngay ở mục Tin tức" — đúng ở thời điểm
    // viết, và sai hoàn toàn từ khi có hàng rào.
    //
    // Cái sai đó tốn thời gian thật: người dùng thấy báo thành công, mở trang
    // tin không thấy gì, rồi đi tìm một lỗi không tồn tại. Nên trạng thái phải
    // lấy từ phản hồi của site, không phải từ giả định của bên gửi.
    const thanThanhCong = await phanHoi.text().catch(() => "");
    let trangThaiSite = "";
    let thongBaoSite = "";
    let luuO = "";
    let canhBaoSite: { luat: string; lyDo: string; trichDan: string }[] = [];
    try {
      const du = JSON.parse(thanThanhCong) as {
        trangThai?: string;
        thongBao?: string;
        luuO?: string;
        canhBao?: { luat: string; lyDo: string; trichDan: string }[];
      };
      trangThaiSite = du.trangThai ?? "";
      thongBaoSite = du.thongBao ?? "";
      luuO = du.luuO ?? "";
      canhBaoSite = du.canhBao ?? [];
    } catch {
      // Site bản cũ trả JSON không có hai trường này — không phải lỗi.
    }

    const postUrl = `${cauHinh.siteUrl}/tin-tuc/${bai.slug}`;
    const choDuyet = trangThaiSite === "cho";
    const hen = ngayDang > today();

    return {
      contractVersion: "1.0",
      result: [
        choDuyet
          ? "Đã gửi sang site — ĐANG CHỜ DUYỆT."
          : hen
            ? `Đã hẹn đăng ngày ${ngayDang}.`
            : "Đăng thành công.",
        `Tiêu đề: ${title}`,
        `Chuyên mục: ${bai.chuyenMuc}`,
        `Đường dẫn khi được duyệt: ${postUrl}`,
        `Duyệt tại: ${cauHinh.siteUrl}/duyet-bai`,
        anhGui.length > 0
          ? `Ảnh kèm: ${anhGui.length} (${anhMuon.slice(0, anhGui.length).map((a) => a.ten).join(", ")}) — tấm đầu là ảnh bìa.`
          : "Ảnh kèm: không — website dùng ảnh theo chuyên mục.",
        ...ghiChuAnh.map((g) => `⚠️ ${g}`),
        ...(luuO === "tep"
          ? [
              "⚠️ Website đang LƯU BÀI RA TỆP TẠM (máy chủ thiếu DATABASE_URL). Bài sẽ mất ở lần triển khai kế tiếp — báo người quản trị website.",
            ]
          : []),
        choDuyet
          ? thongBaoSite ||
            `Bài CHƯA hiện trên trang. Vào ${cauHinh.siteUrl}/duyet-bai để đọc lại và bấm duyệt.`
          : hen
            ? "Bài đã nằm trên site nhưng chỉ hiển thị khi tới ngày."
            : "Bài hiển thị ngay ở mục Tin tức.",
        // CHỈ ĐÍCH DANH, ĐỪNG DẶN CHUNG CHUNG.
        //
        // Dòng này trước đây là "đọc kỹ phần có con số… trước khi duyệt" —
        // một lời dặn đúng nhưng vô dụng, vì nó giống hệt nhau ở mọi bài nên
        // sau vài lần thì mắt lướt qua. Site nay trả về đúng những câu chạm
        // luật, nên nói thẳng có bao nhiêu chỗ và là chỗ nào.
        choDuyet && canhBaoSite.length > 0
          ? [
              `${canhBaoSite.length} chỗ cần đối chiếu trước khi duyệt:`,
              ...canhBaoSite.map((c) => `  · ${c.lyDo} → “${c.trichDan}”`),
            ].join("\n")
          : choDuyet
            ? "Cổng chặn nội dung không đánh dấu chỗ nào — vẫn nên đọc lại một lượt."
            : "",
      ]
        .filter(Boolean)
        .join("\n"),
      postUrl,
    };
  },
};

/**
 * Hôm nay theo GIỜ VIỆT NAM, dạng `YYYY-MM-DD`.
 *
 * ⚠️ TRƯỚC ĐÂY DÙNG `toISOString()`, TỨC LÀ GIỜ UTC — và đó là lỗi.
 *
 * Việt Nam là UTC+7. Từ 0h tới 7h sáng giờ Việt Nam, ngày UTC vẫn là HÔM QUA.
 * Nên một bài viết lúc 1h sáng bị gắn ngày hôm trước, và phép so `ngayDang >
 * today()` để nhận biết "bài hẹn" cũng lệch đi một ngày trong đúng khung giờ
 * đó.
 *
 * Site đích cũng đã chốt cứng `Asia/Ho_Chi_Minh` cho cùng lý do — hai bên phải
 * hiểu "hôm nay" giống nhau, nếu không thì bài hẹn hôm nay ở bên này là bài
 * quá khứ ở bên kia.
 */
function today(): string {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

/**
 * "Tiến độ thi công tháng 8" → "tien-do-thi-cong-thang-8".
 *
 * Bỏ dấu bằng chuẩn hoá Unicode rồi cắt dấu tổ hợp; riêng chữ đ/Đ phải xử lý
 * tay vì nó là một ký tự riêng chứ không phải d kèm dấu.
 */
function toSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/** Lấy đoạn văn đầu tiên làm mô tả ngắn, bỏ hết thẻ HTML. */
function firstParagraph(html: string): string {
  const khop = /<p>([\s\S]*?)<\/p>/i.exec(html);
  return (khop?.[1] ?? html)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Đầu ra module #23 được làm phẳng thành "## Ảnh đã chọn\n…\n\n## Ghi chú\n…" — lấy đúng khối đầu. */
function khoiDanhSachAnh(text: string | undefined): string {
  if (!text) return "";
  const m = /## Ảnh đã chọn\n([\s\S]*?)(?:\n\n## |$)/.exec(text);
  return m ? m[1]! : "";
}

function firstHeadline(headlines: string | undefined): string | null {
  if (!headlines) return null;
  for (const raw of stripBlockLabels(headlines).split("\n")) {
    const line = raw
      .replace(/^[\s>*-]*\d+[.)]\s*/, "")
      .replace(/^[#>*\s-]+/, "")
      .replace(/^["“]|["”]\s*$/g, "")
      .trim();
    if (line.length >= 15 && line.length <= 120) return line;
  }
  return null;
}

function stripBlockLabels(value: string): string {
  return value
    .split("\n")
    .filter((line, index) => !(index === 0 && line.startsWith("## ")))
    .join("\n");
}

function extractSection(value: string, labelPrefix: string): string | null {
  const lines = value.split("\n");
  const start = lines.findIndex(
    (line) => line.startsWith("## ") && line.includes(labelPrefix),
  );
  if (start === -1) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("## "));
  return (end === -1 ? rest : rest.slice(0, end)).join("\n").trim();
}

function markdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      html.push(`<p>${paragraph.map(inline).join("<br />")}</p>`);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list) {
      const tag = list.ordered ? "ol" : "ul";
      html.push(
        `<${tag}>${list.items.map((item) => `<li>${inline(item)}</li>`).join("")}</${tag}>`,
      );
      list = null;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      flushParagraph();
      flushList();
      html.push(
        `<${heading[1].length >= 3 ? "h3" : "h2"}>${inline(heading[2])}</${heading[1].length >= 3 ? "h3" : "h2"}>`,
      );
      continue;
    }
    const bullet = /^[-*]\s+(.*)$/.exec(line);
    if (bullet) {
      flushParagraph();
      if (!list || list.ordered) {
        flushList();
        list = { ordered: false, items: [] };
      }
      list.items.push(bullet[1]);
      continue;
    }
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    if (numbered) {
      flushParagraph();
      if (!list || !list.ordered) {
        flushList();
        list = { ordered: true, items: [] };
      }
      list.items.push(numbered[1]);
      continue;
    }
    flushList();
    paragraph.push(line);
  }
  flushParagraph();
  flushList();
  return html.join("\n");
}

function inline(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}
