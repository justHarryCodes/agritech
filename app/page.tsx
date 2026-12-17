import { cookies } from "next/headers";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Section from "@/components/Section";
import Intro from "@/components/landing/Intro";
import JoinModal from "@/components/landing/JoinModal";
import HorizontalScrollLock from "@/components/landing/HorizontalScrollLock";
import About from "@/components/landing/About";
import HowItWorks from "@/components/landing/HowItWorks";
import MarketCards from "@/components/landing/MarketCards";
import DealBuilder from "@/components/landing/DealBuilder";
import VerifiedCards from "@/components/landing/VerifiedCards";
import { hasPreviewAccess, PREVIEW_COOKIE } from "@/lib/access";

export default async function Page() {
  // Team members with preview access see a link into the hidden marketplace.
  const appAccess = hasPreviewAccess((await cookies()).get(PREVIEW_COOKIE)?.value);

  return (
    <>
      <Navbar appHref={appAccess ? "/market" : undefined} />
      <main>
        <Hero />
        {/* cinematic intro over the pinned hero; its scroll comes before About */}
        <Intro />
        {/* pinned for 4 story chapters × 0.75 screens (see ABOUT_CHAPTER_SCREENS) */}
        <Section id="about" tone="flax" word="About" index={1} pin={3}>
          <About />
        </Section>
        <Section id="products" tone="moss" word="Products" index={2}>
          <MarketCards />
        </Section>
        <Section id="how" tone="ink" word="Route" index={3}>
          <HowItWorks />
        </Section>
        <Section id="deals" tone="flax" word="Deals" index={4}>
          <DealBuilder />
        </Section>
        <Section id="farmers" tone="moss" word="Farmers" index={5}>
          <VerifiedCards />
        </Section>
        <Footer />
      </main>
      <JoinModal />
      <HorizontalScrollLock />
    </>
  );
}
