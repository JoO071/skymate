import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// The .NET API in Backend/ while developing. The http launch profile listens on 5210.
const apiTarget = process.env.VITE_PROXY_TARGET || "http://localhost:5210";

export default defineConfig({
  base: process.env.BASE_PATH || "/",
  plugins: [react(), tailwindcss()],
  server: {
    // Calls to /api/v1 stay same-origin in development, so the API needs no CORS entry for the dev server.
    proxy: {
      "/api": { target: apiTarget, changeOrigin: true, secure: false },
    },
  },
});
