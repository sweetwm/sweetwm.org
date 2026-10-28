import { source } from '@/lib/source';
import { docsSearchTag } from '@/lib/shared';
import { createFromSource } from 'fumadocs-core/search/server';

export const revalidate = false;
export const dynamic = 'force-static';

const search = createFromSource(source, {
  // https://docs.orama.com/docs/orama-js/supported-languages
  language: 'english',
  buildIndex: (page) => ({
    id: page.url,
    url: page.url,
    title: page.data.title,
    description: page.data.description,
    structuredData: page.data.structuredData,
    // Matches the section dropdown so search stays scoped to it.
    tag: docsSearchTag(page.slugs[0]),
  }),
});

export const GET = search.staticGET;
