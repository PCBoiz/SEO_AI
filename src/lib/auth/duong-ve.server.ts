import "server-only";

import { cookies } from "next/headers";
import { COOKIE_DUONG_VE, duongVe } from "@/domain/auth/duong-ve";

/** Nơi người dùng định tới trước khi bị hỏi đăng nhập. Đọc một lần rồi xoá. */
export async function layDuongVe(): Promise<string | null> {
  const kho = await cookies();
  const ve = duongVe(kho.get(COOKIE_DUONG_VE)?.value);
  if (ve) kho.delete(COOKIE_DUONG_VE);
  return ve;
}
