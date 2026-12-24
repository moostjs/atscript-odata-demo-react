// Atscript first (it compiles the .as imports), then UnoCSS and React. The page calls the service at the path
// /odata/v4/roastery (src/odata.ts); in development Vite proxies it to ODATA_URL, from the shell or .env.local,
// the public service by default. https://odata.atscript.dev/guide/browser-client#reaching-the-service
import react from "@vitejs/plugin-react";
import uno from "unocss/vite";
import atscript from "unplugin-atscript/vite";
import { defineConfig, loadEnv } from "vite";

const SERVICE_PATH = "/odata/v4/roastery";

export default defineConfig(({ mode }) => {
  const service = new URL(
    loadEnv(mode, process.cwd(), "ODATA_").ODATA_URL ?? "https://demo.odata.atscript.dev/odata/v4/roastery",
  );
  return {
    plugins: [atscript(), uno(), react()],
    server: {
      proxy: {
        [SERVICE_PATH]: {
          target: service.origin,
          changeOrigin: true,
          rewrite: (path) => service.pathname.replace(/\/$/, "") + path.slice(SERVICE_PATH.length),
        },
      },
    },
  };
});
