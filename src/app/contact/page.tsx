"use client";

import React, { useState, useEffect } from "react";
import { Mail, MapPin, Send, CheckCircle2, Phone, MessageSquare } from "lucide-react";
import { settingsService } from "@/services/settingsService";
import { ConferenceSettings } from "@/types/settings";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [settings, setSettings] = useState<ConferenceSettings | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    settingsService.getSettings().then(setSettings).catch(() => {});
  }, []);

  const secretariatEmail = settings?.secretariatEmail || "admin@e4s-usa.com";
  const venueName = settings?.venueNameEn || "North Carolina A&T State University";
  const venueCity = settings?.venueCityEn || "Greensboro, North Carolina, USA";
  const contactPhone = (settings?.contactPhone || "").trim();
  const officeHours = (settings?.officeHours || "").trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "general",
          fullName: fullName.trim(),
          email: email.trim(),
          organization: subject.trim(),
          message: `Subject: ${subject.trim()}\n\n${message.trim()}`,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Failed to send inquiry");
      }
      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(
        err?.message || "Could not send inquiry. Please email admin@e4s-usa.com directly."
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="py-12 sm:py-16 bg-background text-foreground transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
            <MessageSquare className="size-3.5" />
            <span>SECRETARIAT INQUIRIES</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            Contact the Secretariat
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            Our secretariat team is on standby to assist with paper submissions, peer-review inquiries, official U.S. visa invitations, and partnership packages.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-brand-lime/10 text-brand-lime">
                  <Mail className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Scientific Secretariat
                  </h3>
                  <a
                    href={`mailto:${secretariatEmail}`}
                    className="text-xs text-brand-lime hover:underline mt-1 block font-mono"
                  >
                    {secretariatEmail}
                  </a>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    For paper submissions, reviewer inquiries, and editorial decisions
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-brand-emerald/10 text-brand-emerald">
                  <MapPin className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Venue Headquarters
                  </h3>
                  <p className="text-xs text-foreground mt-1 font-semibold">
                    {venueName}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    1601 E Market St, {venueCity}
                  </p>
                </div>
              </div>
            </div>

            {/* Dynamic Hotline & Office Phone — only shown when configured by Admin */}
            {contactPhone && (
              <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400">
                    <Phone className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      Hotline &amp; Office Phone
                    </h3>
                    <a
                      href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}
                      className="text-xs text-foreground hover:text-brand-lime transition-colors mt-1 block font-mono font-semibold"
                    >
                      {contactPhone}
                    </a>
                    {officeHours && (
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {officeHours}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
              <h3 className="text-xl font-bold font-display text-foreground mb-2">
                Send an Inquiry
              </h3>
              <p className="text-xs text-muted-foreground mb-6">
                Complete the form and our secretariat desk will respond within 24 hours.
              </p>

              {submitted ? (
                <div className="p-8 rounded-xl bg-brand-emerald/10 border border-brand-emerald/30 text-center">
                  <CheckCircle2 className="size-12 text-brand-emerald mx-auto mb-3" />
                  <h4 className="text-base font-bold text-foreground">
                    Message Transmitted Successfully
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                    Thank you for contacting E4S 2027. Your message has been received and our secretariat will follow up promptly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  {errorMsg && (
                    <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 font-semibold">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-muted-foreground mb-1 font-semibold">
                        Full Name
                      </label>
                      <input
                        required
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Dr. / Prof. / Engineer"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                      />
                    </div>
                    <div>
                      <label className="block text-muted-foreground mb-1 font-semibold">
                        Email Address
                      </label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="author@university.edu"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-muted-foreground mb-1 font-semibold">
                      Subject
                    </label>
                    <input
                      required
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Paper inquiry, visa letter, sponsorship..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                    />
                  </div>

                  <div>
                    <label className="block text-muted-foreground mb-1 font-semibold">
                      Your Message
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Provide as much context as possible..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSending}
                    className="w-full py-3 rounded-lg font-bold bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void shadow-glow-sm hover:shadow-glow-md transition-all flex items-center justify-center gap-2 text-xs disabled:opacity-50"
                  >
                    <Send className="size-3.5" />
                    <span>{isSending ? "Sending Inquiry..." : "Send Inquiry"}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
