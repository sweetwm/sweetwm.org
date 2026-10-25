export const appName = "Sweets";
export const docsRoute = "/docs";
export const docsImageRoute = "/og/docs";
export const docsContentRoute = "/llms.mdx/docs";

// `repo` is the compositor; `docsRepo` holds this site's content/docs.
export const gitConfig = {
  user: "naurissteins",
  repo: "Sweets",
  docsRepo: "sweets-docs",
  branch: "main",
};

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = productionHost
  ? `https://${productionHost}`
  : "http://localhost:3000";

export const siteDescription =
  "Sweets is a dynamic tiling Wayland compositor written in Rust, inspired by XMonad and DWM, and configured in Lua.";

// Next.js replaces nested metadata objects instead of merging them, so every
// page that sets `openGraph` has to spread these back in.
export const baseOpenGraph = {
  siteName: appName,
  locale: "en_US",
};
