import { notFound } from "next/navigation";
import { isSupportedLanguage } from "@/lib/i18n";
import { CardsView } from "./CardsView";

export default async function Page({ params }: PageProps<"/[lang]/cards">) {
  const { lang } = await params;
  if (!isSupportedLanguage(lang)) {
    notFound();
  }

  return <CardsView language={lang} />;
}
