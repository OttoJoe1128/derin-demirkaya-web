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

Bu bir pilot sürümdür. Gerçek kişi bilgisi kullanmayın. Paylaşılan veritabanı testi, yedekleme ve geri yükleme, hesap daveti, anahtar yenileme arayüzü, denetim günlüğü, dağıtık istek sınırlama, kişisel veri saklama ve silme süreçleri canlıya geçmeden ele alınmalıdır. Görseller ve en fazla 500 talep mağaza belgesine kaydedilir. Büyük kataloglar için ayrı görsel depolama ve sayfalama gerekir. Atölye seansları bu akışın dışında kalır.

## Kontrol

Önizleme derlemesi sonrası `node scripts/platform-test.mjs` 3184 portunda ayrı geçici hesaplarla yetki, çakışma, gizlilik ve stok testlerini yürütür. Chrome ve Playwright Core bulunduğunda `--browser` ekleyin. Testler yerel panel hesabına veya mağaza kayıtlarına yazmaz. Eski API sınırlarını `node scripts/smoke.mjs` ile ayrıca doğrulayın.
