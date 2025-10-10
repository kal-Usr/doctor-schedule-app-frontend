import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    // Tambahkan ini untuk optimize build
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom"],
          utils: ["axios", "lucide-react"],
        },
      },
    },
  },
  // Penting untuk SPA routing
  base: "./",
  // Optimasi untuk production
  esbuild: {
    drop: ["console", "debugger"],
  },
})
