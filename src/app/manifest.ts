import type { MetadataRoute } from "next";

/** Để Chrome trên điện thoại đặt được Antigravity ra màn hình như một ứng dụng. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Antigravity",
    short_name: "Antigravity",
    description: "Gõ chủ đề, có bài viết cho website.",
    lang: "vi",
    start_url: "/bat-dau",
    scope: "/",
    display: "standalone",
    background_color: "#f5f6f8",
    theme_color: "#101216",
    icons: [
      { src: "/bieu-tuong-192.png", sizes: "192x192", type: "image/png" },
      { src: "/bieu-tuong-512.png", sizes: "512x512", type: "image/png" },
      { src: "/bieu-tuong-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
