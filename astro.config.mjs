import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://mauriciofuhrman.me",
  server: { host: true, port: 4321 },
  devToolbar: { enabled: false },
});
