# Sürüm kaydı

## 0.1.0 · Faz 0

- Bağımsız yerel depo kuruldu. Kaynak kod ve görseller ilk karşılaştırmada orijinalle aynı.
- npm komutları yerel önizlemeye ayrıldı. Veritabanına yazan ve yönetim aracı açan eski komutlar kaldırıldı.
- Türkçe çalışma belgeleri ve sekiz adresi kontrol eden scripts/smoke.mjs eklendi.
- Kimlik temizliği Faz 1 kapsamında. Bu sürüm yerel referanstır.

## Faz 1 · portföy için temiz başlangıç

- Mevcut ana dalın geçmişinden feature/artist-platform ayrıldı.
- Eski kimlik, iletişim bilgileri, marka görselleri, favicon, hazır eserler ve demo rezervasyonları güncel dosyalardan çıkarıldı. Yazı tipleri korundu.
- Liste okurken veritabanına otomatik örnek ekleme kaldırıldı. İki dilde yükleme, boş katalog ve hata durumları ayrıldı.
- Yerel ve önizleme ortamlarında dış veri bağlantısı devre dışı. Canlı hizmetler değiştirilmedi.
- Derleme ve 25 HTTP kontrolü geçti. Önceden kayıtlı 10 lint hatası sürüyor.

## Faz 2 · üç bağımsız sanatçı vitrini

- Türkçe ve İngilizce portfolyo girişinden üç kurgusal müşteri sitesine geçiş.
- Vera Noir, Lina Aras ve Ece Akın için ayrı vitrinler, dokuz örnek eser ve üç dijital dergi yazısı.
- Satın alma talebi yerel metin taslağı olarak kopyalanabilir. Gerçek sipariş veya ödeme oluşturulmaz.
- HTTP kontrolleri, bir mağazanın eserinin başka bir mağazanın adresinden açılmadığını da denetler.

## Faz 3 · Vera Noir

- Hareket azaltma ayarına duyarlı açılış ve sayfa geçişleri.
- Sürüklenebilir arşiv, yakınlaştırma, klavye denetimi ve altı bağlantılı liste.
- Üç eser için büyüteç ve yazdırılabilir örnek sertifika.
- Material Memory'nin ilk sayısında üç bölüm, içindekiler ve eserlere bağlantılar.
- İki dil için HTTP ve masaüstü ile mobil Chrome kontrolleri.

## Faz 4 · Merkez ve sanatçı paneli

- Üç mağaza için hesap kapsamı, yerel kayıt ve ayrı PostgreSQL bağdaştırıcısı eklendi.
- İki dilde eser, marka, dergi ana yazısı ve örnek talep yönetimi vitrinden kullanılabiliyor. Yeni eserler gizlenebiliyor.
- Kabul kontrolleri ve canlı kullanım sınırları docs/PLATFORM.md içinde. Atölye rezervasyonu ve ödeme kapsam dışında kaldı.

## Faz 4.1 · Merkezden yeni mağaza açma

- Merkez hesabına kalıcı adres, üç görünüm, taslak, yayın ve yayından kaldırma seçenekleri eklendi.
- Yeni sanatçı anahtarı tek sefer gösterilir. Merkezden yenilendiğinde önceki anahtar ve oturumlar geçersiz olur.
- Müşteri vitrini boş katalogla başlar. Örnek sanatçıların içerikleri aktarılmaz. En az bir görünür eserle Türkçe ve İngilizce adresler açılır.
- Ayrı Supabase projesi ve paylaşılan önizleme bağlantısı bekliyor. Canlı veriler taşınmadı.

## Faz 4.2 · Sanatçı daveti ve özel görseller

- Merkez panelinden tek kullanımlık davet üretimi ve sanatçı için e-posta, mağaza kodu ve parola ile giriş eklendi.
- Yeni Supabase projesinde mağaza verileri ve görseller ayrı tutuluyor. Yerel dosya modu korunuyor.
- Otomatik davet e-postası, hesap kurtarma ve mevcut hesabı yeniden bağlama henüz yok.

## Faz 4.3 · Müşteri kartları ve abonelik takibi

- Merkez paneline müşteri, aktif plan, aylık karşılık, tahsilat ve yaklaşan vade özeti eklendi.
- Müşteri araması, durum filtreleri, özel notlar, manuel dönem tahsilatı ve son kaydı geri alma eklendi.
- Üç örnek mağaza finansal hesaplamalara girmez. Abonelik durumu yayın akışından bağımsızdır. Otomatik ödeme alınmaz.
