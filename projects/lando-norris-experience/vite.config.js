import { defineConfig } from "vite";

export default defineConfig({
  // Keep generated asset URLs relative so the project can be previewed
  // from its own subdirectory without assuming a root-domain deployment.
  base: "./"
});
