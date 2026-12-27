# Faz 4 · Mağaza yönetimi

## İlk kullanım

1. Yerel projede `npm run dev` veya `npm run build` ardından `npm start` çalıştırın. Sunucu yalnız 127.0.0.1 üzerinde dinler.
2. [Paneli açın](http://127.0.0.1:3100/admin). İlk yerel çalıştırmada üretilen `.studio-data/accounts.json` dosyası dört bağımsız erişim anahtarı içerir. Merkez için `owner`, diğer hesaplar için ilgili mağazanın anahtarını kullanın. Bu dosyayı paylaşmayın. Bir sanatçıya yalnız kendi anahtarını ayrı ve güvenli bir kanaldan iletin.
3. Merkezde üst kartlardan mağaza seçin. Sanatçı görünümü yalnız kendi mağazasını açar. Eser satırına basarak fiyatı, ölçüleri, satılabilir adedi ve iki dildeki metinleri düzenleyin. Görseller tarayıcıda WebP biçimine küçültülür. Mağaza en fazla 20 eser tutar. İlk üç eser sabit tasarım ve dergi bağlantılarının parçasıdır. Sonradan eklenen eserler gizlenebilir. Kaydedilen değişiklikler yeni sayfa yüklemesinde görünür.
4. Sanatçı sekmesi ad, logo, disiplin ve biyografiyi düzenler. Dergi sekmesi dergi adı, ana yazı başlığı ve metnini düzenler. Vera Noir için ana yazı Rift bölümüdür. Söyleşi ve diğer iki bölüm özel tasarımda sabittir.
5. Eser sayfasında taslağı açın. Örnek e-posta ve notla demo talebi kaydedin. Talep otomatik olarak stok ayırmaz. Panelde Yenile ve Talepler ile kaydı açın. Ayır bir adet düşer. Rezervasyonu kaldır adedi geri verir. Satıldı işlemi tekrar düşmez. Harici e-posta, ödeme veya kargo işlemi gerçekleşmez.

## Erişim ve kayıt

Sunucu oturumu dört saat sürer. Yönetim API’si `/api/platform` üzerindedir. Eski yönetici ve müşteri oturumlarını kabul etmez. Anahtarlar sunucudaki hesap eşlemesinden gelir. Girişten sonra her okuma ve düzenlemede hesap kapsamı yeniden kontrol edilir. Kimlik doğrulama çerezi HttpOnly ve SameSite Strict kullanır. Yerel sunucu yeniden başlatılınca oturumlar yenilenir. Yerel hesap anahtarını değiştirmek için sunucuyu durdurup yalnız ilgili değeri yeni rastgele bir anahtarla değiştirin. Örneğin `openssl rand -hex 32` ile üretebilirsiniz. Anahtarlar farklı olmalıdır.

Her mağazanın ayrı sürümlü bir belgesi vardır. Aynı sürümde iki kayıt çakışırsa ikinci işlem 409 döner. Önce yenileyin. Yerel belgeler `.studio-data` içinde kullanıcıya özel izinlerle tutulur ve Git tarafından dışlanır. Yerel yazımlar dosya kilidi ve atomik yeniden adlandırma kullanır. Yerel sürüm yalnız tek bilgisayarlı demo içindir.

## Paylaşılan test ortamı

Ortam tanımları yoksa Vercel salt okunur örnek panel sunar. Üretimdeki eski `/admin` korunur. Yeni panelin kalıcı adresi `/admin/platform` yoludur. Mevcut üretim Supabase projesinde değişiklik yapılmadı.

Paylaşılan önizleme için ayrı, boş bir PostgreSQL veritabanı gerekir. `supabase/platform.sql` yalnız o test veritabanında çalıştırılmak üzere hazırlanmıştır. Uygulama bağlantısı ilgili şemanın sahibi olmalıdır. Veritabanı tarayıcıya açık değildir. RLS doğrudan istemci okumalarına izin vermez. Mağaza kapsamı sunucu uygulamasında denetlenir. Sunucu ortamında doğru sertifikalı ayrı `PLATFORM_DATABASE_URL`, anahtar haritasını içeren `PLATFORM_KEYS` JSON ve güçlü, ortama özel `JWT_SECRET` gerekir. PUBLIC öneki kullanmayın. Üretim anahtarlarını önizlemeye taşımayın.

## Sınırlar

Bu bir pilot sürümdür. Gerçek kişi bilgisi kullanmayın. Paylaşılan veritabanı testi, yedekleme ve geri yükleme, hesap daveti, sabit hesapların anahtar yenileme arayüzü, denetim günlüğü, dağıtık istek sınırlama, kişisel veri saklama ve silme süreçleri canlıya geçmeden ele alınmalıdır. Görseller ve en fazla 500 talep mağaza belgesine kaydedilir. Büyük kataloglar için ayrı görsel depolama ve sayfalama gerekir. Atölye seansları bu akışın dışında kalır.

## Kontrol

Önizleme derlemesi sonrası `node scripts/platform-test.mjs` 3184 portunda ayrı geçici hesaplarla yetki, çakışma, gizlilik ve stok testlerini yürütür. Chrome ve Playwright Core bulunduğunda `--browser` ekleyin. Testler yerel panel hesabına veya mağaza kayıtlarına yazmaz. Eski API sınırlarını `node scripts/smoke.mjs` ile ayrıca doğrulayın.

## Faz 4.1 · Yeni müşteri açma

1. Merkez hesabında **Mağaza aç** düğmesini seçin. Sanatçı adı, sanat dalı ve kalıcı mağaza kodunu kontrol edin. Gece, Toprak veya Akım paletini seçip **Taslağı oluştur** düğmesine basın.
2. Sanatçıya mağaza kodunu ve yalnız bir kez görüntülenen erişim anahtarını güvenli bir kanaldan iletin. Anahtarın yalnız özeti kaydedilir. Kaybolursa merkezde **Anahtarı yenile** işlemiyle eskisini ve önceki oturumları iptal edin.
3. Sanatçı panelde **Mağaza koduyla giriş** seçeneğini kullanır. Kendi eserini ekleyebilir, profilini düzenleyebilir ve dergi yazısı hazırlayabilir. Boş dergi gösterilmez. Yeni mağazalarda ilk üç esere ilişkin demo kısıtı yoktur.
4. Merkezden **Yenile** ile son kaydı alın. En az bir görünür eser varken **Yayımla** düğmesi kullanılabilir. Vitrinin adresleri `/tr/studio/<kod>` ve `/en/studio/<kod>` olur. Yayımdaki düzenlemeler kayıttan sonra görünür. Son görünür eseri gizlemek için önce mağazayı yayından kaldırın. Yayından kaldırmak kayıtları silmez.
5. Yeni mağazalar ortak vitrin şablonunu kullanır. Özgün üç demo portföyde kalır. Müşteri mağazaları otomatik olarak portföye eklenmez. Yeni müşteri için kod, ortam değişkeni veya dağıtım değişikliği gerekmez.

Yerel kayıt ve paylaşılan önizleme birbirinden bağımsızdır. Yerel denemeler buluta kopyalanmaz. Paylaşılan ortamda yalnız yeni ve boş bir projeye bağlanın. Üç örnek mağaza ve merkez için PLATFORM_KEYS içindeki hesap adları `vera-noir`, `lina-aras`, `ece-akin` ve `owner` olmalıdır. Her biri için farklı, rastgele ve en az 32 karakterlik değer kullanın. Ayarları yalnız ilgili önizleme dalına uygulayın.

## Faz 4.2 · Bulut önizlemesi

`feature/artist-platform` önizlemesi için Frankfurt'taki ayrı `brutal-studio-platform` projesi kullanılır. Eski üretim projesi ve yerel dosya modu bağımsızdır. İlk üç portföy, ilk düzenlemeye kadar kod içindeki örnekleri kullanır.

1. Önizlemede `/admin/platform` yolunu açın. Merkez yönetimini seçip önizlemeye ait owner anahtarıyla girin. Yerel demo anahtarları farklıdır.
2. Yeni bir mağaza açın. Sanatçıya ait, henüz kayıtlı olmayan e-posta adresiyle davet bağlantısı oluşturun. Adres sahibini doğrulayın ve tek kullanımlık bağlantıyı yalnız ona güvenli bir kanaldan gönderin. Otomatik e-posta gönderilmez. Bağlantı bir saat geçerlidir. Davet oluşturulduğu dağıtımın adresini kullanır.
3. Sanatçı bağlantıda parolasını belirler. Ardından mağaza kodu, e-posta ve parolayla girer. Kabul işlemi eski mağaza anahtarını ve oturumlarını iptal eder.
4. Merkezden anahtar yenilemek e-posta hesabının mağaza erişimini de kaldırır. Supabase Auth kullanıcısı silinmez. Mevcut adresi yeniden bağlama, otomatik şifre kurtarma ve SMTP bu aşamada yoktur. Süresi geçen veya yarım kalan davetlerde Auth kaydını kontrol edin.
5. Yeni eser ve logolar kapalı studio-media alanına WebP olarak yüklenir. Panel ve vitrin görünürlük kontrolünden sonra 90 saniyelik imzalı görsel adresi alır. Önceden verilmiş bir adres süresi dolana kadar çalışabilir.

Yeni boş kurulumda yalnız bağımsız test projesine sırasıyla platform.sql ve platform-cloud.sql uygulanır. İkinci dosya sadece service_role için üç veritabanı işlemi açar. Tablo doğrudan tarayıcıya kapalıdır. Mağaza sınırını sunucu denetler. PLATFORM_CLOUD içinde rastgele session ve accounts haritası, PLATFORM_SUPABASE_SECRET içinde projenin sunucu anahtarı bulunur. İkisi de yalnız ilgili dalın Preview ortamına Secret olarak tanımlanır. PUBLIC değişkenlerine koymayın. Doğrudan PostgreSQL kurulumu için üstteki alternatif değişkenler bu modda gerekmez. Yerelde anahtarı Git dışındaki .studio-data/supabase-secret.txt içine koyup node scripts/setup-platform-storage.mjs ile özel alanı doğrulayabilirsiniz. node --import tsx scripts/platform-cloud-test.mjs yalnız sahte servis yanıtlarıyla çalışır.

## Faz 4.3 · Müşteri ve abonelik takibi

Merkez hesabıyla **Mağaza aç** üzerinden bir taslak oluşturun. Tek seferlik anahtarı güvenli bir yere kaydedin. **Müşteri kartı oluştur** düğmesinden iletişim bilgilerini, hizmet planını, durumunu ve vadeyi girin. **Müşteriler** bölümünde kartı eksik mağazaları da bulabilirsiniz. Her yeni mağazaya bir kart bağlanır. Portföydeki üç örnek mağaza iş kayıtlarının dışında kalır.

- Müşteri kartındaki e-posta iletişim içindir. Değiştirmek sanatçı oturumunu ve daveti etkilemez. Özel notlar, iletişim bilgileri ve ödeme geçmişi yalnız merkez hesabına döner.
- **Portfolyo**, **Stüdyo** ve **Özel** hizmet etiketleridir. Fiyatı ve aylık veya yıllık dönemi merkez belirler. Planlar mağaza özelliklerini kısıtlamaz.
- Deneme süresi bitince anlaşmaya göre kartı düzenleyip **Aktif** durumuna geçirin. Aktif planın dönem ücreti sıfırdan büyük olmalıdır. Dondurma veya iptal takip durumunu değiştirir. Mağaza yayını ve erişim anahtarları ayrı yönetilir.
- **Aylık karşılık** aktif aylık ücretler ile aktif yıllık ücretlerin on ikide birinin toplamıdır. **Bu ay tahsil edilen** İstanbul saatine göre bu ay kaydedilen ve geri alınmayan tam dönem ödemelerinin toplamıdır. Ücretler kuruş olarak saklanır. Satılan eserler bu tutarlara dahil edilmez.
- **Abonelikler** listesindeki gecikme ve yaklaşan vade filtreleri deneme ve aktif kayıtları kapsar. Vade güncellemesi kendiliğinden para çekmez. Ödemeyi dışarıda aldıktan sonra **Tahsilat kaydet** ile bir tam dönem ilerleyin. Ay sonlarında hedef gün korunur. Örneğin 31 Ocak'tan sonra şubatın son günü ve ardından 31 Mart gelir.
- Yanlış kayıt için son tahsilatın vadesi elle değiştirilmediyse **Son kaydı geri al** kullanılabilir. Geçmişte düzeltme görünür. Bu işlem bankaya iade talebi iletmez. Kart başına en fazla 500 hareket tutulur. Kısmi ödeme, fatura ve otomatik tahsilat yoktur.
