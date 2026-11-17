"use client";

import React, { useState, useEffect } from "react";
import { homeBlocksService } from "@/services/firebase/homeBlocksService";
import { HomeBlock, DEFAULT_HOME_BLOCKS, HomeBlockId } from "@/contracts/cms";
import { HeroSection } from "@/components/home/HeroSection";
import { TracksSection } from "@/components/home/TracksSection";
import { SpecialProgramsSection } from "@/components/home/SpecialProgramsSection";
import { SpeakersPreview } from "@/components/home/SpeakersPreview";
import { KeyDatesTimeline } from "@/components/home/KeyDatesTimeline";
import { SponsorsSection } from "@/components/home/SponsorsSection";
import { FaqSection } from "@/components/home/FaqSection";

const BLOCK_COMPONENTS: Record<HomeBlockId, React.ComponentType> = {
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
    return () => {
      isMounted = false;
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
        return <Component key={block.id} />;
      })}
    </div>
  );
}
