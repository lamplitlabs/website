"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { trackOutboundClick } from "@/lib/analytics";

interface OutboundLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  trackingTarget: string;
  trackingContext: string;
  trackingUrl: string;
  children: ReactNode;
}

export function OutboundLink({
  trackingTarget,
  trackingContext,
  trackingUrl,
  onClick,
  children,
  ...props
}: OutboundLinkProps) {
  return (
    // Real anchor: href comes through props, so click and Enter both reach onClick.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <a
      {...props}
      onClick={(event) => {
        trackOutboundClick(trackingTarget, trackingContext, trackingUrl);
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}
