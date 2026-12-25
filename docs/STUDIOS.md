# Sanatçı portfolyosu

Brutal Studio müşteriyle birlikte siteyi kurar ve yayın sonrası destek verir. İlk görüşmede /tr veya /en açılır. Üç örnek proje kurgusaldır. İsimler, metinler, fiyatlar, ebatlar ve görseller demo içindir. Gerçek müşteri referansı olarak sunulmaz.

| Stüdyo | Türkçe ana sayfa | Eserler | Dergi |
| --- | --- | --- | --- |
| Vera Noir | /tr/studio/vera-noir | Rift, Rest, Folio | Material Memory |
| Lina Aras | /tr/studio/lina-aras | Delta, Sarnıç, Kıyı | Terra |
| Ece Akın | /tr/studio/ece-akin | Loop, Pulse, Wave | Flux |

## Sunum akışı

1. Portfolyodan Vera Noir’a gir. Sahnedeki oklarla eser değiştir, eser görselinden detayına geç.
2. Eser talebini aç. Metin yalnızca panoya kopyalanır. Ödeme, mesaj gönderimi veya stok değişikliği yoktur.
3. Dergiyi aç, yazıya ilerle ve yazıdan ilgili esere geç. Dili değiştirince aynı eser korunur.
4. Alt bağlantıyla portfolyoya dön. Lina’da seramik seçkisini, Ece’de üç bağımsız cam eser bağlantısını dene.

## Müşteri sınırı

Her stüdyonun benzersiz kısa adı, yerleşimi, iki dilde içerikleri, dergisi ve kendi ürün listesi lib/studios.ts içindedir. Sanatçı adresinden sonra /shop, /shop/ürün-kodu, /journal veya /about gelir. Sayfa önce sanatçıyı, sonra yalnız onun listesinden eseri bulur. Arayüze yalnız seçilen mağaza aktarılır. Bu, herkese açık demo içeriğinin ayrımıdır. Yetkilendirilmiş çok müşterili veri katmanı henüz yoktur.

public/studios altında Imagegen ile bu sunum için üretilen üç şeffaf eser şeridi ve üç atölye görseli WebP olarak saklanır. Şerit başına üç kare vardır. Etkin görsel Art.tsx içinde seçilir. Müşteri siteleri için ayrı ürün görsellerine geçilecek. İsim, marka ve yayın izinleri gerçek satıştan önce kontrol edilir.

## Sonraki aşamalar

- Her müşteri için ayrı alan adı eşlemesi, ürün görselleri, gerçek iletişim kanalı ve yayın onayı tanımla.
- Panelde oturum sahibinin erişebildiği stüdyoları sunucu tarafında belirle. Katalog, dosya, dergi, talep ve stok işlemlerini aynı stüdyo kimliğiyle sınırla. Başka müşteriye ait kaydı okuma ve değiştirme girişimlerini test et.
- Demo verilerini üretim veritabanına ekleme. Mevcut tek stüdyolu admin paneli ve veritabanı bu örnek mağazaları yönetmez.

## Vera Noir · Faz 3 sunum akışı

- /tr/studio/vera-noir açıldığında logo merkezden üst menüye küçülür. İlk etkileşim açılışı atlar. Hareket azaltma ayarında animasyonlar kapalıdır.
- Ana sahnede sola veya yukarı sürüklemek sonraki eseri, sağa veya aşağı sürüklemek önceki eseri getirir. Kısa hareketler geri döner. Tekerlek, yön tuşları ve alt oklar da aynı üç eseri ve atölye anlatısını sırayla gösterir. Esere dokunmak detay sayfasını açar.
- /tr/studio/vera-noir/archive adresinde üç eser ve üç dergi bölümü bulunur. Tuval aynı altı kaydı tekrarlar. Fare veya parmakla sürükleyin. Odak tuvaldeyken ok tuşlarıyla kaydırın. Liste görünümü her bağlantıyı bir kere sunar.
- /tr/studio/vera-noir/shop/rift adresinde eseri açın. Artı ve eksi düğmeleri yakınlaştırır. Çift tıklama 1× ve 2× arasında geçiş yapar. Büyütülmüş görüntü sürüklenebilir. Escape iletişim kutusunu kapatır.
- Örnek sertifika bir sunum çıktısıdır. Seri, malzeme ve ölçüler kurgusaldır. Kimlik, sahiplik, özgünlük veya satış kanıtı oluşturmaz. Baskıda bu uyarı korunmalıdır.
- /tr/studio/vera-noir/journal ilk sayısında #bench, #story ve #surface bölümleri Rest, Rift ve Folio ile bağlantılıdır. Tezgâh ve yüzey fotoğrafları bu demo için Imagegen ile üretildi. Arşiv ve dergi herkese açık örnek içeriktir.
- Dil testi için /tr bölümünü /en ile değiştirin. Lina ve Ece için mevcut vitrinleri kullanın. Vera'nın /archive yolu bu mağazalarda 404 döner.

## Vera Noir · Faz 3.2

- /tr/studio/vera-noir/shop ilk mağazanın çerçevesiz sergisini açar. Sergide eser görsellerine, Fiyat listesi görünümünde satırlara dokunarak eser sayfasına geçilir. Bilgiler aynı Vera Noir kataloğundan gelir.
- Arşivde iki parmağı açmak ve kapatmak tuvali %75 ile %200 arasında ölçekler. İki parmağın ortasındaki nokta referans alınır. Tek parmakla sürükleme devam eder. Yüzde düğmesi tuvali ilk konumuna ve %100 ölçeğe döndürür.
- Yerel sunucu çalışırken Playwright Core ve Chrome ile `node scripts/noir-shop.mjs` mağaza ve yakınlaştırma kontrollerini çalıştırır. Gerçek telefon kontrolü ayrıca yapılır.

## Vera Noir · Faz 3.4

- /tr/studio/vera-noir/about sayfasındaki portre Imagegen ile üretildi. Üç soruluk söyleşi, saatler ve atölye anıları Vera Noir demosu için yazılmış kurgusal içeriktir.
- /tr/studio/vera-noir/journal kapak, içindekiler ve üç atölye notu içerir. Bölümler #bench, #story ve #surface adreslerinden açılır. Sayfa değişimi adresi günceller. Tarayıcı geri düğmesi dergiye gelinen sayfaya döner.
- Oklar, sayfa çubukları ve yatay kaydırma tüm sayfalarda çalışır. Dikey hareket uzun metinlerde sayfanın içinde gezinir. Azaltılmış hareket tercihinde geçişler anlıktır.
- Yerel sunucu, Chrome ve Playwright Core ile `node scripts/noir-editorial.mjs` üç ekran genişliğinde söyleşi, dergi ve eser bağlantılarını sınar.

## Vera Noir · Faz 3.5

- Ana sayfada hızlı ikinci sürükleme ilk geçişi tamamlar. Arşivde yakınlaştırma %75–200 aralığındadır. Eser inceleme penceresi %100–300 arasında çalışır. İki parmağın orta noktası ya da çift dokunulan nokta büyür. Yüzde düğmesi görünümü sıfırlar.
- Dergide uzun metin devam ettiği sürece dikey sürükleme metni kaydırır. Sınırdan başlayan yeni bir hareket sayfayı çevirir. Yatay sürükleme her zaman bölüm değiştirir.
- Mobil talep düğmesi yalnız taslak açar. Mesaj gönderimi ve ödeme etkin değildir.
- Yerel önizleme açıkken Chrome ve Playwright Core ile `node scripts/noir-mobile.mjs` çalıştırın. 390×844, 320×568, 844×390 ve 667×375 emülasyonları hızlı kaydırma, parmak odağı, sıkıştırma, çift dokunuş, iptal, örnek belge, taslak ve dergi akışını dener. Fiziksel Safari ve Android Chrome kontrolleri ayrıca yapılır.
