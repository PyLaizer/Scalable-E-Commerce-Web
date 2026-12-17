"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="top-right"
      closeButton
      duration={5000}
      toastOptions={{
        classNames: {
          toast:
            "bg-popover text-popover-foreground border border-border rounded-sm shadow-none font-sans text-sm",
          description: "text-muted-foreground text-xs",
          actionButton:
            "bg-primary text-primary-foreground rounded-sm text-xs font-medium",
          cancelButton:
            "bg-secondary text-secondary-foreground rounded-sm text-xs",
        },
      }}
      {...props}
    />
  );
}
