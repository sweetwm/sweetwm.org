import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { appName, gitConfig, siteDescription, siteUrl } from "@/lib/shared";
import { DemoVideo } from "./demo-video";

const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;
const title = `${appName}: Dynamic Tiling Wayland Compositor`;
const previewImage = {
  url: "/thumb.jpg",
  width: 1280,
  height: 720,
  alt: "Sweets tiling windows on a Wayland desktop",
};

export const metadata: Metadata = {
  title: { absolute: title },
  alternates: { canonical: "/" },
  openGraph: { title, url: "/", images: [previewImage] },
  twitter: { title, images: [previewImage] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: appName,
  description: siteDescription,
  url: siteUrl,
  image: `${siteUrl}${previewImage.url}`,
  applicationCategory: "DesktopEnhancementApplication",
  operatingSystem: "Linux",
  license: "https://www.gnu.org/licenses/gpl-3.0.html",
  sameAs: githubUrl,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

function GitHubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.53.1.72-.23.72-.5v-1.74c-2.93.64-3.55-1.41-3.55-1.41-.48-1.22-1.17-1.55-1.17-1.55-.96-.65.07-.64.07-.64 1.06.08 1.62 1.09 1.62 1.09.94 1.61 2.47 1.15 3.07.88.1-.68.37-1.15.67-1.41-2.34-.27-4.8-1.17-4.8-5.2 0-1.15.41-2.09 1.08-2.83-.11-.27-.47-1.34.1-2.79 0 0 .88-.28 2.88 1.08a10 10 0 0 1 5.24 0c2-1.36 2.88-1.08 2.88-1.08.57 1.45.21 2.52.1 2.79.67.74 1.08 1.68 1.08 2.83 0 4.04-2.47 4.93-4.82 5.19.38.33.72.97.72 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 12 1.5Z" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-12 text-center">
      <script
        type="application/ld+json"
        // JSON.stringify output is static; escape "<" so it can't close the tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* version badge */}
      <Link
        href="/docs"
        className="inline-flex items-center gap-2.5 rounded-full border border-fd-border bg-fd-foreground/[0.02] px-3.5 py-1.5 font-mono text-xs text-fd-muted-foreground transition-colors hover:border-fd-foreground/15 hover:text-fd-foreground"
      >
        <span
          className="size-[7px] rounded-full bg-brand-purple"
          style={{ boxShadow: "0 0 8px var(--color-brand-purple)" }}
        />
        v0.10.0-beta.1
        <ArrowRight className="size-3.5 opacity-55" />
      </Link>

      {/* headline */}
      <h1 className="font-display text-[clamp(38px,7vw,78px)] font-bold leading-[1.02] tracking-[-0.035em]">
        <span className="block whitespace-nowrap">Dynamic tiling,</span>
        <span className="text-gradient block whitespace-nowrap">
          sweetened.
        </span>
      </h1>

      {/* tagline */}
      <p className="-mt-2 max-w-[56ch] text-[clamp(16px,1.6vw,19px)] leading-relaxed text-fd-muted-foreground ">
        {siteDescription}
      </p>

      {/* call to action */}
      <div className="flex flex-wrap justify-center gap-3.5">
        <Link
          href="/docs"
          className="accent-grad inline-flex h-[46px] items-center gap-2.5 rounded-full px-6 text-[15px] font-semibold text-[#16101a] transition-transform "
        >
          Get Started
        </Link>
        <a
          href={githubUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex h-[46px] items-center gap-2.5 rounded-full border border-fd-foreground/15 bg-fd-foreground/[0.03] px-6 text-[15px] font-semibold text-fd-foreground transition-all  hover:bg-fd-foreground/[0.07]"
        >
          <GitHubIcon className="size-[17px]" />
          GitHub
        </a>
      </div>

      <DemoVideo />
    </main>
  );
}
