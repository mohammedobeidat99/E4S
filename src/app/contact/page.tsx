"use client";

import React, { useState } from "react";
import { useI18n } from "@/context/I18nContext";
import { Mail, MapPin, Send, CheckCircle2, Phone, MessageSquare } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export default function ContactPage() {
  const { isRtl } = useI18n();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{isRtl ? "أمانة المؤتمر" : "SECRETARIAT INQUIRIES"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "تواصل مع أمانة المؤتمر واللجان المنظمة" : "Contact the Secretariat"}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {isRtl
              ? "فريق أمانة مؤتمر إكسميرج متاح للإجابة على جميع الاستفسارات العلمية والتنظيمية والدعم اللوجستي."
              : "Our secretariat team is on standby to assist with paper inquiries, credential verification, visa invitations, and registration."}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-border bg-ink-surface p-6">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-brand-lime/10 text-brand-lime">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {isRtl ? "البريد الرسمي لأمانة المؤتمر" : "Scientific Secretariat"}
                  </h3>
                  <a
                    href={`mailto:${SITE_CONFIG.secretariatEmail}`}
                    className="text-xs text-brand-lime hover:underline mt-1 block"
                  >
                    {SITE_CONFIG.secretariatEmail}
                  </a>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {isRtl ? "للأوراق العلمية، والتحكيم، واستفسارات الباحثين" : "For paper submissions, reviewer inquiries, and editorial decisions"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-ink-surface p-6">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-brand-emerald/10 text-brand-emerald">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {isRtl ? "مقر المؤتمر ومكتب التسجيل الميداني" : "Venue Headquarters"}
                  </h3>
                  <p className="text-xs text-foreground mt-1">
                    {SITE_CONFIG.venueNameEn}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {SITE_CONFIG.venueCityEn}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-ink-surface p-6">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {isRtl ? "هاتف الأمانة والخط الساخن" : "Hotline & Office Phone"}
                  </h3>
                  <p className="text-xs text-foreground mt-1 font-mono">
                    +962 6 500 0000 / +962 79 500 0000
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Sunday – Thursday, 09:00 – 17:00 (GMT+3)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-border bg-ink-surface p-8">
              <h3 className="text-xl font-bold font-display text-foreground mb-2">
                {isRtl ? "إرسال استفسار مباشر" : "Send an Inquiry"}
              </h3>
              <p className="text-xs text-muted-foreground mb-6">
                {isRtl
                  ? "يرجى ملء النموذج أدناه وسيصلكم الرد خلال يوم عمل واحد."
                  : "Complete the form and our secretariat desk will respond within 24 hours."}
              </p>

              {submitted ? (
                <div className="p-8 rounded-xl bg-brand-emerald/10 border border-brand-emerald/30 text-center">
                  <CheckCircle2 className="w-12 h-12 text-brand-emerald mx-auto mb-3" />
                  <h4 className="text-base font-bold text-foreground">
                    {isRtl ? "تم إرسال رسالتكم بنجاح!" : "Message Transmitted Successfully"}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                    {isRtl
                      ? "شكراً لتواصلكم مع مؤتمر إكسميرج. تم تدوين الاستفسار وسيقوم مسؤول الأمانة بالرد عليكم."
                      : "Thank you for contacting Xmerg 2026. A support ticket has been registered with our team."}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {isRtl ? "الاسم الكامل" : "Full Name"}
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="Dr. / Prof. / Eng."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">
                        {isRtl ? "البريد الإلكتروني" : "Email Address"}
                      </label>
                      <input
                        required
                        type="email"
                        placeholder="author@institution.edu"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      {isRtl ? "موضوع الاستفسار" : "Subject Category"}
                    </label>
                    <select className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none">
                      <option value="paper">Paper Submission & Guidelines</option>
                      <option value="id_verification">ID / Passport Verification Assistance</option>
                      <option value="visa">Visa Invitation Letter Request</option>
                      <option value="sponsorship">Sponsorship & Exhibition Inquiry</option>
                      <option value="general">General Program Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1">
                      {isRtl ? "نص الرسالة" : "Your Message"}
                    </label>
                    <textarea
                      required
                      rows={5}
                      placeholder="Please elaborate on your inquiry..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-ink-raised text-foreground text-xs focus:border-brand-lime focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg text-xs font-bold bg-brand-gradient text-ink-void hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isRtl ? "إرسال الاستفسار الآن" : "Transmit Message"}</span>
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
