"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { EasterEggs } from "@/components/easter-eggs";
import { EngineeringNotesSection } from "@/components/home/engineering-notes-section";
import { AboutSection } from "@/components/home/about-section";
import { AudienceSection } from "@/components/home/audience-section";
import { ContactSection } from "@/components/home/contact-section";
import { Footer } from "@/components/home/footer";
import { Header } from "@/components/home/header";
import { HeroSection } from "@/components/home/hero-section";
import { AiSection } from "@/components/home/ai-section";
import { JourneySection } from "@/components/home/journey-section";
import { ProductsSection } from "@/components/home/products-section";
import { WhyLamplitSection } from "@/components/home/why-lamplit-section";

export default function Home() {
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const closeMobileMenuOnDesktop = () => {
      if (desktopQuery.matches) {
        setMobileMenuOpen(false);
      }
    };

    desktopQuery.addEventListener("change", closeMobileMenuOnDesktop);
    closeMobileMenuOnDesktop();
    return () =>
      desktopQuery.removeEventListener("change", closeMobileMenuOnDesktop);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = [
      "products",
      "ai",
      "about",
      "contact",
      "our-story",
      "journey",
    ];
    const observers: IntersectionObserver[] = [];

    for (const id of sectionIds) {
      const element = document.getElementById(id);
      if (!element) {
        continue;
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(id);
          }
        },
        { rootMargin: "-40% 0px -55% 0px" }
      );

      observer.observe(element);
      observers.push(observer);
    }

    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  return (
    <div className="immersive-home min-h-screen">
      <Header
        scrolled={scrolled}
        activeSection={activeSection}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        theme={theme}
        setTheme={setTheme}
      />
      <main id="main-content">
        <HeroSection />
        <AudienceSection />
        <WhyLamplitSection />
        <AiSection />
        <ProductsSection />
        <JourneySection />
        <EngineeringNotesSection />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer wide />
      <EasterEggs />
    </div>
  );
}
