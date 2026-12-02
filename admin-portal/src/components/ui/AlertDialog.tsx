"use client";

import React, { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AlertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "destructive" | "warning" | "default";
  isLoading?: boolean;
}

export function AlertDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "destructive",
  isLoading = false,
}: AlertDialogProps) {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    // Focus cancel button on open for safety on destructive dialogs
    const timer = setTimeout(() => {
      cancelBtnRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-void/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        className={cn(
          "w-full max-w-md rounded-2xl border bg-ink-surface p-6 shadow-2xl transition-all",
          variant === "destructive" ? "border-rose-500/30" : "border-border"
        )}
      >
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex-shrink-0 size-10 rounded-full flex items-center justify-center",
              variant === "destructive"
                ? "bg-rose-500/10 text-rose-400"
                : "bg-amber-500/10 text-amber-400"
            )}
            aria-hidden="true"
          >
            <AlertTriangle className="size-5" />
          </div>

          <div className="flex-1 min-w-0">
            <h3
              id="alert-dialog-title"
              className="text-base font-bold text-foreground text-balance"
            >
              {title}
            </h3>
            <p
              id="alert-dialog-description"
              className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed text-pretty"
            >
              {description}
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground size-7 flex items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-brand-lime"
            aria-label="Close dialog"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-xs font-semibold border border-border bg-ink-raised hover:bg-ink-raised/80 text-foreground transition-all disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-brand-lime"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-bold text-white transition-all disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-brand-lime",
              variant === "destructive"
                ? "bg-rose-600 hover:bg-rose-700 active:scale-95"
                : "bg-brand-lime text-ink-void hover:bg-brand-lime-hover"
            )}
          >
            {isLoading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
