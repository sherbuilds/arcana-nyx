import { notFound } from "next/navigation";
import { isSupportedLanguage } from "@/lib/i18n";
import { HomeView } from "./HomeView";

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isSupportedLanguage(lang)) {
    notFound();
  }

  return <HomeView language={lang} />;
}
