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
