import type { Studio } from '@/lib/studios';

export function Art({ studio, index = 0 }: {studio: Studio; index?: number}) {
  return <span role="img" aria-label={studio.works[index].title} className="sculpture"
    style={{backgroundImage: 'url(/studios/' + studio.assets + '.webp)', backgroundPosition: (index * 50) + '% center'}} />;
}
