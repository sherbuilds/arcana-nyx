import { notFound } from "next/navigation";
import { isSupportedLanguage } from "@/lib/i18n";
import { DailyView } from "./DailyView";

export default async function Page({ params }: PageProps<"/[lang]/daily">) {
  const { lang } = await params;
  if (!isSupportedLanguage(lang)) {
    notFound();
  }

  return <DailyView language={lang} />;
}
