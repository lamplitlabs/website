"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { EasterEggs } from "@/components/easter-eggs";
import { EngineeringNotesSection } from "@/components/home/engineering-notes-section";
import { AboutSection } from "@/components/home/about-section";
import { ContactSection } from "@/components/home/contact-section";
import { Footer } from "@/components/home/footer";
import { Header } from "@/components/home/header";
import { HeroSection } from "@/components/home/hero-section";
import { ProductsSection } from "@/components/home/products-section";

export default function Home() {
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
    const sectionIds = ["products", "engineering", "about", "contact"];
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
        { rootMargin: "-80px 0px -75% 0px" }
      );

      observer.observe(element);
      observers.push(observer);
    }

    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  return (
    <div className="immersive-home min-h-screen">
      <Header
        activeSection={activeSection}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        theme={theme}
        setTheme={setTheme}
      />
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
