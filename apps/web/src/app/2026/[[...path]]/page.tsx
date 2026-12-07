import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CompatibilityRedirect } from "../../../components/CompatibilityRedirect";
import { locales } from "../../../content/site";
import { caseSlugs } from "../../../content/cases";

const paths = [
  [],
  ...locales.flatMap((locale) => [
    [locale],
    ...["about", "work", "journal", "workbench"].map((section) => [locale, section]),
    ...caseSlugs.map((slug) => [locale, "work", slug]),
  ]),
];

export const dynamicParams = false;
export function generateStaticParams() {
  return paths.map((path) => ({ path }));
}

async function destinationFor(params: Promise<{ path?: string[] }>) {
  const { path = [] } = await params;
  if (!paths.some((known) => known.join("/") === path.join("/"))) notFound();
  return !path.length || path.join("/") === "en" ? "/" : `/${path.join("/")}/`;
}

export async function generateMetadata({ params }: { params: Promise<{ path?: string[] }> }): Promise<Metadata> {
  const destination = await destinationFor(params);
  return {
    title: "Philip’s portfolio has moved",
    alternates: { canonical: `https://warkentien2.com${destination}` },
    robots: { index: false, follow: true },
  };
}

export default async function PreviousPortfolio({ params }: { params: Promise<{ path?: string[] }> }) {
  const destination = await destinationFor(params);
  return <html lang="en"><body><CompatibilityRedirect destination={destination} /></body></html>;
}
