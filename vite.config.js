import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // Vite forwards /api to the backend, both in dev and in `vite preview` (the container).
  // The browser only ever talks to one origin, so there is no CORS to configure.
  const proxy = { "/api": { target: env.BACKEND_URL || "http://localhost:5000", changeOrigin: true } };

  return {
    plugins: [react()],
    server: {
      host: "0.0.0.0",
      port: Number(env.PORT) || 5173,
      strictPort: true,
      proxy,
    },
    preview: {
      host: "0.0.0.0",
      port: Number(env.PORT) || 4173,
      strictPort: true,
      proxy,
    },
    test: {
      environment: "node",
      maxWorkers: 1,
      minWorkers: 1,
    },
  };
});
