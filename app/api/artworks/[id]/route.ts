import { NextRequest, NextResponse } from "next/server";
import { getStoredArtworks } from "@/lib/admin-store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  const artworks = await getStoredArtworks();
  const artwork = artworks.find(
    (a) => a.id === decodedId || a.slug === decodedId || a.id === id || a.slug === id
  );

  if (!artwork) {
    return NextResponse.json(
      { error: "Eser bulunamadı." },
      { status: 404 }
    );
  }

  return NextResponse.json({ artwork });
}
