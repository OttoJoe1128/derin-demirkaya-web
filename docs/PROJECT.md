# Faz 0 · teknik başlangıç

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 ve Framer Motion. Dil rotaları app/[lang] içinde. Ana gezinme components/SpatialLayoutShell.tsx bileşeninde. Yönetim arayüzü app/admin, veri katmanı lib/admin-store.ts, PostgreSQL şeması db/schema.ts içinde.

## Yayın öncesi öncelikler

- ArtworkClient.handleOrderSubmit sunucu yanıtı olmadan başarı gösteriyor. Gerçek kayıt dönene kadar onay verme.
- auth-context.addReservation, Supabase reservations tablosuna yazmaya çalışıyor. Panel workshop_bookings okuyor. Tek kayıt akışı ve eşzamanlı kontenjan kontrolü gerekli.
- getStoredArtworks boş veritabanına önceki kataloğu ekleyebiliyor. Faz 1 bitmeden veri bağlantısı açma.
- EditorialMagazinePage için aktif rota yok. Kartları ve ürün referanslarını içerik yönetimine taşı.
- Yönetici erişimi, gerçek veri yazımı ve ödeme yerel kontrollerin dışında.

## Faz 1 kabul ölçütü

Yeni bir tarayıcı profiliyle iki dilde sayfalar, API listeleri ve meta etiketler eski müşterinin adını, fotoğraflarını, bağlantılarını veya kişisel bilgilerini göstermemeli. Boş liste ekranlarını ve doğrudan eser adreslerini ayrı kontrol et.

## Kontrol kaydı

- Node 22.23.4, npm 10.9.9. TypeScript bağımsız kontrolü geçti.
- ESLint başlangıçta 10 no-explicit-any hatası veriyor. app/admin/page.tsx ve app/api/admin/upload/route.ts içinde birer, db/schema.ts içinde iki ve lib/admin-store.ts içinde altı hata bulunuyor.
- İki GET işleyicisi ortam değişkenleri olmadan doğrudan çalıştırıldı. Her ikisi de 200 döndürdü. Bellekte 10 eser ve 0 atölye vardı.
- Turbopack yerel port açamadığı için geliştirme ve derleme komutları Webpack kullanıyor. Next.js middleware geçişi ve Edge uyumluluk uyarıları ayrıca ele alınacak.
- Webpack üretim derlemesi geçti. 41 statik çıktı üretildi. Geçici yerel sunucuda /tr, /en, /tr/shop, /tr/arsiv, /tr/atolye, /admin ve iki liste API kontrolü geçti. Tarayıcı etkileşimi ve oturum açma sınanmadı.
- Yerel npm start yanıt verdi. Next.js standalone dağıtımı için .next/standalone/server.js kullanılmasını öneriyor. Üretim dağıtımı bu fazda yapılmadı.

## Faz 1 · önizleme kontrolü

Vercel önizleme değişkeni ile yerel Webpack derlemesi ve TypeScript kontrolü geçti. 40 statik çıktı oluştu. scripts/smoke.mjs 25 yanıtı doğruladı. Her iki dilde sayfalar ve yönetim giriş sayfası açıldı. Eser ve seans listeleri boş, eski 1 numaralı eser adresleri 404, yönetim ve oturum servisleri 403 döndü. robots.txt taramayı kapatıyor.

ESLint önceki 10 any hatasını bildiriyor. Edge Runtime, middleware ve yerel standalone uyarıları sürüyor. Görsel tarayıcı testleri, üretim oturumları ve Supabase yazma işlemleri yapılmadı. Bu dalda kullanımdan kaldırılan içerikler Git geçmişinde ve mevcut üretim verilerinde bulunabilir.

## Faz 2 · bağımsız örnek siteler

/tr ve /en portfolyo girişleridir. Her sanatçı için stüdyo, mağaza, sanatçı sayfası, dergi ve eser detayları ayrı adreslerde çalışır. Katalog kapsamı ve sınırlar [STUDIOS.md](STUDIOS.md) içinde belgelenmiştir. Önceden var olan tek sanatçılı rotalar ve veritabanı korunmuştur.

Yerel önizlemede 76 HTTP kontrolü, 1320 × 820 ve 390 × 844 Chrome görünümünde üç mağaza gezintisi, ürün seçimi, taslak hazırlama, dil ve dergi geçişi kontrol edildi. Fiziksel telefon, ödeme, üretim verisi veya canlı mesaj gönderimi kullanılmadı. Faz 1'den kalan genel ESLint hataları ayrı bakım konusudur.

## Faz 3 · Vera Noir

Önizlemede `node scripts/smoke.mjs` ile 90 yanıt sınanır. HTTP 200 olsa bile tarayıcıda boyutları sıfır kalan kartlar görülemeyebilir. Bu nedenle `scripts/noir-browser.mjs` merkezdeki arşiv kartının yüksekliğini, sürüklemeyi, klavyeyi, büyütmeyi ve esere geçişi de kontrol eder. Test Chrome ve isteğe bağlı playwright-core 1.56.1 gerektirir. Ayrı kurulum kullanılıyorsa NODE_PATH ilgili node_modules dizinini göstermelidir. Testler 1350 × 880 ve dokunmatik emülasyonlu 390 × 844 görünümünde çalışır. Çıktılar geçici dizine yazılır. Fiziksel cihaz denemesi henüz yapılmadı.

Önizlemeyi standart Vercel dağıtımıyla karıştırmayın. Yerel next start komutu standalone uyarısı verir. Mevcut middleware geçişi ve önceki ESLint borcu ayrıca ele alınacak.

## Faz 4 · Mağaza yönetimi

Yeni panel ve veri akışı [PLATFORM.md](PLATFORM.md) içinde. Yerel önizleme üretim anahtarlarından ayrıdır. Üç sanatçının mağaza kapsamı, merkez erişimi, sürüm çakışması ve son stok yarışı geçici hesaplarla sınandı. PostgreSQL bağlantısı ve gerçek müşteri işlemleri denenmedi. Atölye sistemi eski akıştadır. Yeni panel eski hesapları kullanmaz. Vercel yapılandırılmadığında yalnız örnek içerik gösterir.

## Faz 4.1 · Müşteri mağazaları

Merkez hesabı boş vitrin ve sanatçı hesabını panelden oluşturur. Yeni mağazalar kalıcı adresleriyle bulunur. Taslaklar ve yayından kaldırılan mağazalar dışarıdan 404 döndürür. Anahtar yenileme mevcut sanatçı oturumlarını kapatır. İlk üç örnek hesap ayrı kalır. Kullanım adımları [PLATFORM.md](PLATFORM.md) içinde.

PostgreSQL sürücüsünün önceden serileştirilmiş belgeyi ikinci kez kodlaması düzeltildi. Paylaşılan Supabase kurulumu ve Vercel önizleme bağlantısı henüz yapılmadı. Merkez bütün mağaza belgelerini tek istekte indiriyor. Katalog büyümeden önce özet liste ve mağaza bazında yükleme gerekiyor.

Son kontrolde derleme, değişen TypeScript ve test dosyalarının ESLint taraması ve 90 HTTP kontrolü geçti. Geçici PostgreSQL 14 üzerinde TLS ile şema kurulumu, rol ayrımı, eşzamanlı stok güncellemesi, masaüstü ve mobil Chrome panel testleri geçti. Dördüncü örnek mağazada oluşturma, sanatçı girişi, ilk eser, yayın, iki dil, anahtar yenileme, eski oturumun iptali ve yayından kaldırma sınandı.

## Faz 4.2 · Bulut paneli

Ayrı Supabase projesinde erişimi kısıtlı mağaza işlemleri, Supabase Auth ve özel Storage devrede. Vercel ayarları yalnız feature/artist-platform önizlemesinde. Deneme hesabıyla davet, oturum iptali, parola ve özel görsel akışı sınandı. Test verileri kaldırıldı. İşletim sınırları [PLATFORM.md](PLATFORM.md) içinde. Toplu listeleme ve dağıtık hız sınırlama halen iyileştirme gerektiriyor.

## Faz 4.3 · Merkez yönetimi

Müşteri bilgileri ve dönem hareketleri sürümlü mağaza belgesinin customer alanında saklanır. Şema değişikliği ve eski belgeleri taşıma gerekmez. Yalnız merkez hesabı bu alanı okuyup değiştirebilir. Sanatçı kapsamı ve vitrin verisi dışında tutulur. Detaylar [PLATFORM.md](PLATFORM.md) içinde. Abonelikler bir mağazaya bağlıdır. Ödeme geçmişi büyüdüğünde ayrı sayfalı bir işlem tablosuna geçilmeli.

Faz 4.3 kontrolleri derleme, TypeScript, değişen dosyalarda ESLint, 90 HTTP kontrolü, masaüstü ve mobil Chrome, çakışan tahsilatlar, artık yıl ve özel alanların yalıtımını kapsadı. Yeni Supabase projesinde geçici taslakla merkez ve sanatçı yetkileri, kayıt ve geri alma sınandı. Deneme mağazası kaldırıldı.
