export const appName = "Sweets";
export const docsRoute = "/docs";
export const docsImageRoute = "/og/docs";
export const docsContentRoute = "/llms.mdx/docs";

// Docs sections other than Sweets; also used to scope search.
const docsSubprojects = ["sweetbg", "sweetidle", "sweetlock", "sweetshot"];

export function docsSearchTag(firstSlug: string | undefined): string {
  return firstSlug && docsSubprojects.includes(firstSlug)
    ? firstSlug
    : "sweets";
}

// `repo` is the compositor; `docsRepo` holds this site's content/docs.
export const gitConfig = {
  user: "naurissteins",
  repo: "Sweets",
  docsRepo: "sweetwm.org",
  branch: "main",
};

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = productionHost
  ? `https://${productionHost}`
  : "http://localhost:3000";

export const siteDescription =
  "Sweets is a dynamic Wayland compositor, scripted in Lua and smooth to the last frame. We aim to be memory-safe and reliable, thanks to Rust.";

// Next.js replaces nested metadata objects instead of merging them, so every
// page that sets `openGraph` has to spread these back in.
export const baseOpenGraph = {
  siteName: appName,
  locale: "en_US",
};
