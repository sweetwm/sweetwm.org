import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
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

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    a: MdxLink,
    img: MdxImage,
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
