import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { RiCake3Fill } from "react-icons/ri";
import { appName, gitConfig } from "./shared";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 ">
          <RiCake3Fill className="size-5 text-brand-pink" />
          {appName}
        </span>
      ),
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
