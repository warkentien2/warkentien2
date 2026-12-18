"use client";
import { useEffect, useState } from "react";
import { configuredAnalyticsEndpoint } from "../lib/analytics";

export function useAnalyticsEndpoint() {
  const [endpoint, setEndpoint] = useState("");
  useEffect(() => {
    let active = true;
    void configuredAnalyticsEndpoint().then(value => { if (active) setEndpoint(value); });
    return () => { active = false; };
  }, []);
  return endpoint;
}
