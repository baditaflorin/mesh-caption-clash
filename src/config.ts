import { createMeshConfig } from "@baditaflorin/mesh-common";

export const config = createMeshConfig({
  appName: "mesh-caption-clash",
  breadcrumbs: false,
  description: "A shared caption contest: one line and one heart per phone.",
  accentHex: "#db2777",
  version: __APP_VERSION__,
  commit: __GIT_COMMIT__,
});
