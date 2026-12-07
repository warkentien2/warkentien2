import { notFound } from "next/navigation";
import { HomePage } from "../../components/HomePage";
import { copy, isLocale } from "../../content/site";
import { localizedMetadata } from "../../content/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return localizedMetadata(locale, "", "Philip Warkentien II · Staff UI Engineer", copy[locale].description);
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <HomePage locale={locale} />;
}
