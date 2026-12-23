import { NextRequest, NextResponse } from "next/server";
import { getStoredWorkshops } from "@/lib/admin-store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: "Atölye kimliği belirtilmedi." }, { status: 400 });
    }

    const decodedId = decodeURIComponent(id);
    const workshopsList = await getStoredWorkshops();
    const workshop = workshopsList.find(
      (w) => w.id === decodedId || w.slug === decodedId || w.id === id || w.slug === id
    );

    if (!workshop) {
      return NextResponse.json({ error: "Atölye bulunamadı." }, { status: 404 });
    }

    const remainingSpots = Math.max(0, workshop.capacity - workshop.enrolledCount);
    const isFull = remainingSpots <= 0;
    const fillPercentage = Math.min(100, Math.round((workshop.enrolledCount / workshop.capacity) * 100));

    return NextResponse.json({
      workshop: {
        ...workshop,
        remainingSpots,
        isFull,
        fillPercentage,
      },
    });
  } catch (error) {
    console.error("GET /api/workshops/[id] error:", error);
    return NextResponse.json({ error: "Sunucu hatası oluştu." }, { status: 500 });
  }
}
