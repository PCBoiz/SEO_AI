"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const DUONG_GOOGLE = "/api/v1/oauth/google/start?intent=login";
const KHOA = "antigravity-da-sang-google";

/**
 * Nút Google, kèm phần gỡ rối cho màn hình CỦA GOOGLE.
 *
 * Màn "Không tìm thấy tài khoản này" là của Google, mình không chèn được chữ nào
 * vào đó. Nên dặn trước khi sang, và khi người dùng quay lại đây (tức là chưa vào
 * được) thì phần gỡ rối tự mở.
 *
 * `phu`: đang ở trong Zalo, Facebook…; nút chính là "Mở bằng Chrome", còn đây là
 * đường lùi cho máy không mở ra ngoài được.
 */
export function CuaGoogle({ phu }: { phu?: boolean }) {
  const giup = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const xem = () => {
      try {
        if (giup.current && sessionStorage.getItem(KHOA)) giup.current.open = true;
      } catch {
        // Trình duyệt chặn bộ nhớ thì thôi: phần gỡ rối vẫn chạm mở được.
      }
    };
    xem();
    // Bấm Back từ Google, trình duyệt dựng lại trang cũ mà không chạy lại effect.
    window.addEventListener("pageshow", xem);
    return () => window.removeEventListener("pageshow", xem);
  }, []);

  const nho = () => {
    try {
      sessionStorage.setItem(KHOA, "1");
    } catch {
      // Như trên.
    }
  };

  return (
    <>
      <a
        href={DUONG_GOOGLE}
        onClick={nho}
        className={cn(
          "flex items-center justify-center rounded-lg",
          phu
            ? "min-h-11 text-muted-foreground underline underline-offset-4 hover:text-foreground"
            : "h-14 bg-primary text-lg font-medium text-primary-foreground hover:bg-primary/90",
        )}
      >
        {phu ? "Vẫn đăng nhập ở đây" : "Vào bằng Gmail"}
      </a>
      {phu ? null : (
        <p className="mt-3 text-balance text-center leading-relaxed text-muted-foreground">
          Trang sau, chạm vào tên Gmail của bạn.
        </p>
      )}
      <details ref={giup} className="mt-3 border-t border-border pt-1">
        <summary className="mo-them flex min-h-11 cursor-pointer items-center font-medium">
          Google báo lỗi hoặc bắt gõ email?
        </summary>
        <dl className="space-y-4 pb-1 pt-2 leading-relaxed">
          <div>
            <dt className="font-medium">“Không tìm thấy tài khoản này”</dt>
            <dd className="mt-1 text-muted-foreground">
              Địa chỉ Gmail vừa gõ chưa đúng. Mở ứng dụng Gmail trên điện thoại, chạm hình
              tròn ở góc trên bên phải: dòng có chữ @gmail.com là địa chỉ đúng. Gõ lại y như
              vậy.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Quên mật khẩu</dt>
            <dd className="mt-1 text-muted-foreground">
              Trên trang Google, chạm “Bạn quên mật khẩu?” rồi làm theo.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Chưa có Gmail</dt>
            <dd className="mt-1 text-muted-foreground">
              Trên trang Google, chạm “Tạo tài khoản”.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Muốn vào bằng Gmail khác</dt>
            <dd className="mt-1 text-muted-foreground">
              Trên trang Google, chạm “Sử dụng một tài khoản khác”.
            </dd>
          </div>
        </dl>
      </details>
    </>
  );
}
