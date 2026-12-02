import React from "react";
import Link from "next/link";
import { LucideIcon, FolderSearch } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon = FolderSearch,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border border-dashed border-border bg-ink-surface/50",
        className
      )}
    >
      <div className="size-12 rounded-xl bg-ink-raised border border-border flex items-center justify-center text-muted-foreground mb-4">
        <Icon className="size-6 text-brand-lime" />
      </div>
      <h3 className="text-base font-bold text-foreground text-balance">
        {title}
      </h3>
      <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground max-w-sm text-pretty">
        {description}
      </p>

      {action && (
        <div className="mt-6">
          {action.href ? (
            <Link
              href={action.href}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:shadow-glow-sm hover:scale-[1.02] transition-all"
            >
              {action.label}
            </Link>
          ) : (
            <button
              onClick={action.onClick}
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:shadow-glow-sm hover:scale-[1.02] transition-all"
            >
              {action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
