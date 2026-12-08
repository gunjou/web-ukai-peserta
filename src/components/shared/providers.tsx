// src/components/shared/providers.tsx
"use client";

import { ThemeProvider } from "next-themes";
import { NotifyHost } from "./notify";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
      <NotifyHost />
    </ThemeProvider>
  );
}
