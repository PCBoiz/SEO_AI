import type { MetadataRoute } from "next";

/**
 * Chỉ trang giới thiệu (địa chỉ gốc) là để người ngoài xem, nên chỉ mở đúng
 * trang đó cùng ảnh xem trước và tệp dựng hình của nó. Mọi thứ còn lại nằm sau
 * đăng nhập, không có gì để máy tìm kiếm lập chỉ mục.
 *
 * `/$` nghĩa là "đúng địa chỉ gốc", không phải mọi địa chỉ bắt đầu bằng `/`.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/$", "/opengraph-image", "/_next/static/"],
        disallow: "/",
      },
    ],
  };
}
