import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Card } from 'fumadocs-ui/components/card';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import type { ComponentProps, ReactNode } from 'react';
import { Field } from './field';

// next/link ignores clicks on the hash already in the URL; native anchors scroll every time.
export function MdxLink({ href, ...props }: ComponentProps<'a'>): ReactNode {
  if (href?.startsWith('#')) return <a href={href} {...props} />;
  return <defaultMdxComponents.a href={href} {...props} />;
}

// MDX types img src as string | Blob; ImageZoom (next/image) can't take a Blob.
export function MdxImage({ src, ...props }: ComponentProps<'img'>): ReactNode {
  if (src instanceof Blob) return <defaultMdxComponents.img src={src} {...props} />;
  return <ImageZoom src={src} {...props} />;
}

// Put the icon on the title line instead of above it.
export function MdxCard({ icon, title, ...props }: ComponentProps<typeof Card>): ReactNode {
  if (!icon) return <Card title={title} {...props} />;
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <span className="text-fd-muted-foreground [&_svg]:size-4">{icon}</span>
          {title}
        </span>
      }
      {...props}
    />
  );
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    a: MdxLink,
    img: MdxImage,
    Card: MdxCard,
    Accordion,
    Accordions,
    Field,
    Step,
    Steps,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
