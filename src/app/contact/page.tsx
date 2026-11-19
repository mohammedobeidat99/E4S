"use client";

import React, { useState, useEffect } from "react";
import { useI18n } from "@/context/I18nContext";
import { Mail, MapPin, Send, CheckCircle2, Phone, MessageSquare } from "lucide-react";
import { settingsService } from "@/services/settingsService";
import { ConferenceSettings } from "@/types/settings";

export default function ContactPage() {
  const { isRtl } = useI18n();
  const [submitted, setSubmitted] = useState(false);
  const [settings, setSettings] = useState<ConferenceSettings | null>(null);

  useEffect(() => {
    settingsService.getSettings().then(setSettings).catch(() => {});
  }, []);

  const secretariatEmail = settings?.secretariatEmail || "secretariat@e4sconference.org";
  const contactEmail = settings?.contactEmail || "info@e4sconference.org";
  const venueName = isRtl
    ? settings?.venueNameAr || "جامعة ولاية كارولاينا الشمالية A&T"
    : settings?.venueNameEn || "North Carolina A&T State University";
  const venueCity = isRtl
    ? settings?.venueCityAr || "غرينزبورو، كارولاينا الشمالية، الولايات المتحدة"
    : settings?.venueCityEn || "Greensboro, North Carolina, USA";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="py-12 sm:py-16 bg-background text-foreground transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lime/10 border border-brand-lime/20 text-brand-lime text-xs font-semibold mb-3">
            <MessageSquare className="size-3.5" />
            <span>{isRtl ? "أمانة المؤتمر" : "SECRETARIAT INQUIRIES"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display text-foreground tracking-tight">
            {isRtl ? "تواصل مع أمانة المؤتمر واللجان المنظمة" : "Contact the Secretariat"}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {isRtl
              ? "فريق أمانة مؤتمر E4S الدولي 2027 متاح للإجابة على جميع الاستفسارات العلمية، وتنسيق الأوراق البحثية، وخطابات الدعوة الرسمية للتأشيرات، وباقات الرعاية."
              : "Our secretariat team is on standby to assist with paper submissions, peer-review inquiries, official U.S. visa invitations, and partnership packages."}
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
                    {isRtl ? "البريد الرسمي لأمانة المؤتمر" : "Scientific Secretariat"}
                  </h3>
                  <a
                    href={`mailto:${secretariatEmail}`}
                    className="text-xs text-brand-lime hover:underline mt-1 block font-mono"
                  >
                    {secretariatEmail}
                  </a>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {isRtl ? "للأوراق العلمية، والتحكيم، واستفسارات الباحثين" : "For paper submissions, reviewer inquiries, and editorial decisions"}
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
                    {isRtl ? "مقر المؤتمر ومكتب الاستقبال الميداني" : "Venue Headquarters"}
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

            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400">
                  <Phone className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {isRtl ? "هاتف الأمانة والخط الساخن" : "Hotline & Office Phone"}
                  </h3>
                  <p className="text-xs text-foreground mt-1 font-mono">
                    +1 (336) 334-7500
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Monday – Friday, 09:00 – 17:00 (EST)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
              <h3 className="text-xl font-bold font-display text-foreground mb-2">
                {isRtl ? "إرسال استفسار مباشر" : "Send an Inquiry"}
              </h3>
              <p className="text-xs text-muted-foreground mb-6">
                {isRtl
                  ? "يرجى ملء النموذج أدناه وسيصلكم الرد من أمانة المؤتمر خلال يوم عمل واحد."
                  : "Complete the form and our secretariat desk will respond within 24 hours."}
              </p>

              {submitted ? (
                <div className="p-8 rounded-xl bg-brand-emerald/10 border border-brand-emerald/30 text-center">
                  <CheckCircle2 className="size-12 text-brand-emerald mx-auto mb-3" />
                  <h4 className="text-base font-bold text-foreground">
                    {isRtl ? "تم إرسال رسالتكم بنجاح!" : "Message Transmitted Successfully"}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                    {isRtl
                      ? "شكراً لتواصلكم مع مؤتمر E4S الدولي 2027. تم تسجيل استفساركم وسيقوم مسؤول الأمانة بالتواصل معكم."
                      : "Thank you for contacting E4S 2027. Your message has been received and our secretariat will follow up promptly."}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-muted-foreground mb-1 font-semibold">
                        {isRtl ? "الاسم الكامل" : "Full Name"}
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="Dr. / Prof. / Engineer"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                      />
                    </div>
                    <div>
                      <label className="block text-muted-foreground mb-1 font-semibold">
                        {isRtl ? "البريد الإلكتروني" : "Email Address"}
                      </label>
                      <input
                        required
                        type="email"
                        placeholder="author@university.edu"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-muted-foreground mb-1 font-semibold">
                      {isRtl ? "الموضوع" : "Subject"}
                    </label>
                    <input
                      required
                      type="text"
                      placeholder={isRtl ? "استفسار بخصوص الأوراق، التأشيرات، الرعاية..." : "Paper inquiry, visa letter, sponsorship..."}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime"
                    />
                  </div>

                  <div>
                    <label className="block text-muted-foreground mb-1 font-semibold">
                      {isRtl ? "نص الرسالة" : "Your Message"}
                    </label>
                    <textarea
                      required
                      rows={5}
                      placeholder={isRtl ? "اكتب استفسارك بالتفصيل..." : "Provide as much context as possible..."}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-brand-lime leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg font-bold bg-brand-gradient hover:bg-brand-gradient-hover text-ink-void shadow-glow-sm hover:shadow-glow-md transition-all flex items-center justify-center gap-2 text-xs"
                  >
                    <Send className="size-3.5" />
                    <span>{isRtl ? "إرسال الاستفسار الآن" : "Send Inquiry"}</span>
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
