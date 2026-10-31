import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';

export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      {...baseOptions({ showName: false })}
      links={[]}
      // fumadocs renders search before the section dropdown; push search below it.
      sidebar={{ className: '[&_[data-search-full]]:order-1' }}
    >
      {children}
    </DocsLayout>
  );
}
