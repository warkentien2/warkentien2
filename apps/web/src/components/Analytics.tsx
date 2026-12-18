"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { startAnalytics } from "../lib/analytics";
import { useAnalyticsEndpoint } from "./useAnalyticsEndpoint";

export function Analytics() {
  const pathname = usePathname();
  const endpoint = useAnalyticsEndpoint();
  useEffect(() => startAnalytics(endpoint, pathname), [endpoint, pathname]);
  return null;
}
