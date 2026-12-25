import {connection} from 'next/server';
import {publicStudio} from '@/lib/platform/data';
import Link from 'next/link';
import { studios } from '@/lib/studios';
import { Art } from '@/components/studios/Art';
import '@/components/studios/sites.css';

export default async function Portfolio({params}: {params: Promise<{lang:string}>}) {
  await connection();
  const storefronts=await Promise.all(studios.map(s=>publicStudio(s.slug)));
  const {lang} = await params;
  const en = lang === 'en';
  return <main className="projects" lang={lang}>
    <header><strong>✳ BRUTAL STUDIO</strong><Link href={en?'/tr':'/en'}>{en?'TR':'EN'} ↗</Link></header>
    <section>
      <h1>{en?'Artist websites':'Sanatçı siteleri'}</h1>
      <p>{en?'Three fictional studios. Explore each custom storefront, collection and journal.':'Üç kurgusal sanatçı için tasarladığımız siteleri, mağazaları ve dijital dergileri keşfedin.'}</p>
    </section>
    <div className="showcase">
      {storefronts.map((studio,i)=><Link key={studio.slug} className={studio.layout} href={`/${lang}/studio/${studio.slug}`}>
        <div className="label"><span>0{i+1} / 03</span><span>↗</span></div>
        <h2 lang="en">{studio.name}</h2>
        <Art studio={studio}/>
        <div className="label"><span>{studio.discipline[en?1:0]}</span><u>{en?'Visit site':'Siteyi aç'}</u></div>
      </Link>)}
    </div>
    <footer className="label"><span>© Brutal Studio</span><span>{en?'Concept projects · Demo only':'Konsept projeler · Demo'}</span></footer>
  </main>;
}
