import { HeroSection } from "@/components/home/HeroSection";
import { TracksSection } from "@/components/home/TracksSection";
import { SpeakersPreview } from "@/components/home/SpeakersPreview";
import { KeyDatesTimeline } from "@/components/home/KeyDatesTimeline";
import { SponsorsSection } from "@/components/home/SponsorsSection";
import { FaqSection } from "@/components/home/FaqSection";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />
      <TracksSection />
      <SpeakersPreview />
      <KeyDatesTimeline />
      <SponsorsSection />
      <FaqSection />
    </div>
  );
}
