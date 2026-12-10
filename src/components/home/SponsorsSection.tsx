"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useI18n } from "@/context/I18nContext";
import { partnerService, PartnerProfile } from "@/services/partnerService";
import { HomeBlock } from "@/contracts/cms";
import { Award, ArrowRight, ArrowLeft } from "lucide-react";

interface SponsorsSectionProps {
  block?: HomeBlock;
}

export function SponsorsSection({ block }: SponsorsSectionProps) {
  const { isRtl } = useI18n();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = partnerService.subscribe((list) => {
      setPartners(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const badgeText = block?.badgeEn || "OUR PARTNERS";
  const headlineText =
    block?.headlineEn || "Supported by Global Leaders & Universities";
  const subtitleText =
    block?.subtitleEn ||
    "Proudly hosted by North Carolina A&T State University in collaboration with distinguished partners.";

  return (
    <section className="py-20 bg-background border-t border-border transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 mb-2 text-xs font-semibold text-brand-emerald">
            <Award className="size-3.5" />
            <span>{badgeText}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground tracking-tight text-balance">
            {headlineText}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground text-pretty">
            {subtitleText}
          </p>
        </div>

        {/* Partners Grid */}
        {loading ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Loading partners...
          </div>
        ) : partners.length === 0 ? (
          <div className="max-w-xl mx-auto rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
            <Award className="w-7 h-7 text-brand-lime/70 mx-auto mb-2" />
            <p className="text-sm font-semibold text-foreground">
              Official E4S 2027 Partners &amp; Universities will be announced soon
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Interested in partnering with E4S 2027? Explore our sponsorship and partnership opportunities below.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {partners.map((p) => {
              const initials = p.name
                .split(" ")
                .filter(Boolean)
                .map((w) => w[0])
                .slice(0, 3)
                .join("")
                .toUpperCase();

              const fitClass =
                p.logoFit === "cover"
                  ? "object-cover"
                  : p.logoFit === "fill"
                  ? "object-fill"
                  : "object-contain";

              const paddingClass =
                p.logoPadding === "none"
                  ? "p-0"
                  : p.logoPadding === "md"
                  ? "p-6"
                  : p.logoPadding === "lg"
                  ? "p-9"
                  : "p-3";

              const bgClass =
                p.logoBg === "dark"
                  ? "bg-[#0B1324]"
                  : p.logoBg === "transparent"
                  ? "bg-muted/30"
                  : "bg-white";

              const scale = (p.logoScale ?? 100) / 100;

              const cardInner = (
                <>
                  {/* Edge-to-edge Top Logo Area separated from Title by bottom border */}
                  {p.logoUrl ? (
                    <div
                      className={`w-full h-48 sm:h-52 ${bgClass} ${paddingClass} border-b border-border flex items-center justify-center overflow-hidden`}
                    >
                      <img
                        src={p.logoUrl}
                        alt={p.name}
                        style={
                          scale !== 1
                            ? { transform: `scale(${scale})` }
                            : undefined
                        }
                        className={`w-full h-full ${fitClass} object-center transition-transform duration-200`}
                      />
                    </div>
                  ) : (
                    <div className="w-full h-48 sm:h-52 bg-muted border-b border-border flex items-center justify-center text-foreground font-display font-black text-4xl">
                      {initials}
                    </div>
                  )}

                  {/* Separated Title & Category Footer */}
                  <div className="px-5 py-4 flex flex-col items-center justify-center text-center flex-1">
                    <h4 className="text-base font-bold text-foreground">
                      {p.name}
                    </h4>
                    <span className="mt-1 text-xs uppercase tracking-wide font-semibold text-brand-emerald">
                      {p.category}
                    </span>
                  </div>
                </>
              );

              if (p.websiteUrl) {
                return (
                  <a
                    key={p.id}
                    href={p.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col hover:border-brand-lime transition-all duration-200 shadow-sm hover:-translate-y-0.5"
                  >
                    {cardInner}
                  </a>
                );
              }

              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col hover:border-brand-lime transition-all duration-200 shadow-sm hover:-translate-y-0.5"
                >
                  {cardInner}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/sponsors"
            className="text-xs font-medium text-muted-foreground hover:text-brand-lime transition-colors inline-flex items-center gap-1.5"
          >
            <span>Explore sponsorship prospectus &amp; partnership packages</span>
            <ArrowIcon className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
