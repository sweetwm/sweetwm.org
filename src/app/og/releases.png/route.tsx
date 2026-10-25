import { ImageResponse } from 'next/og';
import { generate as DefaultImage } from 'fumadocs-ui/og';
import { releasesDescription } from '@/lib/releases';
import { appName } from '@/lib/shared';

export const revalidate = false;

export function GET(): ImageResponse {
  return new ImageResponse(
    <DefaultImage title="Releases" description={releasesDescription} site={appName} />,
    { width: 1200, height: 630 },
  );
}
