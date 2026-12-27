"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { getConsent } from "@/components/cookie-consent";
import { applyGaConsent } from "@/lib/ga-opt-out";

const GA_ID = "G-F9EC1KWJNY";

export function GoogleAnalytics() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    function check() {
      const accepted = getConsent() === "accepted";
      applyGaConsent(GA_ID, accepted, window, document, window.location.hostname);
      setAllowed(accepted);
    }

    check();
    window.addEventListener("consent-change", check);
    // The choice can also change in another tab.
    window.addEventListener("storage", check);
    return () => {
      window.removeEventListener("consent-change", check);
      window.removeEventListener("storage", check);
    };
  }, []);

  if (!allowed) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  );
}
