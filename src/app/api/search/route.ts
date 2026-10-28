import { source } from '@/lib/source';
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
    tag: page.slugs[0] === 'sweetbg' ? 'sweetbg' : 'sweets',
  }),
});

export const GET = search.staticGET;
