import { NextResponse } from "next/server";
import { COOKIE_DUONG_VE, DUONG_VE_SONG_GIAY, duongVe } from "@/domain/auth/duong-ve";
import { getCurrentIdentity } from "@/lib/auth/dal";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Cửa vào từ email. Đang đăng nhập thì mở thẳng trang; chưa thì nhớ trang đó rồi
 * mới hỏi đăng nhập. Không có cửa này, người bấm "Đọc và duyệt" trên điện thoại
 * đăng nhập xong lại rơi về Trang chủ và phải tự đi tìm bài.
 */
export async function GET(request: Request): Promise<Response> {
  const ve = duongVe(new URL(request.url).searchParams.get("toi"));
  const coPhien = (await getCurrentIdentity()) !== null;
  // `Location` tương đối: trình duyệt giữ đúng tên miền người dùng đang mở.
  const phanHoi = new NextResponse(null, {
    status: 302,
    headers: { Location: coPhien ? (ve ?? "/bat-dau") : "/login", "Cache-Control": "no-store" },
  });
  if (!coPhien && ve) {
    phanHoi.cookies.set(COOKIE_DUONG_VE, ve, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: DUONG_VE_SONG_GIAY,
    });
  }
  return phanHoi;
}
