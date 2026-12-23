import { redirect } from "next/navigation";

interface Props {
  params: Promise<{ lang: string }>;
}

export default async function LocalizedAboutPage({ params }: Props) {
  const { lang } = await params;
  redirect(`/${lang}/hakkinda`);
}
