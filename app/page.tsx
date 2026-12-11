import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Section from "@/components/Section";

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Section id="products" tone="moss" word="Products" index={1} />
        <Section id="deals" tone="flax" word="Deals" index={2} />
        <Section id="farmers" tone="moss" word="Farmers" index={3} />
        <Footer />
      </main>
    </>
  );
}
