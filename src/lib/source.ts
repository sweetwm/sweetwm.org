import { createElement } from "react";
import { defineDocs } from "fumadocs-mdx/macro";
import { loader } from "fumadocs-core/source";
import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { icons } from "lucide-react";
import type { IconType } from "react-icons";
import {
  MdOutlineBedtime,
  MdOutlineLock,
  MdOutlineLogin,
  MdOutlinePhotoSizeSelectActual,
  MdOutlineScreenshotMonitor,
} from "react-icons/md";
import { LuLayoutGrid } from "react-icons/lu";
import {
  SiArchlinux,
  SiDebian,
  SiFedora,
  SiNixos,
  SiOpensuse,
  SiUbuntu,
  SiVoidlinux,
  SiFreebsd,
} from "react-icons/si";
import { docsContentRoute, docsImageRoute, docsRoute } from "./shared";

const reactIcons: Record<string, IconType> = {
  Archlinux: SiArchlinux,
  Debian: SiDebian,
  Fedora: SiFedora,
  Nixos: SiNixos,
  Opensuse: SiOpensuse,
  Ubuntu: SiUbuntu,
  Voidlinux: SiVoidlinux,
  Freebsd: SiFreebsd,
  SiArchlinux: SiArchlinux,
  SiDebian: SiDebian,
  SiFedora: SiFedora,
  SiNixos: SiNixos,
  SiUbuntu: SiUbuntu,
  SiVoidlinux: SiVoidlinux,
  MdOutlineBedtime,
  MdOutlineLock,
  MdOutlineLogin,
  MdOutlinePhotoSizeSelectActual,
  MdOutlineScreenshotMonitor,
  LuLayoutGrid,
};

// Section dropdown icons (only used by the root folders' meta.json).
const iconClassNames: Record<string, string> = {
  LuLayoutGrid: "text-violet-600 dark:text-brand-purple",
  MdOutlinePhotoSizeSelectActual: "text-sky-500 dark:text-sky-300",
  MdOutlineBedtime: "text-amber-500 dark:text-amber-300",
  MdOutlineLock: "text-rose-500 dark:text-rose-300",
  MdOutlineScreenshotMonitor: "text-emerald-500 dark:text-emerald-300",
  MdOutlineLogin: "text-indigo-500 dark:text-indigo-300",
};

export function resolveIcon(icon?: string) {
  if (!icon) return;

  const ReactIcon = reactIcons[icon];
  if (ReactIcon) {
    return createElement(ReactIcon, { className: iconClassNames[icon] });
  }

  const LucideIcon = icons[icon as keyof typeof icons];
  if (!LucideIcon) {
    console.warn(`[docs-icon] Unknown icon detected: ${icon}.`);
    return;
  }

  return createElement(LucideIcon);
}

// `async: false` keeps body/toc/structuredData available without `page.data.load()`.
const docs = defineDocs({
  dir: "content/docs",
  docs: {
    async: false,
    schema: pageSchema.extend({
      sidebarTitle: pageSchema.shape.title.optional(),
    }),
  },
  meta: {
    schema: metaSchema,
  },
});

export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  icon: resolveIcon,
  plugins: [
    {
      transformPageTree: {
        file(node, filePath) {
          const file = filePath ? this.storage.read(filePath) : undefined;
          if (
            file?.format === "page" &&
            "sidebarTitle" in file.data &&
            typeof file.data.sidebarTitle === "string"
          ) {
            node.name = file.data.sidebarTitle;
          }
          return node;
        },
      },
    },
  ],
});

export function getPageImage(page: (typeof source)["$inferPage"]) {
  const segments = [...page.slugs, "image.png"];

  return {
    segments,
    url: `${docsImageRoute}/${segments.join("/")}`,
  };
}

export function getPageMarkdownUrl(page: (typeof source)["$inferPage"]) {
  const segments = [...page.slugs, "content.md"];

  return {
    segments,
    url: `${docsContentRoute}/${segments.join("/")}`,
  };
}

export async function getLLMText(page: (typeof source)["$inferPage"]) {
  const processed = await page.data.getText("processed");

  return `# ${page.data.title} (${page.url})

${processed}`;
}
