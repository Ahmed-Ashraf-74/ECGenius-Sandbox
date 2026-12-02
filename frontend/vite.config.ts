/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  test: {
    environment: "jsdom",
    env: {
      VITE_USE_MOCK_API: "true",
    },
  },
  plugins: [react(), tailwindcss()],
});
