import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      "/auth-api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        rewrite: path => path.replace(/^\/auth-api/, ""),
      },
      "/product-api": {
        target: "http://localhost:5111",
        changeOrigin: true,
        rewrite: path => path.replace(/^\/product-api/, ""),
      },
    },
  },
});
