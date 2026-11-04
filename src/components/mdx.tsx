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

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    a: MdxLink,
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
