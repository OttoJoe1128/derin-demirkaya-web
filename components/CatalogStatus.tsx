export default function CatalogStatus({ en, status }: { en: boolean; status: 'loading' | 'ready' | 'error' }) {
  const labels = en
    ? { loading: 'Loading…', ready: 'No works published yet.', error: 'Could not load the collection.' }
    : { loading: 'Yükleniyor…', ready: 'Henüz eser yayımlanmadı.', error: 'Koleksiyon yüklenemedi.' };
  return (
    <div role="status" className="grid min-h-dvh place-content-center px-16 text-center text-sm text-neutral-400">
      {labels[status]}
    </div>
  );
}
