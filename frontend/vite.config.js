/**
 * Vite Config Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: {
        open: true,
    },
});
