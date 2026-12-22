import { Fragment, type ReactNode } from "react";
import { tachKhoi, tachManh } from "@/domain/bai-viet/khoi-bai";

/**
 * Hiện chữ của bài như người đọc sẽ thấy trên website: tiêu đề mục, đoạn văn,
 * danh sách, bảng. Khác `output-block-view` (đóng khung từng khối để SOÁT dữ
 * liệu); ở đây là để ĐỌC, nên không có khung, nhãn hay màu.
 *
 * Dựng bằng node React, không dùng `dangerouslySetInnerHTML`: chữ do AI viết là
 * dữ liệu không tin cậy.
 */
/** Cách vẽ một mảnh chữ. Mặc định là chữ trơn; phần soát số liệu tô màu ở đây. */
export type VeChu = (chu: string) => ReactNode;

export function ChuBai({ chu, veChu }: { chu: string; veChu?: VeChu }) {
  return tachManh(chu).map((m, i) => {
    const trong = veChu ? veChu(m.chu) : m.chu;
    if (m.kieu === "dam") return <strong key={i}>{trong}</strong>;
    if (m.kieu === "nghieng") return <em key={i}>{trong}</em>;
    return <Fragment key={i}>{trong}</Fragment>;
  });
}

export function DocBai({ vanBan, veChu }: { vanBan: string; veChu?: VeChu }) {
  return (
    <div className="flex flex-col gap-4 text-base leading-[1.75] text-foreground">
      {tachKhoi(vanBan).map((k, i) => {
        switch (k.loai) {
          case "h2":
            return (
              <h2 key={i} className="mt-4 text-xl font-semibold leading-snug first:mt-0">
                <ChuBai chu={k.chu} veChu={veChu} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="mt-2 text-[17px] font-semibold leading-snug">
                <ChuBai chu={k.chu} veChu={veChu} />
              </h3>
            );
          case "p":
            return (
              <p key={i} className="break-words">
                <ChuBai chu={k.chu} veChu={veChu} />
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
                          <ChuBai chu={o} veChu={veChu} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {than.map((h, r) => (
                      <tr key={r}>
                        {h.map((o, j) => (
                          <td key={j} className="border-b border-border px-3 py-2 align-top">
                            <ChuBai chu={o} veChu={veChu} />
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
                    <ChuBai chu={m} veChu={veChu} />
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
