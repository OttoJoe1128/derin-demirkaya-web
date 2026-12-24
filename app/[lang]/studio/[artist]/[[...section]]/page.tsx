import { notFound } from 'next/navigation';
import { studios } from '@/lib/studios';
import { StudioSite } from '@/components/studios/StudioSite';
import '@/components/studios/sites.css';

type Params = {lang:string; artist:string; section?:string[]};
type Props = {params: Promise<Params>};

function resolve({lang,artist,section=[]}: Params) {
  const studio = studios.find(s=>s.slug===artist);
  if (!studio || !['tr','en'].includes(lang)) notFound();
  const [page,slug] = section;
  const index = studio.works.findIndex(p=>p.slug===slug);
  if (section.length>2 || (page && !['shop','journal','about'].includes(page))
    || (slug && (page!=='shop' || index<0))) notFound();
  return { studio, lang, index, page:page || 'home' };
}

export async function generateMetadata({params}:Props) {
  const {studio, index, lang, page} = resolve(await params);
  const label = studio.works[index]?.title ?? (page==='journal'? studio.issue : studio.discipline[lang==='en'?1:0]);
  return {title: studio.name+' — '+label, description:studio.bio[lang==='en'?1:0]};
}

export default async function Site({params}:Props) {
  const config = resolve(await params);
  return <StudioSite key={[config.studio.slug,config.page,config.index,config.lang].join('/')} {...config}/>;
}
