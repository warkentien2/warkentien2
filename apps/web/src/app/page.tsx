import { InitialAppearance } from "../components/InitialAppearance";
import { HomePage } from "../components/HomePage";
import { SiteShell } from "../components/SiteShell";
import { localizedMetadata } from "../content/metadata";
import { copy } from "../content/site";

export const metadata = localizedMetadata("en", "", "Philip Warkentien II · Staff UI Engineer", copy.en.description);

export default function Index() {
  return (
    <html lang="en" suppressHydrationWarning>
      <InitialAppearance />
      <body><SiteShell locale="en"><HomePage locale="en" /></SiteShell></body>
    </html>
  );
}
