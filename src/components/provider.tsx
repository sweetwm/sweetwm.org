"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { RootProvider } from "fumadocs-ui/provider/next";
import { docsRoute, docsSearchTag } from "@/lib/shared";

const disabledHotKey = [{ key: () => false, display: null }];

export function Provider({ children }: { children: ReactNode }): ReactNode {
  const pathname = usePathname();
  const onDocs = pathname.startsWith(docsRoute);
  const searchTag = docsSearchTag(
    pathname.slice(docsRoute.length + 1).split("/")[0],
  );

  return (
    <RootProvider
      search={{
        options: { type: "static", defaultTag: searchTag },
        hotKey: onDocs ? undefined : disabledHotKey,
      }}
    >
      {children}
    </RootProvider>
  );
}
