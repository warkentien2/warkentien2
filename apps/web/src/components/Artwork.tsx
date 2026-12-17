import { ui } from "../content/interface";
import type { Locale } from "../content/site";
import { imageAssets, type ImageId } from "../content/assets";
export function Artwork({
  name,
  locale,
  priority = false,
  caption = true,
}: {
  name: ImageId;
  locale: Locale;
  priority?: boolean;
  caption?: boolean;
}) {
  const asset = imageAssets[name];
  const labels = ui[locale];
  const attribution = asset.kind === "demo" ? labels.originalDemo
    : asset.kind === "work" ? labels.originalWork
    : labels.conceptual;
  return (
    <figure className="artwork" data-artwork={asset.kind}>
      <img
        src={asset.src}
        srcSet={asset.srcSet}
        sizes={asset.kind === "demo" && caption
          ? "(max-width: 640px) 100vw, (max-width: 1200px) 90vw, 1100px"
          : "(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"}
        width={asset.width}
        height={asset.height}
        alt={asset.alt[locale]}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
      {caption && (
        <figcaption>
          {attribution}
        </figcaption>
      )}
    </figure>
  );
}
export function RaceArtwork({ locale }: { locale: Locale }) {
  return (
    <div
      className="race-art"
      role="img"
      aria-label={
        locale === "en"
          ? "Original CSS illustration of a car on a cobalt racetrack"
          : "Ilustração original em CSS de um carro em uma pista cobalto"
      }
    >
      <div className="race-sun" />
      <div className="race-road">
        <i />
        <i />
        <i />
      </div>
      <div className="race-car">
        <span />
        <span />
      </div>
      <span className="race-caption">HTML + CSS</span>
    </div>
  );
}
