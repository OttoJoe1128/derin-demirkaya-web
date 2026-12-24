# Karar kaydı

## Faz 1

- İlk bağımsız kopya yerel phase0-local dalında kaldı. Çalışma dalı feature/artist-platform, mevcut deponun ef51724 sürümünden ayrıldı. main canlı sürümdür. Aşamalar aynı dalda ilerler. Birleştirme ve canlı yayın için ayrıca karar verilecek.
- Müşteri varlıkları ve eski notlar dalın güncel dosyalarından çıkarıldı. Eski Git geçmişi, canlı veritabanı ve depolama değişmedi. Geçmişte belgelenmiş yönetici parolası hâlâ kullanılıyorsa yenilenmeli.
- Önizleme katalogları boş ve geçici. Vercel Production dışındaki derlemelerde PostgreSQL, Supabase ve yönetim erişimi kapalı. Canlı ortamın alan adı, içerikleri, kimlik bilgileri ve veri ayrımı incelenmeden bu dalı üretime taşımayın. Eski üretim verileri tekrar görünebilir.
- Ortak altyapı üzerinde yönetilen sanatçı portföyleri ilk iş modeli adayı. Fiyat, abonelik ve çoklu müşteri mimarisi henüz kararlaştırılmadı.

## Faz 2

Portfolyo üç bağımsız örnek müşteriden oluşur. Mağaza adresi sanatçı kimliğini belirler. Görsel düzen o sanatçıya ait bir tasarım kararıdır. Ziyaretçi tema seçmez. Mevcut müşteri verileri ile demo mağazalar arasında aktarım yapılmaz. Ayrıntılar [stüdyo rehberinde](STUDIOS.md).
