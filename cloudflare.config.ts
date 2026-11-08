import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    "name": "avilaops-site",
    "compatibilityDate": "2026-11-05",
    "observability": {
      "enabled": true
    }
  }
});
