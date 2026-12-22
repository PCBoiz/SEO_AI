import { Fragment } from "react";

/**
 * Hiện chữ của bài như người đọc sẽ thấy trên website: tiêu đề mục, đoạn văn,
 * danh sách, bảng. Khác `output-block-view` (đóng khung từng khối để SOÁT dữ
 * liệu); ở đây là để ĐỌC, nên không có khung, nhãn hay màu.
 *
 * Dựng bằng node React, không dùng `dangerouslySetInnerHTML`: chữ do AI viết là
 * dữ liệu không tin cậy.
 */
type Khoi =
  | { loai: "h2" | "h3" | "p"; chu: string }
  | { loai: "ul" | "ol"; muc: string[] }
  | { loai: "bang"; hang: string[][] };

export function tachKhoi(vanBan: string): Khoi[] {
  const ra: Khoi[] = [];
  let doan: string[] = [];
  const dongDoan = () => {
    if (doan.length > 0) ra.push({ loai: "p", chu: doan.join(" ") });
    doan = [];
  };
  for (const raw of vanBan.replace(/\r\n/g, "\n").split("\n")) {
    const dong = raw.trim();
    if (!dong || /^(-{3,}|\*{3,})$/.test(dong)) {
      dongDoan();
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(dong);
    if (h) {
      dongDoan();
      ra.push({ loai: h[1].length >= 3 ? "h3" : "h2", chu: h[2] });
      continue;
    }
    if (/^\|.*\|$/.test(dong)) {
      dongDoan();
      const o = dong.slice(1, -1).split("|").map((c) => c.trim());
      if (o.every((c) => /^:?-{2,}:?$/.test(c))) continue;
      const cuoi = ra.at(-1);
      if (cuoi?.loai === "bang") cuoi.hang.push(o);
      else ra.push({ loai: "bang", hang: [o] });
      continue;
    }
    const m = /^(?:([-*•])|\d+[.)])\s+(.*)$/.exec(dong);
    if (m) {
      const loai = m[1] ? "ul" : "ol";
      const lienTiep = doan.length === 0;
      dongDoan();
      const cuoi = ra.at(-1);
      if (lienTiep && cuoi?.loai === loai) cuoi.muc.push(m[2]);
      else ra.push({ loai, muc: [m[2]] });
      continue;
    }
    doan.push(dong);
  }
  dongDoan();
  return ra;
}

export function ChuBai({ chu }: { chu: string }) {
  return chu.split(/(\*\*.+?\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g).map((p, i) => {
    if (/^\*\*.+\*\*$/.test(p)) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (/^\*[^*]+\*$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
    if (/^`[^`]+`$/.test(p)) return <Fragment key={i}>{p.slice(1, -1)}</Fragment>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export function DocBai({ vanBan }: { vanBan: string }) {
  return (
    <div className="flex flex-col gap-4 text-base leading-[1.75] text-foreground">
      {tachKhoi(vanBan).map((k, i) => {
        switch (k.loai) {
          case "h2":
            return (
              <h2 key={i} className="mt-4 text-xl font-semibold leading-snug first:mt-0">
                <ChuBai chu={k.chu} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="mt-2 text-[17px] font-semibold leading-snug">
                <ChuBai chu={k.chu} />
              </h3>
            );
          case "p":
            return (
              <p key={i} className="break-words">
                <ChuBai chu={k.chu} />
              </p>
            );
          case "bang": {
            const [dau, ...than] = k.hang;
            return (
              <div key={i} className="overflow-x-auto" tabIndex={0} role="region" aria-label="Bảng trong bài">
                <table className="w-full border-collapse text-[15px]">
                  <thead>
                    <tr>
                      {dau.map((o, j) => (
                        <th key={j} className="border-b-2 border-border px-3 py-2 text-left font-semibold">
                          <ChuBai chu={o} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {than.map((h, r) => (
                      <tr key={r}>
                        {h.map((o, j) => (
                          <td key={j} className="border-b border-border px-3 py-2 align-top">
                            <ChuBai chu={o} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          default: {
            const The = k.loai;
            return (
              <The key={i} className={`flex flex-col gap-1.5 pl-6 ${k.loai === "ul" ? "list-disc" : "list-decimal"}`}>
                {k.muc.map((m, j) => (
                  <li key={j}>
                    <ChuBai chu={m} />
                  </li>
                ))}
              </The>
            );
          }
        }
      })}
    </div>
  );
}
