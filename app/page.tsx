import { EasterEggs } from "@/components/easter-eggs";
import { EngineeringNotesSection } from "@/components/home/engineering-notes-section";
import { AboutSection } from "@/components/home/about-section";
import { ContactSection } from "@/components/home/contact-section";
import { Footer } from "@/components/home/footer";
import { Header } from "@/components/home/header";
import { HeroSection } from "@/components/home/hero-section";
import { ProductsSection } from "@/components/home/products-section";

export default function Home() {
  return (
    <div className="immersive-home min-h-screen">
      <Header />
      <main id="main-content">
        <HeroSection />
        <ProductsSection />
        <EngineeringNotesSection />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer wide />
      <EasterEggs />
    </div>
  );
}
