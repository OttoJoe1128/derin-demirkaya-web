import { NextRequest, NextResponse } from "next/server";
import { authorizeRoute } from "@/lib/auth";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_STUDIO_LIVE !== "1") {
    return NextResponse.json({ error: "Preview is read-only" }, { status: 403 });
  }
  try {
    const auth = await authorizeRoute(req, ["admin", "artist"]);
    if (auth.errorResponse) return auth.errorResponse;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY;

    if (
      !supabaseUrl ||
      !supabaseKey ||
      supabaseUrl.includes("your-project-ref") ||
      supabaseKey.includes("your-supabase-anon-key")
    ) {
      return NextResponse.json(
        {
          error:
            "Supabase Storage yapılandırılmamış. Lütfen .env dosyanızdaki NEXT_PUBLIC_SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY (veya ANON_KEY) değişkenlerini tanımlayın.",
        },
        { status: 400 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Lütfen yüklenecek bir görsel dosyası seçin." }, { status: 400 });
    }

    // Dosya tipi kontrolü
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Yalnızca JPG, PNG, WEBP veya GIF formatında görseller yüklenebilir." },
        { status: 400 }
      );
    }

    // Dosya boyutu kontrolü (max 5MB)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "Görsel boyutu en fazla 5MB olabilir." },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Eşsiz dosya adı ve yol oluştur
    const ext = file.name.split(".").pop() || "jpg";
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`;
    const filePath = `artworks/${fileName}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("artworks")
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      console.error("Supabase Storage upload error:", uploadError);
      return NextResponse.json(
        { error: `Görsel yüklenirken Supabase Storage hatası oluştu: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from("artworks")
      .getPublicUrl(uploadData?.path || filePath);

    return NextResponse.json({
      success: true,
      url: publicUrlData.publicUrl,
      path: uploadData?.path || filePath,
    });
  } catch (error: any) {
    console.error("POST /api/admin/upload error:", error);
    return NextResponse.json(
      { error: error?.message || "Sunucu hatası nedeniyle görsel yüklenemedi." },
      { status: 500 }
    );
  }
}
