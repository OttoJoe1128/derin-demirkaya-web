import Link from 'next/link';

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const en = lang === 'en';
  return (
    <main className="grid min-h-dvh place-content-center bg-black px-12 text-center">
      <h1 className="text-3xl tracking-tight text-white">{en ? 'Artist profile' : 'Sanatçı profili'}</h1>
      <p className="mt-4 text-sm text-neutral-400">{en ? 'Coming soon.' : 'Hazırlanıyor.'}</p>
      <Link className="mt-8 text-sm text-[#C1FF72]" href={en ? '/en' : '/tr'}>{en ? 'Back to home' : 'Ana sayfaya dön'}</Link>
    </main>
  );
}
