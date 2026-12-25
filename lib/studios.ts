type Copy = [string, string];
export type Piece = {
  slug: string; title: string; price: number; size: string;
  material: Copy; note: Copy; stock?:number; image?:string; hidden?:boolean;
};
export type Studio = {
  slug: string; name: string; layout: 'noir' | 'terra' | 'flux';
  custom?:boolean; logo?:string; inquiries?:boolean; assets: string; discipline: Copy; bio: Copy;
  issue: string; headline: Copy; story: Copy; works: Piece[];
};

// Demo catalogs are isolated from the live store. URLs resolve inside a studio only.
export const studios: Studio[] = [
  {
    slug: 'vera-noir', name: 'Vera Noir', layout: 'noir', assets: 'vera',
    discipline: ['Metal heykel', 'Metal sculpture'],
    bio: ['Vera, dökümhaneden topladığı metal artıklarını küçük ölçekli heykellere dönüştürüyor. Parlatmayı nerede bırakacağına günün son ışığında karar veriyor.', 'Vera turns metal offcuts from the foundry into small sculptures. She decides where to stop polishing in the last light of the day.'],
    issue: 'Material Memory', headline: ['Cilanın bittiği yer', 'Where the polish ends'],
    story: ['Halka ilk kez kalıptan çıktığında yüzeyi baştan sona gözenekliydi. Önce iç kıvrımı zımparaladım. Bir süre sonra atölyenin penceresi metalin içinde belirdi. Dış kenardaki çukurları olduğu gibi bıraktım. Şimdi halkayı çevirdikçe pencere kayboluyor, sonra yeniden açılıyor.', 'The ring came out of the mould covered in tiny pits. I sanded the inner curve first. After a while, the workshop window appeared in the metal. I left the outer edge untouched. As you turn the ring, the window disappears and opens again.'],
    works: [
      {slug:'rift', title:'Rift', price:28500, size:'32 × 27 × 12', material:['Gümüş kaplama bronz','Silver-plated bronze'], note:['Tek şerit, bir yüzünde kalıbın izini, diğerinde odanın yansımasını taşıyor.', 'A single band holds the imprint of the mould on one side and the reflection of the room on the other.']},
      {slug:'rest', title:'Rest', price:19500, size:'19 × 25 × 15', material:['Dövme alüminyum','Hammered aluminium'], note:['Üç parçayı yalnızca ağırlık merkezleri hizalar. Her çekiç izi ışığı başka yöne kırar.', 'Three forms meet along their centres of gravity. Every hammer mark catches a different light.']},
      {slug:'folio', title:'Folio', price:36000, size:'38 × 34 × 18', material:['Paslanmaz çelik','Stainless steel'], note:['İnce çelik yaprakların arasındaki aralıklar, etrafında dolaştıkça açılıp kapanır.', 'Gaps between thin steel leaves open and close as you walk around them.']},
    ],
  },
  {
    slug:'lina-aras', name:'Lina Aras', layout:'terra', assets:'lina',
    discipline:['Heykel ve seramik','Sculpture & ceramics'],
    bio:['Lina, Ege kıyısında topladığı taşların aşınmış kenarlarını çiziyor. Bu eskizlerden yola çıkarak elle biçimlendirdiği kapların her birini tek nüsha üretiyor.', 'Lina draws the worn edges of stones gathered on the Aegean coast. Each drawing informs a one-off vessel built by hand.'],
    issue:'Terra', headline:['Avuçta toprak','Earth in hand'],
    story:['Sabah üç kısa silindir açtım. Kenarları birbirine bastırırken üçünün arasında bir vadi oluştu. Kili orada biraz daha incelttim. Kurudukça her ağız kendi yönüne eğildi. Fırından aldığımda üç ayrı kaptan geriye tek bir gövde kalmıştı.', 'I rolled three short cylinders in the morning. A valley formed where I pressed their edges together. I thinned the clay there, and each mouth leaned its own way as it dried. What came out of the kiln was one body.'],
    works:[
      {slug:'delta',title:'Delta',price:12500,size:'28 × 34 × 22',material:['Şamotlu kil','Grogged clay'],note:['Üç ağızlı gövde, yüzeydeki ince kum tanelerini göstermek için sırsız bırakıldı.', 'The three-mouthed vessel is left unglazed to reveal the fine grit in its walls.']},
      {slug:'sarnic',title:'Sarnıç',price:8900,size:'24 × 38 × 18',material:['Kırmızı kil','Terracotta'],note:['İki büyük kulp, gövdeye oyulan çizgilerin etrafında birer kemer kurar.', 'Two generous handles arch over the grooves cut into the body.']},
      {slug:'kiyi',title:'Kıyı',price:6400,size:'31 × 13 × 28',material:['Beyaz taşçini','White stoneware'],note:['Sığ bir çanak, üç ayak ve su çizgisi gibi kıvrılan ince bir kenar.', 'A shallow bowl on three feet, its rim following a wavering waterline.']},
    ],
  },
  {
    slug:'ece-akin', name:'Ece Akın', layout:'flux', assets:'ece',
    discipline:['Cam ve yerleştirme','Glass & installation'],
    bio:['Ece, üfleme camla ışığın duvarlara çizdiği renkli izlerin peşinde. Heykellerini gün boyunca değişen gölgeleriyle birlikte tasarlıyor.', 'Ece works with blown glass and the coloured traces it casts on walls. Each sculpture is designed together with its shifting shadow.'],
    issue:'Flux', headline:['Turuncunun gölgesi','The shadow of orange'],
    story:['İlk halkayı pencerenin önüne astım. Öğlen olduğunda masada iki turuncu çizgi kesişti. Camı yeniden ısıtıp bir kıvrım daha ekledim. O günden beri her düğümün son haline, masaya düşen çizgilere bakarak karar veriyorum.', 'I hung the first loop in front of a window. At noon two orange lines crossed on the table. I reheated the glass and added a bend. Since then, the lines on the table have told me when a knot is finished.'],
    works:[
      {slug:'loop',title:'Loop',price:16200,size:'32 × 28 × 24',material:['Sıcak cam','Hot glass'],note:['Turuncu cam tek harekette kendi içinden geçiyor. Üst üste geldiği noktalar koyu kehribara dönüyor.', 'Orange glass passes through itself in one gesture, turning deep amber where the loops overlap.']},
      {slug:'pulse',title:'Pulse',price:14200,size:'26 × 26 × 26',material:['Üfleme cam','Blown glass'],note:['Küreye tek tek eklenen yeşil damlalar her yönde ayrı bir ışık noktası oluşturuyor.', 'Green drops applied one at a time send points of light in every direction.']},
      {slug:'wave',title:'Wave',price:11800,size:'18 × 36 × 18',material:['Mor borosilikat','Violet borosilicate'],note:['Sarmalın eşit aralıkları, eğik açıdan bakıldığında tek bir mor çizgide birleşiyor.', 'Seen at an angle, the evenly spaced coils close into a single violet line.']},
    ],
  },
];
