import { getPageImage, getPageMarkdownUrl, source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents, MdxLink } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { findPath, type Node } from 'fumadocs-core/page-tree';
import { JsonLd } from '@/components/json-ld';
import { baseOpenGraph, gitConfig, siteUrl } from '@/lib/shared';

export const dynamicParams = false;

type DocsPageData = (typeof source)['$inferPage'];

// Lets Google show "Sweets › Animations" instead of the raw URL. Root folders list
// `index` as a plain child, so their URL is the first child page. Other folders
// without an index page are skipped: Google rejects breadcrumb items with no URL.
function getNodeUrl(node: Node): string | undefined {
  if (node.type === 'page') return node.url;
  if (node.type !== 'folder') return undefined;
  if (node.index) return node.index.url;
  if (!node.root) return undefined;
  const first = node.children[0];
  return first?.type === 'page' ? first.url : undefined;
}

function getBreadcrumbJsonLd(page: DocsPageData): Record<string, unknown> {
  const trail = findPath(
    source.getPageTree().children,
    (node) => node.type === 'page' && node.url === page.url,
  ) ?? [];
  const crumbs = trail
    .map((node) => ({ name: node.name, url: getNodeUrl(node) }))
    .filter(
      (crumb, i, all): crumb is { name: string; url: string } =>
        typeof crumb.name === 'string' && !!crumb.url && crumb.url !== all[i - 1]?.url,
    );

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.url, siteUrl).toString(),
    })),
  };
}

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = getPageMarkdownUrl(page).url;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <JsonLd data={getBreadcrumbJsonLd(page)} />
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row gap-2 items-center border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover
          markdownUrl={markdownUrl}
          githubUrl={`https://github.com/${gitConfig.docsOwner}/${gitConfig.docsRepo}/blob/${gitConfig.branch}/content/docs/${page.path}`}
        />
      </div>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page, MdxLink),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const { title, description } = page.data;
  const image = { url: getPageImage(page).url, width: 1200, height: 630, alt: title };

  return {
    title,
    description,
    alternates: { canonical: page.url },
    openGraph: {
      ...baseOpenGraph,
      type: 'article',
      title,
      description,
      url: page.url,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
