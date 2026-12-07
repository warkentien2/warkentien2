import type { Metadata } from "next";
import { CompatibilityRedirect } from "../../components/CompatibilityRedirect";

export const metadata: Metadata = {
  title: "Philip Warkentien II · Staff UI Engineer",
  alternates: { canonical: "https://warkentien2.com/" },
  robots: { index: false, follow: true },
};

export default function PreviousCompactPortfolio() {
  return <html lang="en"><body><CompatibilityRedirect destination="/" /></body></html>;
}
