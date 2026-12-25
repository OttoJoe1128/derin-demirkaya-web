import { notFound } from 'next/navigation';
import {publicStudio,Problem} from '@/lib/platform/data';
import {connection} from 'next/server';
import { StudioSite } from '@/components/studios/StudioSite';
import '@/components/studios/sites.css';

type Params = {lang:string; artist:string; section?:string[]};
type Props = {params: Promise<Params>};

async function resolve({lang,artist,section=[]}: Params) {
  await connection();
  const studio=await publicStudio(artist).catch(e=>{if(e instanceof Problem && e.status===404) notFound();throw e});
  if (!studio || !['tr','en'].includes(lang)) notFound();
  const [page,slug] = section;
  if(studio.custom && page==='journal' && !studio.story[lang==='en'?1:0]) notFound();
  const pages = ['shop','journal','about'];
  if (studio.slug==='vera-noir') pages.push('archive');
  const index = studio.works.findIndex(p=>p.slug===slug);
  if (section.length>2 || (page && !pages.includes(page))
    || (slug && (page!=='shop' || index<0))) notFound();
  return { studio, lang, index, page:page || 'home' };
}

export async function generateMetadata({params}:Props) {
  const {studio, index, lang, page} = await resolve(await params);
  const label = page==='archive' ? (lang==='tr'?'Arşiv':'Archive') : studio.works[index]?.title ?? (page==='journal'? studio.issue : studio.discipline[lang==='en'?1:0]);
  return {title: studio.name+' — '+label, description:studio.bio[lang==='en'?1:0]};
}

export default async function Site({params}:Props) {
  const config = await resolve(await params);
  return <StudioSite key={[config.studio.slug,config.page,config.index,config.lang].join('/')} {...config}/>;
}
