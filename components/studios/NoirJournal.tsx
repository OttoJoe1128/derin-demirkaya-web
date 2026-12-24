import Image from 'next/image';
import Link from 'next/link';
import type {NoirProps} from './NoirArchive';

export function NoirJournal({studio,base,en}:NoirProps) {
  const l=en?1:0;
  const chapters=[
    {
      id:'bench', title:en?'Before the first strike':'İlk vuruştan önce',
      text:en?'I leave three pieces of metal on the bench overnight. In the morning, the window casts one long shadow across them. I move each piece until the shadows touch. That is where Rest begins.':'Gece tezgâhta üç metal parçası bırakıyorum. Sabah pencerenin uzun gölgesi üçünün üzerinden geçiyor. Gölgeleri birbirine değene kadar parçaları oynatıyorum. Rest böyle başlıyor.',
      work:studio.works[1], alt:en?'Morning light on the workshop bench':'Atölye tezgâhında sabah ışığı',
    },
    {id:'story',title:studio.headline[l],text:studio.story[l],work:studio.works[0],alt:en?'Polishing the inside of a cast band':'Döküm halkanın iç yüzeyinin cilalanması'},
    {
      id:'surface',title:en?'A line of light':'Bir çizgi ışık',
      text:en?'In the polished strip I see the window twice. Once in the metal and once along its edge. I cut a thin sheet, then a second one, and turn them a few degrees apart. In Folio that sliver of daylight becomes a whole fan.':'Cilalı şeritte pencereyi iki kez görüyorum. Bir kez metalin içinde, bir kez de kenarında. İnce bir levha kesiyorum, sonra bir tane daha. Aralarında birkaç derecelik açı bırakıyorum. Folio’da o ince gün ışığı çizgisi bir yelpazeye dönüşüyor.',
      work:studio.works[2],alt:en?'A window reflected in polished silver':'Parlatılmış gümüşte pencere yansıması',
    },
  ];
  return <article className="vn-journal">
    <div id="cover" className="vn-cover">
      <div className="label" lang="en">VERA NOIR　/　VOL. 01</div>
      <h1 lang="en">Material<br/>Memory</h1>
      <a className="label" href="#contents">{en?'Contents':'İçindekiler'} ↓</a>
    </div>
    <div id="contents">
      {chapters.map((chapter,i)=><a key={chapter.id} href={'#'+chapter.id}>
        <span className="label">0{i+1}</span>{chapter.title}<span>↘</span>
      </a>)}
    </div>
    {chapters.map((chapter,i)=><section id={chapter.id} key={chapter.id}>
      <Image src={'/studios/vera-'+chapter.id+'.webp'} width={1122} height={1402} unoptimized alt={chapter.alt}/>
      <div>
        <span className="label" lang="en">Material Memory　/　0{i+1}</span>
        <h2>{chapter.title}</h2>
        <p>{chapter.text}</p>
        <Link className="action label" href={base+'/shop/'+chapter.work.slug}>{en?'View work':'Esere git'} · <span lang="en">{chapter.work.title}</span> ↗</Link>
        <a className="label" href={i===2?'#cover':'#'+chapters[i+1].id}>{i===2?(en?'Cover ↑':'Kapak ↑'):(en?'Next ↓':'Sonraki ↓')}</a>
      </div>
    </section>)}
    <Link className="label" href={base+'/archive'}>{en?'Explore the archive':'Arşivi keşfet'} →</Link>
  </article>;
}
