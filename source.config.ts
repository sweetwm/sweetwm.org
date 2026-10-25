import {
  defineCollections,
  defineConfig,
  defineDocs,
} from "fumadocs-mdx/config";
import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { z } from "zod";

// You can customize Zod schemas for frontmatter and `meta.json` here
// see https://fumadocs.dev/docs/mdx/collections
export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    schema: pageSchema.extend({
      sidebarTitle: pageSchema.shape.title.optional(),
    }),
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

export const releases = defineCollections({
  type: "doc",
  dir: "content/releases",
  schema: z.object({
    version: z.string(),
    date: z.coerce.date(),
    title: z.string().optional(),
    // cards shown above the change list, `icon` is a docs icon name
    highlights: z
      .array(
        z.object({
          title: z.string(),
          description: z.string(),
          icon: z.string(),
        }),
      )
      .optional(),
  }),
});

export default defineConfig({
  mdxOptions: {
    // MDX options
  },
});
