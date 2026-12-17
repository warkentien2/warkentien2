import { chartScreenshotCopy } from "../content/chart-demo";
import type { Locale } from "../content/site";

export function ChartScreenshots({ locale }: { locale: Locale }) {
  const { synchronized, mobile } = chartScreenshotCopy[locale];

  return (
    <div className="chart-screenshots">
      <figure>
        <img
          src="/images/chart-synchronized-960.webp"
          srcSet="/images/chart-synchronized-480.webp 480w, /images/chart-synchronized-960.webp 960w"
          sizes="(max-width: 640px) 100vw, (max-width: 1200px) 60vw, 720px"
          width={960}
          height={608}
          alt={synchronized.alt}
          loading="lazy"
          decoding="async"
        />
        <figcaption>{synchronized.caption}</figcaption>
      </figure>
      <figure>
        <img
          src="/images/chart-mobile-480.webp"
          width={480}
          height={660}
          alt={mobile.alt}
          loading="lazy"
          decoding="async"
        />
        <figcaption>{mobile.caption}</figcaption>
      </figure>
    </div>
  );
}
