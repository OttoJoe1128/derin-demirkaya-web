export interface ArtworkDetail {
  id: string;
  slug: string;
  title: string;
  collectionName: string;
  category: string;
  categoryEn?: string;
  price: string;
  rawPrice: number;
  stock: number;
  isUniquePiece: boolean;
  year: string;
  material: string;
  materialEn?: string;
  dimensions: string;
  dimensionsEn?: string;
  weight: string;
  technique: string;
  techniqueEn?: string;
  finish: string;
  finishEn?: string;
  description: string;
  descriptionEn?: string;
  editorialNote: string;
  editorialNoteEn?: string;
  images: string[];
  specs: { label: string; value: string }[];
  specsEn?: { label: string; value: string }[];
  isFeatured?: boolean;
  archiveCoords?: { x: number; y: number };
  purchaseUrl?: string;
}

export const ARTWORKS_DATA: ArtworkDetail[] = [];

export function getArtworkByIdOrSlug(idOrSlug: string): ArtworkDetail | undefined {
  return ARTWORKS_DATA.find(
    (art) => art.id === idOrSlug || art.slug === idOrSlug
  );
}

export function getLocalizedArtwork(artwork: ArtworkDetail, lang: 'TR' | 'EN'): ArtworkDetail {
  if (lang === 'TR') return artwork;
  
  // Format weight to English: "16.4 gr" -> "16.4 g", "(Çift)" -> "(Pair)", "(Tek)" -> "(Single)"
  let localizedWeight = artwork.weight;
  if (localizedWeight) {
    localizedWeight = localizedWeight
      .replace(/\bgr\b/gi, 'g')
      .replace(/\(çift\)/gi, '(Pair)')
      .replace(/\(tek\)/gi, '(Single)');
  }

  return {
    ...artwork,
    category: artwork.categoryEn || artwork.category,
    material: artwork.materialEn || artwork.material,
    dimensions: artwork.dimensionsEn || artwork.dimensions,
    weight: localizedWeight,
    technique: artwork.techniqueEn || artwork.technique,
    finish: artwork.finishEn || artwork.finish,
    description: artwork.descriptionEn || artwork.description,
    editorialNote: artwork.editorialNoteEn || artwork.editorialNote,
    specs: artwork.specsEn && artwork.specsEn.length > 0 ? artwork.specsEn : artwork.specs,
  };
}
