import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center font-mono text-[11px] leading-none uppercase tracking-[0.08em] tabular-nums transition-colors duration-150",
  {
    variants: {
      variant: {
        default:
          "rounded-[2px] border border-border bg-card px-2 py-1 text-muted-foreground",
        primary: "rounded-[2px] bg-primary px-2 py-1 text-primary-foreground",
        numeric:
          "min-w-[18px] h-[18px] rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground",
        success: "rounded-[2px] bg-success px-2 py-1 text-success-foreground",
        warning: "rounded-[2px] bg-warning px-2 py-1 text-warning-foreground",
        destructive:
          "rounded-[2px] bg-destructive px-2 py-1 text-destructive-foreground",
        outline:
          "rounded-[2px] border border-border bg-transparent px-2 py-1 text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { badgeVariants };
