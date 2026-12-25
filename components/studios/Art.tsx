import type { Studio } from '@/lib/studios';

export function Art({ studio, index = 0 }: {studio: Studio; index?: number}) {
  const image=studio.works[index].image;
  return <span role="img" aria-label={studio.works[index].title} className="sculpture"
    style={image?{backgroundImage:'url('+image+')',backgroundSize:'contain',backgroundPosition:'center'}:{backgroundImage: 'url(/studios/' + studio.assets + '.webp)', backgroundPosition: (index * 50) + '% center'}} />;
}
