"use client";
import { useEffect, useState } from "react";
import type { Locale } from "../content/site";
import { privacy } from "../content/privacy";
import { analyticsPreferenceEvent, browserRequestsPrivacy, excludeAnalytics, isAnalyticsExcluded } from "../lib/analytics";
import { useAnalyticsEndpoint } from "./useAnalyticsEndpoint";
import styles from "./PrivacyControls.module.css";

export function PrivacyControls({ locale }: { locale: Locale }) {
  const t = privacy[locale];
  const configured = Boolean(useAnalyticsEndpoint());
  const [ready, setReady] = useState(false);
  const [excluded, setExcluded] = useState(false);
  const [signal, setSignal] = useState(false);
  useEffect(() => {
    function update() {
      setExcluded(isAnalyticsExcluded());
      setSignal(browserRequestsPrivacy());
      setReady(true);
    }
    update();
    window.addEventListener("storage", update);
    window.addEventListener(analyticsPreferenceEvent, update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener(analyticsPreferenceEvent, update);
    };
  }, []);
  return (
    <details className={styles.privacy}>
      <summary>{t.title}</summary>
      <div className={styles.content}>
        <p role="status">{!configured ? t.off : signal ? t.browser : excluded ? t.excluded : t.included}</p>
        {configured && <p>{t.purpose}</p>}
        {configured && ready && !signal && <button type="button" onClick={() => excludeAnalytics(!excluded)}>{excluded ? t.include : t.exclude}</button>}
        <p>{t.preference}</p>
        <p>{t.network}</p>
        <p className={styles.links}>
          {configured && <a href="https://www.goatcounter.com/help/privacy">{t.provider}</a>}
          <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">{t.hosting}</a>
        </p>
      </div>
    </details>
  );
}
