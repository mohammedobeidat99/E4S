"use client";

import React, { useEffect, useState } from "react";
import { updatePassword } from "firebase/auth";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { getFirebaseAuth, getFirebaseFirestore } from "@/services/firebase/app";
import { ShieldAlert, Lock, Eye, EyeOff, CheckCircle2, AlertCircle, LogOut, Layers } from "lucide-react";

const CONFERENCE_TRACK_OPTIONS = [
  { id: "energy", label: "Energy" },
  { id: "engineering", label: "Engineering" },
  { id: "environment", label: "Environment" },
  { id: "sustainability", label: "Sustainability" },
];

function normalizeTrackId(raw: string): string | null {
  const lower = raw.trim().toLowerCase();
  if (lower.includes("energy")) return "energy";
  if (lower.includes("engineer")) return "engineering";
  if (lower.includes("environ")) return "environment";
  if (lower.includes("sustain")) return "sustainability";
  return null;
}

export function ForcePasswordChangeModal() {
  const { user, refreshUser, logout } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);
  const [showPass, setShowPass] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-select any track(s) assigned from the Excel/CSV sheet
  useEffect(() => {
    if (!user) return;
    const rawTracks: string[] = [];
    if (Array.isArray(user.assignedTracks)) {
      rawTracks.push(...user.assignedTracks);
    }
    const legacyTrack = (user as unknown as { track?: string }).track;
    if (legacyTrack) rawTracks.push(legacyTrack);
    if (user.department) rawTracks.push(user.department);

    const normalized = Array.from(
      new Set(
        rawTracks
          .map(normalizeTrackId)
          .filter((t): t is string => Boolean(t))
      )
    );
    setSelectedTracks(normalized);
  }, [user?.id, user?.assignedTracks]);

  if (!user?.mustChangePassword) return null;

  const toggleTrack = (trackId: string) => {
    setSelectedTracks((prev) =>
      prev.includes(trackId)
        ? prev.filter((t) => t !== trackId)
        : [...prev, trackId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedTracks.length === 0) {
      setError("Please select at least one Conference Track.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Password confirmation does not match.");
      return;
    }

    setIsSaving(true);
    try {
      const auth = getFirebaseAuth();
      const db = getFirebaseFirestore();

      if (!auth?.currentUser) {
        throw new Error("Your login session expired. Please sign out and sign in again.");
      }

      await updatePassword(auth.currentUser, newPassword);

      if (db) {
        await updateDoc(doc(db, "users", user.id), {
          mustChangePassword: false,
          assignedTracks: selectedTracks,
          track: selectedTracks[0],
          department: selectedTracks[0].toUpperCase(),
          passwordChangedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await refreshUser();
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      if (err?.code === "auth/requires-recent-login") {
        setError("For security, please sign out and sign in again with your temporary password, then set your new password.");
      } else {
        setError(err?.message || "Failed to update password. Please try again.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-amber-500/30 bg-card shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="px-6 py-5 border-b border-border bg-amber-500/5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">
              Complete First-Time Setup
            </h2>
            <p className="text-xs text-muted-foreground">
              Set your personal password and confirm your Conference Track
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-muted/60 border border-border text-muted-foreground leading-relaxed">
            Signed in as <strong className="text-foreground">{user.email}</strong>. Please confirm your track(s) and choose a new personal password (minimum 8 characters) to access the E4S 2027 Admin Console.
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Conference Track Selection */}
          <div>
            <label className="font-semibold text-foreground mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-500" />
              <span>Conference Track(s)</span>
              <span className="text-amber-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CONFERENCE_TRACK_OPTIONS.map((tr) => {
                const isSelected = selectedTracks.includes(tr.id);
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => toggleTrack(tr.id)}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                      isSelected
                        ? "bg-amber-500/15 border-amber-500 text-amber-500 shadow-sm"
                        : "bg-background border-border text-muted-foreground hover:text-foreground hover:border-amber-500/40"
                    }`}
                  >
                    <span>{tr.label}</span>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5">
              Pre-selected track comes from your invitation sheet — you can keep or adjust your selection.
            </p>
          </div>

          <div>
            <label className="block font-semibold text-foreground mb-1.5">
              New Password <span className="text-amber-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
              <input
                type={showPass ? "text" : "password"}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full ps-9 pe-10 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute end-3 top-2.5 text-muted-foreground hover:text-foreground"
                aria-label="Toggle password visibility"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-foreground mb-1.5">
              Confirm New Password <span className="text-amber-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
              <input
                type={showPass ? "text" : "password"}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full ps-9 pe-4 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSaving ? "Saving..." : "Save Password & Track, Continue"}</span>
          </button>

          <div className="pt-2 border-t border-border text-center">
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground hover:text-rose-500 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out instead</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
