import Image from 'next/image';
import Link from 'next/link';
import type {NoirProps} from './NoirArchive';

export function NoirArtist({studio,base,en}:NoirProps){
  const t=(tr:string,english:string)=>en?english:tr;
  const interview=[
    ['bench',t('İlk heykelini hatırlıyor musun?','Do you remember your first sculpture?'),
      t('Dökümhanenin arkasından üç parça alüminyum almıştım. Masamın bir ayağı kısaydı. Birini altına sıkıştırdım. Öbür ikisini günlerce üst üste koyup durdum. Bir sabah masanın altındaki parçayı da çıkardım. O günden beri masa sallanıyor.',
        'I picked up three pieces of aluminium behind the foundry. My table had a short leg, so I wedged one underneath it. For days I kept stacking the other two. One morning I pulled the third piece out from under the table. The table has wobbled ever since.'),'Rest'],
    ['story',t('Nerede duruyorsun?','When do you stop?'),
      t('Eskiden dökümden kalan bütün çukurları kapatırdım. Bir keresinde halkanın içini cilalarken dışındaki pürüz başparmağıma takıldı. O küçücük çıkıntı sayesinde gözüm kapalıyken bile halkanın hangi yüzünü tuttuğumu biliyordum. Eğeyi bıraktım.',
        'I used to fill every pit left by the casting. Once, while polishing the inside of a ring, I caught my thumb on a burr. With that tiny ridge I could tell which way I was holding the ring with my eyes closed. I put the file down.'),'Rift'],
    ['surface',t('Atölyeden en son ne çıkıyor?','What leaves the studio last?'),
      t('Işık. Akşamları çelik yaprakların önüne beyaz bir kâğıt koyuyorum. Kâğıtta beliren çizgileri kurşunkalemle takip ediyorum. Ertesi sabah aynı çizgiyi bir daha yakalayamadım.',
        'The light. In the evening I put a sheet of white paper in front of the steel leaves. I trace the lines that appear on it in pencil. I’ve never caught the same line again the next morning.'),'Folio'],
  ];
  return <article className="profile vn-artist">
    <div className="vn-portrait">
      <Image src="/studios/vera-portrait.webp" width={1122} height={1402} unoptimized priority alt={t('Vera, döküm bir halkayı pencere ışığında inceliyor','Vera studies a cast ring by the window')}/>
      <div>
        <span className="label">{studio.discipline[en?1:0]}　/　{t('Atölyede','In the studio')}</span>
        <h1 lang="en">{studio.name==='Vera Noir'?<>Vera <br/>Noir</>:studio.name}</h1>
        <p>{studio.bio[en?1:0]}</p>
        <a className="action label" href="#interview">{t('Söyleşiyi oku','Read the interview')} ↓</a>
      </div>
    </div>
    <div id="interview">
      <div className="label">{t('Vera ile üç soru','Three questions with Vera')}　/　01–03</div>
      {interview.map(([id,q,a,work],i)=><section key={id}>
        <h2><sup className="label">0{i+1}</sup>{q}</h2>
        <div><p>{a}</p><Link className="label action" href={base+'/journal#'+id}>{work} · {t('Atölye notu','Studio note')} ↗</Link></div>
      </section>)}
    </div>
    <Link className="vn-end" href={base+'/journal'}><span lang="en">{studio.issue} ↗</span><span className="label">{t('Dergiyi aç','Open journal')} · 01</span></Link>
  </article>;
}
