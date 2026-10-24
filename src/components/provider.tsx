"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { RootProvider } from "fumadocs-ui/provider/next";
import { docsRoute } from "@/lib/shared";

const disabledHotKey = [{ key: () => false, display: null }];

export function Provider({ children }: { children: ReactNode }): ReactNode {
  const onDocs = usePathname().startsWith(docsRoute);

  return (
    <RootProvider
      search={{
        options: { type: "static" },
        hotKey: onDocs ? undefined : disabledHotKey,
      }}
    >
      {children}
    </RootProvider>
  );
}
