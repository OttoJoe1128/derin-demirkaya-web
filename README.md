# Brutal Studio

Sanatçı portföyleri için yönetilen platform denemesi. İsim geçici.

## Çalışma düzeni

Tüm aşamalar `feature/artist-platform` üzerinde yürütülür. `main` canlı Vercel dağıtımını besler. Üretim veritabanı ve depolaması ayrı tutulur. Önizlemeye gerçek müşteri anahtarı eklemeyin.

Node 22 ve npm kullanın. `npm ci` ardından `npm run dev` çalıştırın. [Türkçe](http://127.0.0.1:3100/tr) ve [İngilizce](http://127.0.0.1:3100/en) önizlemeleri yereldir. Geliştirme sunucusunu kapattıktan sonra `npm run build` ve `npm start` ile yerel derlemeyi deneyin. Üretim dağıtımı için mevcut standalone ayarı korunur.

Yerel demo komutları dosya modunu kullanır. feature/artist-platform dalının Vercel önizlemesi bağımsız Supabase projesine bağlanır. .env dosyası eklemeyin. Eski yönetim API’si önizlemede kapalıdır. Yeni [merkez ve sanatçı paneli](docs/PLATFORM.md) yerel hesaplarla çalışır. [Üç örnek mağaza](docs/STUDIOS.md) kendi yerel koleksiyonlarını kullanır.

## Kontrol

- `npm run typecheck` ve `npm run lint`
- Yerel sunucu açıkken ikinci terminalde `node scripts/smoke.mjs` ile sayfaları, boş katalogları, bulunamayan eserleri ve önizleme kısıtlarını doğrulayın.
- [Teknik durum](docs/PROJECT.md) · [Yol haritası](docs/ROADMAP.md) · [Kararlar](docs/DECISIONS.md) · [Tasarım](docs/DESIGN_SYSTEM.md) · [İş modeli](docs/BUSINESS.md)
