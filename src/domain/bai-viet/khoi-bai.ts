/**
 * Tách chữ của bài thành khối để đọc, và tách từng dòng theo chữ đậm, nghiêng.
 *
 * Thuần: trang xem bài VẼ theo cách tách này, phần soát số liệu ĐẾM cũng theo
 * cách tách này, nên số chỗ báo ra luôn bằng số chỗ được tô trên màn hình.
 */
export type Khoi =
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

export interface ManhChu {
  kieu: "thuong" | "dam" | "nghieng";
  chu: string;
}

export function tachManh(chu: string): ManhChu[] {
  return chu
    .split(/(\*\*.+?\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g)
    .filter((p) => p !== "")
    .map((p): ManhChu => {
      if (/^\*\*.+\*\*$/.test(p)) return { kieu: "dam", chu: p.slice(2, -2) };
      if (/^\*[^*]+\*$/.test(p)) return { kieu: "nghieng", chu: p.slice(1, -1) };
      if (/^`[^`]+`$/.test(p)) return { kieu: "thuong", chu: p.slice(1, -1) };
      return { kieu: "thuong", chu: p };
    });
}

/** Mọi mảnh chữ của một văn bản, theo đúng thứ tự đọc. */
export function manhCuaBai(vanBan: string): string[] {
  return tachKhoi(vanBan)
    .flatMap((k) => ("chu" in k ? [k.chu] : "muc" in k ? k.muc : k.hang.flat()))
    .flatMap((c) => tachManh(c).map((m) => m.chu));
}
