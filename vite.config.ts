import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Base path dari env supaya gampang ganti alamat. Bawaan "/" untuk
// Android Capacitor dan domain sendiri. GitHub Pages proyek memakai
// VITE_BASE_PATH=/Qurany/ karena alamatnya
// https://asepparker12.github.io/Qurany/
function normalizeBasePath(value: string | undefined): string {
  const trimmed = (value ?? "").trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export default defineConfig({
  plugins: [react()],
  base: normalizeBasePath(process.env.VITE_BASE_PATH),
});
