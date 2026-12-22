import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ได้ไฟล์ HTML ในโฟลเดอร์ out เอาขึ้น Cloudflare Pages ได้เลย ไม่ต้องมี Node server
  output: "export",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
