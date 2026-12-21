


import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [["babel-plugin-react-compiler"]],
      },
    }),
  ],

  // ✅ Build React into Backend/dist for Express
  build: {
    outDir: "../Backend/dist",
    emptyOutDir: true,
  },
});