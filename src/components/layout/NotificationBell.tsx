"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { notificationService } from "@/services/notificationService";
import { AppNotification } from "@/types/audit";

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) return "Just now";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function getTypeStyle(type: AppNotification["type"]) {
  switch (type) {
    case "success":
      return {
        icon: CheckCircle2,
        cls: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
      };
    case "warning":
      return {
        icon: AlertTriangle,
        cls: "text-amber-500 bg-amber-500/10 border-amber-500/20",
      };
    case "error":
      return {
        icon: AlertCircle,
        cls: "text-rose-500 bg-rose-500/10 border-rose-500/20",
      };
    default:
      return {
        icon: Info,
        cls: "text-sky-500 bg-sky-500/10 border-sky-500/20",
      };
  }
}

export function NotificationBell() {
  const { user } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [markingAll, setMarkingAll] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user?.id) {
      setNotifications([]);
      return;
    }

    const unsubscribe = notificationService.subscribeToNotifications(
      user.id,
      (list) => setNotifications(list)
    );
    return () => unsubscribe();
  }, [user?.id]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!user) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleOpenItem = async (notif: AppNotification) => {
    if (!notif.isRead) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
      );
      await notificationService.markAsRead(notif.id);
    }
    setOpen(false);
    if (notif.actionLink) {
      if (notif.actionLink.startsWith("http")) {
        window.open(notif.actionLink, "_blank", "noopener,noreferrer");
      } else {
        router.push(notif.actionLink);
      }
    }
  };

  const handleMarkAllRead = async () => {
    if (!user?.id || unreadCount === 0) return;
    setMarkingAll(true);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await notificationService.markAllAsRead(user.id);
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-border bg-card hover:bg-muted hover:border-brand-lime/50 flex items-center justify-center text-foreground transition-all shadow-sm relative shrink-0"
        title="Notifications"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-lime text-ink-void text-[10px] font-black flex items-center justify-center shadow-sm">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 mt-2 w-80 sm:w-96 rounded-2xl border border-border bg-card shadow-2xl z-50 overflow-hidden animate-in fade-in duration-150">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-muted/40">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-foreground">Notifications</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-lime/15 text-brand-lime border border-brand-lime/30">
                  {unreadCount} unread
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markingAll}
                className="text-[11px] font-semibold text-brand-lime hover:underline flex items-center gap-1 disabled:opacity-50"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-border/70">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs font-semibold text-foreground">No notifications yet</p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Updates on your submissions, peer reviews, and accreditation will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notif) => {
                const { icon: TypeIcon, cls } = getTypeStyle(notif.type);
                return (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => handleOpenItem(notif)}
                    className={`w-full text-start px-4 py-3.5 hover:bg-muted/60 transition-colors flex items-start gap-3 ${
                      !notif.isRead ? "bg-brand-lime/[0.04]" : ""
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${cls}`}>
                      <TypeIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-xs leading-snug ${!notif.isRead ? "font-bold text-foreground" : "font-semibold text-foreground/85"}`}>
                          {notif.titleEn || notif.titleAr}
                        </span>
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-brand-lime shrink-0 mt-1" />
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed line-clamp-3">
                        {notif.messageEn || notif.messageAr}
                      </p>
                      <div className="flex items-center justify-between mt-1.5 text-[10px] text-muted-foreground">
                        <span>{formatRelativeTime(notif.createdAt)}</span>
                        {notif.actionLink && (
                          <span className="inline-flex items-center gap-0.5 text-brand-lime font-semibold">
                            View <ExternalLink className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
