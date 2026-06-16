import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Split into smaller chunks so no single asset exceeds Cloudflare Pages'
        // per-file upload limit (~600KB caused a worker exception in May 2026).
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          "fluent-icons": ["@fluentui/react-icons"],
          "fluent-components": ["@fluentui/react-components"],
          auth: ["better-auth", "better-auth/react"],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true, // listen on 0.0.0.0 so phones on the same Wi-Fi can connect
    allowedHosts: [
      ".trycloudflare.com",   // Cloudflare quick tunnels
      ".lhr.life",            // localhost.run tunnels
      ".serveo.net",          // Serveo
      ".pinggy-free.link",    // Pinggy.io free tunnels
      ".pinggy.link",         // Pinggy paid
    ],
    proxy: {
      "/api": {
        target: "http://localhost:8787",
        changeOrigin: true,
      },
    },
  },
});
