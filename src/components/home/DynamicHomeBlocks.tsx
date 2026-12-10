"use client";

import React, { useState, useEffect } from "react";
import { homeBlocksService } from "@/services/firebase/homeBlocksService";
import { HomeBlock, DEFAULT_HOME_BLOCKS, HomeBlockId } from "@/contracts/cms";
import { HeroSection } from "@/components/home/HeroSection";
import { TracksSection } from "@/components/home/TracksSection";
import { SpecialProgramsSection } from "@/components/home/SpecialProgramsSection";
import { SpeakersPreview } from "@/components/home/SpeakersPreview";
import { PublicationPartnersSection } from "@/components/home/PublicationPartnersSection";
import { KeyDatesTimeline } from "@/components/home/KeyDatesTimeline";
import { SponsorsSection } from "@/components/home/SponsorsSection";
import { FaqSection } from "@/components/home/FaqSection";
import { ConferenceChatbot } from "@/components/home/ConferenceChatbot";

const BLOCK_COMPONENTS: Record<HomeBlockId, React.ComponentType<{ block?: HomeBlock }>> = {
  hero: HeroSection,
  tracks: TracksSection,
  special_programs: SpecialProgramsSection,
  speakers: SpeakersPreview,
  key_dates: KeyDatesTimeline,
  sponsors: SponsorsSection,
  faq: FaqSection,
};

export function DynamicHomeBlocks() {
  const [blocks, setBlocks] = useState<HomeBlock[]>(DEFAULT_HOME_BLOCKS);

  useEffect(() => {
    let isMounted = true;
    async function syncBlocks() {
      try {
        const liveBlocks = await homeBlocksService.getBlocks();
        if (isMounted && liveBlocks && liveBlocks.length > 0) {
          setBlocks(liveBlocks);
        }
      } catch (err) {
        console.warn("DynamicHomeBlocks sync fallback:", err);
      }
    }
    syncBlocks();

    const handleUpdate = (e: any) => {
      if (e?.detail && Array.isArray(e.detail)) {
        setBlocks(e.detail);
      } else {
        homeBlocksService.getBlocks().then((b) => {
          if (isMounted && b) setBlocks(b);
        });
      }
    };

    window.addEventListener("e4s_cms_blocks_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener("e4s_cms_blocks_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  // Filter only enabled blocks sorted by their order
  const activeBlocks = [...blocks]
    .filter((b) => b.isEnabled)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col">
      {activeBlocks.map((block) => {
        const Component = BLOCK_COMPONENTS[block.id];
        if (!Component) return null;
        return (
          <React.Fragment key={block.id}>
            <Component block={block} />
            {block.id === "speakers" && <PublicationPartnersSection />}
          </React.Fragment>
        );
      })}
      <ConferenceChatbot />
    </div>
  );
}
