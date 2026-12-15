/**
 * Vitest Config Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './src/test/setup.js',
    },
});
